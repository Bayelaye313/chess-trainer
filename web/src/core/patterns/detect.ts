/**
 * Ce pattern est-il vraiment joué dans cette suite de coups ? Vérifie les
 * étiquettes de Lichess (données par un programme, parfois larges) et trouve
 * les patterns dans les parties de champions. Strict : dans le doute, non.
 */
import { Chess, type Color, type Move, type Square } from "chess.js";
import { attacksFrom, isPinned, isUndefended, sliderDirections } from "../chess/attacks";
import { analyseMate, describeShapePatterns, type MatePattern, type MateShape } from "../chess/mate-patterns";
import { valueOf } from "../chess/pieces";
import { directionBetween, fileOf, rankOf, squareAt } from "../chess/squares";

export interface PatternLine {
  fen: string;
  /** Coups en UCI, celui du joueur d'abord. */
  line: readonly string[];
}

interface Ply {
  move: Move;
  before: Chess;
  after: Chess;
  reply: Move | null;
}

/** Donné en texte, le coup serait cherché parmi tous les coups possibles : bien plus lent. */
const moveInput = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined });
const otherSide = (color: Color): Color => (color === "w" ? "b" : "w");
const isLongRange = (type: string) => sliderDirections(type) !== null;

/** Cibles qui comptent : le roi, une pièce plus chère, ou une pièce sans défenseur. */
function targets({ move, after }: Ply): Square[] {
  const enemy = otherSide(move.color);
  return attacksFrom(after, move.to).filter((square) => {
    const piece = after.get(square);
    if (!piece || piece.color !== enemy || piece.type === "p") return false;
    return piece.type === "k" || valueOf(piece) > valueOf({ type: move.piece }) || isUndefended(after, square, enemy);
  });
}

const forkBy = (type: string) => (ply: Ply) => {
  if (ply.move.piece !== type || ply.move.promotion || ply.after.isCheckmate() || targets(ply).length < 2) return false;
  // Une fourchette dont la pièce est simplement prise n'en est pas une.
  return ply.reply?.to !== ply.move.to;
};

function checkers(ply: Ply): Square[] {
  if (!ply.after.inCheck()) return [];
  const [king] = ply.after.findPiece({ type: "k", color: otherSide(ply.move.color) });
  return ply.after.attackers(king, ply.move.color);
}

/** Une pièce à longue portée, démasquée par ce coup, attaque une cible. */
function discovers({ move, before, after }: Ply): boolean {
  const enemy = otherSide(move.color);
  return after.board().flat().some((piece) => {
    if (!piece || piece.color !== move.color || piece.square === move.to || !isLongRange(piece.type)) return false;
    const seen = attacksFrom(before, piece.square);
    return attacksFrom(after, piece.square).some((square) => {
      const target = after.get(square);
      if (!target || target.color !== enemy || target.type === "p" || seen.includes(square)) return false;
      return target.type === "k" || valueOf(target) > valueOf(piece) || isUndefended(after, square, enemy);
    });
  });
}

function skewers(ply: Ply, next: Ply | undefined): boolean {
  const { move, after, reply } = ply;
  if (!isLongRange(move.piece) || !reply || !next || !next.move.captured) return false;
  const front = after.get(reply.from);
  if (!front || !attacksFrom(after, move.to).includes(reply.from) || next.move.from !== move.to) return false;
  const back = after.get(next.move.to);
  return (
    back?.color === front.color && (front.type === "k" || valueOf(front) > valueOf(back)) && back.type !== "p" &&
    directionBetween(move.to, reply.from)?.join() === directionBetween(move.to, next.move.to)?.join()
  );
}

const pinned = (board: Chess, square: Square) => {
  const piece = board.get(square);
  return piece !== undefined && piece.type !== "k" && piece.type !== "p" && isPinned(board, piece.color, square);
};

/** Le coup cloue une pièce, prend une pièce clouée, ou joue sur une case qu'elle ne défend plus. */
function usesPin({ move, before, after }: Ply): boolean {
  const enemy = otherSide(move.color);
  if (move.captured && pinned(before, move.to)) return true;
  if (isLongRange(move.piece) && attacksFrom(after, move.to).some((square) => after.get(square)?.color === enemy && pinned(after, square) && !pinned(before, square))) return true;
  return before.board().flat().some((piece) => piece?.color === enemy && pinned(before, piece.square) && attacksFrom(after, piece.square).includes(move.to));
}

const queenOffered = ({ move, reply }: Ply) => move.piece === "q" && reply?.to === move.to && reply.captured === "q" && valueOf({ type: move.captured ?? "p" }) <= 3;

