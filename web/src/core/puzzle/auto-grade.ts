/**
 * La note d'une carte, déduite de ce que le joueur a fait sur l'échiquier.
 *
 * Le premier coup décide : c'est lui qui corrige l'erreur de la partie, et en
 * partie il n'y a pas de deuxième essai. Un coup trouvé après un raté, donc
 * avec un indice, n'est pas un souvenir.
 */
import { Chess } from "chess.js";
import { isAcceptedPlayerMove, isEquivalentAlternative, type SolvablePuzzle } from "./solve-state";

export type ReviewGrade = "again" | "hard" | "good" | "easy";

/** Par coup à trouver : en dessous, la réponse est venue tout de suite. */
export const FAST_MS = 10_000;
/** Par coup à trouver : au-delà, il a fallu tout recalculer. */
export const SLOW_MS = 60_000;

export interface PuzzleAnswer {
  isSolved: boolean;
  /** Le tout premier coup joué était le bon. */
  isFirstMoveRight: boolean;
  /** Essais ratés, sur toute la suite. */
  mistakes: number;
  /** Coups du joueur dans la solution. */
  moveCount: number;
  /** De la position prête à jouer jusqu'au dernier coup trouvé. */
  thinkingMs: number;
}

export function gradeAnswer({ isSolved, isFirstMoveRight, mistakes, moveCount, thinkingMs }: PuzzleAnswer): ReviewGrade {
  if (!isSolved || !isFirstMoveRight) return "again";
  if (mistakes > 0) return "hard";
  const perMove = thinkingMs / Math.max(1, moveCount);
  if (perMove <= FAST_MS) return "easy";
  return perMove > SLOW_MS ? "hard" : "good";
}

/** Le coup enregistré était-il accepté comme premier coup de la solution ? */
export function isRightFirstMove({ fenBefore, solution, alternatives }: Pick<SolvablePuzzle, "fenBefore" | "solution" | "alternatives">, uci: string): boolean {
  if (isEquivalentAlternative(alternatives, 0, uci)) return true;
  try {
    const board = new Chess(fenBefore);
    board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined });
    return isAcceptedPlayerMove(solution, 0, uci, board.isCheckmate());
  } catch {
    return false;
  }
}

/**
 * Corrige une note choisie à la main quand on ne connaît que le premier coup.
 * La fin d'une suite de plusieurs coups est inconnue : note prudente. Une note
 * de réussite déjà donnée est gardée.
 */
export function correctGrade(recorded: ReviewGrade, isFirstMoveRight: boolean, moveCount: number): ReviewGrade {
  if (!isFirstMoveRight) return "again";
  if (recorded !== "again") return recorded;
  return moveCount === 1 ? "good" : "hard";
}
