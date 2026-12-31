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
import { compareMeans, type MeanMeasure } from "./opening-time-progress";
import { compareTallies, matchAround, PROGRESS_MIN_GAMES, type Tally } from "./pressure-progress";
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

/** Une prise se lit dans le coup : inutile de chercher les pièces en prise, ce qui coûte cher. */
export function readSignal(fen: string, opponentSan: string): PositionSignal {
  if (opponentSan.includes("x")) return new Chess(fen).inCheck() ? "check" : "capture";
  return readPosition(fen, opponentSan).signal;
}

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

/** Les parties jouées avant et depuis le premier « Réfléchir ou jouer ? », à la même cadence. */
export interface ThinkingProgress {
  gamesSince: number;
  /** Taille de chaque groupe ; 0 : seul le point de départ est affiché. */
  gamesPerGroup: number;
  /** Secondes de longue réflexion par partie. */
  calm: MeanMeasure;
  /** Pour information : là, garder son temps n'est pas un défaut. */
  tense: MeanMeasure;
  /** Jouer plus vite ne doit pas coûter de grosses fautes. */
  faults: { before: Tally; after: Tally | null; verdict: ReturnType<typeof compareTallies> | null };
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
  calmFaults: { quick: Tally; long: Tally };
  /** `null` sans exercice. */
  progress: ThinkingProgress | null;
}

interface Think {
  byPlayer: boolean;
  seconds: number;
  isLong: boolean;
  isCalm: boolean;
  loss: number | null;
}
interface PlayedGame {
  playedAt: Date;
  thinks: readonly Think[];
}

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

const spent = (thinks: readonly Think[]) => thinks.reduce((sum, { seconds }) => sum + seconds, 0);
const longThinks = ({ thinks }: PlayedGame, byPlayer: boolean, isCalm: boolean) => thinks.filter((think) => think.isLong && think.byPlayer === byPlayer && think.isCalm === isCalm);
function tallyFaults(thinks: readonly Think[]): Tally {
  const judged = thinks.filter((think) => think.byPlayer && think.isCalm && think.loss !== null);
  return { bad: judged.filter(({ loss }) => loss! > BIG_LOSS).length, total: judged.length };
}
const addTallies = (tallies: readonly Tally[]): Tally => ({ bad: tallies.reduce((sum, { bad }) => sum + bad, 0), total: tallies.reduce((sum, { total }) => sum + total, 0) });

function computeProgress(played: readonly PlayedGame[], since: Date): ThinkingProgress {
  // Une seule cadence : un seul groupe pour `matchAround`.
  const matched = matchAround(played.map((game) => ({ ...game, speed: "" })), since);
  const comparable = matched.after.length >= PROGRESS_MIN_GAMES;
  const before = comparable ? matched.before : played.filter(({ playedAt }) => playedAt <= since);
  const after = comparable ? matched.after : null;

  const seconds = (isCalm: boolean): MeanMeasure => {
    const values = (group: readonly PlayedGame[]) => group.map((game) => spent(longThinks(game, true, isCalm)));
    return { before: before.length > 0 ? mean(values(before)) : null, after: after && mean(values(after)), verdict: after && compareMeans(values(before), values(after)) };
  };
  const faults = (group: readonly PlayedGame[]) => group.map(({ thinks }) => tallyFaults(thinks)).filter(({ total }) => total > 0);
  return {
    gamesSince: played.filter(({ playedAt }) => playedAt > since).length,
    gamesPerGroup: after?.length ?? 0,
    calm: seconds(true),
    tense: seconds(false),
    faults: { before: addTallies(faults(before)), after: after && addTallies(faults(after)), verdict: after && compareTallies(faults(before), faults(after)) },
  };
}

/** Coups 6 à 15, à la cadence la plus jouée. `since` : premier exercice. `null` : trop peu de parties avec une pendule. */
export function computeThinkingTime(games: readonly { playedAt: Date; timeControl: string | null; moves: readonly TimedMove[] }[], since: Date | null): ThinkingTime | null {
  const timed = games.filter((game) => openingLag(game) !== null && parseTimeControl(game.timeControl) !== null);
  const [main] = [...Map.groupBy(timed, ({ timeControl }) => timeControl!)].toSorted(([, a], [, b]) => b.length - a.length);
  if (!main || main[1].length < THINKING_MIN_GAMES) return null;

  const [timeControl, played] = main;
  const { baseSeconds } = parseTimeControl(timeControl)!;
  const [longSeconds, quickSeconds] = [baseSeconds * LONG_THINK_SHARE, baseSeconds * QUICK_SHARE];

  const read = played.map(({ playedAt, moves }): PlayedGame => ({
    playedAt,
    thinks: moves.slice(FIRST_PLY - 1, OPENING_PLIES).flatMap((move, index): Think[] => {
      const seconds = move.thinkSeconds!;
      const isLong = seconds > longSeconds;
      // Lire une position coûte cher : de l'adversaire, seules les longues réflexions servent.
      if (!isLong && !move.byPlayer) return [];
      return [{ byPlayer: move.byPlayer, seconds, isLong, loss: winLoss(move, move.side), isCalm: readSignal(move.fenBefore, moves[FIRST_PLY - 2 + index].san) === "calm" }];
    }),
  }));

  const average = (byPlayer: boolean, isCalm: boolean): LongThinks => {
    const all = read.map((game) => longThinks(game, byPlayer, isCalm));
    return { count: mean(all.map((thinks) => thinks.length)), seconds: mean(all.map(spent)) };
  };
  const gaps = read.map((game) => spent(longThinks(game, true, true)) - spent(longThinks(game, false, true)));
  const gap = mean(gaps);
  const spread = Math.sqrt(gaps.reduce((sum, value) => sum + (value - gap) ** 2, 0) / (gaps.length - 1) / gaps.length);
  const thinks = read.flatMap((game) => game.thinks);

  return {
    timeControl,
    games: played.length,
    longSeconds,
    quickSeconds,
    calm: { player: average(true, true), opponent: average(false, true) },
    tense: { player: average(true, false), opponent: average(false, false) },
    isSlowerWhenCalm: gap > CERTAIN_Z * spread,
    calmFaults: { quick: tallyFaults(thinks.filter(({ seconds }) => seconds < quickSeconds)), long: tallyFaults(thinks.filter(({ isLong }) => isLong)) },
    progress: since && computeProgress(read, since),
  };
}