/** Une pièce offerte, que le roi ou la dame vient prendre. */
const attracts = ({ move, reply }: Ply) =>
  reply !== null && reply.to === move.to && (reply.piece === "k" || reply.piece === "q") && valueOf({ type: move.piece }) > (move.captured ? valueOf({ type: move.captured }) : 0);

function greekGift(ply: Ply): boolean {
  const { move, after } = ply;
  const isWhite = move.color === "w";
  const [king] = ply.before.findPiece({ type: "k", color: otherSide(move.color) });
  return move.piece === "b" && move.captured === "p" && move.to === (isWhite ? "h7" : "h2") && king === (isWhite ? "g8" : "g1") && after.inCheck();
}

const has = (pattern: MatePattern) => (shape: MateShape) => describeShapePatterns(shape).includes(pattern);
const near = (a: Square, b: Square) => Math.max(Math.abs(fileOf(a) - fileOf(b)), Math.abs(rankOf(a) - rankOf(b)));
const aligned = (a: Square, b: Square) => fileOf(a) === fileOf(b) || rankOf(a) === rankOf(b);
/** Rangée comptée depuis le bord du camp maté : 0 = sa première rangée. */
const depth = (square: Square, loser: Color) => (loser === "w" ? rankOf(square) : 7 - rankOf(square));

/** Dame au contact, de face, et les deux cases en diagonale derrière le roi bouchées par ses pièces. */
function gueridon({ checkers, king, ownBlockers }: MateShape): boolean {
  const [checker] = checkers;
  if (checkers.length !== 1 || checker.type !== "q" || near(checker.square, king) !== 1 || !aligned(checker.square, king)) return false;
  const [df, dr] = [fileOf(king) - fileOf(checker.square), rankOf(king) - rankOf(checker.square)];
  const behind = df === 0 ? [squareAt(fileOf(king) - 1, rankOf(king) + dr), squareAt(fileOf(king) + 1, rankOf(king) + dr)] : [squareAt(fileOf(king) + df, rankOf(king) - 1), squareAt(fileOf(king) + df, rankOf(king) + 1)];
  return behind.every((square) => square !== null && ownBlockers.includes(square));
}

/** Dame au contact, en diagonale, et les deux seules cases qu'elle ne voit pas bouchées par les pièces du roi. */
function queueAronde({ checkers, king, ownBlockers }: MateShape): boolean {
  const [checker] = checkers;
  if (checkers.length !== 1 || checker.type !== "q" || near(checker.square, king) !== 1 || aligned(checker.square, king)) return false;
  const [df, dr] = [fileOf(king) - fileOf(checker.square), rankOf(king) - rankOf(checker.square)];
  return [squareAt(fileOf(king) + df, rankOf(king)), squareAt(fileOf(king), rankOf(king) + dr)].every((square) => square !== null && ownBlockers.includes(square));
}

/** Dame et tour au contact du roi, sur la même ligne, une case entre elles. */
const triangle = ({ king, checkers, winnerPieces: { q, r } }: MateShape) =>
  checkers.length === 1 && q.some((queen) => near(queen, king) === 1 && r.some((rook) => near(rook, king) === 1 && aligned(queen, rook) && near(queen, rook) === 2));

/** Tour au contact, de face, protégée par la dame à deux cases en diagonale. */
const killBox = ({ king, checkers, winnerPieces }: MateShape) =>
  checkers.length === 1 && checkers[0].type === "r" && near(checkers[0].square, king) === 1 &&
  winnerPieces.q.some((queen) => near(queen, checkers[0].square) === 2 && !aligned(queen, checkers[0].square) && near(queen, king) <= 3 && Math.abs(fileOf(queen) - fileOf(checkers[0].square)) === 2 && Math.abs(rankOf(queen) - rankOf(checkers[0].square)) === 2);

const balestra = ({ board, checkers, winnerPieces, adjacent, king }: MateShape) => {
  if (checkers.length !== 1 || checkers[0].type !== "b" || winnerPieces.q.length === 0) return false;
  const covered = new Set(winnerPieces.q.flatMap((queen) => attacksFrom(board, queen)));
  return near(king, winnerPieces.q[0]) > 1 && adjacent.filter(({ square, occupant }) => occupant !== "own" && covered.has(square)).length >= 2;
};

const cochons = ({ king, loser, winnerPieces: { r } }: MateShape) => depth(king, loser) === 0 && r.filter((rook) => depth(rook, loser) === 1).length === 2;

