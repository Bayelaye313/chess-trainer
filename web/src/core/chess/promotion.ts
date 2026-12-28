import { Chess, type Square } from "chess.js";

/** Pièces proposées à la promotion, de la plus fréquente à la plus rare. */
export const PROMOTION_PIECES = ["q", "r", "b", "n"] as const;

export type PromotionPiece = (typeof PROMOTION_PIECES)[number];

/**
 * `true` si `from` → `to` est une promotion LÉGALE dans `fen` : c'est le seul
 * cas où l'échiquier doit demander quelle pièce prendre. Un coup illégal
 * (pion cloué, case hors de portée) ne déclenche jamais le sélecteur.
 */
export function isPromotionMove(fen: string, from: string, to: string): boolean {
  try {
    return new Chess(fen).moves({ square: from as Square, verbose: true }).some((move) => move.to === to && move.promotion !== undefined);
  } catch {
    return false; // Position ou case invalide : rien à promouvoir.
  }
}
