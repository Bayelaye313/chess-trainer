/**
 * Un entraînement change-t-il quelque chose dans les vraies parties ? Compare
 * les parties jouées avant et depuis son premier essai. Sert à « Termine ta
 * partie » (trois mesures) et à « Y a-t-il quelque chose ? » (une mesure).
 *
 * Fonctions pures, prudentes par construction :
 *  - autant de parties de chaque côté, aux mêmes cadences ;
 *  - marge d'erreur calculée par PARTIE : dix gaffes d'une même partie ne
 *    valent pas dix parties ratées ;
 *  - aucun verdict sous `PROGRESS_MIN_GAMES` parties par groupe.
 */
export type PressureMeasureId = "wasted_advantage" | "low_clock_blunder" | "lost_on_time";

/** Nombre de cas ratés sur le nombre d'occasions. */
export interface Tally {
  bad: number;
  total: number;
}

export interface MeasuredGame<Id extends string> {
  playedAt: Date;
  /** « Blitz », « Rapide »… */
  speed: string;
  /** Pour chaque mesure, ce que cette partie y apporte (`total` 0 : rien). */
  tallies: Record<Id, Tally>;
}

export type PressureGame = MeasuredGame<PressureMeasureId>;

/** `rare` : trop peu de cas pour qu'un écart veuille dire quelque chose. */
export type ProgressVerdict = "better" | "worse" | "unclear" | "rare";

export interface ProgressMeasure<Id extends string> {
  id: Id;
  before: Tally;
  /** `null` tant que la comparaison n'est pas possible. */
  after: Tally | null;
  verdict: ProgressVerdict | null;
}

export interface ProgressComparison<Id extends string> {
  /** Parties jouées depuis le premier essai ; `null` sans essai. */
  gamesSince: number | null;
  /** Taille de chaque groupe ; 0 : seul le point de départ est affiché. */
  gamesPerGroup: number;
  measures: ProgressMeasure<Id>[];
}

export type PressureProgress = ProgressComparison<PressureMeasureId>;

export const PROGRESS_MIN_GAMES = 20;
const MIN_BAD = 10;
const MIN_TOTAL = 10;
/** 95 % pour l'ENSEMBLE des trois mesures (Bonferroni). */
export const SIGNIFICANT_Z = 2.39;
const MEASURES: readonly PressureMeasureId[] = ["wasted_advantage", "low_clock_blunder", "lost_on_time"];

function sum(tallies: readonly Tally[]): Tally {
  return tallies.reduce((all, { bad, total }) => ({ bad: all.bad + bad, total: all.total + total }), { bad: 0, total: 0 });
}

/** Un élément par partie. `significantZ` dépend du nombre de comparaisons affichées ensemble. */
export function compareTallies(before: readonly Tally[], after: readonly Tally[], significantZ = SIGNIFICANT_Z): ProgressVerdict {
  const a = sum(before);
  const b = sum(after);
  if (Math.min(a.total, b.total) < MIN_TOTAL || a.bad + b.bad < MIN_BAD) return "rare";

  // Taux commun aux deux groupes : l'hypothèse « rien n'a changé ».
  const rate = (a.bad + b.bad) / (a.total + b.total);
  const variance = (group: readonly Tally[], total: number) => group.reduce((acc, { bad, total: own }) => acc + ((bad - rate * own) / total) ** 2, 0);
  const spread = Math.sqrt(variance(before, a.total) + variance(after, b.total));
  const change = b.bad / b.total - a.bad / a.total;
  if (spread === 0 || Math.abs(change) / spread < significantZ) return "unclear";
  return change < 0 ? "better" : "worse";
}

/** Les parties les plus proches de `since` avant, les plus récentes après, en nombre égal pour chaque cadence. */
export function matchAround<Game extends { playedAt: Date; speed: string }>(games: readonly Game[], since: Date): { before: Game[]; after: Game[] } {
  const before: Game[] = [];
  const after: Game[] = [];
  for (const group of Map.groupBy(games, (game) => game.speed).values()) {
    const newestFirst = group.toSorted((a, b) => b.playedAt.getTime() - a.playedAt.getTime());
    const later = newestFirst.filter((game) => game.playedAt > since);
    const earlier = newestFirst.filter((game) => game.playedAt <= since);
    const size = Math.min(later.length, earlier.length);
    after.push(...later.slice(0, size));
    before.push(...earlier.slice(0, size));
  }
  return { before, after };
}

/** `since` : premier essai à l'entraînement. */
export function compareAround<Id extends string>(games: readonly MeasuredGame<Id>[], since: Date | null, ids: readonly Id[]): ProgressComparison<Id> {
  const matched = since ? matchAround(games, since) : { before: [], after: [] };
  const comparable = matched.after.length >= PROGRESS_MIN_GAMES;
  const before = comparable ? matched.before : games.filter((game) => !since || game.playedAt <= since);

  return {
    gamesSince: since && games.filter((game) => game.playedAt > since).length,
    gamesPerGroup: comparable ? matched.after.length : 0,
    measures: ids.map((id) => {
      const pick = (group: readonly MeasuredGame<Id>[]) => group.map((game) => game.tallies[id]).filter(({ total }) => total > 0);
      return {
        id,
        before: sum(pick(before)),
        after: comparable ? sum(pick(matched.after)) : null,
        verdict: comparable ? compareTallies(pick(before), pick(matched.after)) : null,
      };
    }),
  };
}

/** `since` : début de la première reprise terminée. */
export function computePressureProgress(games: readonly PressureGame[], since: Date | null): PressureProgress {
  return compareAround(games, since, MEASURES);
}
