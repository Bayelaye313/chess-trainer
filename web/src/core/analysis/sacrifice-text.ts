import type { PieceSymbol } from "chess.js";
import type { SacrificedPiece } from "@/core/chess/sacrifice";

const YOUR_PIECE: Record<PieceSymbol, string> = { p: "ton pion", n: "ton cavalier", b: "ton fou", r: "ta tour", q: "ta dame", k: "ton roi" };

/** Ce que le joueur a donné, en une phrase sans point final. */
export function describeSacrifice({ piece, square, hasMoved }: SacrificedPiece): string {
  return hasMoved ? `Tu donnes ${YOUR_PIECE[piece]} en ${square}` : `Tu laisses ${YOUR_PIECE[piece]} en prise en ${square}`;
}
