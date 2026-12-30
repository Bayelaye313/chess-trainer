/**
 * L'échauffement aide-t-il les débuts de série ? Une série : des parties
 * séparées par moins d'une heure. Elle est « échauffée » si l'exercice (court
 * ou complet) a été fait juste avant sa première partie : rien à déclarer.
 *
 * Seules les séries depuis le premier échauffement sont comparées entre elles :
 * celles d'avant datent d'un autre niveau de jeu.
 */
import { compareTallies, type ProgressVerdict, type Tally } from "./pressure-progress";

const MINUTE = 60 * 1000;
export const SERIES_BREAK_MS = 60 * MINUTE;
export const WARM_UP_WINDOW_MS = 30 * MINUTE;
/** Le « début » d'une série. */
export const OPENING_GAMES = 2;
export const WARM_UP_MIN_SERIES = 10;

export interface ScoredGame {
  /** Début de la partie. */
  playedAt: Date;
  /** 1, 0,5 ou 0. */
  points: number;
}

export interface Score {
  points: number;
  games: number;
}

export interface WarmUpEffect {
  /** Sans échauffement : toutes les séries avant le premier, puis seulement celles jouées depuis. */
  cold: { series: number; opening: Score; later: Score };
  /** `null` : aucune série échauffée. */
  warm: { series: number; opening: Score } | null;
  /** Échauffées contre non échauffées ; `null` sous `WARM_UP_MIN_SERIES` séries de chaque. */
  verdict: ProgressVerdict | null;
}

/** De la plus ancienne à la plus récente. */
export function toSeries<Game extends { playedAt: Date }>(games: readonly Game[]): Game[][] {
  const series: Game[][] = [];
  let previous = -Infinity;
  for (const game of games.toSorted((a, b) => a.playedAt.getTime() - b.playedAt.getTime())) {
    const at = game.playedAt.getTime();
    if (at - previous > SERIES_BREAK_MS) series.push([]);
    series[series.length - 1].push(game);
    previous = at;
  }
  return series;
}

function score(games: readonly ScoredGame[]): Score {
  return { points: games.reduce((sum, { points }) => sum + points, 0), games: games.length };
}

const openingOf = (series: readonly ScoredGame[]) => series.slice(0, OPENING_GAMES);
/** Points perdus, un élément par série. */
const lostPoints = (all: readonly ScoredGame[][]) =>
  all.map((series): Tally => {
    const { points, games } = score(openingOf(series));
    return { bad: games - points, total: games };
  });

export function computeWarmUpEffect(games: readonly ScoredGame[], exercises: readonly Date[]): WarmUpEffect {
  const series = toSeries(games);
  const isWarm = ([first]: readonly ScoredGame[]) =>
    exercises.some((at) => {
      const delay = first.playedAt.getTime() - at.getTime();
      return delay >= 0 && delay <= WARM_UP_WINDOW_MS;
    });
  const warm = series.filter(isWarm);
  const start = series.findIndex(isWarm);
  const cold = series.slice(Math.max(0, start)).filter((one) => !isWarm(one));

  return {
    cold: { series: cold.length, opening: score(cold.flatMap(openingOf)), later: score(cold.flatMap((one) => one.slice(OPENING_GAMES))) },
    warm: warm.length > 0 ? { series: warm.length, opening: score(warm.flatMap(openingOf)) } : null,
    verdict: Math.min(warm.length, cold.length) >= WARM_UP_MIN_SERIES ? compareTallies(lostPoints(cold), lostPoints(warm)) : null,
  };
}
