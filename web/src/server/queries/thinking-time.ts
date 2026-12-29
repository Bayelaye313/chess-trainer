import "server-only";
import { and, eq, lte, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { computeThinkingTime, type ThinkingTime } from "@/core/training/calm-position";
import { OPENING_PLIES } from "@/core/training/opening-time";

/** Où le joueur dépense ses longues réflexions, contre des humains. */
export async function getThinkingTime(userId: string): Promise<ThinkingTime | null> {
  const rows = await db
    .select({
      gameId: moves.gameId,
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
    .where(and(userScope(userId).owns(moves, games), ne(games.source, "local"), lte(moves.ply, OPENING_PLIES)))
    .orderBy(moves.gameId, moves.ply);
  return computeThinkingTime([...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((plies) => ({ timeControl: plies[0].timeControl, moves: plies })));
}
