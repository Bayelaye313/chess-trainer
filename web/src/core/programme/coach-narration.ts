/**
 * Le coach commente un coup à voix haute : qui bouge, ce qui est pris, ce qui
 * est menacé. Uniquement des faits lus sur l'échiquier, jamais une évaluation.
 */
import { Chess, type PieceSymbol, type Square } from "chess.js";
import { attacksFrom, isUndefended } from "../chess/attacks";
import { valueOf } from "../chess/pieces";
import type { SkeletonKind, SkeletonSquare } from "./types";

const PIECE: Record<PieceSymbol, { le: string; mon: string; feminine: boolean }> = {
  p: { le: "le pion", mon: "pion", feminine: false },
  n: { le: "le cavalier", mon: "cavalier", feminine: false },
  b: { le: "le fou", mon: "fou", feminine: false },
  r: { le: "la tour", mon: "tour", feminine: true },
  q: { le: "la dame", mon: "dame", feminine: true },
  k: { le: "le roi", mon: "roi", feminine: false },
};

const list = (items: readonly string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} et ${items.at(-1)}`);

/** `hero` : le coup est celui du camp que joue l'élève. */
export function narrateMove(fen: string, uci: string, hero: boolean): string {
  const board = new Chess(fen);
  const move = board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined });
  const { mon, feminine } = PIECE[move.piece];
  const subject = hero ? `${feminine ? "Ta" : "Ton"} ${mon}` : `${PIECE[move.piece].le.replace(/^l/, "L")} adverse`;

  let action: string;
  if (move.isKingsideCastle() || move.isQueensideCastle()) action = hero ? "Tu roques" : "L'adversaire roque";
  else if (move.captured) action = `${subject} prend ${PIECE[move.captured].le} en ${move.to}`;
  else action = `${subject} va en ${move.to}`;
  if (move.promotion) action += ` et devient ${PIECE[move.promotion].feminine ? "une" : "un"} ${PIECE[move.promotion].mon}`;

  if (board.isCheckmate()) return `${action} : échec et mat.`;

  const enemy = board.turn();
  const mover = move.color;
  const before = new Chess(fen);
  const targets = attacksFrom(board, move.to)
    .map((square) => ({ square, piece: board.get(square) }))
    .filter(({ piece }) => piece && piece.color === enemy && piece.type !== "k" && piece.type !== "p")
    .filter(({ square, piece }) => (isUndefended(board, square, enemy) || valueOf(piece) > valueOf({ type: move.promotion ?? move.piece })) && !before.attackers(square, mover).includes(move.from))
    .map(({ piece, square }) => `${PIECE[piece!.type].le} en ${square}`);

  if (board.inCheck()) {
    const checkers = board.attackers(board.findPiece({ type: "k", color: enemy })[0], mover);
    const kind = checkers.length > 1 ? "échec double" : checkers.includes(move.to) ? "échec" : "échec à la découverte";
    return targets.length > 0 ? `${action} : ${kind}, avec une attaque sur ${list(targets)}.` : `${action} : ${kind}.`;
  }
  return targets.length > 0 ? `${action} et attaque ${list(targets)}.` : `${action}.`;
}

const KIND_TEXT: Record<SkeletonKind, (piece: string | null, square: string, feminine: boolean) => string> = {
  non_defendue: (piece, square) => `personne ne protège ${piece ?? "la pièce"} en ${square}`,
  roi_expose: (_, square) => `le roi en ${square} peut recevoir un échec`,
  piece_clouee: (piece, square, feminine) => `${piece ?? "la pièce"} en ${square} est clou${feminine ? "ée" : "é"}`,
  ligne_de_force: (piece, square) => (piece ? `${piece} en ${square} est sur une ligne ouverte` : `la ligne passe par ${square}`),
  case_faible: (piece, square, feminine) => (piece ? `${piece} en ${square} est ${feminine ? "visée" : "visé"} : sa défense peut céder` : `la case ${square} est faible`),
  pion_passe: (_, square) => `la promotion se joue autour de ${square}`,
  case_cle: (_, square) => `${square} est une case clé`,
};

/** Une faiblesse du squelette, dite simplement. */
export function describeWeakness(fen: string, { case: square, type }: SkeletonSquare): string {
  const piece = new Chess(fen).get(square as Square);
  const name = piece ? PIECE[piece.type] : null;
  return KIND_TEXT[type](name?.le ?? null, square, name?.feminine ?? false);
}

/** « Regarde : personne ne protège la tour en h2, et le roi en e5 peut recevoir un échec. » */
export function describeWeaknesses(fen: string, squares: readonly SkeletonSquare[], limit = 3): string {
  const parts = squares.slice(0, limit).map((square) => describeWeakness(fen, square));
  return parts.length === 0 ? "Ici, aucune cible évidente : il faut créer une menace." : `Regarde : ${list(parts)}.`;
}
