/**
 * « Ta semaine » : ce qui a été travaillé, ce qui a été retenu, et ce qui change
 * dans les parties. Du lundi au dimanche.
 */
import { compareDefect, OBJECTIVES, type GameCosts, type ObjectiveId } from "./objective";
import { COSTS_MIN_GAMES } from "./point-costs";
import { startOfUtcDay } from "./priority";

const DAY_MS = 24 * 60 * 60 * 1000;
/**
 * Quatre défauts relus chaque semaine : à 95 %, le hasard ferait annoncer un
 * changement presque une semaine sur cinq. À ce seuil, environ une sur cent.
 */
const WEEK_Z = 3;
/** En dessous, sur les deux périodes, le défaut est trop rare pour en parler. */
const MIN_CASES = 5;

export function startOfWeek(date: Date): Date {
  const day = startOfUtcDay(date);
  return new Date(day.getTime() - ((day.getUTCDay() + 6) % 7) * DAY_MS);
}

export const addWeeks = (start: Date, weeks: number) => new Date(start.getTime() + 7 * weeks * DAY_MS);

/** `AAAA-MM-JJ`, le lundi de la semaine demandée ; `null` si la date est illisible. */
export function parseWeek(value: string | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : startOfWeek(date);
}

export interface WorkEvent<Kind extends string> {
  kind: Kind;
  at: Date;
  /** Temps de réflexion ; `null` s'il n'est pas mesuré. */
  seconds: number | null;
}

/** Une réponse qui juge la mémoire : position déjà travaillée un autre jour, ou idée à retrouver ailleurs. */
export interface Comeback {
  at: Date;
  isFound: boolean;
}

export type DefectVerdict = "better" | "worse" | "unclear" | "rare";

export interface DefectWeek {
  id: ObjectiveId;
  /** Part des parties où il apparaît, à cadences égales. */
  share: { before: number; after: number };
  verdict: DefectVerdict;
}

export interface WeekReport<Kind extends string> {
  /** Exercices faits chaque jour, du lundi au dimanche. */
  days: number[];
  minutes: number;
  /** Du plus travaillé au moins travaillé. */
  work: { kind: Kind; count: number }[];
  comebacks: { found: number; total: number };
  /** Idées vérifiées sur une position jamais travaillée. */
  ideas: { found: number; total: number };
  /** Parties de la semaine comparables à celles d'avant ; aucun défaut sous `COSTS_MIN_GAMES`. */
  compared: number;
  defects: DefectWeek[];
}

function readDefect(id: ObjectiveId, earlier: readonly GameCosts[], week: readonly GameCosts[]): DefectWeek | null {
  const result = compareDefect(id, earlier, week);
  if (!result || result.games < COSTS_MIN_GAMES) return null;
  const { share, z, games } = result;
  const isRare = share.before * games < MIN_CASES && share.after * games < MIN_CASES;
  return { id, share, verdict: isRare ? "rare" : z <= -WEEK_Z ? "better" : z >= WEEK_Z ? "worse" : "unclear" };
}

/** `games` du plus ancien au plus récent. L'objectif en cours passe en premier. */
export function computeWeekReport<Kind extends string>(
  start: Date,
  { events, comebacks, ideas, games, objective }: { events: readonly WorkEvent<Kind>[]; comebacks: readonly Comeback[]; ideas: readonly Comeback[]; games: readonly GameCosts[]; objective: ObjectiveId | null },
): WeekReport<Kind> {
  const end = addWeeks(start, 1);
  const isInWeek = (at: Date) => at >= start && at < end;
  const done = events.filter(({ at }) => isInWeek(at));
  const tally = (list: readonly Comeback[]) => {
    const inWeek = list.filter(({ at }) => isInWeek(at));
    return { found: inWeek.filter(({ isFound }) => isFound).length, total: inWeek.length };
  };
  const days = Array.from({ length: 7 }, () => 0);
  for (const { at } of done) days[Math.floor((at.getTime() - start.getTime()) / DAY_MS)] += 1;

  const earlier = games.filter(({ playedAt }) => playedAt < start);
  const week = games.filter(({ playedAt }) => isInWeek(playedAt));
  const order = objective ? [objective, ...OBJECTIVES.filter((id) => id !== objective)] : OBJECTIVES;
  return {
    days,
    minutes: Math.round(done.reduce((sum, { seconds }) => sum + (seconds ?? 0), 0) / 60),
    work: [...Map.groupBy(done, ({ kind }) => kind)].map(([kind, list]) => ({ kind, count: list.length })).toSorted((a, b) => b.count - a.count),
    comebacks: tally(comebacks),
    ideas: tally(ideas),
    compared: compareDefect(OBJECTIVES[0], earlier, week)?.games ?? 0,
    defects: order.flatMap((id) => readDefect(id, earlier, week) ?? []),
  };
}
