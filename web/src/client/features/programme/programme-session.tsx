"use client";

/**
 * Une séance avec le coach, étape par étape : il explique, montre l'idée dans
 * les parties du joueur, le fait pratiquer, puis fait le bilan. Les résultats
 * sont enregistrés au fil de l'eau : une séance interrompue se reprend.
 */
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useUrlState } from "@/client/navigation/use-trail";
import { Button, ButtonLink } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import type { ProgrammeSessionOutcome, ProgrammeSessionPayload, SessionPuzzle } from "@/core/programme/dto";
import { finishProgrammeSession, saveProgrammeResult } from "@/server/actions/programme";
import { BlindfoldExercise } from "./blindfold-exercise";
import { CoachLesson } from "./coach-lesson";
import { CoachPuzzle, type PuzzleResult } from "./coach-puzzle";
import { CoachSays } from "./coach-stage";
import { OwnGameStep } from "./own-game-step";
import { RecallStep } from "./recall-step";

type StepId = "lesson" | "games" | "practice" | "recall" | "retention" | "mix" | "blindfold" | "summary";

const LABEL: Record<StepId, string> = {
  lesson: "L'idée",
  games: "Tes parties",
  practice: "Exercices",
  recall: "Rappel",
  retention: "Test",
  mix: "Mélange",
  blindfold: "De tête",
  summary: "Bilan",
};

const ROLES: Partial<Record<StepId, readonly SessionPuzzle["role"][]>> = {
  practice: ["echauffement", "puzzle"],
  retention: ["retention"],
  mix: ["entrelace"],
};

const resultKey = (role: string, puzzleId: string) => `${role}:${puzzleId}`;

