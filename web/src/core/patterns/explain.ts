/** Ce que l'échiquier montre à la fin d'une suite : pourquoi c'est mat, ou ce qui a été gagné. */
import { Chess, type Move, type PieceSymbol, type Square } from "chess.js";
import { analyseMate } from "../chess/mate-patterns";
import type { CourseHighlight } from "../curriculum/course-lesson";

const NAMES: Record<PieceSymbol, { le: string; un: string; des: string }> = {
  p: { le: "le pion", un: "un pion", des: "pions" },
  n: { le: "le cavalier", un: "un cavalier", des: "cavaliers" },
  b: { le: "le fou", un: "un fou", des: "fous" },
  r: { le: "la tour", un: "une tour", des: "tours" },
  q: { le: "la dame", un: "une dame", des: "dames" },
  k: { le: "le roi", un: "un roi", des: "rois" },
};
const NUMBERS = ["", "", "deux", "trois", "quatre", "cinq", "six", "sept", "huit"];

export const list = (items: readonly string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} et ${items.at(-1)}`);

export interface MateExplanation {
  text: string;
  highlights: CourseHighlight[];
}

/** Le mat case par case : qui donne échec, et ce qui ferme chaque case de fuite. */
export function explainMate(fen: string): MateExplanation | null {
  const shape = analyseMate(fen);
  if (!shape) return null;
  const { king, checkers, adjacent, winner, ownBlockers } = shape;
  const pieceAt = (square: Square) => NAMES[shape.board.get(square)!.type].le;
  // Sans le roi : une case derrière lui, sur la ligne d'échec, reste gardée.
  const withoutKing = new Chess(fen);
  withoutKing.remove(king);
  const guarded = adjacent.filter(({ occupant }) => occupant !== "own").map(({ square }) => ({ square, by: withoutKing.attackers(square, winner) }));

  const groups: { guard: Square; squares: Square[] }[] = [];
  let left = guarded;
  while (left.length > 0) {
    const counts = new Map<Square, number>();
    for (const { by } of left) for (const guard of by) counts.set(guard, (counts.get(guard) ?? 0) + 1);
    const best = [...counts].sort((a, b) => b[1] - a[1])[0];
    if (!best) break;
    const [guard] = best;
    groups.push({ guard, squares: left.filter(({ by }) => by.includes(guard)).map(({ square }) => square) });
    left = left.filter(({ by }) => !by.includes(guard));
  }

  const parts = [checkers.length > 1 ? `Échec double, par ${list(checkers.map(({ square }) => `${pieceAt(square)} en ${square}`))} : seul le roi pourrait bouger.` : `Échec par ${pieceAt(checkers[0].square)} en ${checkers[0].square}, que personne ne peut prendre ni bloquer.`];
  const reasons: string[] = [];
  if (ownBlockers.length > 0) reasons.push(`${list(ownBlockers)} ${ownBlockers.length > 1 ? "sont occupées par ses propres pièces" : "est occupée par sa propre pièce"}`);
  for (const { guard, squares } of groups) reasons.push(`${pieceAt(guard)} en ${guard} garde ${list(squares)}`);
  parts.push(`Le roi en ${king} n'a plus une case : ${reasons.join(" ; ")}.`);
  return {
    text: parts.join(" "),
    highlights: [...ownBlockers.map((square) => ({ square, color: "red" as const })), ...[...new Set([...checkers.map(({ square }) => square), ...groups.map(({ guard }) => guard)])].map((square) => ({ square, color: "green" as const }))],
  };
}

function countPieces(moves: readonly Move[]): string {
  const taken = (["q", "r", "b", "n", "p"] as const).flatMap((type) => {
    const count = moves.filter(({ captured }) => captured === type).length;
    return count === 0 ? [] : [count === 1 ? NAMES[type].un : `${NUMBERS[count]} ${NAMES[type].des}`];
  });
  return list(taken);
}

/** « Bilan : tu as pris une tour, l'adversaire a pris un cavalier. » `null` si rien n'a changé de main. */
export function summarizeGain(moves: readonly Move[], hero: "w" | "b"): string | null {
  const mine = countPieces(moves.filter(({ color }) => color === hero));
  const theirs = countPieces(moves.filter(({ color }) => color !== hero));
  const promoted = moves.find(({ color, promotion }) => color === hero && promotion)?.promotion;
  const parts = [mine && `tu as pris ${mine}`, theirs && `l'adversaire a pris ${theirs}`, promoted && `tu as fait ${NAMES[promoted].un}`].filter(Boolean) as string[];
  return parts.length > 0 ? `Bilan : ${parts.join(", ")}.` : null;
}
