"use client";

/** Le coach explique l'idée du jour sur l'échiquier, la joue, puis passe la main. */
import { useMemo, useState } from "react";
import { Chessboard } from "react-chessboard";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { circledSquareStyles, ESPORT_BOARD_OPTIONS, lastMoveSquareStyles } from "@/client/features/board/board-theme";
import { OPPONENT_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import type { CoachBrief } from "@/core/programme/coach-briefs";
import { describeWeaknesses, narrateMove } from "@/core/programme/coach-narration";
import type { CoachDemo, ProgrammeSessionPayload } from "@/core/programme/dto";
import { replayPlies } from "@/core/chess/replay";
import { CoachSays, CoachStage } from "./coach-stage";
import { isTerminal, SolveBoard, useCoachSolver } from "./solve-board";

/** `warning` : quand l'idée ne marche pas, dit avant de passer à la suite. */
export function CoachLesson({ payload, warning, onDone }: { payload: Pick<ProgrammeSessionPayload, "brief" | "demo" | "cours">; warning?: string; onDone: () => void }) {
  const [trying, setTrying] = useState(false);
  /** Au retour d'un essai, la démonstration reprend au premier coup. */
  const [firstStep, setFirstStep] = useState(0);
  const { brief, demo, cours } = payload;
  if (!demo) {
    return (
      <CoachSays title={brief.idee}>
        <p>{brief.reflexe}</p>
        <Button variant="primary" onClick={onDone}>
          Continuer
        </Button>
      </CoachSays>
    );
  }
  return (
    <div className="space-y-6">
      {trying ? (
        <YourTurn demo={demo} reflexe={brief.reflexe} warning={warning} onReplay={() => setTrying(false)} onDone={onDone} />
      ) : (
        <Demonstration
          brief={brief}
          demo={demo}
          firstStep={firstStep}
          onTry={() => {
            setFirstStep(1);
            setTrying(true);
          }}
        />
      )}
      {cours && (
        <Disclosure summary="Le cours complet" meta={cours.metaphor.nom} className="border-b">
          <p className="max-w-[68ch] text-base leading-relaxed text-foreground-muted">{cours.texte}</p>
        </Disclosure>
      )}
    </div>
  );
}

function Demonstration({ brief, demo, firstStep, onTry }: { brief: CoachBrief; demo: CoachDemo; firstStep: number; onTry: () => void }) {
  const { fen, solution_uci, squelette_cases, squelette_coeur, puzzle_id } = demo.puzzle;
  const plies = useMemo(() => replayPlies(fen, solution_uci), [fen, solution_uci]);
  /** Nombre de coups déjà joués par le coach. */
  const [step, setStep] = useState(firstStep);
  const last = step > 0 ? solution_uci[step - 1] : null;
  const isWhite = fen.split(" ")[1] === "w";
  const isOver = step === solution_uci.length;
  // Les cases que la combinaison exploite d'abord ; le reste du décor attend.
  const key = squelette_cases.filter((square) => squelette_coeur.includes(square.case));

  return (
    <CoachStage
      board={
        <Chessboard
          options={{
            ...ESPORT_BOARD_OPTIONS,
            id: `lecon-${puzzle_id}`,
            position: step === 0 ? fen : plies[step - 1].fenAfter,
            boardOrientation: isWhite ? "white" : "black",
            allowDragging: false,
            animationDurationInMs: OPPONENT_MOVE_ANIMATION_MS,
            squareStyles: last ? lastMoveSquareStyles(last.slice(0, 2), last.slice(2, 4)) : circledSquareStyles(key.slice(0, 3).map((square) => square.case)),
          }}
        />
      }
    >
      {step > 0 ? (
        <>
          <CoachSays title={step === 1 ? "Regarde bien le premier coup." : isOver ? "Et voilà." : undefined}>
            <ol className="space-y-1.5">
              {solution_uci.slice(0, step).map((uci, index) => (
                <li key={index} className={index === step - 1 ? "text-foreground" : "text-foreground-muted"}>
                  {narrateMove(index === 0 ? fen : plies[index - 1].fenAfter, uci, index % 2 === 0)}
                </li>
              ))}
            </ol>
          </CoachSays>
          <div className="flex flex-wrap gap-2">
            {isOver ? (
              <Button variant="primary" onClick={onTry}>
                À moi de le jouer
                <ArrowRight aria-hidden="true" />
              </Button>
            ) : (
              <Button variant="primary" onClick={() => setStep(step + 1)}>
                Coup suivant
                <ArrowRight aria-hidden="true" />
              </Button>
            )}
            {step > 1 && (
              <Button onClick={() => setStep(1)}>
                <RotateCcw aria-hidden="true" />
                Revoir
              </Button>
            )}
          </div>
        </>
      ) : (
        <>
          <CoachSays title={brief.idee}>
            <p>
              Ici, tu joues les {isWhite ? "Blancs" : "Noirs"}. {demo.onTopic ? "" : "C'est un exercice du jour, pour t'échauffer. "}
              {describeWeaknesses(fen, key)}
            </p>
            <p>
              Pose-toi la question : <strong>{brief.question}</strong>
            </p>
          </CoachSays>
          <Button variant="primary" data-primary-action onClick={() => setStep(1)}>
            Montre-moi
            <ArrowRight aria-hidden="true" />
          </Button>
        </>
      )}
    </CoachStage>
  );
}

function YourTurn({ demo, reflexe, warning, onReplay, onDone }: { demo: CoachDemo; reflexe: string; warning?: string; onReplay: () => void; onDone: () => void }) {
  const solver = useCoachSolver(demo.puzzle);
  const over = isTerminal(solver);
  return (
    <CoachStage board={<SolveBoard id={`essai-${demo.puzzle.puzzle_id}`} solver={solver} />}>
      {over ? (
        <CoachSays tone={solver.phase === "solved" ? "success" : "warning"} title={solver.phase === "solved" ? "Exactement. Retiens ce réflexe :" : "Pas grave, l'important est le réflexe :"}>
          <p>{reflexe}</p>
          {warning && (
            <p>
              <strong>Attention :</strong> {warning}
            </p>
          )}
        </CoachSays>
      ) : (
        <CoachSays tone={solver.lastWrongUci ? "warning" : "neutral"} title={solver.lastWrongUci ? "Ce n'est pas le coup que je t'ai montré." : "À toi. Rejoue ce que tu viens de voir."}>
          {solver.lastWrongUci && <p>Reprends depuis la même position, ou revois la démonstration.</p>}
        </CoachSays>
      )}
      <div className="flex flex-wrap gap-2">
        {over && (
          <Button variant="primary" onClick={onDone}>
            Continuer
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
        {solver.phase !== "solved" && (
          <Button onClick={onReplay}>
            <RotateCcw aria-hidden="true" />
            Revoir la démonstration
          </Button>
        )}
      </div>
    </CoachStage>
  );
}
