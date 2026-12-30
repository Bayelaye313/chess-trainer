import { Chess, type Move } from "chess.js";
import { evaluateMove, moveInputFromUci, uciOf } from "@/core/analysis/evaluate-move";
import type { PositionEvaluation } from "@/core/analysis/types";
import { judgeHold } from "@/core/training/limit-damage";
import type { ChessEngine } from "@/client/engine/types";

/** Plafonné en temps : l'attente reste courte, même sur un téléphone lent. */
const LIMIT = { depth: 16, movetimeMs: 1200 };

export type Analyse = (fen: string) => Promise<PositionEvaluation>;

/** Chaque position n'est cherchée qu'une fois : la sienne pendant que le joueur réfléchit, la suivante pour juger ET répondre. */
export function rememberAnalyses(engine: ChessEngine | null): Analyse {
  const known = new Map<string, Promise<PositionEvaluation>>();
  return (fen) => {
    const found = known.get(fen);
    if (found) return found;
    const search = engine ? engine.configure({}).then(() => engine.analyse(fen, LIMIT)) : Promise.reject(new Error("Moteur indisponible."));
    known.set(fen, search);
    // Un échec se retente au coup joué.
    search.catch(() => known.delete(fen));
    return search;
  };
}

/** Chances de gain avant et après un coup, le meilleur coup, et la meilleure réponse adverse. Rejette si le moteur ne répond pas. */
export async function judgeMove(analyse: Analyse, move: Move, playerColor: "w" | "b") {
  const evaluated = await evaluateMove({ analyse }, move.before, uciOf(move), LIMIT);
  const verdict = judgeHold(evaluated, playerColor);
  if (!verdict) throw new Error("Position non évaluée.");
  // La meilleure réponse : elle punit la faute, ou continue la partie.
  const replyUci = new Chess(move.after).isGameOver() ? null : (await analyse(move.after)).bestMoveUci;
  return { ...verdict, bestUci: evaluated.bestUci, bestSan: evaluated.bestSan, reply: replyUci ? new Chess(move.after).move(moveInputFromUci(replyUci)) : null };
}
