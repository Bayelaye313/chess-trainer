import "server-only";
import { and, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { computeErrorChains, type ChainReport } from "@/core/training/error-chains";

/** Les fautes qui en suivent une autre, sur les parties terminées et analysées contre des humains. */
export async function getErrorChains(userId: string): Promise<ChainReport> {
  const rows = await db
    .select({
      gameId: moves.gameId,
      playedAt: games.playedAt,
      opponentName: games.opponentName,
      ply: moves.ply,
      side: moves.side,
      byPlayer: moves.byPlayer,
      san: moves.san,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(userScope(userId).owns(moves, games), ne(games.source, "local"), isNotNull(games.result)))
    .orderBy(moves.gameId, moves.ply);

  return computeErrorChains([...Map.groupBy(rows, ({ gameId }) => gameId)].map(([id, plies]) => ({ id, playedAt: plies[0].playedAt, opponentName: plies[0].opponentName, moves: plies })));
}
