import "server-only";
import { and, asc, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import { chainMoves, chainRates, computeErrorChains, type ChainReport } from "@/core/training/error-chains";
import { compareAround, type ProgressComparison } from "@/core/training/pressure-progress";
import { formatTimeControl } from "@/lib/time-control";

export interface ChainsOverview extends ChainReport {
  /** Fautes du joueur avant et depuis « Limite la casse », juste après une autre et le reste du temps. */
  progress: ProgressComparison<"after" | "otherwise">;
  /** Positions différentes travaillées à l'exercice. */
  worked: number;
}

/** Les fautes qui en suivent une autre, sur les parties terminées et analysées contre des humains. */
export async function getErrorChains(userId: string): Promise<ChainsOverview> {
  const s = userScope(userId);
  const loadMoves = db
    .select({
      gameId: moves.gameId,
      playedAt: games.playedAt,
      opponentName: games.opponentName,
      timeControl: games.timeControl,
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
    .where(and(s.owns(moves, games), ne(games.source, "local"), isNotNull(games.result)))
    .orderBy(moves.gameId, moves.ply);

  const loadAnswers = db
    .select({ id: trainingEvents.entityId, at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(s.where(trainingEvents, eq(trainingEvents.kind, "limit_damage"), isNotNull(trainingEvents.score)))
    .orderBy(asc(trainingEvents.occurredAt));
  const [rows, answers] = await Promise.all([loadMoves, loadAnswers]);

  const played = [...Map.groupBy(rows, ({ gameId }) => gameId)].map(([id, plies]) => ({ id, playedAt: plies[0].playedAt, opponentName: plies[0].opponentName, timeControl: plies[0].timeControl, moves: plies }));
  const measured = played.map(({ playedAt, timeControl, moves: plies }) => ({
    playedAt,
    speed: formatTimeControl(timeControl).split(" ")[0],
    tallies: chainRates(chainMoves(plies, true)),
  }));
  return {
    ...computeErrorChains(played),
    progress: compareAround(measured, answers[0]?.at ?? null, ["after", "otherwise"]),
    worked: new Set(answers.map(({ id }) => id)).size,
  };
}
