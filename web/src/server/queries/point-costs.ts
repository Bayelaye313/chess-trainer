import "server-only";
import { computePointCosts, type CostedGame, type PointCosts } from "@/core/training/point-costs";
import { isLostOnTime } from "@/server/queries/time-pressure";
import { loadFinishedMoves } from "@/server/queries/online-moves";

/** Les parties terminées et analysées contre des humains. */
export async function loadCostedGames(userId: string): Promise<(CostedGame & { playedAt: Date })[]> {
  const rows = await loadFinishedMoves(userId);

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
