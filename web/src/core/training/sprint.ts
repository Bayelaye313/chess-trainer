/**
 * « Le sprint » : une fin de partie du joueur, reprise avec trente secondes à la
 * pendule. Il doit garder son avantage dix coups contre un bot humain.
 */
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { ESCAPED, WINNING } from "./winning-endgame";
import { CHAIN_FAULT } from "./error-chains";
import { drawHoldSession, HOLD_SESSION_SIZE } from "./limit-damage";
import type { LastAnswer } from "./opportunities";
import { winLoss } from "./quick-decision";

/** Avant, ce n'est pas encore une fin de partie (30 coups chacun). */
export const SPRINT_FROM_PLY = 61;
export const SPRINT_MS = 30_000;
export const SPRINT_MOVES = 10;
export const SPRINT_SESSION_SIZE = HOLD_SESSION_SIZE;
/** Ni perdue, ni gagnée d'avance, en chances de gain. */
const MIN_CHANCES = 45;
const MAX_CHANCES = 98;
/** Coups du joueur rejoués avant sa faute : le temps d'entrer dans la position. */
const LEAD_IN = 2;
/** Baisse qui fait perdre un avantage. Au-dessus de `WINNING`, seul compte de ne pas descendre à `ESCAPED`. */
const MAX_DROP = WINNING - ESCAPED;

export interface SprintPly {
  ply: number;
  side: "w" | "b";
  byPlayer: boolean;
  cpBefore: number | null;
  mateBefore: number | null;
  cpAfter: number | null;
  mateAfter: number | null;
}

export interface SprintStart<Ply extends SprintPly> {
  start: Ply;
  /** La faute du joueur, un peu plus loin dans la partie ; `null` s'il n'en a pas fait. */
  slip: Ply | null;
}

/** Un départ par partie, juste avant la faute la plus chère de la fin de partie ; `null` s'il n'y a rien à garder. Tous les coups, dans l'ordre. */
export function findSprintStart<Ply extends SprintPly>(plies: readonly Ply[]): SprintStart<Ply> | null {
  const mine = plies.filter(({ byPlayer, ply }) => byPlayer && ply >= SPRINT_FROM_PLY);
  const isPlayable = ({ cpBefore, mateBefore, side }: Ply) => {
    if (cpBefore === null && mateBefore === null) return false;
    const chances = winPercentFromWhitePov(cpBefore, mateBefore, side === "w");
    return chances >= MIN_CHANCES && chances <= MAX_CHANCES;
  };
  const first = mine.find(isPlayable);
  if (!first) return null;

  const faults = mine.flatMap((move, index) => {
    const loss = winLoss(move, move.side) ?? 0;
    return isPlayable(move) && loss >= CHAIN_FAULT ? [{ index, loss }] : [];
  });
  if (faults.length === 0) return { start: first, slip: null };
  const { index } = faults.reduce((worst, fault) => (fault.loss > worst.loss ? fault : worst));
  let from = index;
  while (from > 0 && index - from < LEAD_IN && isPlayable(mine[from - 1])) from -= 1;
  return { start: mine[from], slip: mine[index] };
}

/** L'avantage est-il toujours là ? Chances de gain au départ et à l'arrivée. */
export function hasKept(start: number, end: number): boolean {
  return end >= Math.min(start, WINNING) - MAX_DROP;
}

export interface SprintCandidate {
  id: string;
  gameId: string;
  /** Dans la partie, l'avantage a filé. */
  hasSlipped: boolean;
}

/** Une série : surtout des avantages perdus, les positions nouvelles ou ratées d'abord. */
export function drawSprintSession<Candidate extends SprintCandidate>(candidates: readonly Candidate[], answers: ReadonlyMap<string, LastAnswer>, random?: () => number): Candidate[] {
  const byId = new Map(candidates.map((candidate) => [candidate.id, candidate]));
  return drawHoldSession(
    candidates.map(({ id, gameId, hasSlipped }) => ({ id, gameId, isChained: hasSlipped })),
    answers,
    random,
    SPRINT_SESSION_SIZE,
  ).map(({ id }) => byId.get(id)!);
}
