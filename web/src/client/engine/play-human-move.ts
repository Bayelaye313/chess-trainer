import { HUMAN_SEARCH } from "@/core/chess/bot-profiles";
import { chooseHumanDeparture, chooseHumanMove, type HumanPlay } from "@/core/engine/human-move";
import { loadHumanEngine } from "./human-engine";
import type { ChessEngine } from "./types";

/**
 * Coup d'un bot humain : le réseau dit ce qu'un joueur de ce niveau jouerait,
 * une recherche courte de Stockfish lui évite les étourderies visibles.
 * `avoid` : les coups de la théorie qu'il quitte ; `null` s'il n'a rien de crédible à jouer d'autre.
 */
export async function playHumanMove(engine: ChessEngine, fen: string, play: HumanPlay, avoid: readonly string[] | null = null): Promise<string | null> {
  const network = await loadHumanEngine();
  const logits = await network.logits(fen, play.rating);
  const { lines } = await engine.analyse(fen, HUMAN_SEARCH);
  if (avoid) return chooseHumanDeparture(fen, logits, lines, play, avoid);
  return chooseHumanMove(fen, logits, lines, play);
}
