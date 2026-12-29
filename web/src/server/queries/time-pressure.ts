import "server-only";
import { and, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import type { Game } from "@/server/db/schema";
import { games, moves, userScope } from "@/server/db/user-scope";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { moveClock } from "@/core/chess/move-times";
import { computeTiming, type SpeedTiming } from "@/core/training/time-pressure";
import { formatTimeControl } from "@/lib/time-control";

/** Position déjà perdue (environ 3 pions de retard) : une gaffe n'y change presque plus rien. */
export const LOST_WIN_PERCENT = 25;

/** Chess.com : « X won on time » ; Lichess : « Time forfeit ». */
export function isLostOnTime({ result, termination, playerColor }: Pick<Game, "result" | "termination" | "playerColor">): boolean {
  return result === (playerColor === "w" ? "0-1" : "1-0") && /\btime\b/i.test(termination ?? "");
}

export interface TimePressure {
  speeds: SpeedTiming[];
  /** Parties perdues parce que la pendule est tombée. */
  lostOnTime: number;
}

/** Coups hors ouverture, dans des positions encore jouables, contre des humains. */
export async function getTimePressure(userId: string): Promise<TimePressure> {
  const s = userScope(userId);
  const [rows, finished] = await Promise.all([
    db
      .select({
        gameId: moves.gameId,
        side: moves.side,
        quality: moves.quality,
        cpBefore: moves.cpBefore,
        mateBefore: moves.mateBefore,
        clockMs: moves.clockMs,
        thinkSeconds: moves.thinkSeconds,
        timeControl: games.timeControl,
      })
      .from(moves)
      .innerJoin(games, eq(moves.gameId, games.id))
      .where(and(s.owns(moves, games), eq(moves.byPlayer, true), ne(moves.phase, "opening"), isNotNull(moves.clockMs), ne(games.source, "local"))),
    db
      .select({ result: games.result, termination: games.termination, playerColor: games.playerColor })
      .from(games)
      .where(s.where(games, ne(games.source, "local"))),
  ]);

  const speeds = computeTiming(
    rows.flatMap((row) => {
      const clock = moveClock(row, row.timeControl);
      if (!clock || winPercentFromWhitePov(row.cpBefore, row.mateBefore, row.side === "w") < LOST_WIN_PERCENT) return [];
      return [{ gameId: row.gameId, speed: formatTimeControl(row.timeControl).split(" ")[0], ...clock, blunder: row.quality === "blunder" }];
    }),
  );
  return {
    speeds,
    lostOnTime: finished.filter(isLostOnTime).length,
  };
}
