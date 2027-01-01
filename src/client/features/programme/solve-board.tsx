"use client";

import { useEffect, useMemo } from "react";
import { defaultPieces, type PieceRenderObject } from "react-chessboard";
import { circledSquareStyles, ESPORT_BOARD_OPTIONS, lastMoveSquareStyles } from "@/client/features/board/board-theme";
import { OPPONENT_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { moveSound } from "@/core/analysis/move-fx";
import { usePuzzleSolver, type PuzzleSolver } from "@/client/features/board/use-puzzle-solver";
import { uciSequenceToSan } from "@/core/chess/replay";

interface Position {
  puzzle_id: string;
  fen: string;
  solution_uci: string[];
  alternatives?: string[][];
  /** Dernier coup adverse, joué sur l'échiquier avant que l'élève ne prenne la main. */
  coup_installation?: { uci: string; san: string; fen_avant: string };
}

/** Le solveur commun de l'application, branché sur une position du Programme. `intro` : le dernier coup adverse se joue d'abord. */
export function useCoachSolver({ puzzle_id, fen, solution_uci, alternatives, coup_installation }: Position, { intro = false } = {}): PuzzleSolver {
  const puzzle = useMemo(
    () => ({ id: puzzle_id, fenBefore: fen, solution: solution_uci, solutionSan: uciSequenceToSan(fen, solution_uci), alternatives,
      setupMove: intro && coup_installation ? { uci: coup_installation.uci, san: coup_installation.san, fenBefore: coup_installation.fen_avant } : null }),
    [puzzle_id, fen, solution_uci, alternatives, coup_installation, intro],
  );
  // Sans moteur : ses analyses ne nourrissent qu'une jauge absente d'ici, et feraient attendre « Contre moi ».
  return usePuzzleSolver({ engine: null, puzzle });
}

const NoPiece = () => <svg viewBox="0 0 45 45" aria-hidden="true" />;
const INVISIBLE_PIECES: PieceRenderObject = Object.fromEntries(Object.keys(defaultPieces).map((piece) => [piece, NoPiece]));

/** `circles` : cases montrées par le coach. `blind` : les pièces sont là, mais on ne les voit pas. */
export function SolveBoard({ id, solver, circles = [], blind = false }: { id: string; solver: PuzzleSolver; circles?: readonly string[]; blind?: boolean }) {
  const { lastMove, phase } = solver;
  const { playFx } = useMoveFx();
  useEffect(() => {
    if (lastMove) playFx(phase === "solved" ? "excellent" : moveSound(lastMove.san));
  }, [lastMove, phase, playFx]);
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
