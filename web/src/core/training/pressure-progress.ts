/**
 * L'entraînement « Termine ta partie » change-t-il quelque chose dans les
 * vraies parties ? Compare les parties jouées avant et depuis la première
 * reprise.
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

export interface PressureGame {
  playedAt: Date;
  /** « Blitz », « Rapide »… */
  speed: string;
  /** Pour chaque mesure, ce que cette partie y apporte (`total` 0 : rien). */
  tallies: Record<PressureMeasureId, Tally>;
}

/** `rare` : trop peu de cas pour qu'un écart veuille dire quelque chose. */
export type ProgressVerdict = "better" | "worse" | "unclear" | "rare";

export interface PressureMeasure {
  id: PressureMeasureId;
  before: Tally;
  /** `null` tant que la comparaison n'est pas possible. */
  after: Tally | null;
  verdict: ProgressVerdict | null;
}

export interface PressureProgress {
  /** Parties jouées depuis la première reprise ; `null` sans reprise. */
  gamesSince: number | null;
  /** Taille de chaque groupe ; 0 : seul le point de départ est affiché. */
  gamesPerGroup: number;
  measures: PressureMeasure[];
}

export const PROGRESS_MIN_GAMES = 20;
const MIN_BAD = 10;
const MIN_TOTAL = 10;
/** 95 % pour l'ENSEMBLE des trois mesures (Bonferroni). */
const SIGNIFICANT_Z = 2.39;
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
function matchAround(games: readonly PressureGame[], since: Date): { before: PressureGame[]; after: PressureGame[] } {
  const before: PressureGame[] = [];
  const after: PressureGame[] = [];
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

/** `since` : début de la première reprise terminée. */
export function computePressureProgress(games: readonly PressureGame[], since: Date | null): PressureProgress {
  const matched = since ? matchAround(games, since) : { before: [], after: [] };
  const comparable = matched.after.length >= PROGRESS_MIN_GAMES;
  const before = comparable ? matched.before : games.filter((game) => !since || game.playedAt <= since);

  return {
    gamesSince: since && games.filter((game) => game.playedAt > since).length,
    gamesPerGroup: comparable ? matched.after.length : 0,
    measures: MEASURES.map((id) => {
      const pick = (group: readonly PressureGame[]) => group.map((game) => game.tallies[id]).filter(({ total }) => total > 0);
      return {
        id,
        before: sum(pick(before)),
        after: comparable ? sum(pick(matched.after)) : null,
        verdict: comparable ? compareTallies(pick(before), pick(matched.after)) : null,
      };
    }),
  };
}
