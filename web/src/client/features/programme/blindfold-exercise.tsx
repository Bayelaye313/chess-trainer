"use client";

/** Jouer de tête : la position s'affiche une seule fois, puis les pièces deviennent invisibles et le coup se joue quand même. */
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { narrateMove } from "@/core/programme/coach-narration";
import type { BlindfoldExercise as Blindfold } from "@/core/programme/types";
import { Chessboard } from "react-chessboard";
import { ESPORT_BOARD_OPTIONS } from "@/client/features/board/board-theme";
import { CoachSays, CoachStage } from "./coach-stage";
import { isTerminal, SolveBoard, useCoachSolver } from "./solve-board";

export function BlindfoldExercise({ exercise, onResult, onNext }: { exercise: Blindfold; onResult: (solved: boolean) => void; onNext: () => void }) {
  const { fen_affichee_une_fois: fen, solution_uci, puzzle_id, duree_affichage_s } = exercise;
  /** `null` : pas encore commencé ; 0 : les pièces ont disparu. */
  const [left, setLeft] = useState<number | null>(null);
  const isWhite = fen.split(" ")[1] === "w";

  useEffect(() => {
    if (left === null || left === 0) return;
    const timer = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);

  if (left === 0) return <PlayBlind position={{ puzzle_id, fen, solution_uci }} onResult={onResult} onNext={onNext} />;

  return (
    <CoachStage
      board={
        <Chessboard
          options={{ ...ESPORT_BOARD_OPTIONS, id: `memoire-${puzzle_id}`, position: left === null ? "8/8/8/8/8/8/8/8" : fen, boardOrientation: isWhite ? "white" : "black", allowDragging: false }}
        />
      }
    >
      {left === null ? (
        <>
          <CoachSays title="Dernier défi : joue sans voir les pièces.">
            <p>
              Tu as {duree_affichage_s} secondes pour retenir la position. Ensuite les pièces deviennent invisibles, et tu joues ton coup de mémoire. Tu as les {isWhite ? "Blancs" : "Noirs"}.
            </p>
          </CoachSays>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => setLeft(duree_affichage_s)}>
              Montre la position
            </Button>
            <Button variant="ghost" onClick={onNext}>
              Passer
            </Button>
          </div>
        </>
      ) : (
        <>
          <CoachSays title="Retiens d'abord les rois, puis les grosses pièces.">
            <p>
              Cherche déjà ton coup. Il te reste <span className="font-mono font-semibold tabular-nums">{left} s</span>.
            </p>
          </CoachSays>
          <Button onClick={() => setLeft(0)}>Je suis prêt, cache tout</Button>
        </>
      )}
    </CoachStage>
  );
}

function PlayBlind({ position, onResult, onNext }: { position: { puzzle_id: string; fen: string; solution_uci: string[] }; onResult: (solved: boolean) => void; onNext: () => void }) {
  const solver = useCoachSolver(position);
  const over = isTerminal(solver);
  const solved = solver.phase === "solved";
  const { lastMove } = solver;
  return (
    <CoachStage board={<SolveBoard id={`aveugle-${position.puzzle_id}`} solver={solver} blind={!over} />}>
      {over ? (
        <CoachSays tone={solved ? "success" : "warning"} title={solved ? "De tête ! Impressionnant." : "C'est difficile, et c'est normal."}>
          <p>{narrateMove(position.fen, position.solution_uci[0], true)}</p>
        </CoachSays>
      ) : (
        <CoachSays
          tone={solver.lastWrongUci ? "warning" : lastMove ? "success" : "neutral"}
          title={solver.lastWrongUci ? "Ce n'est pas ça." : lastMove ? `Dernier coup joué : ${lastMove.san}. Continue.` : "Les pièces sont toujours là, à leur place."}
        >
          <p>
            Touche la case de ta pièce, puis sa case d&apos;arrivée.
            {solver.lastWrongUci && ` Il te reste ${solver.attemptsLeft} essai${solver.attemptsLeft > 1 ? "s" : ""}.`}
          </p>
        </CoachSays>
      )}
      {over ? (
        <Button
          variant="primary"
          onClick={() => {
            onResult(solved);
            onNext();
          }}
        >
          Continuer
          <ArrowRight aria-hidden="true" />
        </Button>
      ) : (
        <Button variant="ghost" onClick={onNext}>
          Passer
        </Button>
      )}
    </CoachStage>
  );
}
