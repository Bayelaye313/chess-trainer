/**
 * « Finis-tu tes parties ? » : les points marqués dans les parties qui passent
 * le 40e coup, comparés à ce que la position promettait à ce moment-là.
 *
 * Vérifié sur 131 parties : au 31e coup la promesse est juste (0,64 point prévu
 * par partie, 0,63 marqué). Un écart au 41e vient donc de la suite de la partie.
 */
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { compareMeans, type MeanVerdict } from "./opening-time-progress";
import { matchAround, PROGRESS_MIN_GAMES } from "./pressure-progress";

/** Premier demi-coup après le 40e coup de chacun. */
export const LATE_FROM_PLY = 81;
/** 95 % : une seule comparaison est affichée. */
const CERTAIN_Z = 1.96;

export interface LateGame {
  playedAt: Date;
  /** « Blitz », « Rapide »… */
  speed: string;
  /** Points de partie, de 0 à 1. */
  promised: number;
  scored: number;
}

/** Moyennes par partie. */
export interface LateScore {
  games: number;
  promised: number;
  scored: number;
}

export interface LatePoints {
  /** Parties longues depuis le premier sprint ; `null` sans sprint. */
  gamesSince: number | null;
  /** Taille de chaque groupe ; 0 : seul le point de départ est affiché. */
  gamesPerGroup: number;
  before: LateScore;
  after: LateScore | null;
  verdict: MeanVerdict | null;
  /** Dans le groupe le plus récent, les points perdus dépassent ce que le hasard explique. */
  isLeaking: boolean;
}

interface LatePly {
  ply: number;
  cpBefore: number | null;
  mateBefore: number | null;
}

/** Ce que la position promet au joueur au 41e coup ; `null` si la partie s'est arrêtée avant. Tous les coups, dans l'ordre. */
export function promisedPoints(plies: readonly LatePly[], playerColor: "w" | "b"): number | null {
  const at = plies.find(({ ply, cpBefore, mateBefore }) => ply >= LATE_FROM_PLY && (cpBefore !== null || mateBefore !== null));
  return at ? winPercentFromWhitePov(at.cpBefore, at.mateBefore, playerColor === "w") / 100 : null;
}

const mean = (values: readonly number[]) => (values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length);
/** Points promis et pas marqués : moins, c'est mieux. */
const lost = (games: readonly LateGame[]) => games.map(({ promised, scored }) => promised - scored);
const scoreOf = (games: readonly LateGame[]): LateScore => ({ games: games.length, promised: mean(games.map(({ promised }) => promised)), scored: mean(games.map(({ scored }) => scored)) });

/** Les dernières parties longues qui disent si le sprint a sa place dans la séance. */
const LATELY = 80;

function isLeaking(games: readonly LateGame[]): boolean {
  if (games.length < PROGRESS_MIN_GAMES) return false;
  const gaps = lost(games);
  const gap = mean(gaps);
  const spread = Math.sqrt(gaps.reduce((sum, value) => sum + (value - gap) ** 2, 0) / (gaps.length - 1) / gaps.length);
  return gap > CERTAIN_Z * spread;
}

/** Sur les dernières parties longues, sprints commencés ou non : couper le groupe en deux ferait hésiter la réponse. */
export function isLeakingLately(games: readonly LateGame[]): boolean {
  return isLeaking(games.toSorted((a, b) => b.playedAt.getTime() - a.playedAt.getTime()).slice(0, LATELY));
}

/** `since` : premier sprint. */
export function computeLatePoints(games: readonly LateGame[], since: Date | null): LatePoints {
  const matched = since ? matchAround(games, since) : { before: [], after: [] };
  const comparable = matched.after.length >= PROGRESS_MIN_GAMES;
  const before = comparable ? matched.before : games.filter((game) => !since || game.playedAt <= since);
  return {
    gamesSince: since && games.filter((game) => game.playedAt > since).length,
    gamesPerGroup: comparable ? matched.after.length : 0,
    before: scoreOf(before),
    after: comparable ? scoreOf(matched.after) : null,
    verdict: comparable ? compareMeans(lost(before), lost(matched.after), CERTAIN_Z) : null,
    isLeaking: isLeaking(comparable ? matched.after : before),
  };
}
