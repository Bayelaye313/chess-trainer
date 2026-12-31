/**
 * Choix de coup d'un bot DÉBUTANT, sous le plancher de `UCI_Elo` (1320).
 *
 * Le moteur note tous les coups légaux à pleine force (MultiPV) ; on tire
 * ensuite un coup comme le ferait un joueur de ce niveau :
 * - le plus souvent un coup correct, plus ou moins proche du meilleur
 *   (`temperature`) ;
 * - de temps en temps une vraie erreur (`mistakeRate`), bornée par
 *   `maxMistakeCp`, et choisie parmi les coups qu'un humain joue : prises,
 *   échecs et reprises avant les retraits et les promenades du roi.
 *
 * Fonctions pures : le hasard est injecté (`random`), donc testable.
 */
import { Chess, type Move } from "chess.js";
import { toMoverPov, type EngineLine } from "../analysis/types";

export interface WeakPlay {
  /** Dispersion des coups corrects, en centipions : plus haut = moins précis. */
  temperature: number;
  /** Probabilité de commettre une erreur sur un coup donné (0 à 1). */
  mistakeRate: number;
  /** Perte maximale d'une erreur, en centipions. */
  maxMistakeCp: number;
}

/** Perte à partir de laquelle un coup compte comme une erreur. */
const MISTAKE_MIN_CP = 100;
/** Au-delà, gagner « encore plus » ne change rien : sans borne, tout coup d'une position gagnée passerait pour une erreur. */
const SCORE_CAP = 1000;
/** Un mat garde un avantage sur un gain écrasant, pour que le bot sache conclure. */
const MATE_VALUE = 1200;
/** Prise évidente (pièce laissée en prise) : écart avec le deuxième coup, et part des erreurs conservée. */
const OBVIOUS_GAP_CP = 200;
const OBVIOUS_MISTAKE_FACTOR = 0.4;

const BACK_RANKS = { w: 1, b: -1 } as const;

/** Score borné, du point de vue du joueur au trait. */
export function moverScore(line: EngineLine, whiteToMove: boolean): number {
  if (line.mate !== null) {
    const mate = toMoverPov(line.mate, whiteToMove);
    return mate > 0 ? MATE_VALUE - Math.min(mate, 50) : -MATE_VALUE + Math.min(-mate, 50);
  }
  return Math.max(-SCORE_CAP, Math.min(SCORE_CAP, toMoverPov(line.cp ?? 0, whiteToMove)));
}

/** À quel point un débutant PENSE à ce coup, indépendamment de sa valeur. */
export function plausibility(move: Move, recaptureSquare: string | null): number {
  let weight = 1;
  if (move.captured) weight *= move.to === recaptureSquare ? 4 : 2;
  if (move.san.includes("+")) weight *= 1.5;
  if (move.promotion) weight *= move.promotion === "q" ? 2 : 0.05;
  if (!move.captured && move.piece !== "p") {
    const forward = (Number(move.to[1]) - Number(move.from[1])) * BACK_RANKS[move.color];
    if (forward < 0) weight *= 0.5;
  }
  if (move.piece === "k" && !move.isKingsideCastle() && !move.isQueensideCastle()) weight *= 0.4;
  return weight;
}

function weightedPick<T>(items: readonly T[], weight: (item: T) => number, random: () => number): T {
  const weights = items.map(weight);
  let roll = random() * weights.reduce((sum, value) => sum + value, 0);
  for (let i = 0; i < items.length; i += 1) {
    roll -= weights[i];
    if (roll < 0) return items[i];
  }
  return items[items.length - 1];
}

/**
 * Coup UCI joué par le bot dans `fen`, `null` sans ligne exploitable.
 * `lines` : idéalement tous les coups légaux, notés du point de vue des Blancs.
 */
export function chooseWeakMove(
  fen: string,
  lines: readonly EngineLine[],
  play: WeakPlay,
  recaptureSquare: string | null = null,
  random: () => number = Math.random,
): string | null {
  const chess = new Chess(fen);
  const whiteToMove = chess.turn() === "w";
  const legal = new Map(chess.moves({ verbose: true }).map((move) => [move.lan, move]));

  const scored = lines.flatMap((line) => {
    const move = legal.get(line.uci);
    return move ? [{ move, score: moverScore(line, whiteToMove) }] : [];
  });
  if (scored.length === 0) return null;
  scored.sort((a, b) => b.score - a.score);

  const best = scored[0].score;
  const candidates = scored.map(({ move, score }) => ({ uci: move.lan, loss: best - score, plausible: plausibility(move, recaptureSquare) }));
  const correct = candidates.filter((candidate) => candidate.loss < MISTAKE_MIN_CP);
  const mistakes = candidates.filter((candidate) => candidate.loss >= MISTAKE_MIN_CP && candidate.loss <= play.maxMistakeCp);

  const obvious = scored[0].move.captured !== undefined && scored.length > 1 && best - scored[1].score >= OBVIOUS_GAP_CP;
  const mistakeRate = play.mistakeRate * (obvious ? OBVIOUS_MISTAKE_FACTOR : 1);

  const pool = mistakes.length > 0 && random() < mistakeRate ? mistakes : correct;
  // Une erreur légère reste plus fréquente qu'une énorme ; un coup correct suit `temperature`.
  const spread = pool === mistakes ? play.maxMistakeCp / 2 : play.temperature;
  return weightedPick(pool, ({ loss, plausible }) => plausible * Math.exp(-loss / spread), random).uci;
}
