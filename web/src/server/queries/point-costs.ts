import "server-only";
import { and, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { computePointCosts, type CostedGame, type PointCosts } from "@/core/training/point-costs";
import { isLostOnTime } from "@/server/queries/time-pressure";

/** Les parties terminées et analysées contre des humains. */
export async function loadCostedGames(userId: string): Promise<(CostedGame & { playedAt: Date })[]> {
  const rows = await db
    .select({
      gameId: moves.gameId,
      playedAt: games.playedAt,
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

  return [...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((plies) => {
    const [{ playedAt, timeControl, playerColor, result, termination }] = plies;
    const lost = (color: "w" | "b") => isLostOnTime({ result, termination, playerColor: color });
    return { playedAt, timeControl, lostOnTime: { player: lost(playerColor), opponent: lost(playerColor === "w" ? "b" : "w") }, moves: plies };
  });
}

/** Les points de partie que coûte chaque genre d'erreur. */
export async function getPointCosts(userId: string): Promise<PointCosts> {
  return computePointCosts(await loadCostedGames(userId));
}
