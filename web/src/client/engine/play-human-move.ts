import { HUMAN_SEARCH } from "@/core/chess/bot-profiles";
import { chooseHumanMove, type HumanPlay } from "@/core/engine/human-move";
import { loadHumanEngine } from "./human-engine";
import type { ChessEngine } from "./types";

/**
 * Coup d'un bot humain : le réseau dit ce qu'un joueur de ce niveau jouerait,
 * une recherche courte de Stockfish lui évite les étourderies visibles.
 */
export async function playHumanMove(engine: ChessEngine, fen: string, play: HumanPlay): Promise<string | null> {
  const network = await loadHumanEngine();
  const logits = await network.logits(fen, play.rating);
  const { lines } = await engine.analyse(fen, HUMAN_SEARCH);
  return chooseHumanMove(fen, logits, lines, play);
}
