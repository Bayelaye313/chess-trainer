/**
 * Pendule d'une partie contre un bot. État immuable et fonctions pures :
 * l'heure est toujours passée en argument (`now`, en ms), jamais lue ici.
 */
import type { Chess } from "chess.js";
import type { GameOutcome } from "./termination";

export interface TimeControl {
  /** Format du tag PGN `TimeControl` : « 600+5 » = 600 s de base, 5 s par coup. */
  id: string;
  initialMs: number;
  incrementMs: number;
}

/** Cadences proposées, de la plus rapide à la plus lente. */
export const TIME_CONTROLS: readonly TimeControl[] = ["180+2", "300+0", "600+0", "600+5", "900+10", "1800+0"].map((id) => {
  const [base, increment] = id.split("+").map(Number);
  return { id, initialMs: base * 1000, incrementMs: increment * 1000 };
});

export function findTimeControl(id: string | null): TimeControl | null {
  return TIME_CONTROLS.find((control) => control.id === id) ?? null;
}

/** En dessous, la pendule passe au rouge et le joueur est alerté. */
export const LOW_TIME_MS = 10_000;

export interface ClockState {
  /** Temps restant de chaque camp au moment `since`. */
  w: number;
  b: number;
  incrementMs: number;
  /** Camp dont le temps s'écoule, `null` si la pendule est arrêtée. */
  running: "w" | "b" | null;
  since: number;
}

export function createClock(control: TimeControl): ClockState {
  return { w: control.initialMs, b: control.initialMs, incrementMs: control.incrementMs, running: null, since: 0 };
}

export function remainingMs(clock: ClockState, color: "w" | "b", now: number): number {
  const elapsed = clock.running === color ? Math.max(0, now - clock.since) : 0;
  return Math.max(0, clock[color] - elapsed);
}

/** Arrête la pendule sans ajouter d'incrément (analyse du coup, fin de partie). */
export function pauseClock(clock: ClockState, now: number): ClockState {
  if (clock.running === null) return clock;
  return { ...clock, [clock.running]: remainingMs(clock, clock.running, now), running: null };
}

/** Fait tourner la pendule de `color`. */
export function runClock(clock: ClockState, color: "w" | "b", now: number): ClockState {
  return { ...pauseClock(clock, now), running: color, since: now };
}

/** `color` vient de jouer : sa pendule s'arrête et reçoit l'incrément. */
export function punchClock(clock: ClockState, color: "w" | "b", now: number): ClockState {
  const paused = pauseClock(clock, now);
  return { ...paused, [color]: paused[color] + clock.incrementMs };
}

/**
 * Issue d'une chute au drapeau de `flagged`. L'adversaire gagne, sauf s'il ne
 * lui reste que le roi : il ne peut alors mater d'aucune façon, partie nulle.
 */
export function timeoutOutcome(chess: Chess, flagged: "w" | "b"): GameOutcome {
  const opponent = flagged === "w" ? "b" : "w";
  const canMate = chess.board().some((row) => row.some((piece) => piece?.color === opponent && piece.type !== "k"));
  if (!canMate) return { result: "1/2-1/2", termination: "timeout" };
  return { result: opponent === "w" ? "1-0" : "0-1", termination: "timeout" };
}

/** Temps de réflexion maximal du bot : il garde de quoi finir la partie. */
export function botMoveBudgetMs(clock: ClockState, color: "w" | "b", now: number): number {
  return Math.max(50, Math.round(remainingMs(clock, color, now) / 20 + clock.incrementMs / 2));
}

/** « 9:05 », et les dixièmes sous dix secondes : « 0:07,3 ». */
export function formatClock(ms: number): string {
  if (ms < 10_000) {
    const tenths = Math.floor(ms / 100);
    return `0:0${Math.floor(tenths / 10)},${tenths % 10}`;
  }
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