export function ProgrammeSession({ payload, onExit }: { payload: ProgrammeSessionPayload; onExit: () => void }) {
  const [results, setResults] = useState(() => new Map(payload.done.map((d) => [resultKey(d.role, d.puzzleId), d.skeletonOk && d.solved])));
  const itemsOf = (id: StepId) => payload.puzzles.filter(({ role }) => ROLES[id]?.includes(role));
  const missingIn = (id: StepId) => itemsOf(id).filter(({ role, puzzle }) => !results.has(resultKey(role, puzzle.puzzle_id))).length;

  const isReview = payload.recall.length > 0 || payload.demo === null;
  const steps = (isReview ? (["recall", "retention", "mix", "blindfold", "summary"] as const) : (["lesson", "games", "practice", "blindfold", "summary"] as const)).filter((id) => {
    if (id === "recall") return payload.recall.length > 0;
    if (id === "games") return payload.ownGames.length > 0;
    if (id === "blindfold") return payload.blindfold !== null;
    return ROLES[id] === undefined || itemsOf(id).length > 0;
  });
  const required = steps.filter((id) => ROLES[id]);

  // L'étape de l'adresse (retour d'une partie), sinon les exercices qui restent.
  const { params, setUrl } = useUrlState();
  const [current, setCurrent] = useState<StepId>(() => steps.find((id) => id === params.get("etape")) ?? (payload.done.length === 0 ? steps[0] : (required.find((id) => missingIn(id) > 0) ?? "summary")));
  const [visited, setVisited] = useState<ReadonlySet<StepId>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const isDone = (id: StepId) => (ROLES[id] ? missingIn(id) === 0 : visited.has(id) && id !== current);
  const goTo = (id: StepId) => {
    setVisited((all) => new Set(all).add(current));
    setCurrent(id);
    setUrl({ etape: id });
    window.scrollTo({ top: 0 });
  };
  const next = () => goTo(steps[Math.min(steps.indexOf(current) + 1, steps.length - 1)]);

  async function save(role: SessionPuzzle["role"] | "blindfold", puzzleId: string, sourceDayKey: string, result: PuzzleResult) {
    setResults((all) => new Map(all).set(resultKey(role, puzzleId), result.skeletonOk && result.solved));
    try {
      await saveProgrammeResult({ sessionId: payload.sessionId, puzzleId, sourceDayKey, role, ...result });
      setError(null);
    } catch {
      setError("Ce résultat n'a pas pu être enregistré. Vérifie ta connexion : tu devras peut-être refaire cet exercice.");
    }
  }

  return (
    <div className="space-y-5">
      <header className="space-y-3 sm:space-y-4">
        {/* Sur mobile, retour et titre sur une ligne : l'échiquier et les boutons doivent tenir ensemble à l'écran. */}
        <div className="flex items-center gap-1 sm:block">
          <Button variant="ghost" onClick={onExit} aria-label="Retour au Programme" className="-ml-4 shrink-0 sm:mb-4">
            <ArrowLeft aria-hidden="true" />
            <span className="hidden sm:inline">Programme</span>
          </Button>
          <h1 className="min-w-0 font-display text-[22px] leading-tight font-extrabold tracking-tight sm:text-[34px]">{isReview ? "Révision de la semaine" : payload.brief.titre}</h1>
        </div>
        <nav aria-label="Étapes de la séance">
          <ol className="flex gap-1.5">
            {steps.map((id, index) => (
              <li key={id} className={cx("min-w-0", id === current ? "flex-[2] sm:flex-1" : "flex-1")}>
                <button
                  type="button"
                  aria-current={id === current ? "step" : undefined}
                  aria-label={`Étape ${index + 1} : ${LABEL[id]}${isDone(id) ? ", terminée" : ""}`}
                  onClick={() => goTo(id)}
                  className={cx(
                    "flex min-h-11 w-full items-center gap-1.5 border-t-4 pt-2 text-left text-sm transition-colors",
                    id === current ? "border-accent font-semibold text-foreground" : isDone(id) ? "border-success text-foreground-muted hover:text-foreground" : "border-border text-foreground-muted hover:text-foreground",
                  )}
                >
                  {isDone(id) ? <Check aria-hidden="true" className="size-4 shrink-0 text-success" /> : <span className="font-mono">{index + 1}</span>}
                  <span className={cx("truncate", id !== current && "hidden sm:inline")}>{LABEL[id]}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {current === "lesson" && <CoachLesson payload={payload} onDone={next} />}
      {current === "games" && <OwnGameStep examples={payload.ownGames} brief={payload.brief} onDone={next} />}
      {current === "recall" && <RecallStep lessons={payload.recall} onDone={next} />}
      {ROLES[current] && (
        <Series
          key={current}
          items={itemsOf(current)}
          isDone={({ role, puzzle }) => results.has(resultKey(role, puzzle.puzzle_id))}
          isSuccess={({ role, puzzle }) => results.get(resultKey(role, puzzle.puzzle_id)) === true}
          onResult={({ role, puzzle, sourceDayKey }, result) => void save(role, puzzle.puzzle_id, sourceDayKey, result)}
          onDone={next}
        />
      )}
      {current === "blindfold" && payload.blindfold && (
        <BlindfoldExercise
          exercise={payload.blindfold}
          onResult={(solved) => void save("blindfold", payload.blindfold!.puzzle_id, payload.dayKey, { skeletonOk: true, solved, markedSquares: [], seconds: 0 })}
          onNext={next}
        />
      )}
      {current === "summary" && (
        <Summary
          payload={payload}
          isReview={isReview}
          results={results}
          missing={required.flatMap((id) => (missingIn(id) > 0 ? [{ id, label: LABEL[id], count: missingIn(id) }] : []))}
          onGoTo={goTo}
          onExit={onExit}
        />
      )}
    </div>
  );
}

function Series({
  items,
  isDone,
  isSuccess,
  onResult,
  onDone,
}: {
  items: readonly SessionPuzzle[];
  isDone: (item: SessionPuzzle) => boolean;
  isSuccess: (item: SessionPuzzle) => boolean;
  onResult: (item: SessionPuzzle, result: PuzzleResult) => void;
  onDone: () => void;
}) {
  // La position reste affichée après la réponse : c'est « Suivant » qui avance, pas l'enregistrement.
  const [index, setIndex] = useState(() => items.findIndex((item) => !isDone(item)));
  if (index === -1) {
    return (
      <div className="mx-auto max-w-[640px] space-y-4">
        <CoachSays tone="success" title={`Série terminée : ${items.filter(isSuccess).length} sur ${items.length}.`}>
          <p>Compte comme réussi un exercice où tu as vu la faiblesse, puis trouvé le coup.</p>
        </CoachSays>
        <Button variant="primary" onClick={onDone}>
          Continuer
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    );
  }
  const item = items[index];
  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground-muted">
        Exercice {index + 1} sur {items.length}
        {item.role === "echauffement" && " · échauffement"}
      </p>
      <CoachPuzzle
        key={item.puzzle.puzzle_id}
        item={item}
        onResult={(result) => onResult(item, result)}
        onNext={() => setIndex(items.findIndex((other) => other !== item && !isDone(other)))}
      />
    </div>
  );
}

function Summary({
  payload,
  isReview,
  results,
  missing,
  onGoTo,
  onExit,
}: {
  payload: ProgrammeSessionPayload;
  isReview: boolean;
  results: ReadonlyMap<string, boolean>;
  missing: readonly { id: StepId; label: string; count: number }[];
  onGoTo: (id: StepId) => void;
  onExit: () => void;
}) {
  const [outcome, setOutcome] = useState<ProgrammeSessionOutcome | null>(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  if (missing.length > 0) {
    return (
      <div className="mx-auto max-w-[640px] space-y-4">
        <CoachSays title="Pas encore fini.">
          <p>Il te reste des exercices avant le bilan. Tu peux aussi t&apos;arrêter là et reprendre plus tard : tout est gardé.</p>
        </CoachSays>
        <div className="flex flex-wrap gap-2">
          {missing.map(({ id, label, count }) => (
            <Button key={id} variant="primary" onClick={() => onGoTo(id)}>
              {label} : encore {count}
            </Button>
          ))}
          <Button onClick={onExit}>Reprendre plus tard</Button>
        </div>
      </div>
    );
  }

  async function finish() {
    setSaving(true);
    setFailed(false);
    try {
      setOutcome(await finishProgrammeSession(payload.sessionId));
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  const succeeded = [...results.values()].filter(Boolean).length;
  return (
    <div className="mx-auto max-w-[640px] space-y-4">
      <CoachSays tone="success" title={`${succeeded} réussite${succeeded > 1 ? "s" : ""} sur ${results.size}.`}>
        {isReview ? <p>La révision dit si la semaine est acquise.</p> : <p>Ce qu&apos;il faut garder : {payload.brief.reflexe}</p>}
        {outcome && <OutcomeText outcome={outcome} />}
      </CoachSays>
      {failed && (
        <p role="alert" className="text-sm text-danger">
          Le bilan n&apos;a pas pu être enregistré. Réessaie.
        </p>
      )}
      {outcome ? (
        <>
          {!isReview && (
            <p className="text-base">
              <strong>Ta mission en partie :</strong> à chaque coup, demande-toi « {payload.brief.question} »
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/jouer" variant="primary">
              Essayer en partie
            </ButtonLink>
            <Button onClick={onExit}>Retour au Programme</Button>
          </div>
        </>
      ) : (
        <Button variant="primary" onClick={() => void finish()} disabled={saving}>
          Terminer la séance
        </Button>
      )}
    </div>
  );
}

function OutcomeText({ outcome: { newOffset, previousOffset, retentionPassed, phaseReview, next } }: { outcome: ProgrammeSessionOutcome }) {
  return (
    <>
      {newOffset !== previousOffset && <p>{newOffset > previousOffset ? "Tu réussis bien : les prochains exercices seront un peu plus durs." : "Les prochains exercices seront un peu plus faciles, le temps de consolider."}</p>}
      {phaseReview ? (
        <p>
          {phaseReview.passed
            ? `Étape du parcours validée${phaseReview.nextPhaseTitre ? `. La suite : ${phaseReview.nextPhaseTitre}` : ""}.`
            : "Cette semaine ferme une étape du parcours : on la refait avec de nouvelles positions avant d'aller plus loin."}
        </p>
      ) : (
        retentionPassed !== null && <p>{retentionPassed ? "Semaine acquise, on avance." : "Ce n'est pas encore solide : on refait la semaine avec de nouvelles positions."}</p>
      )}
      <p>{next.finished ? "Tu as terminé tout le Programme !" : `Prochaine séance : semaine ${next.semaine}, jour ${next.jour}.`}</p>
    </>
  );
}
