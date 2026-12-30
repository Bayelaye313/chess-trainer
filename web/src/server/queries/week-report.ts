import "server-only";
import { and, asc, eq, gte, isNotNull, lt, min, ne, or } from "drizzle-orm";
import { DEBRIEF_SCORE } from "@/core/training/debrief";
import { addWeeks, computeWeekReport, startOfWeek, type Comeback, type WeekReport, type WorkEvent } from "@/core/training/week-report";
import { startOfUtcDay } from "@/core/training/priority";
import { db } from "@/server/db";
import type { TrainingEventKind } from "@/server/db/schema/training";
import { games, programmePuzzleResults, reviewLogs, trainingEvents, userScope } from "@/server/db/user-scope";
import { loadDebriefAttempts } from "@/server/queries/debrief";
import { getObjectiveState, loadGameCosts, type PastObjective } from "@/server/queries/objective";
import type { ObjectiveId } from "@/core/training/objective";

/** `idea` double la réponse à une carte : ce n'est pas un exercice de plus. */
export type WorkKind = Exclude<TrainingEventKind, "idea"> | "programme";

/** Les exercices faits entre deux dates. Une partie contre un bot n'en est un que si elle reprend une vraie partie. */
async function listWork(userId: string, start: Date, end: Date): Promise<WorkEvent<WorkKind>[]> {
  const s = userScope(userId);
  const [events, programme] = await Promise.all([
    db
      .select({ kind: trainingEvents.kind, at: trainingEvents.occurredAt, seconds: trainingEvents.seconds })
      .from(trainingEvents)
      .where(s.where(trainingEvents, and(gte(trainingEvents.occurredAt, start), lt(trainingEvents.occurredAt, end), or(ne(trainingEvents.kind, "game"), isNotNull(trainingEvents.sourceGameId))))),
    db
      .select({ at: programmePuzzleResults.occurredAt, seconds: programmePuzzleResults.seconds })
      .from(programmePuzzleResults)
      .where(s.where(programmePuzzleResults, and(gte(programmePuzzleResults.occurredAt, start), lt(programmePuzzleResults.occurredAt, end)))),
  ]);
  // Un moment du débrief fait aussi avancer la carte de la même position : c'est un seul exercice.
  const debriefs = new Set(events.filter(({ kind }) => kind === "debrief").map(({ at, seconds }) => `${at.getTime()} ${Math.round(seconds ?? 0)}`));
  return [
    ...events.filter((event): event is typeof event & { kind: WorkKind } => event.kind !== "idea").filter(({ kind, at, seconds }) => kind !== "puzzle" || !debriefs.has(`${at.getTime()} ${Math.round(seconds ?? 0)}`)),
    ...programme.map((result) => ({ ...result, kind: "programme" as const })),
  ];
}

/** Les positions revenues un autre jour : rappels du débrief et cartes d'erreurs. */
async function listComebacks(userId: string): Promise<Comeback[]> {
  const [attempts, logs] = await Promise.all([
    loadDebriefAttempts(userId),
    db.select({ puzzleId: reviewLogs.puzzleId, at: reviewLogs.reviewedAt, rating: reviewLogs.rating }).from(reviewLogs).where(userScope(userId).where(reviewLogs)).orderBy(asc(reviewLogs.reviewedAt)),
  ]);
  const recalls = [...attempts.values()].flatMap(([, ...later]) => later.map(({ at, score }) => ({ at, isFound: score === DEBRIEF_SCORE.found })));
  const cards = [...Map.groupBy(logs, ({ puzzleId }) => puzzleId).values()].flatMap((list) => {
    // La première réponse de chaque jour ; celle du tout premier jour n'est pas un retour.
    const daily = list.filter(({ at }, index) => index === 0 || startOfUtcDay(at) > startOfUtcDay(list[index - 1].at));
    return daily.slice(1).map(({ at, rating }) => ({ at, isFound: rating > 1 }));
  });
  return [...recalls, ...cards];
}

/** Les parties terminées contre des humains. */
const isOnline = (start?: Date, end?: Date) => and(ne(games.source, "local"), isNotNull(games.result), start && gte(games.playedAt, start), end && lt(games.playedAt, end));

export interface UserWeek extends WeekReport<WorkKind> {
  start: Date;
  isCurrent: boolean;
  /** Une semaine plus ancienne a aussi quelque chose à montrer. */
  hasEarlier: boolean;
  /** Toutes les parties en ligne terminées, analysées ou non. */
  games: { played: number; points: number };
  objective: ObjectiveId | null;
  /** Les verdicts rendus cette semaine-là. */
  verdicts: PastObjective[];
}

/** `wanted` : un lundi. Une semaine à venir est ramenée à la semaine en cours. */
export async function getWeekReport(userId: string, wanted: Date | null, now = new Date()): Promise<UserWeek> {
  const current = startOfWeek(now);
  const start = wanted && wanted < current ? wanted : current;
  const end = addWeeks(start, 1);
  const s = userScope(userId);
  const [events, comebacks, ideas, costs, { id: objective, past }, played, [firstGame], [firstEvent]] = await Promise.all([
    listWork(userId, start, end),
    listComebacks(userId),
    db
      .select({ at: trainingEvents.occurredAt, score: trainingEvents.score })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "idea"), gte(trainingEvents.occurredAt, start), lt(trainingEvents.occurredAt, end))),
    loadGameCosts(userId),
    getObjectiveState(userId),
    db.select({ result: games.result, playerColor: games.playerColor }).from(games).where(s.where(games, isOnline(start, end))),
    db.select({ at: min(games.playedAt) }).from(games).where(s.where(games, isOnline())),
    db.select({ at: min(trainingEvents.occurredAt) }).from(trainingEvents).where(s.where(trainingEvents)),
  ]);
  const points = played.reduce((sum, { result, playerColor }) => sum + (result === "1/2-1/2" ? 0.5 : Number(result === (playerColor === "w" ? "1-0" : "0-1"))), 0);
  return {
    ...computeWeekReport(start, { events, comebacks, ideas: ideas.map(({ at, score }) => ({ at, isFound: score === 1 })), games: costs, objective }),
    start,
    isCurrent: start.getTime() === current.getTime(),
    hasEarlier: [firstGame?.at, firstEvent?.at].some((at) => at && at < start),
    games: { played: played.length, points },
    objective,
    verdicts: past.filter(({ at }) => new Date(at) >= start && new Date(at) < end),
  };
}

/** Lundi et mardi : le bilan de la semaine finie, s'il y a quelque chose dedans. */
export async function getFinishedWeek(userId: string, now = new Date()): Promise<{ start: Date; exercises: number; games: number } | null> {
  const end = startOfWeek(now);
  if (startOfUtcDay(now).getTime() - end.getTime() > 24 * 60 * 60 * 1000) return null;
  const start = addWeeks(end, -1);
  const [work, played] = await Promise.all([listWork(userId, start, end), db.select({ id: games.id }).from(games).where(userScope(userId).where(games, isOnline(start, end)))]);
  return work.length + played.length > 0 ? { start, exercises: work.length, games: played.length } : null;
}
