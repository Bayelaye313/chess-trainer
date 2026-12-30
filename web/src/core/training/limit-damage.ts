/**
 * « Limite la casse » : reprendre une partie juste après une faute et la réponse
 * adverse, et tenir trois coups contre le moteur sans en refaire une.
 */
import { Chess } from "chess.js";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { CHAIN_FAULT, chainMoves, type ChainMove } from "./error-chains";
import type { LastAnswer } from "./opportunities";
import { drawQuickSession, winLoss } from "./quick-decision";

export const HOLD_SESSION_SIZE = 5;
/** Le risque de refaire une faute reste élevé deux coups ; le troisième confirme. */
export const HOLD_MOVES = 3;
/** De préférence, des positions où le joueur a vraiment refait une faute. */
const CHAINED_SHARE = 3;

/** La faute du joueur, la réponse adverse, puis le coup à rejouer. */
export interface HoldStart<Move extends ChainMove> {
  mistake: Move;
  reply: Move;
  next: Move;
  /** Chances de gain perdues par la faute, en points. */
  cost: number;
  /** Dans la partie, le coup suivant était encore une faute. */
  isChained: boolean;
}

export function findHoldStarts<Move extends ChainMove>(moves: readonly Move[]): HoldStart<Move>[] {
  return chainMoves(moves, true).flatMap(({ move: next, previous, isFault }) => {
    if (previous?.ply !== next.ply - 2) return [];
    const reply = moves.find(({ ply }) => ply === next.ply - 1);
    return reply ? [{ mistake: previous, reply, next, cost: winLoss(previous, previous.side)!, isChained: isFault }] : [];
  });
}

export interface HoldCandidate {
  id: string;
  gameId: string;
  isChained: boolean;
}

export function drawHoldSession<Candidate extends HoldCandidate>(candidates: readonly Candidate[], answers: ReadonlyMap<string, LastAnswer>, random: () => number = Math.random, size = HOLD_SESSION_SIZE): Candidate[] {
  const chained = drawQuickSession(candidates.filter(({ isChained }) => isChained), answers, random, Math.min(size, CHAINED_SHARE));
  const used = new Set(chained.map(({ gameId }) => gameId));
  const others = drawQuickSession(candidates.filter(({ gameId }) => !used.has(gameId)), answers, random, size - chained.length);
  return [...chained, ...others]
    .map((candidate) => ({ candidate, order: random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ candidate }) => candidate);
}

interface Evaluated {
  fenAfter: string;
  cpBefore: number | null;
  mateBefore: number | null;
  cpAfter: number | null;
  mateAfter: number | null;
}

/** Chances de gain du joueur avant et après son coup ; `null` si le moteur n'a pas su évaluer. */
export function judgeHold({ fenAfter, cpBefore, mateBefore, cpAfter, mateAfter }: Evaluated, playerColor: "w" | "b"): { before: number; after: number; isFault: boolean } | null {
  if (cpBefore === null && mateBefore === null) return null;
  const isWhite = playerColor === "w";
  const before = winPercentFromWhitePov(cpBefore, mateBefore, isWhite);
  const board = new Chess(fenAfter);
  if (!board.isGameOver() && cpAfter === null && mateAfter === null) return null;
  // Une nulle arrachée dans une position inférieure, c'est limiter la casse.
  const after = board.isCheckmate() ? 100 : board.isGameOver() ? 50 : winPercentFromWhitePov(cpAfter, mateAfter, isWhite);
  return { before, after, isFault: before - after >= CHAIN_FAULT };
}
