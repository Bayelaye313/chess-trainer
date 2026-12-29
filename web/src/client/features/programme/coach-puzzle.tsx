"use client";

/**
 * Un exercice en deux temps : repérer la faiblesse (noté par `scoreSkeleton`),
 * puis jouer le coup. La réussite complète, qui règle la difficulté des jours
 * suivants, demande les deux.
 */
import { useEffect, useRef, useState } from "react";
import { Chessboard } from "react-chessboard";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { circledSquareStyles, ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, LICHESS_BRUSH } from "@/client/features/board/board-theme";
import { describeWeaknesses, narrateMove } from "@/core/programme/coach-narration";
import type { SessionPuzzle } from "@/core/programme/dto";
import { scoreSkeleton, type SkeletonScore } from "@/core/programme/skeleton";
import { CoachSays, CoachStage } from "./coach-stage";
import { isTerminal, SolveBoard, useCoachSolver } from "./solve-board";

export interface PuzzleResult {
  skeletonOk: boolean;
  solved: boolean;
  markedSquares: string[];
  seconds: number;
}

export function CoachPuzzle({ item: { puzzle }, onResult, onNext }: { item: SessionPuzzle; onResult: (result: PuzzleResult) => void; onNext: () => void }) {
  const [marked, setMarked] = useState<string[]>([]);
  const [score, setScore] = useState<SkeletonScore | null>(null);
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const setup = puzzle.coup_installation;
  const side = puzzle.fen.split(" ")[1] === "w" ? "white" : "black";

  if (score) {
    return (
      <Solve
        puzzle={puzzle}
        score={score}
        onNext={onNext}
        onOver={(solved) => onResult({ skeletonOk: score.ok, solved, markedSquares: marked, seconds: Math.round((Date.now() - startedAt.current) / 1000) })}
      />
    );
  }

  const answer = (squares: string[]) => {
    setMarked(squares);
    setScore(scoreSkeleton(puzzle.squelette_cases, puzzle.squelette_coeur, squares));
  };
  return (
    <CoachStage
      board={
        <Chessboard
          options={{
            ...ESPORT_BOARD_OPTIONS,
            id: `reperage-${puzzle.puzzle_id}`,
            position: puzzle.fen,
            boardOrientation: side,
            allowDragging: false,
            onSquareClick: ({ square }) => setMarked((all) => (all.includes(square) ? all.filter((other) => other !== square) : [...all, square])),
            squareStyles: { ...(setup ? lastMoveSquareStyles(setup.uci.slice(0, 2), setup.uci.slice(2, 4)) : {}), ...circledSquareStyles(marked, LICHESS_BRUSH.blue) },
          }}
        />
      }
    >
      <CoachSays title="Avant de jouer, où est la faiblesse ?">
        <p>
          Tu as les {side === "white" ? "Blancs" : "Noirs"}. Touche ce que tu veux attaquer : pièce sans défenseur, pièce clouée, roi exposé…
        </p>
      </CoachSays>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" disabled={marked.length === 0} onClick={() => answer(marked)}>
          J&apos;ai repéré
        </Button>
        <Button onClick={() => answer([])}>Je ne vois pas</Button>
      </div>
    </CoachStage>
  );
}

function Solve({ puzzle, score, onOver, onNext }: { puzzle: SessionPuzzle["puzzle"]; score: SkeletonScore; onOver: (solved: boolean) => void; onNext: () => void }) {
  const solver = useCoachSolver(puzzle);
  const over = isTerminal(solver);
  const solved = solver.phase === "solved";
  const sent = useRef(false);
  useEffect(() => {
    if (!over || sent.current) return;
    sent.current = true;
    onOver(solved);
  }, [over, solved, onOver]);

  const { fen, solution_uci, squelette_cases, squelette_coeur } = puzzle;
  const key = squelette_cases.filter((square) => squelette_coeur.includes(square.case));
  const untouched = !solver.lastMove;
  const moves = Math.ceil(solution_uci.length / 2);

  return (
    <CoachStage board={<SolveBoard id={`exercice-${puzzle.puzzle_id}`} solver={solver} circles={untouched ? key.map((square) => square.case) : []} />}>
      {over ? (
        <CoachSays tone={solved ? "success" : "danger"} title={solved ? "Trouvé !" : "Pas cette fois. L'idée était :"}>
          <p>{narrateMove(fen, solution_uci[0], true)}</p>
        </CoachSays>
      ) : solver.lastWrongUci ? (
        <CoachSays tone="warning" title="Ce n'est pas le bon coup.">
          <p>
            {describeWeaknesses(fen, key)} Il te reste {solver.attemptsLeft} essai{solver.attemptsLeft > 1 ? "s" : ""}.
          </p>
        </CoachSays>
      ) : !untouched ? (
        <CoachSays tone="success" title="Bien joué. Continue.">
          <p>L&apos;adversaire répond : trouve la suite.</p>
        </CoachSays>
      ) : (
        <CoachSays tone={score.ok ? "success" : "neutral"} title={score.ok ? "Bien vu !" : "Voilà ce qu'il y avait à voir."}>
          <p>{describeWeaknesses(fen, key)}</p>
          <p>À toi de jouer{moves > 1 ? `, en ${moves} coups` : ""}.</p>
        </CoachSays>
      )}
      {over && (
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={onNext}>
            Suivant
            <ArrowRight aria-hidden="true" />
          </Button>
          {solver.canReveal && <Button onClick={solver.requestReveal}>Rejouer la solution</Button>}
        </div>
      )}
    </CoachStage>
  );
}
