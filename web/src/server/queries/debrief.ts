import "server-only";
import { and, asc, desc, gte, inArray, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { computeDebrief, type Debrief } from "@/core/training/debrief";
import type { ObjectiveId } from "@/core/training/objective";
import { toSeries } from "@/core/training/warm-up-effect";
import { isLostOnTime } from "@/server/queries/time-pressure";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Ensuite, les coups sont oubliés : la séance du jour prend le relais. */
const FRESH_MS = 2 * DAY_MS;

export interface SessionDebrief extends Debrief {
  /** Dernière partie de la session. */
  playedAt: Date;
}

/** La dernière session contre des humains ; `null` si elle est trop ancienne. */
export async function getDebrief(userId: string, objective: ObjectiveId | null, now = new Date()): Promise<SessionDebrief | null> {
  const s = userScope(userId);
  const since = new Date(now.getTime() - FRESH_MS);
  const recent = await db
    .select({ id: games.id, playedAt: games.playedAt, opponentName: games.opponentName, playerColor: games.playerColor, result: games.result, termination: games.termination, timeControl: games.timeControl })
    .from(games)
    // Une journée de plus : une session commencée avant la limite reste entière.
    .where(s.where(games, and(ne(games.source, "local"), isNotNull(games.result), gte(games.playedAt, new Date(since.getTime() - DAY_MS)))))
    .orderBy(desc(games.playedAt));
  const session = toSeries(recent).at(-1);
  const last = session?.at(-1);
  if (!session || !last || last.playedAt < since) return null;

  const rows = await db
    .select({
      gameId: moves.gameId,
      ply: moves.ply,
      side: moves.side,
      byPlayer: moves.byPlayer,
      san: moves.san,
      phase: moves.phase,
      bestUci: moves.bestUci,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
      clockMs: moves.clockMs,
      thinkSeconds: moves.thinkSeconds,
    })
    .from(moves)
    .where(s.where(moves, inArray(moves.gameId, session.map(({ id }) => id))))
    .orderBy(asc(moves.ply));
  const byGame = Map.groupBy(rows, ({ gameId }) => gameId);

  return {
    playedAt: last.playedAt,
    ...computeDebrief(
      session.map(({ id, opponentName, playerColor, result, termination, timeControl }) => {
        const lost = (color: "w" | "b") => isLostOnTime({ result, termination, playerColor: color });
        return {
          id,
          opponentName,
          timeControl,
          points: result === "1/2-1/2" ? 0.5 : Number(result === (playerColor === "w" ? "1-0" : "0-1")),
          lostOnTime: { player: lost(playerColor), opponent: lost(playerColor === "w" ? "b" : "w") },
          moves: byGame.get(id) ?? [],
        };
      }),
      objective,
    ),
  };
}
