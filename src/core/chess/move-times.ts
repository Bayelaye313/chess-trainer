/**
 * Temps de chaque coup, lu dans les commentaires `[%clk h:mm:ss]` du PGN.
 * Chess.com et Lichess y notent le temps restant APRÈS le coup, incrément compris.
 */
import { Chess } from "chess.js";

export interface MoveTime {
  /** Temps restant après le coup. */
  clockMs: number;
  thinkSeconds: number;
}

/** « 180+2 » → 180 s et 2 s par coup ; `null` sans pendule ou en correspondance (« 1/86400 »). */
export function parseTimeControl(raw: string | null): { baseSeconds: number; incrementSeconds: number } | null {
  const match = /^(\d+)(?:\+(\d+))?$/.exec(raw?.trim() ?? "");
  if (!match || Number(match[1]) === 0) return null;
  return { baseSeconds: Number(match[1]), incrementSeconds: Number(match[2] ?? 0) };
}

/** Un élément par demi-coup ; `null` là où le temps manque. Tableau vide si la partie n'en contient aucun. */
export function readMoveTimes(pgn: string, timeControl: string | null): (MoveTime | null)[] {
  const control = parseTimeControl(timeControl);
  if (!control || !pgn.includes("[%clk")) return [];

  const chess = new Chess();
  try {
    chess.loadPgn(pgn);
  } catch {
    return [];
  }
  const comments = new Map(chess.getComments().map(({ fen, comment }) => [fen, comment]));
  const clocks = chess.history({ verbose: true }).map((move) => {
    const match = /\[%clk (\d+):(\d+):(\d+(?:\.\d+)?)\]/.exec(comments.get(move.after) ?? "");
    return match ? Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]) : null;
  });

  return clocks.map((clock, index) => {
    const previous = index < 2 ? control.baseSeconds : clocks[index - 2];
    if (clock === null || previous === null) return null;
    // Une compensation de latence peut rendre un peu de temps : jamais de réflexion négative.
    const think = Math.max(0, previous + control.incrementSeconds - clock);
    return { clockMs: Math.round(clock * 1000), thinkSeconds: Math.round(think * 10) / 10 };
  });
}

/** Ce que le joueur voyait en réfléchissant : le temps restant AVANT son coup. */
export interface MoveClock {
  beforeMs: number;
  thinkSeconds: number;
}

export function moveClock(move: { clockMs: number | null; thinkSeconds: number | null }, timeControl: string | null): MoveClock | null {
  const control = parseTimeControl(timeControl);
  if (!control || move.clockMs === null || move.thinkSeconds === null) return null;
  return { beforeMs: Math.max(0, move.clockMs + (move.thinkSeconds - control.incrementSeconds) * 1000), thinkSeconds: move.thinkSeconds };
}
