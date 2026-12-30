"use client";

/** Un exercice de l'Académie : l'adversaire joue, l'élève répond, le coach raconte la suite. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CoachSays, CoachStage } from "@/client/features/programme/coach-stage";
import { isTerminal, SolveBoard, useCoachSolver } from "@/client/features/programme/solve-board";
import { replayPlies } from "@/core/chess/replay";
import { describeWeaknesses, narrateMove } from "@/core/programme/coach-narration";
import type { CoachPosition } from "@/core/programme/types";

export interface PatternPuzzleResult {
  solved: boolean;
  hinted: boolean;
  seconds: number;
}

interface PatternPuzzleProps {
  position: CoachPosition;
  /** Ce que demande le coach avant le premier coup. */
  prompt: ReactNode;
  caption?: ReactNode;
  solvedTitle: string;
  /** Sous le commentaire, une fois l'exercice fini. */
  afterwards?: ReactNode;
  nextLabel?: string;
  onResult?: (result: PatternPuzzleResult) => void;
  onNext: () => void;
}

export function PatternPuzzle({ position, prompt, caption, solvedTitle, afterwards, nextLabel = "Suivant", onResult, onNext }: PatternPuzzleProps) {
  const solver = useCoachSolver(position, { intro: true });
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
    onResult?.({ solved, hinted, seconds: Math.round((Date.now() - startedAt.current) / 1000) });
  }, [over, solved, hinted, onResult]);

  const { fen, solution_uci, squelette_cases, squelette_coeur, coup_installation: setup } = position;
  const key = squelette_cases.filter((square) => squelette_coeur.includes(square.case));
  const untouched = !solver.lastMove;
  const side = solver.playerColor === "w" ? "Blancs" : "Noirs";
  const { attemptsLeft } = solver;

  return (
    <CoachStage board={<SolveBoard id={`pattern-${position.puzzle_id}`} solver={solver} circles={hinted && untouched ? key.map((square) => square.case) : []} />}>
      {caption}
      {over ? (
        <CoachSays tone={solved ? "success" : "danger"} title={!solved ? "Pas cette fois. Il fallait jouer :" : hinted ? "Trouvé, avec un indice." : solvedTitle}>
          <Story fen={fen} line={solution_uci} />
        </CoachSays>
      ) : solver.lastWrongUci ? (
        <CoachSays tone="warning" title="Ce n'est pas le bon coup.">
          <p>
            {hinted ? describeWeaknesses(fen, key) : prompt} Il te reste {attemptsLeft} essai{attemptsLeft > 1 ? "s" : ""}.
          </p>
        </CoachSays>
      ) : !untouched ? (
        <CoachSays tone="success" title="Bien joué. Continue.">
          <p>L&apos;adversaire a répondu : trouve la suite.</p>
        </CoachSays>
      ) : (
        <CoachSays title={solver.introPlaying ? "Regarde son dernier coup…" : setup ? `Il vient de jouer ${setup.san}. À toi, avec les ${side}.` : `À toi, avec les ${side}.`}>
          <p>{hinted ? describeWeaknesses(fen, key) : prompt}</p>
        </CoachSays>
      )}
      {over && afterwards}
      <div className="flex flex-wrap gap-2">
        {over ? (
          <>
            <Button variant="primary" onClick={onNext}>
              {nextLabel}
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

/** Coups racontés, les deux camps compris : au-delà, la suite se rejoue sur l'échiquier. */
const TOLD_PLIES = 5;

function Story({ fen, line }: { fen: string; line: readonly string[] }) {
  const plies = replayPlies(fen, line.slice(0, TOLD_PLIES));
  return (
    <ol className="space-y-1">
      {plies.map((_, index) => (
        <li key={index}>{narrateMove(index === 0 ? fen : plies[index - 1].fenAfter, line[index], index % 2 === 0)}</li>
      ))}
    </ol>
  );
}

/** Où on en est dans une série, et comment ça s'est passé jusque-là. */
export function SeriesProgress({ label, index, results }: { label: string; index: number; results: readonly (boolean | null)[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="text-sm text-foreground-muted">
        {label} {index + 1} sur {results.length}
      </p>
      <ol aria-hidden="true" className="flex min-w-40 flex-1 gap-1">
        {results.map((result, i) => (
          <li key={i} className={`h-2 flex-1 rounded-full ${result === true ? "bg-best" : result === false ? "bg-blunder" : i === index ? "bg-foreground" : "bg-border"}`} />
        ))}
      </ol>
    </div>
  );
}
