import type { BotProfile } from "@/core/chess/bot-profiles";
import { playHumanMove } from "./play-human-move";
import type { ChessEngine } from "./types";

/** Coup d'un bot hors d'une vraie partie : son jeu humain, ou Stockfish bridé si le réseau manque. */
export async function playFreely(engine: ChessEngine, fen: string, { human, elo }: BotProfile, movetimeMs: number): Promise<string | null> {
  if (human) {
    await engine.configure({});
    const uci = await playHumanMove(engine, fen, human).catch(() => null);
    if (uci) return uci;
  }
  await engine.configure({ elo: elo ?? undefined });
  return engine.play(fen, { movetimeMs });
}
