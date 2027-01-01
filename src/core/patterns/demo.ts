/** La position que le coach montre en premier : facile, courte, et surtout typique du pattern. */
import { Chess } from "chess.js";
import { rankOf } from "../chess/squares";
import { showsConcept } from "../programme/concept-detectors";
import { findPattern } from "./catalog";
import { PATTERN_CONTENT } from "./content";
import { CHECKED_PATTERNS } from "./detect";
import type { StoredPuzzle } from "./types";

const EASY_ELO = 800;
const SHORT_PLIES = 4;

const cost = ({ uci, elo, cle, aussi }: StoredPuzzle) => Math.abs(elo - EASY_ELO) + cle * 300 + Math.max(0, uci.split(" ").length - SHORT_PLIES) * 200 + aussi.length * 100;

function isTypical(patternId: string, { fen, uci }: StoredPuzzle): boolean {
  const { famille, concept } = findPattern(patternId)!;
  const board = new Chess(fen);
  const moves = uci.split(" ").map((move) => board.move({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move.slice(4) || undefined }));
  const [setup, first, , second] = moves;
  if (famille === "mats") {
    const [king] = board.findPiece({ type: "k", color: board.turn() });
    return [0, 7].includes(rankOf(king));
  }
  if (famille === "attaque" || famille === "pions") return true;
  // Un mat ferait oublier l'idée : on veut voir ce qu'elle rapporte.
  if (board.isCheckmate()) return false;
  if (patternId.startsWith("fourchette")) return second?.from === first.to && second.captured !== undefined && second.captured !== "p";
  if (!concept || CHECKED_PATTERNS.has(patternId)) return true;
  return showsConcept(concept, { fen: first.before, line: moves.slice(1).map(({ lan }) => lan), previous: { fenBefore: fen, uci: setup.lan } });
}

const chosen = new Map<string, StoredPuzzle>();

export function demoOf(patternId: string): StoredPuzzle {
  const known = chosen.get(patternId);
  if (known) return known;
  const sorted = [...PATTERN_CONTENT[patternId].puzzles].sort((a, b) => cost(a) - cost(b));
  const demo = sorted.find((puzzle) => isTypical(patternId, puzzle)) ?? sorted[0];
  chosen.set(patternId, demo);
  return demo;
}
