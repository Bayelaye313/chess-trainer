"use client";

/**
 * Dernière étape de la séance (page `/seance`) : les cartes d'erreurs figées
 * pour aujourd'hui, l'une après l'autre. Chacune rappelle la partie d'où vient l'erreur.
 * Quitter ne perd rien : la séance reprend au premier exercice non noté.
 */
import { CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PuzzleBoard } from "@/client/features/board/puzzle-board";
import { SeriesEnd } from "@/client/features/day-session/series-end";
import type { ReviewGrade } from "@/core/puzzle/auto-grade";
import { formatRelativeDate } from "@/lib/relative-time";
import { IDEA_LABEL, QUALITY_LABEL, WEAKNESS_LABEL } from "@/lib/labels";
import { describeMoveClock } from "@/lib/time-control";
import { getNextPuzzle, submitPuzzleAnswer } from "@/server/actions/practice";
import type { DeckPuzzle } from "@/server/queries/reviews";

type SessionState = { status: "loading" } | { status: "error" } | { status: "done" } | { status: "puzzle"; puzzle: DeckPuzzle };

function PuzzleOrigin({ puzzle }: { puzzle: DeckPuzzle }) {
  const { origin, ideaTest } = puzzle;
  if (!origin) return null;
  const mistake = origin.quality === "blunder" || origin.quality === "inaccuracy" ? ` (${QUALITY_LABEL[origin.quality].toLowerCase()})` : "";
  return (
    <p className="text-sm text-foreground-muted">
      {/* Nommer l'erreur donnerait l'idée à vérifier. */}
      {!ideaTest && <span className="font-medium text-foreground">{WEAKNESS_LABEL[origin.weakness]} · </span>}
      {origin.playedAt && `Ta partie ${origin.opponent ? `contre ${origin.opponent}, ` : ""}${formatRelativeDate(new Date(origin.playedAt))} · `}
      {origin.playedSan && (
        <>
          Tu avais joué <span className="font-mono text-foreground">{origin.playedSan}</span>
          {mistake}. {origin.clock && `${describeMoveClock(origin.clock)}. `}Trouve mieux.
        </>
      )}
    </p>
  );
}

function describeIdeaTest({ idea, opponent, playedAt }: NonNullable<DeckPuzzle["ideaTest"]>, isFound: boolean) {
  const source = `ta partie${opponent ? ` contre ${opponent}` : ""}${playedAt ? `, ${formatRelativeDate(new Date(playedAt))}` : ""}`;
  return (
    <>
      <span className="font-medium text-foreground">C&apos;était une vérification.</span> Même idée que dans {source} : {IDEA_LABEL[idea]}.{" "}
      {isFound ? "Tu l'as retrouvée dans une position que tu n'avais jamais travaillée." : "Tu connais l'autre position, mais l'idée ne vient pas encore seule. On y reviendra."}
    </>
  );
}

/** `total` : les cartes de cette séance, celles déjà faites aujourd'hui comprises. */
export function ErrorSession({ total, initialDone }: { total: number; initialDone: number }) {
  const [state, setState] = useState<SessionState>({ status: "loading" });
  const [grades, setGrades] = useState<ReviewGrade[]>([]);
  const [attempt, setAttempt] = useState(0);
  // `initialDone` date de l'ouverture : un rafraîchissement serveur ne doit pas compter deux fois.
  const [doneAtStart] = useState(initialDone);

  useEffect(() => {
    let cancelled = false;
    getNextPuzzle("daily").then(
      (puzzle) => !cancelled && setState(puzzle ? { status: "puzzle", puzzle } : { status: "done" }),
      () => !cancelled && setState({ status: "error" }),
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  async function handleGraded(puzzle: DeckPuzzle, grade: ReviewGrade, playedUci: string | null, solvedMs: number) {
    try {
      await submitPuzzleAnswer({ puzzleId: puzzle.id, grade, playedUci, solvedMs, isIdeaTest: puzzle.ideaTest !== null });
      setGrades((previous) => [...previous, grade]);
      // Une séance courte ne prend que les premières cartes du jour.
      const next = doneAtStart + grades.length + 1 < total ? await getNextPuzzle("daily") : null;
      setState(next ? { status: "puzzle", puzzle: next } : { status: "done" });
    } catch {
      setState({ status: "error" });
    }
  }

  const done = Math.min(total, doneAtStart + grades.length);
  const toReview = grades.filter((grade) => grade === "again").length;

  return (
    <section aria-label="Tes erreurs du jour" className="mx-auto max-w-[1100px] space-y-4">
      {state.status === "puzzle" && (
        <p className="text-sm text-foreground-muted">
          Exercice {Math.min(total, done + 1)} sur {total}
        </p>
      )}
      <div
        role="progressbar"
        aria-label="Avancement des exercices"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="h-1.5 overflow-hidden rounded-full bg-surface-muted"
      >
        <div className="h-full rounded-full bg-best transition-[width]" style={{ width: `${total === 0 ? 0 : (done / total) * 100}%` }} />
      </div>

      {state.status === "loading" && (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-foreground-muted">Chargement de l&apos;exercice…</p>
      )}

      {state.status === "error" && (
        <div role="alert" className="rounded-lg border border-border bg-surface p-8 text-center">
          <p className="font-medium">L&apos;exercice n&apos;a pas pu être chargé ou enregistré.</p>
          <Button
            variant="primary"
            className="mt-4"
            onClick={() => {
              setState({ status: "loading" });
              setAttempt((n) => n + 1);
            }}
          >
            Réessayer
          </Button>
        </div>
      )}

      {state.status === "done" && (
        <div className="rounded-lg border border-border bg-surface p-8 text-center">
          <p className="flex items-center justify-center gap-2 text-lg font-semibold">
            <CircleCheck aria-hidden="true" className="size-5 text-success" />
            Tes erreurs du jour sont travaillées
          </p>
          {grades.length > 0 && (
            <p className="mt-1 text-sm text-foreground-muted">
              {toReview === 0
                ? "Bien joué. Chaque exercice reviendra au bon moment pour que tu ne l'oublies pas."
                : `${toReview} exercice${toReview > 1 ? "s" : ""} à retravailler : ${toReview > 1 ? "ils reviendront" : "il reviendra"} vite dans une prochaine séance.`}
            </p>
          )}
          <div className="mt-5 flex justify-center">
            <SeriesEnd />
          </div>
        </div>
      )}

      {state.status === "puzzle" && (
        <>
          <PuzzleOrigin puzzle={state.puzzle} />
          <PuzzleBoard
            key={state.puzzle.id}
            puzzle={state.puzzle}
            coachComment={state.puzzle.coachComment}
            surprise={state.puzzle.ideaTest ? describeIdeaTest.bind(null, state.puzzle.ideaTest) : undefined}
            onGraded={(grade, playedUci, solvedMs) => handleGraded(state.puzzle, grade, playedUci, solvedMs)}
          />
        </>
      )}
    </section>
  );
}
