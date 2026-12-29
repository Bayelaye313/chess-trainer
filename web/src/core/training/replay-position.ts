/**
 * « Termine ta partie » : dans une partie où le joueur a eu un net avantage
 * sans gagner, la position d'où la reprendre contre le bot, pendules comprises.
 */
import { moveClock, parseTimeControl } from "@/core/chess/move-times";
import { BOT_PROFILES, type BotProfileId } from "@/core/chess/bot-profiles";
import type { ClockState } from "@/core/chess/clock";

/** Environ une pièce mineure d'avance. */
export const WINNING_CP = 300;
/** En dessous, la reprise serait une course à la souris : on remonte à une position plus tôt. */
export const MIN_REPLAY_CLOCK_MS = 15_000;

export interface ReplayPly {
  ply: number;
  byPlayer: boolean;
  san: string;
  /** Évaluation avant le coup, point de vue des Blancs. */
  cpBefore: number | null;
  mateBefore: number | null;
  clockMs: number | null;
  thinkSeconds: number | null;
}

export interface ReplayStart {
  /** Demi-coup que le joueur doit rejouer. */
  ply: number;
  /** Coups de la partie d'origine jusqu'à la position. */
  moves: string[];
  /** Avantage du joueur ; `mate` : nombre de coups avant le mat. */
  cp: number | null;
  mate: number | null;
  /** Pendules à la reprise ; `null` si la partie n'a pas de temps connu. */
  clock: { playerMs: number; opponentMs: number; incrementMs: number } | null;
}

/** Net avantage du joueur avant ce coup. */
export function isWinning({ cpBefore, mateBefore }: Pick<ReplayPly, "cpBefore" | "mateBefore">, playerColor: "w" | "b"): boolean {
  const sign = playerColor === "w" ? 1 : -1;
  return mateBefore !== null ? mateBefore * sign > 0 : (cpBefore ?? 0) * sign >= WINNING_CP;
}

/**
 * La DERNIÈRE position gagnante au trait du joueur, là où l'avantage s'est
 * joué, pourvu qu'il lui reste de quoi réfléchir. À défaut, celle où il avait
 * le plus de temps. `null` : jamais d'avantage net, ou coups incomplets.
 */
export function findReplayStart(plies: readonly ReplayPly[], playerColor: "w" | "b", timeControl: string | null): ReplayStart | null {
  const sorted = [...plies].sort((a, b) => a.ply - b.ply);
  const sign = playerColor === "w" ? 1 : -1;
  const control = parseTimeControl(timeControl);

  const winning = sorted
    .filter((move) => move.byPlayer && isWinning(move, playerColor))
    .map((move) => ({ move, playerMs: moveClock(move, timeControl)?.beforeMs ?? null }));
  if (winning.length === 0) return null;

  const { move, playerMs } =
    winning.findLast((candidate) => candidate.playerMs === null || candidate.playerMs >= MIN_REPLAY_CLOCK_MS) ??
    winning.reduce((best, candidate) => (candidate.playerMs! > best.playerMs! ? candidate : best));

  const before = sorted.filter((other) => other.ply < move.ply);
  // Un coup manquant donnerait une autre position.
  if (before.length !== move.ply - 1) return null;

  const opponentMs = before.length === 0 ? control && control.baseSeconds * 1000 : before[before.length - 1].clockMs;
  return {
    ply: move.ply,
    moves: before.map((other) => other.san),
    cp: move.cpBefore === null ? null : move.cpBefore * sign,
    mate: move.mateBefore === null ? null : Math.abs(move.mateBefore),
    clock: control && playerMs !== null && opponentMs !== null ? { playerMs, opponentMs, incrementMs: control.incrementSeconds * 1000 } : null,
  };
}

export function createReplayClock(clock: NonNullable<ReplayStart["clock"]>, playerColor: "w" | "b"): ClockState {
  return {
    w: playerColor === "w" ? clock.playerMs : clock.opponentMs,
    b: playerColor === "b" ? clock.playerMs : clock.opponentMs,
    incrementMs: clock.incrementMs,
    running: null,
    since: 0,
  };
}

/** Bot de niveau le plus proche de l'adversaire d'origine ; « Club » si son classement est inconnu. */
export function closestBot(opponentRating: number | null): BotProfileId {
  if (opponentRating === null) return "club";
  return BOT_PROFILES.reduce((best, profile) =>
    Math.abs(profile.nominalElo - opponentRating) < Math.abs(best.nominalElo - opponentRating) ? profile : best,
  ).id;
}
