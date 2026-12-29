import "server-only";
import { and, asc, eq, inArray, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import { diagnose, measureGame, type Area, type AreaId, type Diagnosis } from "@/core/training/diagnosis";
import { choosePriority, followUp, type FollowUp } from "@/core/training/follow-up";
import { openingLag } from "@/core/training/opening-time";
import { startOfUtcDay } from "@/core/training/priority";
import { isLostOnTime } from "@/server/queries/time-pressure";

const EXERCISE_KINDS = ["quick_decision", "opportunity", "game", "think_or_play"] as const;
type ExerciseKind = (typeof EXERCISE_KINDS)[number];
/** Trace laissée par l'exercice de chaque domaine ; les autres renvoient vers des pages générales, sans suivi possible. */
const EXERCISE_EVENT: Partial<Record<AreaId, ExerciseKind>> = {
  opening_time: "quick_decision",
  missed_mistakes: "opportunity",
  low_clock: "game",
  wasted_advantage: "game",
  lost_on_time: "game",
};

/** Trace de l'exercice qui remplace le premier quand il ne suffit pas (`alternative` de `diagnosis-area.tsx`). */
const ALTERNATIVE_EVENT: Partial<Record<AreaId, ExerciseKind>> = { opening_time: "think_or_play", low_clock: "quick_decision", lost_on_time: "quick_decision" };

export interface Priority {
  area: Area;
  /** `null` : exercice jamais fait, ou sans suivi. */
  followUp: FollowUp | null;
  /** L'exercice proposé a déjà servi aujourd'hui. */
  workedToday: boolean;
}

export interface FollowedDiagnosis extends Diagnosis {
  /** `null` tant qu'aucun point faible n'est établi, ou s'ils sont tous réglés. */
  priority: Priority | null;
  fixed: FollowUp[];
}

/** Dates des exercices, par type. `game` : seule une reprise garde sa partie d'origine. */
async function loadPractice(userId: string): Promise<Map<ExerciseKind, Date[]>> {
  const rows = await db
    .select({ kind: trainingEvents.kind, at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, inArray(trainingEvents.kind, [...EXERCISE_KINDS]), isNotNull(trainingEvents.sourceGameId), isNotNull(trainingEvents.score)))
    .orderBy(asc(trainingEvents.occurredAt));
  return new Map([...Map.groupBy(rows, ({ kind }) => kind as ExerciseKind)].map(([kind, events]) => [kind, events.map(({ at }) => at)]));
}

/** Le joueur contre ses adversaires humains, sur toutes ses parties terminées et analysées, et ce que ses exercices y changent. */
export async function getDiagnosis(userId: string, now = new Date()): Promise<FollowedDiagnosis> {
  const practice = await loadPractice(userId);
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
    const [{ playedAt, timeControl, playerColor, result, termination }] = plies;
    const opponentColor = playerColor === "w" ? ("b" as const) : ("w" as const);
    return {
      playedAt,
      timeControl,
      playerColor,
      result,
      lostOnTime: { player: isLostOnTime({ result, termination, playerColor }), opponent: isLostOnTime({ result, termination, playerColor: opponentColor }) },
      moves: plies,
    };
  });
  const timed = Map.groupBy(played.filter((game) => openingLag(game) !== null), ({ timeControl }) => timeControl);
  const [main] = [...timed].toSorted(([, a], [, b]) => b.length - a.length);
  const measured = played.map((game) => ({ playedAt: game.playedAt, areas: measureGame(game, game.timeControl === main?.[0]) }));
  const diagnosis = diagnose(measured.map(({ areas }) => areas));

  const datesOf = (kind: ExerciseKind | undefined) => (kind && practice.get(kind)) ?? [];
  const followUps = diagnosis.areas.flatMap(({ id, status }) => {
    const dates = datesOf(EXERCISE_EVENT[id]);
    if (dates.length === 0) return [];
    const [before, after] = [measured.filter(({ playedAt }) => playedAt <= dates[0]), measured.filter(({ playedAt }) => playedAt > dates[0])].map((group) => group.map(({ areas }) => areas));
    // Faible au départ suffit : un écart comblé finit par ne plus se voir sur l'ensemble des parties.
    const wasWeak = status === "weak" || diagnose(before).areas.some((area) => area.id === id && area.status === "weak");
    if (!wasWeak) return [];
    return [followUp(id, before, after, new Set(dates.map((date) => startOfUtcDay(date).getTime())).size)];
  });
  const area = choosePriority(diagnosis.areas, followUps);
  const current = followUps.find(({ id }) => id === area?.id) ?? null;
  return {
    ...diagnosis,
    priority: area && {
      area,
      followUp: current,
      workedToday: datesOf((current?.stage === "stuck" ? ALTERNATIVE_EVENT : EXERCISE_EVENT)[area.id]).some((date) => date >= startOfUtcDay(now)),
    },
    fixed: followUps.filter(({ stage }) => stage === "fixed"),
  };
}
