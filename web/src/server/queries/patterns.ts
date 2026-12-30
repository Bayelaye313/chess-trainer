import "server-only";

/**
 * L'Académie des patterns : ce que le joueur sait déjà, ce qu'il doit revoir,
 * et les positions d'un cours ou d'un rappel. Le contenu vient de
 * `core/patterns/content/`, la mémoire se relit dans `training_events`.
 */
import { asc, eq, isNotNull } from "drizzle-orm";
import { Chess } from "chess.js";
import { findPattern, PATTERNS, type Pattern } from "@/core/patterns/catalog";
import { PATTERN_CONTENT } from "@/core/patterns/content";
import { coursePuzzles, patternCourse } from "@/core/patterns/course";
import { demoOf } from "@/core/patterns/demo";
import { isDue, patternMemory, type PatternAttempt, type PatternMemory } from "@/core/patterns/memory";
import { interleave, patternChoices, pickPuzzles, RECALL_PATTERNS, recallTargets, seriesTargets } from "@/core/patterns/practice";
import type { ChampionMoment, PatternLessonPayload, PatternOverview, PatternResultInput, RecallItem, StoredChampion, StoredPuzzle } from "@/core/patterns/types";
import { analyseSkeleton } from "@/core/programme/skeleton";
import type { CoachPosition } from "@/core/programme/types";
import { db } from "@/server/db";
import { trainingEvents, userScope } from "@/server/db/user-scope";
import { getMissedPatterns } from "./pattern-examples";
import { playerRating } from "./player-rating";

/** À partir de combien de parties un pattern manqué n'est plus un hasard. */
const MIN_MISSED_GAMES = 3;
const MAX_SECONDS = 3600;

const entityId = (patternId: string, puzzleId: string) => `${patternId}:${puzzleId}`;

function toPosition(id: string, fen: string, uci: string): CoachPosition {
  const [setup, ...line] = uci.split(" ");
  const board = new Chess(fen);
  const { san } = board.move({ from: setup.slice(0, 2), to: setup.slice(2, 4), promotion: setup.slice(4) || undefined });
  const { squares, core } = analyseSkeleton(board.fen(), line);
  return { puzzle_id: id, fen: board.fen(), solution_uci: line, coup_installation: { uci: setup, san, fen_avant: fen }, squelette_cases: squares, squelette_coeur: core };
}

const fromPuzzle = ({ id, fen, uci }: StoredPuzzle) => toPosition(id, fen, uci);

function toMoment({ blancs, noirs, lieu, annee, fen, uci, fini }: StoredChampion): ChampionMoment {
  const position = toPosition(`${blancs}-${noirs}-${annee}`, fen, uci);
  const final = new Chess(position.fen);
  for (const move of position.solution_uci) final.move(move);
  return {
    position,
    titre: `${blancs} – ${noirs}`,
    detail: [lieu, annee].filter(Boolean).join(", "),
    vainqueur: position.fen.split(" ")[1] === "w" ? blancs : noirs,
    isMate: final.isCheckmate(),
    fini,
  };
}

async function attemptsByPattern(userId: string): Promise<Map<string, PatternAttempt[]>> {
  const rows = await db
    .select({ id: trainingEvents.entityId, score: trainingEvents.score, at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "pattern"), isNotNull(trainingEvents.score)))
    .orderBy(asc(trainingEvents.occurredAt));
  const attempts = rows.map(({ id, score, at }): PatternAttempt => {
    const [patternId, puzzleId] = id.split(":");
    return { patternId, puzzleId, score: score!, at };
  });
  return Map.groupBy(attempts, ({ patternId }) => patternId);
}

const lastScores = (attempts: readonly PatternAttempt[] = []) => new Map(attempts.map(({ puzzleId, score }) => [puzzleId, score]));

/** Patterns à revoir, le plus en retard d'abord. */
function dueOf(memories: ReadonlyMap<string, PatternMemory>, now: Date): Pattern[] {
  return PATTERNS.filter(({ id }) => isDue(memories.get(id)!, now)).sort((a, b) => memories.get(a.id)!.dueAt!.getTime() - memories.get(b.id)!.dueAt!.getTime());
}

