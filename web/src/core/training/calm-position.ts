/**
 * « Réfléchir ou jouer ? » : une position est CALME quand rien n'y demande de
 * réponse précise, et cela se voit sans moteur. L'adversaire n'a rien pris, il
 * n'y a pas d'échec, aucune pièce n'est en prise.
 *
 * Vérifié au moteur (profondeur 12) sur 2 877 positions des coups 6 à 15 : au
 * moins trois coups se valaient dans 90 % des positions calmes, contre une
 * moitié environ des autres.
 */
import { Chess, type Color, type PieceSymbol, type Square } from "chess.js";
import { parseTimeControl } from "@/core/chess/move-times";
import { openingLag, OPENING_PLIES } from "./opening-time";
import { LONG_THINK_SHARE, winLoss } from "./quick-decision";

/** Ce qui saute aux yeux ; le premier qui s'applique. */
export type PositionSignal = "check" | "capture" | "both_hanging" | "mine_hanging" | "theirs_hanging" | "calm";

export interface HangingPiece {
  square: Square;
  type: PieceSymbol;
}

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 };

/** Pièces de `color` attaquées par moins cher qu'elles, ou attaquées sans défenseur. */
function hangingPieces(chess: Chess, color: Color): HangingPiece[] {
  const enemy = color === "w" ? "b" : "w";
  const isHanging = (square: Square, type: PieceSymbol) => {
    const attackers = chess.attackers(square, enemy);
    if (attackers.length === 0) return false;
    return !chess.isAttacked(square, color) || Math.min(...attackers.map((from) => VALUE[chess.get(from)!.type])) < VALUE[type];
  };
  return chess.board().flat().flatMap((piece) => (piece && piece.color === color && piece.type !== "k" && isHanging(piece.square, piece.type) ? [{ square: piece.square, type: piece.type }] : []));
}

export interface PositionReading {
  signal: PositionSignal;
  /** Pièces en prise du camp au trait, puis de l'autre. */
  mine: HangingPiece[];
  theirs: HangingPiece[];
}

/** `fen` : le joueur au trait ; `opponentSan` : le coup qui vient d'être joué. */
export function readPosition(fen: string, opponentSan: string): PositionReading {
  const chess = new Chess(fen);
  const [mine, theirs] = [hangingPieces(chess, chess.turn()), hangingPieces(chess, chess.turn() === "w" ? "b" : "w")];
  const hanging = mine.length > 0 ? (theirs.length > 0 ? "both_hanging" : "mine_hanging") : theirs.length > 0 ? "theirs_hanging" : "calm";
  return { signal: chess.inCheck() ? "check" : opponentSan.includes("x") ? "capture" : hanging, mine, theirs };
}

export const readSignal = (fen: string, opponentSan: string): PositionSignal => readPosition(fen, opponentSan).signal;

/** Avant le 6e coup, le joueur récite encore son ouverture. */
const FIRST_PLY = 11;
export const THINKING_MIN_GAMES = 20;
/** Moitié d'une longue réflexion : 5 s en 5 minutes. */
const QUICK_SHARE = LONG_THINK_SHARE / 2;
/** Chances de gain perdues, en points : une vraie faute, pas une nuance. */
const BIG_LOSS = 10;
const CERTAIN_Z = 1.96;

export interface TimedMove {
  ply: number;
  side: "w" | "b";
  byPlayer: boolean;
  san: string;
  fenBefore: string;
  thinkSeconds: number | null;
  cpBefore: number | null;
  mateBefore: number | null;
  cpAfter: number | null;
  mateAfter: number | null;
}

/** Longues réflexions d'un camp, par partie. */
export interface LongThinks {
  count: number;
  seconds: number;
}
export interface Faults {
  bad: number;
  total: number;
}

export interface ThinkingTime {
  timeControl: string;
  games: number;
  /** Au-delà, une réflexion est longue. */
  longSeconds: number;
  quickSeconds: number;
  calm: { player: LongThinks; opponent: LongThinks };
  tense: { player: LongThinks; opponent: LongThinks };
  /** Le joueur passe plus de temps que ses adversaires dans le calme, au-delà du hasard. */
  isSlowerWhenCalm: boolean;
  /** Fautes du joueur dans les positions calmes, selon le temps pris. */
  calmFaults: { quick: Faults; long: Faults };
}

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** Coups 6 à 15, à la cadence la plus jouée. `null` : trop peu de parties avec une pendule. */
export function computeThinkingTime(games: readonly { timeControl: string | null; moves: readonly TimedMove[] }[]): ThinkingTime | null {
  const timed = games.filter((game) => openingLag(game) !== null && parseTimeControl(game.timeControl) !== null);
  const [main] = [...Map.groupBy(timed, ({ timeControl }) => timeControl!)].toSorted(([, a], [, b]) => b.length - a.length);
  if (!main || main[1].length < THINKING_MIN_GAMES) return null;

  const [timeControl, played] = main;
  const { baseSeconds } = parseTimeControl(timeControl)!;
  const [longSeconds, quickSeconds] = [baseSeconds * LONG_THINK_SHARE, baseSeconds * QUICK_SHARE];

  const perGame = played.map(({ moves }) =>
    moves.slice(FIRST_PLY - 1, OPENING_PLIES).flatMap((move, index) => {
      const seconds = move.thinkSeconds!;
      const isLong = seconds > longSeconds;
      const isQuick = seconds < quickSeconds;
      // Lire une position coûte cher : seulement celles qui servent.
      if (!isLong && !(isQuick && move.byPlayer)) return [];
      return [{ byPlayer: move.byPlayer, seconds, isLong, loss: winLoss(move, move.side), isCalm: readSignal(move.fenBefore, moves[FIRST_PLY - 2 + index].san) === "calm" }];
    }),
  );

  const longThinks = (byPlayer: boolean, isCalm: boolean) => perGame.map((thinks) => thinks.filter((think) => think.isLong && think.byPlayer === byPlayer && think.isCalm === isCalm));
  const spent = (thinks: readonly { seconds: number }[]) => thinks.reduce((sum, { seconds }) => sum + seconds, 0);
  const average = (byPlayer: boolean, isCalm: boolean): LongThinks => {
    const all = longThinks(byPlayer, isCalm);
    return { count: mean(all.map((thinks) => thinks.length)), seconds: mean(all.map(spent)) };
  };
  const theirs = longThinks(false, true).map(spent);
  const gaps = longThinks(true, true).map((thinks, index) => spent(thinks) - theirs[index]);
  const gap = mean(gaps);
  const spread = Math.sqrt(gaps.reduce((sum, value) => sum + (value - gap) ** 2, 0) / (gaps.length - 1) / gaps.length);

  const faults = (isLong: boolean): Faults => {
    const losses = perGame.flat().filter((think) => think.byPlayer && think.isCalm && think.isLong === isLong && think.loss !== null);
    return { bad: losses.filter(({ loss }) => loss! > BIG_LOSS).length, total: losses.length };
  };
  return {
    timeControl,
    games: played.length,
    longSeconds,
    quickSeconds,
    calm: { player: average(true, true), opponent: average(false, true) },
    tense: { player: average(true, false), opponent: average(false, false) },
    isSlowerWhenCalm: gap > CERTAIN_Z * spread,
    calmFaults: { quick: faults(false), long: faults(true) },
  };
}
