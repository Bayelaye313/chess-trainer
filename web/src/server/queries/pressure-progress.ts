import "server-only";
import { and, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { moveClock } from "@/core/chess/move-times";
import { computePressureProgress, type PressureGame, type PressureProgress } from "@/core/training/pressure-progress";
import { isWinning } from "@/core/training/replay-position";
import { LOW_CLOCK_MS } from "@/core/training/time-pressure";
import { formatTimeControl } from "@/lib/time-control";
import { isLostOnTime, LOST_WIN_PERCENT } from "@/server/queries/time-pressure";

export interface PressureProgressReport extends PressureProgress {
  /** Reprises terminées, et gagnées. */
  replays: { finished: number; won: number };
}

/** Parties terminées contre des humains : avantages gâchés, gaffes sous la minute, défaites au temps. */
export async function getPressureProgress(userId: string): Promise<PressureProgressReport> {
  const s = userScope(userId);
  const [rows, replays] = await Promise.all([
    db
      .select({
        gameId: games.id,
        playedAt: games.playedAt,
        timeControl: games.timeControl,
        playerColor: games.playerColor,
        result: games.result,
        termination: games.termination,
        quality: moves.quality,
        phase: moves.phase,
        cpBefore: moves.cpBefore,
        mateBefore: moves.mateBefore,
        clockMs: moves.clockMs,
        thinkSeconds: moves.thinkSeconds,
      })
      .from(moves)
      .innerJoin(games, eq(moves.gameId, games.id))
      .where(and(s.owns(moves, games), eq(moves.byPlayer, true), ne(games.source, "local"), isNotNull(games.result))),
    db
      .select({ score: trainingEvents.score, at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "game"), isNotNull(trainingEvents.sourceGameId), isNotNull(trainingEvents.score))),
  ]);

  const played = [...Map.groupBy(rows, (row) => row.gameId).values()].map((plies): PressureGame => {
    const [game] = plies;
    const winning = plies.some((move) => isWinning(move, game.playerColor));
    const rushed = plies.filter((move) => {
      const clock = moveClock(move, game.timeControl);
      return (
        clock !== null &&
        clock.beforeMs < LOW_CLOCK_MS &&
        move.phase !== "opening" &&
        winPercentFromWhitePov(move.cpBefore, move.mateBefore, game.playerColor === "w") >= LOST_WIN_PERCENT
      );
    });
    const won = game.result === (game.playerColor === "w" ? "1-0" : "0-1");
    return {
      playedAt: game.playedAt,
      speed: formatTimeControl(game.timeControl).split(" ")[0],
      tallies: {
        wasted_advantage: { bad: Number(winning && !won), total: Number(winning) },
        low_clock_blunder: { bad: rushed.filter((move) => move.quality === "blunder").length, total: rushed.length },
        lost_on_time: { bad: Number(isLostOnTime(game)), total: 1 },
      },
    };
  });

  const since = replays.length > 0 ? new Date(Math.min(...replays.map((replay) => replay.at.getTime()))) : null;
  return {
    ...computePressureProgress(played, since),
    replays: { finished: replays.length, won: replays.filter((replay) => replay.score === 1).length },
  };
}
