/**
 * Sparring d'ouverture : ce que l'adversaire peut répondre sans sortir de
 * l'ouverture choisie. Tant que la partie suit la ligne, il la suit ; si le
 * joueur passe dans une autre variante de la même ouverture, il la suit aussi.
 * Jamais un coup d'une autre ouverture, même plus populaire.
 */
import { Chess } from "chess.js";
import type { BookMoveCandidate } from "./opponent-policy";

export interface OpeningBook {
  /** La ligne choisie, en UCI depuis le premier coup. */
  line: readonly string[];
  /** Les autres variantes de la même ouverture. */
  variations: readonly (readonly string[])[];
}

const startsWith = (moves: readonly string[], played: readonly string[]) => moves.length >= played.length && played.every((uci, index) => moves[index] === uci);

/** Position sans les compteurs de coups : la même, quel que soit l'ordre des coups. */
const positionOf = (fen: string) => fen.split(" ").slice(0, 4).join(" ");

/** Où en est la ligne choisie dans cette position, atteinte ou non dans le même ordre ; -1 : ailleurs. */
function indexInLine(line: readonly string[], played: readonly string[]): number {
  if (startsWith(line, played)) return played.length;
  const now = new Chess();
  for (const uci of played) now.move(uci);
  const wanted = positionOf(now.fen());
  const board = new Chess();
  for (const [index, uci] of line.entries()) {
    board.move(uci);
    if (positionOf(board.fen()) === wanted) return index + 1;
  }
  return -1;
}

export interface OpeningPlace {
  /** `line` : sur la ligne choisie ; `variation` : sur une autre variante ; `out` : hors de l'ouverture. */
  where: "line" | "variation" | "out";
  /** Les suites de l'ouverture, avec le nombre de variantes qui y passent. Vide à la fin de la théorie. */
  replies: BookMoveCandidate[];
}

export function locateInOpening({ line, variations }: OpeningBook, played: readonly string[]): OpeningPlace {
  const index = indexInLine(line, played);
  if (index >= 0 && index < line.length) return { where: "line", replies: [{ uci: line[index], games: 1 }] };
  const shared = variations.filter((variation) => startsWith(variation, played));
  const counts = new Map<string, number>();
  for (const variation of shared) {
    const next = variation[played.length];
    if (next) counts.set(next, (counts.get(next) ?? 0) + 1);
  }
  return {
    where: index >= 0 ? "line" : shared.length > 0 ? "variation" : "out",
    replies: [...counts].map(([uci, games]) => ({ uci, games })),
  };
}
