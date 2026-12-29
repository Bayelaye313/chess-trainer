import "server-only";

/**
 * Tendance des points faibles, pour la page Progrès : mêmes erreurs et mêmes
 * points faibles que la Séance du jour (`loadErrorData`), rapportés aux
 * parties. Le calcul vit dans `core/training/error-trend.ts`.
 */
import { count, eq, min } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, reviewLogs, userScope } from "@/server/db/user-scope";
import { weaknessOf } from "@/core/training/error-session";
import { computeErrorTrends, type ErrorTrends } from "@/core/training/error-trend";
import { formatTimeControl } from "@/lib/time-control";
import { listReplayGameIds } from "@/server/queries/replay-positions";
import { loadErrorData } from "@/server/queries/spaced-repetition";

export async function getErrorTrends(userId: string, now: Date = new Date()): Promise<ErrorTrends> {
  const s = userScope(userId);
  const [{ cards, errors, weaknesses }, gameRows, moveCounts, firstLogs, replayIds] = await Promise.all([
    loadErrorData(userId, now),
    db.select({ id: games.id, playedAt: games.playedAt, source: games.source, timeControl: games.timeControl }).from(games).where(s.where(games)),
    db
      .select({ gameId: moves.gameId, total: count() })
      .from(moves)
      .where(s.where(moves, eq(moves.byPlayer, true)))
      .groupBy(moves.gameId),
    db
      .select({ puzzleId: reviewLogs.puzzleId, firstAt: min(reviewLogs.reviewedAt) })
      .from(reviewLogs)
      .where(s.where(reviewLogs))
      .groupBy(reviewLogs.puzzleId),
    listReplayGameIds(userId),
  ]);
  const playerMoves = new Map(moveCounts.map((row) => [row.gameId, row.total]));
  const firstPractice = new Map(firstLogs.map((row) => [row.puzzleId, row.firstAt]));

  return computeErrorTrends(
    // Une partie sans coup en base attend encore son analyse.
    gameRows
      .filter((game) => playerMoves.has(game.id) && !replayIds.has(game.id))
      .map((game) => ({
        id: game.id,
        playedAt: game.playedAt,
        // « Blitz 5+0 » → « Blitz » ; l'ordinateur ne se compare qu'à lui-même.
        category: `${game.source === "local" ? "ordinateur" : "humain"}:${formatTimeControl(game.timeControl).split(" ")[0]}`,
        playerMoves: playerMoves.get(game.id)!,
      })),
    errors,
    cards.flatMap((card) => {
      const firstPracticedAt = firstPractice.get(card.id);
      return firstPracticedAt ? [{ weakness: weaknessOf(card), firstPracticedAt }] : [];
    }),
    weaknesses.map((weakness) => weakness.id),
  );
}