const coin = ({ inCorner, king, checkers, winnerPieces: { q, r } }: MateShape) =>
  inCorner && checkers.length === 1 && checkers[0].type === "n" && [...q, ...r].some((piece) => Math.abs(fileOf(piece) - fileOf(king)) === 1 || Math.abs(rankOf(piece) - rankOf(king)) === 1);

const MATES: Record<string, (shape: MateShape) => boolean> = {
  "mat-couloir": has("back_rank"), "mat-etouffe": has("smothered"), "mat-anastasia": has("anastasia"), "mat-arabe": has("arabian"), "mat-boden": has("boden"),
  "mat-crochet": has("hook"), "mat-epaulette": has("epaulette"), "mat-opera": has("opera"), "mat-morphy": has("morphy"), "mat-pillsbury": has("pillsbury"),
  "mat-deux-fous": has("double_bishop"), "mat-queue-aronde": queueAronde, "mat-vukovic": has("vukovic"),
  "mat-gueridon": gueridon, "mat-triangle": triangle, "mat-boite": killBox, "mat-balestra": balestra, "mat-cochons": cochons, "mat-coin": coin,
};

const TACTICS: Record<string, (ply: Ply, next: Ply | undefined) => boolean> = {
  "fourchette-cavalier": forkBy("n"),
  "fourchette-dame": forkBy("q"),
  "fourchette-pion": forkBy("p"),
  decouverte: discovers,
  "echec-double": (ply) => checkers(ply).length > 1,
  clouage: usesPin,
  enfilade: skewers,
  attraction: attracts,
  "piece-en-prise": ({ move, before }) => move.captured !== undefined && move.captured !== "p" && isUndefended(before, move.to, otherSide(move.color)),
  "coup-tranquille": ({ move, after }) => !move.captured && !move.promotion && !after.inCheck(),
  "pion-dame": ({ move }) => move.promotion === "q",
  "sous-promotion": ({ move }) => move.promotion !== undefined && move.promotion !== "q",
  "en-passant": ({ move }) => move.isEnPassant(),
  "faible-f7": ({ move }) => move.to === (move.color === "w" ? "f7" : "f2"),
  "sacrifice-grec": greekGift,
  "sacrifice-dame": queenOffered,
};

export const CHECKED_PATTERNS: ReadonlySet<string> = new Set([...Object.keys(TACTICS), ...Object.keys(MATES)]);

function readPlies({ fen, line }: PatternLine): Ply[] | null {
  try {
    const moves: Move[] = [];
    const board = new Chess(fen);
    for (const uci of line) moves.push(board.move(moveInput(uci)));
    return moves.flatMap((move, index) => (index % 2 === 0 ? [{ move, before: new Chess(move.before), after: new Chess(move.after), reply: moves[index + 1] ?? null }] : []));
  } catch {
    return null;
  }
}

/**
 * Numéro du coup du joueur (0 = le premier) où le pattern apparaît, `-1` s'il
 * n'y est pas, `null` si ce pattern ne se vérifie pas par la géométrie.
 */
export function patternMoveIndex(patternId: string, line: PatternLine): number | null {
  if (!CHECKED_PATTERNS.has(patternId)) return null;
  const mate = MATES[patternId];
  if (mate) {
    const shape = finalMate(line);
    return shape && mate(shape) ? Math.floor(line.line.length / 2) : -1;
  }
  const plies = readPlies(line);
  if (!plies) return -1;
  const shows = TACTICS[patternId];
  return plies.findIndex((ply, index) => shows(ply, plies[index + 1]));
}

/** Le mat au bout de la suite, `null` s'il n'y en a pas. */
function finalMate({ fen, line }: PatternLine): MateShape | null {
  try {
    const board = new Chess(fen);
    for (const uci of line) board.move(moveInput(uci));
    return analyseMate(board.fen());
  } catch {
    return null;
  }
}

/** Tous les patterns joués dès le premier coup de cette suite, mats compris si elle s'y termine. */
export function patternsAtFirstMove(line: PatternLine): string[] {
  // Le premier coup et sa suite immédiate suffisent ; rejouer toute la ligne serait lent.
  const plies = readPlies({ fen: line.fen, line: line.line.slice(0, 3) });
  if (!plies || plies.length === 0) return [];
  const shape = finalMate(line);
  return [
    ...Object.keys(TACTICS).filter((id) => TACTICS[id](plies[0], plies[1])),
    ...(shape ? Object.keys(MATES).filter((id) => MATES[id](shape)) : []),
  ];
}
