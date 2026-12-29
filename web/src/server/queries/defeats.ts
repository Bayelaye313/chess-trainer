import "server-only";
import { and, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { computeDefeats, type DefeatReport } from "@/core/training/defeats";
import { isLostOnTime } from "@/server/queries/time-pressure";

/** Pourquoi le joueur perd, sur ses parties terminées et analysées contre des humains. */
export async function getDefeats(userId: string): Promise<DefeatReport> {
  const rows = await db
    .select({
      gameId: moves.gameId,
      playedAt: games.playedAt,
      opponentName: games.opponentName,
      timeControl: games.timeControl,
      playerColor: games.playerColor,
      result: games.result,
      termination: games.termination,
      ply: moves.ply,
      byPlayer: moves.byPlayer,
      san: moves.san,
      phase: moves.phase,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
      clockMs: moves.clockMs,
      thinkSeconds: moves.thinkSeconds,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(userScope(userId).owns(moves, games), ne(games.source, "local"), eq(moves.byPlayer, true), isNotNull(games.result)))
    .orderBy(moves.gameId, moves.ply);

  return computeDefeats(
    [...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((plies) => {
      const [{ gameId, playedAt, opponentName, timeControl, playerColor, result, termination }] = plies;
      return { id: gameId, playedAt, opponentName, timeControl, playerColor, result, lostOnTime: isLostOnTime({ result, termination, playerColor }), moves: plies };
    }),
  );
}
