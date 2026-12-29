import "server-only";
import { and, eq, isNotNull, lte, min, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import { computeThinkingTime, type ThinkingTime } from "@/core/training/calm-position";
import { OPENING_PLIES } from "@/core/training/opening-time";

/** Où le joueur dépense ses longues réflexions, contre des humains, et ce que « Réfléchir ou jouer ? » y change. */
export async function getThinkingTime(userId: string): Promise<ThinkingTime | null> {
  const s = userScope(userId);
  const [practice] = await db
    .select({ since: min(trainingEvents.occurredAt) })
    .from(trainingEvents)
    .where(s.where(trainingEvents, eq(trainingEvents.kind, "think_or_play"), isNotNull(trainingEvents.score)));
  const rows = await db
    .select({
      gameId: moves.gameId,
      playedAt: games.playedAt,
      timeControl: games.timeControl,
      ply: moves.ply,
      side: moves.side,
      byPlayer: moves.byPlayer,
      san: moves.san,
      fenBefore: moves.fenBefore,
      thinkSeconds: moves.thinkSeconds,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(s.owns(moves, games), ne(games.source, "local"), lte(moves.ply, OPENING_PLIES)))
    .orderBy(moves.gameId, moves.ply);
  return computeThinkingTime([...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((plies) => ({ playedAt: plies[0].playedAt, timeControl: plies[0].timeControl, moves: plies })), practice.since);
}
