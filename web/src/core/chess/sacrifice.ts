import { Chess, type Color, type Move, type PieceSymbol, type Square } from "chess.js";
import { MINOR_PIECE_VALUE, recaptureValueOf, valueOf } from "./pieces";

/** Matériel cédé (en pions) à partir duquel on parle de sacrifice : la qualité (tour contre pièce mineure) ou plus. */
const MIN_OFFER = 2;

/** Rang d'une case dans l'ordre où chess.js génère les coups : a8, b8… h1. */
const scanRank = (square: Square) => (8 - Number(square[1])) * 8 + square.charCodeAt(0);

/**
 * Prises légales du camp au trait sur les `squares` (occupées par l'autre camp),
 * dans l'ordre de chess.js. Générer tous les coups de la position pour n'en
 * garder que ceux-là coûtait jusqu'à 300 ms par sacrifice jugé.
 */
function capturesOn(board: Chess, squares: readonly Square[]): Move[] {
  const from = new Set(squares.flatMap((square) => board.attackers(square, board.turn())));
  return [...from]
    .sort((a, b) => scanRank(a) - scanRank(b))
    .flatMap((square) => board.moves({ verbose: true, square }))
    .filter((reply) => reply.captured && squares.includes(reply.to));
}

/**
 * Ce que le camp au trait gagne en prenant sur `square`, l'échange étant joué
 * jusqu'au bout (chacun reprend avec sa pièce la moins chère et s'arrête quand
 * il y perd). Coups LÉGAUX seulement : une pièce clouée ne prend rien.
 */
export function exchangeGain(board: Chess, square: Square): number {
  const captures = capturesOn(board, [square]);
  if (captures.length === 0) return 0;
  const cheapest = captures.reduce((a, b) => (recaptureValueOf({ type: b.piece }) < recaptureValueOf({ type: a.piece }) ? b : a));
  const taken = valueOf({ type: cheapest.captured! });
  board.move(cheapest);
  const gain = taken - exchangeGain(board, square);
  board.undo();
  return Math.max(0, gain);
}

export interface SacrificedPiece {
  square: Square;
  piece: PieceSymbol;
  /** C'est la pièce jouée ; sinon, une autre pièce laissée en prise. */
  hasMoved: boolean;
}

interface Hanging {
  square: Square;
  /** Matériel que l'adversaire y gagne, en pions. */
  gain: number;
}

/** La pièce de `color` (cavalier ou plus) dont la prise rapporte le plus à l'adversaire, au trait. */
function mostHanging(board: Chess, color: Color): Hanging | null {
  let worst: Hanging | null = null;
  const pieces = board
    .board()
    .flat()
    .flatMap((piece) => (piece && piece.color === color && valueOf(piece) >= MINOR_PIECE_VALUE ? [piece.square] : []));
  for (const square of new Set(capturesOn(board, pieces).map((reply) => reply.to))) {
    const gain = exchangeGain(board, square);
    if (gain > 0 && (!worst || gain > worst.gain)) worst = { square, gain };
  }
  return worst;
}

/** Ce que `move` cède vraiment : la pièce la plus en prise après lui, moins ce qu'il a capturé. */
function offer(after: Chess, move: Move): Hanging | null {
  const hanging = mostHanging(after, move.color);
  if (!hanging) return null;
  // Un pion promu puis repris n'a coûté qu'un pion.
  if (move.promotion && hanging.square === move.to) return null;
  const net = hanging.gain - (move.captured ? valueOf({ type: move.captured }) : 0);
  return net >= MIN_OFFER ? { square: hanging.square, gain: net } : null;
}

/** L'adversaire prend, et nous reprenons presque autant ailleurs dès le coup suivant : un échange, pas un don. */
function isPaidBack(after: Chess, { square, gain }: Hanging, color: Color): boolean {
  const captures = capturesOn(after, [square]);
  const cheapest = captures.reduce((a, b) => (recaptureValueOf({ type: b.piece }) < recaptureValueOf({ type: a.piece }) ? b : a));
  after.move(cheapest);
  const answer = mostHanging(after, color === "w" ? "b" : "w");
  after.undo();
  return answer !== null && gain - answer.gain < MIN_OFFER;
}

