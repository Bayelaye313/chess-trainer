import { Chess } from "chess.js";
import { moveInputFromUci } from "@/core/analysis/evaluate-move";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { gamePhase } from "@/core/chess/phase";
import { endgameCourse, endgameKind, missedGesture, type EndgameCourse, type EndgameGesture } from "@/core/training/endgame-method";
import { CHAIN_FAULT } from "@/core/training/error-chains";
import { costliestMoves, type SprintMove } from "@/core/training/sprint";
import type { ChessEngine } from "@/client/engine/types";
import { judgeMove, type Analyse } from "@/client/features/training/judge-move";

/** Le coup qui a coûté le plus cher dans un sprint. */
export interface SprintTurning {
  /** La position avant ce coup. */
  fen: string;
  uci: string;
  san: string;
  spentMs: number;
  before: number;
  after: number;
  bestUci: string | null;
  bestSan: string | null;
  replySan: string | null;
  gesture: EndgameGesture | null;
  course: EndgameCourse | null;
}

/** Un premier tri, rapide : le coup retenu est ensuite jugé à fond. */
const SCAN = { depth: 12, movetimeMs: 200 };

/** `null` si aucun coup n'est une faute. Rejette si le moteur ne répond pas ou si `signal` s'arrête. */
export async function findTurning(engine: ChessEngine, analyse: Analyse, moves: readonly SprintMove[], playerColor: "w" | "b", signal: AbortSignal): Promise<SprintTurning | null> {
  const chancesIn = async (fen: string) => {
    signal.throwIfAborted();
    const { cp, mate } = await engine.analyse(fen, SCAN);
    if (cp === null && mate === null) throw new Error("Position non évaluée.");
    return winPercentFromWhitePov(cp, mate, playerColor === "w");
  };
  await engine.configure({});
  const losses: number[] = [];
  for (const move of moves) losses.push((await chancesIn(move.fen)) - (move.finalChances ?? (await chancesIn(move.after))));

  for (const index of costliestMoves(losses)) {
    signal.throwIfAborted();
    const { fen, uci, san, spentMs, finalChances } = moves[index];
    const judged = await judgeMove(analyse, new Chess(fen).move(moveInputFromUci(uci)), playerColor);
    const after = finalChances ?? judged.after;
    if (judged.before - after < CHAIN_FAULT) continue;
    // La nulle tombée sur ce coup ne laisse pas de réponse, et le moteur, qui ne voit pas les répétitions, peut recommander le coup joué.
    const reply = finalChances === null ? judged.reply : null;
    const hasBetter = judged.bestUci !== uci;
    const isEndgame = gamePhase(new Chess(fen)) === "endgame";
    const found = missedGesture({ fen, playedUci: uci, bestUci: judged.bestUci, replyUci: reply ? reply.from + reply.to + (reply.promotion ?? "") : null });
    // Tant qu'il reste beaucoup de pièces, sortir le roi n'est pas un réflexe à prendre.
    const gesture = found === "king" && !isEndgame ? null : found;
    return {
      fen,
      uci,
      san,
      spentMs,
      before: judged.before,
      after,
      bestUci: hasBetter ? judged.bestUci : null,
      bestSan: hasBetter ? judged.bestSan : null,
      replySan: reply?.san ?? null,
      gesture,
      course: gesture && endgameCourse(isEndgame ? endgameKind(fen) : null, gesture),
    };
  }
  return null;
}
