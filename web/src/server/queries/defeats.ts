import "server-only";
import { and, asc, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import { computeDefeats, tenableMoves, type DefeatReport } from "@/core/training/defeats";
import { compareAround, type ProgressComparison } from "@/core/training/pressure-progress";
import { formatTimeControl } from "@/lib/time-control";
import { isLostOnTime } from "@/server/queries/time-pressure";

export interface DefeatsOverview extends DefeatReport {
  /** Grosses erreurs sur les coups joués en position tenable, avant et depuis « Ce coup est-il sûr ? ». */
  progress: ProgressComparison<"big_error">;
  /** Coups différents jugés à l'exercice. */
  judged: number;
}

/** Pourquoi le joueur perd, sur ses parties terminées et analysées contre des humains. */
export async function getDefeats(userId: string): Promise<DefeatsOverview> {
  const s = userScope(userId);
  const loadMoves = db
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
    .where(and(s.owns(moves, games), ne(games.source, "local"), eq(moves.byPlayer, true), isNotNull(games.result)))
    .orderBy(moves.gameId, moves.ply);

  const loadAnswers = db
    .select({ id: trainingEvents.entityId, at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(s.where(trainingEvents, eq(trainingEvents.kind, "safe_move"), isNotNull(trainingEvents.score)))
    .orderBy(asc(trainingEvents.occurredAt));
  const [rows, answers] = await Promise.all([loadMoves, loadAnswers]);

  const played = [...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((plies) => {
    const [{ gameId, playedAt, opponentName, timeControl, playerColor, result, termination }] = plies;
    return { id: gameId, playedAt, opponentName, timeControl, playerColor, result, lostOnTime: isLostOnTime({ result, termination, playerColor }), moves: plies };
  });
  const measured = played.map((game) => {
    const tenable = tenableMoves(game);
    return {
      playedAt: game.playedAt,
      speed: formatTimeControl(game.timeControl).split(" ")[0],
      tallies: { big_error: { bad: tenable.filter(({ isBigError }) => isBigError).length, total: tenable.length } },
    };
  });
  return {
    ...computeDefeats(played),
    progress: compareAround(measured, answers[0]?.at ?? null, ["big_error"]),
    judged: new Set(answers.map(({ id }) => id)).size,
  };
}