/** Un autre coup gardait tout le matériel : la pièce est donnée exprès, pas perdue d'avance. */
function hadSafeMove(before: Chess, played: Move): boolean {
  return before.moves({ verbose: true }).some((other) => other.lan !== played.lan && offer(new Chess(other.after), other) === null);
}

/**
 * Vrai sacrifice : après le coup, l'adversaire peut gagner au moins la qualité.
 * La pièce offerte n'est pas forcément celle qui bouge : laisser une tour en
 * prise pour attaquer le roi est un sacrifice autant que d'en jeter une.
 *
 * Ne comptent pas (`null`) : l'échange (défendu, ou rendu ailleurs au coup
 * suivant), la pièce de toute façon perdue, le pion promu aussitôt repris.
 */
export function sacrificedPiece(before: Chess, move: Move): SacrificedPiece | null {
  if (move.piece === "k" && before.inCheck()) return null;
  const after = new Chess(move.after);
  const given = offer(after, move);
  if (given === null || isPaidBack(after, given, move.color) || !hadSafeMove(before, move)) return null;
  return { square: given.square, piece: after.get(given.square)!.type, hasMoved: given.square === move.to };
}

export function isSacrifice(before: Chess, move: Move): boolean {
  return sacrificedPiece(before, move) !== null;
}

/** Le coup prend simplement du matériel laissé en prise : utile, mais tout le monde le voit. */
export function isFreeCapture(move: Move): boolean {
  if (!move.captured) return false;
  return valueOf({ type: move.captured }) - exchangeGain(new Chess(move.after), move.to) >= MIN_OFFER;
}

/**
 * Perte (points de probabilité de gain) sous laquelle un coup qui n'est pas le
 * premier choix du moteur reste éligible : quasi ex æquo avec le sommet, pas
 * seulement « pas mauvais ».
 */
export const BRILLIANT_NEAR_BEST_MAX_LOSS = 0.5;

/** Sous l'égalité après le coup, on ne célèbre pas un sacrifice : la position reste mauvaise. */
export const BRILLIANT_MIN_WIN_PERCENT_AFTER = 50;

/**
 * Au-delà, l'autre coup gagnait déjà tout seul (environ +8) : le sacrifice
 * n'apporte rien. Même réserve que Chess.com (« you should not be completely
 * winning even if you hadn't found the move »).
 */
export const BRILLIANT_MAX_ALTERNATIVE_WIN = 95;

export interface BrilliantInput {
  /** Le coup joué est le premier choix du moteur. */
  foundBest: boolean;
  /** Perte de probabilité de gain (%), `null` si non mesurée. */
  winPercentLoss: number | null;
  /** Probabilité de gain (%) après le coup, POV du joueur ; `null` si non mesurée. */
  winPercentAfter: number | null;
  /** Probabilité de gain (%) du second choix ; `null` si le moteur n'en a pas donné. */
  secondBestWinPercent: number | null;
}

/**
 * Brillant ou Critique ? Deux questions différentes :
 *  - Critique (`classify.ts`) : « était-ce le SEUL coup ? » Les autres perdaient.
 *  - Brillant : « as-tu osé DONNER du matériel, et avais-tu raison ? »
 *
 * Un coup peut être les deux ; Brillant l'emporte alors, `evaluate-move.ts`
 * posant cette question en dernier.
 */
export function isBrilliantSacrifice(
  { foundBest, winPercentLoss, winPercentAfter, secondBestWinPercent }: BrilliantInput,
  before: Chess,
  move: Move,
): boolean {
  const nearBest = foundBest || (winPercentLoss !== null && winPercentLoss <= BRILLIANT_NEAR_BEST_MAX_LOSS);
  if (!nearBest) return false;
  if (winPercentAfter === null || winPercentAfter < BRILLIANT_MIN_WIN_PERCENT_AFTER) return false;
  if (secondBestWinPercent !== null && secondBestWinPercent >= BRILLIANT_MAX_ALTERNATIVE_WIN) return false;
  return isSacrifice(before, move);
}
