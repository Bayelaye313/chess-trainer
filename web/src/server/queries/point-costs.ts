import "server-only";
import { and, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { computePointCosts, type PointCosts } from "@/core/training/point-costs";
import { isLostOnTime } from "@/server/queries/time-pressure";

/** Les points de partie que coûte chaque genre d'erreur, sur les parties terminées et analysées contre des humains. */
export async function getPointCosts(userId: string): Promise<PointCosts> {
  const rows = await db
    .select({
      gameId: moves.gameId,
      timeControl: games.timeControl,
      playerColor: games.playerColor,
      result: games.result,
      termination: games.termination,
      ply: moves.ply,
      side: moves.side,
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
    .where(and(userScope(userId).owns(moves, games), ne(games.source, "local"), isNotNull(games.result)))
    .orderBy(moves.gameId, moves.ply);

  return computePointCosts(
    [...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((plies) => {
      const [{ timeControl, playerColor, result, termination }] = plies;
      const lost = (color: "w" | "b") => isLostOnTime({ result, termination, playerColor: color });
      return { timeControl, lostOnTime: { player: lost(playerColor), opponent: lost(playerColor === "w" ? "b" : "w") }, moves: plies };
    }),
  );
}
