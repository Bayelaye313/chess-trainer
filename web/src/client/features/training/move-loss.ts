import { Chess, type Move } from "chess.js";
import { evaluateMove, uciOf } from "@/core/analysis/evaluate-move";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import type { ChessEngine } from "@/client/engine/types";

const CHECK_DEPTH = 16;

/** Chances de gain (en points) que le coup rend au meilleur. Rejette si le moteur ne peut pas répondre. */
export async function moveLoss(engine: ChessEngine | null, { fen, bestUci, playerColor }: { fen: string; bestUci: string; playerColor: "w" | "b" }, move: Move): Promise<number> {
  const uci = uciOf(move);
  if (uci === bestUci) return 0;
  const after = new Chess(move.after);
  if (after.isCheckmate()) return 0;
  // Nulle immédiate : tout l'avantage est rendu.
  if (after.isGameOver()) return 100;
  if (!engine) throw new Error("Moteur indisponible.");
  await engine.configure({});
  const evaluated = await evaluateMove(engine, fen, uci, { depth: CHECK_DEPTH });
  const isWhite = playerColor === "w";
  return winPercentFromWhitePov(evaluated.cpBefore, evaluated.mateBefore, isWhite) - winPercentFromWhitePov(evaluated.cpAfter, evaluated.mateAfter, isWhite);
}
