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
export const positionOf = (fen: string) => fen.split(" ").slice(0, 4).join(" ");

/** Où en est la ligne choisie dans cette position, atteinte dans un autre ordre ; -1 : ailleurs. Lent : en dernier recours. */
function findTransposition(line: readonly string[], played: readonly string[]): number {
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
  const shared = variations.filter((variation) => startsWith(variation, played));
  const index = startsWith(line, played) ? played.length : shared.length > 0 ? -1 : findTransposition(line, played);
  if (index >= 0 && index < line.length) return { where: "line", replies: [{ uci: line[index], games: 1 }] };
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

/** Le coup du joueur qui a quitté l'ouverture. */
export interface OpeningExit {
  san: string;
  /** La suite de l'ouverture à ce moment ; la plus fréquente s'il y en a plusieurs. */
  expectedSan: string;
  /** Coups joués avant lui. */
  ply: number;
  /** La ligne choisie était déjà finie : il n'a quitté que les variantes connues. */
  isAfterLine: boolean;
}

/** Le coup par lequel l'adversaire a quitté l'ouverture avant le joueur ; `null` sinon. */
export function findOpponentExit(book: OpeningBook, moves: readonly string[], playerColor: "w" | "b"): string | null {
  const board = new Chess();
  for (const [ply, uci] of moves.entries()) {
    const isPlayer = board.turn() === playerColor;
    const { san } = board.move(uci);
    if (locateInOpening(book, moves.slice(0, ply + 1)).where !== "out") continue;
    // Une théorie déjà finie n'a été quittée par personne.
    return !isPlayer && locateInOpening(book, moves.slice(0, ply)).replies.length > 0 ? san : null;
  }
  return null;
}

/** Le premier coup du joueur absent de l'ouverture ; `null` s'il l'a suivie tant qu'elle durait. */
export function findOpeningExit(book: OpeningBook, moves: readonly string[], playerColor: "w" | "b"): OpeningExit | null {
  const board = new Chess();
  for (const [ply, uci] of moves.entries()) {
    const fen = board.fen();
    const isPlayer = board.turn() === playerColor;
    const { san } = board.move(uci);
    if (!isPlayer) continue;
    const { where, replies } = locateInOpening(book, moves.slice(0, ply));
    if (where === "out" || replies.length === 0) return null;
    if (locateInOpening(book, moves.slice(0, ply + 1)).where !== "out") continue;
    const expected = replies.toSorted((a, b) => b.games - a.games)[0].uci;
    return { san, expectedSan: new Chess(fen).move(expected).san, ply, isAfterLine: ply >= book.line.length };
  }
  return null;
}
