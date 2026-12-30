/**
 * « Gagne ta finale » : une finale gagnante que le joueur n'a pas gagnée, reprise
 * juste avant que le gain ne s'échappe et jouée jusqu'au mat contre le moteur.
 */
import type { Chess } from "chess.js";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { moveClock } from "@/core/chess/move-times";
import type { GamePhase } from "@/core/chess/types";
import { startOfUtcDay } from "./priority";

/** Chances de gain à partir desquelles la finale est gagnante, en points. */
export const WINNING = 80;
/** En dessous, le gain s'est échappé. L'écart avec `WINNING` évite de punir une hésitation du moteur. */
export const ESCAPED = 65;
/** Coups du joueur rejoués avant le moment décisif : le temps d'entrer dans la position. */
export const LEAD_IN = 3;
/** Le gain n'a fui sur aucun coup, mais au temps : on reprend plus tôt, là où il restait à jouer. */
export const LONG_LEAD_IN = 10;
/** En dessous, la reprise serait une course à la souris. */
export const MIN_CLOCK_MS = 15_000;

export interface EndgamePly {
  ply: number;
  byPlayer: boolean;
  phase: GamePhase;
  cpBefore: number | null;
  mateBefore: number | null;
  cpAfter: number | null;
  mateAfter: number | null;
  clockMs: number | null;
  thinkSeconds: number | null;
}

export interface WinningEndgame<Ply extends EndgamePly> {
  /** Coup à rejouer en premier. */
  start: Ply;
  /** Dernier coup joué en position gagnante. */
  last: Ply;
  /** Ce coup a laissé échapper le gain ; sinon, il a fui plus tard, au temps par exemple. */
  isDecisive: boolean;
  /** Temps du joueur à la reprise ; `null` s'il est inconnu. */
  clockMs: number | null;
}

const isEvaluated = (cp: number | null, mate: number | null) => cp !== null || mate !== null;

/** `null` : jamais gagnante en finale. Tous les coups de la partie, dans l'ordre. */
export function findWinningEndgame<Ply extends EndgamePly>(plies: readonly Ply[], playerColor: "w" | "b", timeControl: string | null): WinningEndgame<Ply> | null {
  const isWhite = playerColor === "w";
  // Une promotion en dame ferait repasser la position en « milieu de partie » : c'est toujours la même finale.
  const entry = plies.findIndex(({ phase }) => phase === "endgame");
  if (entry === -1) return null;
  const mine = plies.slice(entry).filter(({ byPlayer }) => byPlayer);
  const isWinning = ({ cpBefore, mateBefore }: Ply) => isEvaluated(cpBefore, mateBefore) && winPercentFromWhitePov(cpBefore, mateBefore, isWhite) >= WINNING;
  const lastIndex = mine.findLastIndex(isWinning);
  if (lastIndex === -1) return null;

  const last = mine[lastIndex];
  const isDecisive = isEvaluated(last.cpAfter, last.mateAfter) && winPercentFromWhitePov(last.cpAfter, last.mateAfter, isWhite) < ESCAPED;
  const leadIn = isDecisive ? LEAD_IN : LONG_LEAD_IN;
  let first = lastIndex;
  while (first > 0 && lastIndex - first < leadIn && isWinning(mine[first - 1])) first -= 1;
  const start = mine[first];
  const beforeMs = moveClock(start, timeControl)?.beforeMs;
  return {
    start,
    last,
    isDecisive,
    clockMs: beforeMs === undefined ? null : Math.max(MIN_CLOCK_MS, beforeMs),
  };
}

export type EscapeReason = "stalemate" | "repetition" | "fifty_moves" | "material" | "worse" | "time";

/** Pourquoi le gain vient de s'échapper ; `null` s'il est toujours là. `board` garde tous les coups depuis la reprise. */
export function readEscape(board: Chess, chances: number): Exclude<EscapeReason, "time"> | null {
  if (board.isCheckmate()) return null;
  if (board.isStalemate()) return "stalemate";
  if (board.isInsufficientMaterial()) return "material";
  if (board.isThreefoldRepetition()) return "repetition";
  if (board.isDraw()) return "fifty_moves";
  return chances < ESCAPED ? "worse" : null;
}

/** Jours avant qu'une finale ratée ne revienne : le lendemain, puis de moins en moins vite tant qu'elle résiste. */
const RETURN_DAYS = [1, 3, 7];
const DAY_MS = 24 * 60 * 60 * 1000;

export interface EndgameAttempt {
  id: string;
  isWon: boolean;
  at: Date;
}

export interface ReturningEndgame {
  id: string;
  /** Première réponse d'aujourd'hui ; `null` tant qu'elle reste à refaire. */
  doneAt: Date | null;
}

/** Les finales ratées à refaire aujourd'hui, celles déjà refaites en tête, puis celles qui attendent depuis le plus longtemps. Essais sans pendule seulement. */
export function findReturningEndgames(attempts: readonly EndgameAttempt[], now: Date): ReturningEndgame[] {
  const today = startOfUtcDay(now);
  const due = [...Map.groupBy(attempts, ({ id }) => id)].flatMap(([id, all]) => {
    const sorted = all.toSorted((a, b) => a.at.getTime() - b.at.getTime());
    const earlier = sorted.filter(({ at }) => at < today);
    const last = earlier.at(-1);
    if (!last || last.isWon) return [];
    const failedSince = earlier.slice(earlier.findLastIndex(({ isWon }) => isWon) + 1);
    const failedDays = new Set(failedSince.map(({ at }) => startOfUtcDay(at).getTime())).size;
    const dueAt = startOfUtcDay(last.at).getTime() + RETURN_DAYS[Math.min(failedDays, RETURN_DAYS.length) - 1] * DAY_MS;
    return dueAt <= today.getTime() ? [{ id, doneAt: sorted.find(({ at }) => at >= today)?.at ?? null, dueAt }] : [];
  });
  return due.toSorted((a, b) => Number(b.doneAt !== null) - Number(a.doneAt !== null) || a.dueAt - b.dueAt).map(({ id, doneAt }) => ({ id, doneAt }));
}

/** Ce que le joueur a déjà fait de cette finale : gagnée d'une traite sans pendule, puis avec son temps. */
export interface EndgameProgress {
  isWon: boolean;
  isWonOnTime: boolean;
}

/** À gagner d'abord, puis à refaire avec la pendule, puis les autres. L'ordre reçu départage. */
export function sortEndgames<Item extends EndgameProgress & { clockMs: number | null }>(items: readonly Item[]): Item[] {
  const rank = ({ isWon, isWonOnTime, clockMs }: Item) => (!isWon ? 0 : clockMs !== null && !isWonOnTime ? 1 : 2);
  return items.toSorted((a, b) => rank(a) - rank(b));
}
