import type { GameResult } from "../chess/types";

/**
 * Estimation de performance Elo d'UNE partie contre un bot local (Sparring
 * Humain Local, `client/features/play`), présentée comme telle à l'écran avec
 * sa marge : une partie isolée ne donne pas un classement.
 *
 * On cherche le niveau le plus vraisemblable au vu de trois indices :
 * 1. la précision, traduite en Elo par `ACCURACY_CURVE` (mesurée, voir plus
 *    bas) — d'autant plus fiable que la partie est longue ;
 * 2. le résultat, par la formule Elo classique : perdre contre bien plus fort
 *    n'apprend presque rien, perdre contre plus faible fait nettement baisser ;
 * 3. un a priori large, qui évite les extrêmes sur une partie de cinq coups.
 *
 * Par définition d'une performance, une défaite ne vaut jamais plus que le
 * niveau du vainqueur, ni une victoire moins que celui du vaincu.
 *
 * L'ancienne formule AJOUTAIT la précision au niveau du bot : une défaite à
 * 90 % contre Stockfish (3200) valait 3580.
 */

/**
 * Précision (`computeAccuracy`) moyenne par niveau Lichess, mesurée par
 * `scripts/measure-bot-levels.mts precision` (24 mesures par niveau : 83,0 ·
 * 83,2 · 85,3 · 86,5 · 87,7 · 88,3, à ± 0,5 à 1,8 près) puis lissée dans cette
 * marge. À remesurer si les poids de `computeAccuracy` changent.
 */
const ACCURACY_CURVE: readonly (readonly [accuracy: number, elo: number])[] = [
  [82.7, 600],
  [84, 850],
  [85.2, 1150],
  [86.4, 1500],
  [87.7, 2000],
  [88.3, 2300],
];

/**
 * Écart-type (en Elo) de l'indice « précision » sur une partie de
 * `REFERENCE_MOVES` coups : dispersion mesurée (2,2 à 5 points) rapportée à la
 * pente de la courbe. Très large, parce que la précision d'UNE partie dit peu.
 */
const ACCURACY_SD = 950;
const REFERENCE_MOVES = 42;

const PRIOR_ELO = 1300;
const PRIOR_SD = 600;

const MIN_ELO = 400;
const MAX_ELO = 2800;
const STEP = 10;

export interface PerformanceInput {
  /** Force du bot affronté (`BotProfile.nominalElo`). */
  botElo: number;
  /** `null` si aucun coup du joueur n'a été analysé. */
  accuracy: number | null;
  /** Nombre de coups du joueur analysés. */
  moveCount: number;
  result: GameResult | null;
  playerColor: "w" | "b";
}

export interface PerformanceEstimate {
  elo: number;
  /** Incertitude (un écart-type), arrondie à 50 près. */
  margin: number;
}

/** Elo correspondant à une précision, interpolé entre les points mesurés et prolongé au-delà. */
export function eloFromAccuracy(accuracy: number): number {
  const last = ACCURACY_CURVE.length - 1;
  let i = 1;
  while (i < last && accuracy > ACCURACY_CURVE[i][0]) i += 1;
  const [x0, y0] = ACCURACY_CURVE[i - 1];
  const [x1, y1] = ACCURACY_CURVE[i];
  const elo = y0 + ((accuracy - x0) / (x1 - x0)) * (y1 - y0);
  return Math.max(MIN_ELO, Math.min(MAX_ELO, elo));
}

/** Score attendu (0 à 1) d'un joueur `elo` contre `opponent`. */
function expectedScore(elo: number, opponent: number): number {
  return 1 / (1 + 10 ** ((opponent - elo) / 400));
}

export function estimatePerformance({ botElo, accuracy, moveCount, result, playerColor }: PerformanceInput): PerformanceEstimate | null {
  // Rien n'a été joué : aucun chiffre à annoncer.
  if (accuracy === null || moveCount === 0) return null;

  const accuracyElo = eloFromAccuracy(accuracy);
  const accuracySd = ACCURACY_SD * Math.sqrt(REFERENCE_MOVES / moveCount);
  const score = result === null ? null : result === "1/2-1/2" ? 0.5 : (result === "1-0") === (playerColor === "w") ? 1 : 0;

  let total = 0;
  let mean = 0;
  let square = 0;
  for (let elo = MIN_ELO; elo <= MAX_ELO; elo += STEP) {
    let logWeight = -((elo - accuracyElo) ** 2) / (2 * accuracySd ** 2) - (elo - PRIOR_ELO) ** 2 / (2 * PRIOR_SD ** 2);
    if (score !== null) {
      const expected = expectedScore(elo, botElo);
      logWeight += score * Math.log(expected) + (1 - score) * Math.log(1 - expected);
    }
    const weight = Math.exp(logWeight);
    total += weight;
    mean += weight * elo;
    square += weight * elo * elo;
  }
  mean /= total;
  const bounded = score === 0 ? Math.min(mean, botElo) : score === 1 ? Math.max(mean, botElo) : mean;
  return {
    elo: Math.round(bounded / 10) * 10,
    margin: Math.max(50, Math.round(Math.sqrt(square / total - mean ** 2) / 50) * 50),
  };
}
