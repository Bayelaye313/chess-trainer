import "server-only";

/**
 * Reprise des notes choisies à la main, avant que l'appli ne note elle-même
 * (`core/puzzle/auto-grade.ts`) : chaque carte est rejouée depuis sa première
 * réponse, avec la note que le coup joué méritait.
 */
import { asc, eq } from "drizzle-orm";
import { correctGrade, isRightFirstMove } from "@/core/puzzle/auto-grade";
import { db } from "@/server/db";
import { puzzles, reviewLogs, reviews, trainingEvents, userScope } from "@/server/db/user-scope";
import { GRADE_SCORE, gradeOfRating, initialReviewFields, scheduleReview, type ReviewGrade } from "./fsrs";

export interface RegradedCard {
  puzzleId: string;
  from: ReviewGrade[];
  to: ReviewGrade[];
  dueBefore: Date;
  dueAfter: Date;
  /** `false` : les réponses enregistrées n'expliquent pas l'état de la carte, elle est laissée telle quelle. */
  isReplayable: boolean;
}

/** Réponses antérieures à `before` seulement : les suivantes sont déjà notées par l'appli. `apply: false` n'écrit rien. */
export async function regradeCards(userId: string, { before, apply }: { before: Date; apply: boolean }): Promise<RegradedCard[]> {
  const s = userScope(userId);
  const [cards, logs] = await Promise.all([
    db
      .select({ review: reviews, fenBefore: puzzles.fenBefore, solution: puzzles.solution, alternatives: puzzles.alternatives })
      .from(reviews)
      .innerJoin(puzzles, eq(reviews.puzzleId, puzzles.id))
      .where(s.owns(reviews, puzzles)),
    db.select().from(reviewLogs).where(s.where(reviewLogs)).orderBy(asc(reviewLogs.reviewedAt), asc(reviewLogs.id)),
  ]);
  const byCard = Map.groupBy(logs, ({ puzzleId }) => puzzleId);
  const result: RegradedCard[] = [];

  for (const { review, fenBefore, solution, alternatives } of cards) {
    const answers = byCard.get(review.puzzleId) ?? [];
    if (answers.length === 0) continue;

    const replay = (grades: ReviewGrade[]) => {
      let card = { ...review, ...initialReviewFields(answers[0].reviewedAt) };
      const entries = grades.map((grade, index) => {
        const next = scheduleReview(card, grade, answers[index].reviewedAt);
        card = { ...card, ...next.card };
        return next.log;
      });
      return { card, entries };
    };

    const from = answers.map(({ rating }) => gradeOfRating(rating) ?? "again");
    const to = answers.map(({ playedUci, reviewedAt }, index) =>
      playedUci && reviewedAt < before
        ? correctGrade(from[index], isRightFirstMove({ fenBefore, solution, alternatives: alternatives ?? undefined }, playedUci), Math.ceil(solution.length / 2))
        : from[index],
    );
    if (to.every((grade, index) => grade === from[index])) continue;

    // Garde-fou : rejouer les notes d'origine doit redonner la carte actuelle.
    const known = replay(from).card;
    const isReplayable = known.reps === review.reps && known.state === review.state && Math.abs(known.stability - review.stability) < 1e-6;
    const { card, entries } = replay(to);
    result.push({ puzzleId: review.puzzleId, from, to, dueBefore: review.due, dueAfter: isReplayable ? card.due : review.due, isReplayable });
    if (!apply || !isReplayable) continue;

    const { puzzleId, userId: _owner, ...fields } = card;
    db.transaction((tx) => {
      tx.update(reviews).set(fields).where(s.where(reviews, eq(reviews.puzzleId, puzzleId))).run();
      answers.forEach(({ id, reviewedAt }, index) => {
        tx.update(reviewLogs).set(entries[index]).where(s.where(reviewLogs, eq(reviewLogs.id, id))).run();
        tx.update(trainingEvents)
          .set({ score: GRADE_SCORE[to[index]] })
          .where(s.where(trainingEvents, eq(trainingEvents.kind, "puzzle"), eq(trainingEvents.entityId, puzzleId), eq(trainingEvents.occurredAt, reviewedAt)))
          .run();
      });
    });
  }
  return result;
}
