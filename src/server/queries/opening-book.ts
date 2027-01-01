import "server-only";
import { Chess } from "chess.js";
import { uciOf } from "@/core/analysis/evaluate-move";
import { findVariationByKey, MAIN_LINE_VARIATION_KEY } from "@/core/curriculum/opening-variation-key";
import type { OpeningBook } from "@/core/engine/opening-replies";
import { getOpeningDetail } from "@/server/queries/openings";

/**
 * Ce que joue un bot fidèle à une ouverture. Sans `variationKey`, il joue les
 * coups qui la définissent, puis tire une de ses variantes ; les variantes
 * d'une famille plus large (une Sicilienne fermée sur la page de la Najdorf)
 * n'en font pas partie. `null` : ouverture ou variante inconnue.
 */
export function getOpeningBook(openingId: string, variationKey: string | null): OpeningBook | null {
  const detail = getOpeningDetail(openingId);
  if (!detail) return null;
  const main = detail.plies.map(({ uci }) => uci);
  const board = new Chess();
  const identity = detail.opening.moves.map((san) => uciOf(board.move(san)));
  const variations = [main, ...detail.variations.map(({ uciMoves }) => uciMoves).filter((moves) => identity.every((uci, index) => moves[index] === uci))];
  if (variationKey === null) return { line: identity, variations };
  const line = variationKey === MAIN_LINE_VARIATION_KEY ? main : findVariationByKey(detail.variations, variationKey)?.uciMoves;
  return line ? { line, variations } : null;
}
