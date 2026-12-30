"use client";

/**
 * Deux façons de poser un exercice :
 * - `spot` : repérer la faiblesse (noté par `scoreSkeleton`), puis jouer ;
 * - `direct` : l'adversaire joue, à l'élève de répondre, comme en partie.
 * La réussite complète, qui règle la difficulté des jours suivants, demande
 * d'avoir vu la faiblesse seul (sans indice) et trouvé le coup.
 */
import { useEffect, useRef, useState } from "react";
import { Chessboard } from "react-chessboard";
import { ArrowRight, Lightbulb } from "lucide-react";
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

interface PuzzleProps {
  item: SessionPuzzle;
  /** Réussites d'affilée avant cet exercice. */
  streak: number;
  onResult: (result: PuzzleResult) => void;
  onNext: () => void;
}

export function CoachPuzzle({ mode, ...props }: PuzzleProps & { mode: "spot" | "direct" }) {
  return mode === "spot" ? <SpotFirst {...props} /> : <Direct {...props} />;
}

/** « Trouvé ! 3 de suite. » */
const solvedTitle = (streak: number) => (streak >= 2 ? `Trouvé ! ${streak} de suite.` : "Trouvé !");

function Direct({ item: { puzzle }, streak, onResult, onNext }: PuzzleProps) {
  const solver = useCoachSolver(puzzle, { intro: true });
  const [hinted, setHinted] = useState(false);
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const over = isTerminal(solver);
  const solved = solver.phase === "solved";
  const sent = useRef(false);
  useEffect(() => {
    if (!over || sent.current) return;
    sent.current = true;
    onResult({ skeletonOk: !hinted, solved, markedSquares: [], seconds: Math.round((Date.now() - startedAt.current) / 1000) });
  }, [over, solved, hinted, onResult]);

  const { fen, solution_uci, squelette_cases, squelette_coeur, coup_installation: setup } = puzzle;
  const key = squelette_cases.filter((square) => squelette_coeur.includes(square.case));
  const untouched = !solver.lastMove;
  const { attemptsLeft } = solver;

  return (
    <CoachStage board={<SolveBoard id={`exercice-${puzzle.puzzle_id}`} solver={solver} circles={hinted && untouched ? key.map((square) => square.case) : []} />}>
      {over ? (
        <CoachSays tone={solved ? "success" : "danger"} title={!solved ? "Pas cette fois. L'idée était :" : hinted ? "Trouvé, avec un indice." : solvedTitle(streak + 1)}>
          <p>{narrateMove(fen, solution_uci[0], true)}</p>
        </CoachSays>
      ) : solver.lastWrongUci ? (
        <CoachSays tone="warning" title="Ce n'est pas le bon coup.">
          <p>
            {hinted ? describeWeaknesses(fen, key) : "Regarde ses pièces sans défense et son roi."} Il te reste {attemptsLeft} essai{attemptsLeft > 1 ? "s" : ""}.
          </p>
        </CoachSays>
      ) : !untouched ? (
        <CoachSays tone="success" title="Bien joué. Continue.">
          <p>L&apos;adversaire a répondu : trouve la suite.</p>
        </CoachSays>
      ) : (
        <CoachSays title={solver.introPlaying ? "Regarde son dernier coup…" : setup ? `Il vient de jouer ${setup.san}. À toi.` : "À toi de jouer."}>
          <p>{hinted ? describeWeaknesses(fen, key) : `Tu as les ${solver.playerColor === "w" ? "Blancs" : "Noirs"}. Comme en partie : personne ne te dit ce qu'il y a à voir.`}</p>
        </CoachSays>
      )}
      <div className="flex flex-wrap gap-2">
        {over ? (
          <>
            <Button variant="primary" onClick={onNext}>
              Suivant
              <ArrowRight aria-hidden="true" />
            </Button>
            {solver.canReveal && <Button onClick={solver.requestReveal}>Rejouer la solution</Button>}
          </>
        ) : (
          <Button disabled={hinted || solver.introPlaying} onClick={() => setHinted(true)}>
            <Lightbulb aria-hidden="true" />
            Un indice
          </Button>
        )}
      </div>
    </CoachStage>
  );
}

function SpotFirst({ item: { puzzle }, streak, onResult, onNext }: PuzzleProps) {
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
        streak={streak}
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

function Solve({ puzzle, score, streak, onOver, onNext }: { puzzle: SessionPuzzle["puzzle"]; score: SkeletonScore; streak: number; onOver: (solved: boolean) => void; onNext: () => void }) {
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
        <CoachSays tone={solved ? "success" : "danger"} title={solved ? solvedTitle(score.ok ? streak + 1 : 0) : "Pas cette fois. L'idée était :"}>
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
