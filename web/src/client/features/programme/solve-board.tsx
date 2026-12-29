"use client";

import { useMemo } from "react";
import { defaultPieces, type PieceRenderObject } from "react-chessboard";
import { useEngine } from "@/client/engine/engine-context";
import { circledSquareStyles, ESPORT_BOARD_OPTIONS, lastMoveSquareStyles } from "@/client/features/board/board-theme";
import { OPPONENT_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { usePuzzleSolver, type PuzzleSolver } from "@/client/features/board/use-puzzle-solver";
import { uciSequenceToSan } from "@/core/chess/replay";

interface Position {
  puzzle_id: string;
  fen: string;
  solution_uci: string[];
  alternatives?: string[][];
}

/** Le solveur commun de l'application, branché sur une position du Programme. */
export function useCoachSolver({ puzzle_id, fen, solution_uci, alternatives }: Position): PuzzleSolver {
  const { engine } = useEngine();
  const puzzle = useMemo(
    () => ({ id: puzzle_id, fenBefore: fen, solution: solution_uci, solutionSan: uciSequenceToSan(fen, solution_uci), alternatives }),
    [puzzle_id, fen, solution_uci, alternatives],
  );
  return usePuzzleSolver({ engine, puzzle });
}

const NoPiece = () => <svg viewBox="0 0 45 45" aria-hidden="true" />;
const INVISIBLE_PIECES: PieceRenderObject = Object.fromEntries(Object.keys(defaultPieces).map((piece) => [piece, NoPiece]));

/** `circles` : cases montrées par le coach. `blind` : les pièces sont là, mais on ne les voit pas. */
export function SolveBoard({ id, solver, circles = [], blind = false }: { id: string; solver: PuzzleSolver; circles?: readonly string[]; blind?: boolean }) {
  const { lastMove } = solver;
  return (
    <PlayableChessboard
      options={{
        ...ESPORT_BOARD_OPTIONS,
        ...(blind ? { pieces: INVISIBLE_PIECES } : {}),
        id,
        position: solver.fen,
        boardOrientation: solver.playerColor === "w" ? "white" : "black",
        onPieceDrop: solver.onPieceDrop,
        canDragPiece: solver.canDragPiece,
        arrows: solver.boardArrows,
        squareStyles: { ...(lastMove ? lastMoveSquareStyles(lastMove.from, lastMove.to) : {}), ...circledSquareStyles(circles) },
        animationDurationInMs: OPPONENT_MOVE_ANIMATION_MS,
      }}
    />
  );
}

export const isTerminal = ({ phase }: PuzzleSolver) => phase === "solved" || phase === "failed";
