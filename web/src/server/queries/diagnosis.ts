import "server-only";
import { and, asc, eq, gte, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import { diagnose, measureGame, type Area, type AreaId, type Diagnosis } from "@/core/training/diagnosis";
import { openingLag } from "@/core/training/opening-time";
import { startOfUtcDay } from "@/core/training/priority";
import { isLostOnTime } from "@/server/queries/time-pressure";

/** Le joueur contre ses adversaires humains, sur toutes ses parties terminées et analysées. */
export async function getDiagnosis(userId: string): Promise<Diagnosis> {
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
      phase: moves.phase,
      quality: moves.quality,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
      motifs: moves.motifs,
      clockMs: moves.clockMs,
      thinkSeconds: moves.thinkSeconds,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(userScope(userId).owns(moves, games), ne(games.source, "local"), isNotNull(games.result)))
    .orderBy(asc(games.playedAt), asc(moves.gameId), asc(moves.ply));

  const played = [...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((plies) => {
    const [{ timeControl, playerColor, result, termination }] = plies;
    const opponentColor = playerColor === "w" ? ("b" as const) : ("w" as const);
    return {
      timeControl,
      playerColor,
      result,
      lostOnTime: { player: isLostOnTime({ result, termination, playerColor }), opponent: isLostOnTime({ result, termination, playerColor: opponentColor }) },
      moves: plies,
    };
  });
  const timed = Map.groupBy(played.filter((game) => openingLag(game) !== null), ({ timeControl }) => timeControl);
  const [main] = [...timed].toSorted(([, a], [, b]) => b.length - a.length);
  return diagnose(played.map((game) => measureGame(game, game.timeControl === main?.[0])));
}

/** Trace laissée par l'exercice de chaque domaine ; les autres renvoient vers des pages sans série à finir. */
const EXERCISE_EVENT: Partial<Record<AreaId, "quick_decision" | "opportunity" | "game">> = {
  opening_time: "quick_decision",
  missed_mistakes: "opportunity",
  low_clock: "game",
  wasted_advantage: "game",
  lost_on_time: "game",
};

export interface Priority {
  /** Le point faible le plus net. */
  area: Area;
  /** Son exercice a déjà servi aujourd'hui. */
  workedToday: boolean;
}

/** Le seul point faible à travailler ; `null` tant qu'aucun n'est établi. */
export async function getPriority(userId: string, now = new Date()): Promise<Priority | null> {
  const area = (await getDiagnosis(userId)).areas.find(({ status }) => status === "weak");
  if (!area) return null;
  const kind = EXERCISE_EVENT[area.id];
  if (!kind) return { area, workedToday: false };
  const [event] = await db
    .select({ id: trainingEvents.id })
    .from(trainingEvents)
    // `game` : seule une reprise garde sa partie d'origine.
    .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, kind), isNotNull(trainingEvents.sourceGameId), gte(trainingEvents.occurredAt, startOfUtcDay(now))))
    .limit(1);
  return { area, workedToday: event !== undefined };
}
