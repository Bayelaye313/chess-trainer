/**
 * « Décide vite » : les coups d'ouverture qui ont coûté trop de temps au
 * joueur. Le but n'est pas le meilleur coup, mais un coup correct, vite.
 */
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { parseTimeControl } from "@/core/chess/move-times";
import { winSwing, type LastAnswer } from "./opportunities";

export const QUICK_SESSION_SIZE = 10;
export const QUICK_SECONDS = 8;
/** Chances de gain qu'un coup correct peut rendre au meilleur. */
export const SOUND_MAX_LOSS = 5;

/** Coups 5 à 15. */
const FIRST_MOVE = 5;
const LAST_MOVE = 15;
/** 10 s en 5 minutes, 20 s en 10 minutes. */
export const LONG_THINK_SHARE = 1 / 30;
const PLAYABLE: readonly [number, number] = [25, 75];
/** Au-delà, l'adversaire s'est trompé : là, réfléchir vaut le coup. */
const MAX_SWING = 10;

interface Scored {
  cpBefore: number | null;
  mateBefore: number | null;
}

export interface TimedReply extends Scored {
  ply: number;
  thinkSeconds: number | null;
}

/** Longue réflexion d'ouverture, dans une position jouable où il n'y avait rien d'urgent. */
export function isSlowDecision(opponentMove: Scored, reply: TimedReply, playerColor: "w" | "b", timeControl: string | null): boolean {
  const control = parseTimeControl(timeControl);
  const move = Math.ceil(reply.ply / 2);
  if (!control || reply.thinkSeconds === null || move < FIRST_MOVE || move > LAST_MOVE) return false;
  if (reply.thinkSeconds <= control.baseSeconds * LONG_THINK_SHARE) return false;
  const { before, after } = winSwing(opponentMove, reply, playerColor === "w");
  return after >= PLAYABLE[0] && after <= PLAYABLE[1] && after - before < MAX_SWING;
}

type Played = Scored & { cpAfter: number | null; mateAfter: number | null };

/** Chances de gain (en points) que le coup joué en partie a rendues ; `null` sans évaluation. */
export function winLoss(move: Played, playerColor: "w" | "b"): number | null {
  if (move.cpAfter === null && move.mateAfter === null) return null;
  const isWhite = playerColor === "w";
  return Math.max(0, winPercentFromWhitePov(move.cpBefore, move.mateBefore, isWhite) - winPercentFromWhitePov(move.cpAfter, move.mateAfter, isWhite));
}

/** Le coup joué en partie était-il correct ? `null` sans évaluation. */
export function wasSound(move: Played, playerColor: "w" | "b"): boolean | null {
  const loss = winLoss(move, playerColor);
  return loss === null ? null : loss <= SOUND_MAX_LOSS;
}

/** Positions jamais vues, puis ratées, puis réussies ; les plus anciennes d'abord. Une par partie. */
export function drawQuickSession<Position extends { id: string; gameId: string }>(
  positions: readonly Position[],
  answers: ReadonlyMap<string, LastAnswer>,
  random: () => number = Math.random,
  size = QUICK_SESSION_SIZE,
): Position[] {
  const rank = (last: LastAnswer | undefined) => (last ? 1 + last.score : 0);
  const ordered = positions
    .map((position) => ({ position, last: answers.get(position.id), tie: random() }))
    .sort((a, b) => rank(a.last) - rank(b.last) || (a.last?.at ?? 0) - (b.last?.at ?? 0) || a.tie - b.tie);
  const byGame = new Map<string, Position>();
  for (const { position } of ordered) {
    if (byGame.size === size) break;
    if (!byGame.has(position.gameId)) byGame.set(position.gameId, position);
  }
  return [...byGame.values()];
}

export type QuickOutcome =
  | "sound"
  /** Joué à temps, mais le coup affaiblit la position. */
  | "poor"
  | "late";

export const QUICK_SCORE: Record<QuickOutcome, number> = { sound: 1, poor: 0, late: 0 };
