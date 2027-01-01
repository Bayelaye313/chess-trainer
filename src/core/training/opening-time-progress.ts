/**
 * « Décide vite » change-t-il les vraies parties ? Deux mesures, toujours
 * ensemble : le retard au 15e coup, et ce que valent ces 15 coups. Jouer plus
 * vite mais moins bien ne serait pas un progrès.
 */
import { matchAround, PROGRESS_MIN_GAMES, SIGNIFICANT_Z } from "./pressure-progress";

export interface OpeningGame {
  playedAt: Date;
  timeControl: string;
  /** Secondes de retard sur l'adversaire au 15e coup. */
  lag: number;
  /** Chances de gain perdues par coup, en points ; `null` sans analyse. */
  loss: number | null;
}

/** Moins, c'est mieux, pour les deux mesures. */
export type MeanVerdict = "better" | "worse" | "unclear";

export interface MeanMeasure {
  before: number | null;
  /** `null` tant que la comparaison n'est pas possible. */
  after: number | null;
  verdict: MeanVerdict | null;
}

export interface OpeningTimeProgress {
  /** Cadence la plus jouée, la seule comparée. */
  timeControl: string;
  /** Parties mesurées depuis le premier exercice ; `null` sans exercice. */
  gamesSince: number | null;
  /** Taille de chaque groupe ; 0 : seul le point de départ est affiché. */
  gamesPerGroup: number;
  lag: MeanMeasure;
  loss: MeanMeasure;
}

const mean = (values: readonly number[]) => (values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length);

/** `significantZ` dépend du nombre de comparaisons affichées ensemble. */
export function compareMeans(before: readonly number[], after: readonly number[], significantZ = SIGNIFICANT_Z): MeanVerdict | null {
  if (Math.min(before.length, after.length) < PROGRESS_MIN_GAMES) return null;
  const [a, b] = [mean(before)!, mean(after)!];
  const variance = (values: readonly number[], center: number) => values.reduce((sum, value) => sum + (value - center) ** 2, 0) / (values.length - 1) / values.length;
  const spread = Math.sqrt(variance(before, a) + variance(after, b));
  if (spread === 0 || Math.abs(b - a) / spread < significantZ) return "unclear";
  return b < a ? "better" : "worse";
}

/** `since` : premier essai à l'exercice. `null` : aucune partie mesurable. */
export function computeOpeningTimeProgress(games: readonly OpeningGame[], since: Date | null): OpeningTimeProgress | null {
  const [main] = [...Map.groupBy(games, ({ timeControl }) => timeControl)].toSorted(([, a], [, b]) => b.length - a.length);
  if (!main) return null;
  const [timeControl, played] = main;

  const matched = since ? matchAround(played.map((game) => ({ ...game, speed: timeControl })), since) : { before: [], after: [] };
  const comparable = matched.after.length >= PROGRESS_MIN_GAMES;
  const before = comparable ? matched.before : played.filter((game) => !since || game.playedAt <= since);
  const measure = (pick: (game: OpeningGame) => number | null): MeanMeasure => {
    const values = (group: readonly OpeningGame[]) => group.map(pick).filter((value) => value !== null);
    const [a, b] = [values(before), comparable ? values(matched.after) : []];
    return { before: mean(a), after: mean(b), verdict: comparable ? compareMeans(a, b) : null };
  };

  return {
    timeControl,
    gamesSince: since && played.filter((game) => game.playedAt > since).length,
    gamesPerGroup: comparable ? matched.after.length : 0,
    lag: measure(({ lag }) => lag),
    loss: measure(({ loss }) => loss),
  };
}
