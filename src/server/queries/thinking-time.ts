import "server-only";
import { eq, isNotNull, min } from "drizzle-orm";
import { db } from "@/server/db";
import { trainingEvents, userScope } from "@/server/db/user-scope";
import { computeThinkingTime, type ThinkingTime } from "@/core/training/calm-position";
import { OPENING_PLIES } from "@/core/training/opening-time";
import { loadOnlineMoves } from "@/server/queries/online-moves";

/** Où le joueur dépense ses longues réflexions, contre des humains, et ce que « Réfléchir ou jouer ? » y change. */
export async function getThinkingTime(userId: string): Promise<ThinkingTime | null> {
  const s = userScope(userId);
  const [practice] = await db
    .select({ since: min(trainingEvents.occurredAt) })
    .from(trainingEvents)
    .where(s.where(trainingEvents, eq(trainingEvents.kind, "think_or_play"), isNotNull(trainingEvents.score)));
  const rows = (await loadOnlineMoves(userId)).filter(({ ply }) => ply <= OPENING_PLIES);
  return computeThinkingTime([...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((plies) => ({ playedAt: plies[0].playedAt, timeControl: plies[0].timeControl, moves: plies })), practice.since);
}