export async function getPatternOverview(userId: string, now = new Date()): Promise<PatternOverview> {
  const [attempts, missed] = await Promise.all([attemptsByPattern(userId), getMissedPatterns(userId)]);
  const memories = new Map(PATTERNS.map(({ id }) => [id, patternMemory(attempts.get(id) ?? [])]));
  const due = new Set(dueOf(memories, now).map(({ id }) => id));
  const isNew = ({ id }: Pattern) => memories.get(id)!.stage === 0;
  const missedGames = (id: string) => missed.get(id)?.games ?? 0;

  const fresh = PATTERNS.filter(isNew);
  const next =
    fresh.find(({ id }) => attempts.has(id)) ??
    fresh.filter(({ id }) => missedGames(id) >= MIN_MISSED_GAMES).sort((a, b) => missedGames(b.id) - missedGames(a.id))[0] ??
    fresh[0];
  const demo = next && fromPuzzle(demoOf(next.id));
  return {
    cards: PATTERNS.map(({ id, titre, famille, signal }) => ({ id, titre, famille, signal, stage: memories.get(id)!.stage, isDue: due.has(id) })),
    dueCount: due.size,
    next: next
      ? { id: next.id, titre: next.titre, signal: next.signal, missedGames: missedGames(next.id) >= MIN_MISSED_GAMES ? missedGames(next.id) : 0, isStarted: attempts.has(next.id), fen: demo.fen, line: demo.solution_uci }
      : null,
  };
}

export async function getPatternLesson(userId: string, patternId: string): Promise<PatternLessonPayload | null> {
  const pattern = findPattern(patternId);
  if (!pattern) return null;
  const [attempts, missed, rating] = await Promise.all([attemptsByPattern(userId), getMissedPatterns(userId), playerRating(userId)]);
  const mine = attempts.get(patternId) ?? [];
  const { stage } = patternMemory(mine);
  const { champions, puzzles } = PATTERN_CONTENT[patternId];
  const seen = coursePuzzles(patternId);
  const pool = puzzles.filter(({ id }) => !seen.has(id));
  return {
    id: patternId,
    brief: { titre: pattern.titre, idee: pattern.signal, question: pattern.question, reflexe: pattern.reflexe },
    isKnown: stage > 0,
    course: patternCourse(patternId),
    champions: champions.map(toMoment),
    ownGames: missed.get(patternId)?.examples ?? [],
    series: pickPuzzles(pool, seriesTargets(rating, stage), lastScores(mine)).map(fromPuzzle),
  };
}

/** Les patterns à revoir, mélangés : à l'élève de reconnaître lequel est là. */
export async function getPatternRecall(userId: string, now = new Date()): Promise<RecallItem[]> {
  const [attempts, rating] = await Promise.all([attemptsByPattern(userId), playerRating(userId)]);
  const memories = new Map(PATTERNS.map(({ id }) => [id, patternMemory(attempts.get(id) ?? [])]));
  const groups = dueOf(memories, now)
    .slice(0, RECALL_PATTERNS)
    .map(({ id }) =>
      pickPuzzles(PATTERN_CONTENT[id].puzzles, recallTargets(rating, memories.get(id)!.stage), lastScores(attempts.get(id)), 1).map(
        (puzzle): RecallItem => ({ patternId: id, position: fromPuzzle(puzzle), choices: patternChoices(id, puzzle).map((choice) => ({ id: choice, titre: findPattern(choice)!.titre })) }),
      ),
    );
  return interleave(groups);
}

/** `false` si le pattern ou l'exercice n'existe pas : tout vient du client. */
export async function recordPatternResult(userId: string, { patternId, puzzleId, solved, hinted, seconds }: PatternResultInput): Promise<boolean> {
  if (!findPattern(patternId) || !PATTERN_CONTENT[patternId].puzzles.some(({ id }) => id === puzzleId) || !Number.isFinite(seconds)) return false;
  await db.insert(trainingEvents).values(
    userScope(userId).own({
      id: crypto.randomUUID(),
      kind: "pattern" as const,
      entityId: entityId(patternId, puzzleId),
      score: solved ? (hinted ? 0.5 : 1) : 0,
      seconds: Math.min(MAX_SECONDS, Math.max(0, seconds)),
      hintsUsed: hinted ? 1 : 0,
      occurredAt: new Date(),
    }),
  );
  return true;
}
