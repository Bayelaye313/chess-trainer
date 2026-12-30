import { ArrowRight, CalendarCheck, ChessKnight, CircleCheck } from "lucide-react";
import { dayStepHref, dayStepText, describeLeft } from "@/client/features/day-session/step-text";
import { LengthPicker } from "@/client/features/day-session/length-picker";
import { AppLink } from "@/components/ui/app-link";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { nextDayStep, type DayStep } from "@/core/training/day-session";
import type { ObjectiveId } from "@/core/training/objective";
import { WEAKNESS_LABEL } from "@/lib/labels";
import type { DaySession } from "@/server/queries/day-session";

function StepRow({ step, number, objective, detail }: { step: DayStep; number: number; objective: ObjectiveId | null; detail?: string }) {
  const { title } = dayStepText(step.id, objective);
  const isDone = step.left === 0;
  const content = (
    <>
      <span className="flex w-5 shrink-0 justify-center font-mono text-foreground-muted">{isDone ? <CircleCheck aria-hidden="true" className="size-5 text-success" /> : number}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-foreground">{title}</span>
        {detail && !isDone && <span className="block text-xs text-foreground-muted">{detail}</span>}
      </span>
      <span className="shrink-0 text-foreground-muted">{isDone ? "Fait" : describeLeft(step)}</span>
    </>
  );
  const className = "flex min-h-12 items-center gap-3 py-2 text-sm";
  return (
    <li>
      {isDone ? (
        <div className={className}>{content}</div>
      ) : (
        <AppLink href={dayStepHref(step.id)} className={`${className} hover:underline`}>
          {content}
        </AppLink>
      )}
    </li>
  );
}

/** Séance du jour : tout ce qu'il y a à travailler, dans l'ordre, et UN bouton pour l'enchaîner. */
export function TodaySession({ session: { steps, minutesLeft, allMinutesLeft, lengths, length, objective, cards } }: { session: DaySession }) {
  if (steps.length === 0) {
    return (
      <section aria-labelledby="seance-titre">
        <h2 id="seance-titre" className="mb-3 font-display text-xl font-bold tracking-tight">
          Séance du jour
        </h2>
        <EmptyState
          icon={CalendarCheck}
          title="Pas encore d'erreur à travailler"
          action={
            <ButtonLink href="/jouer" variant="primary" data-primary-action>
              <ChessKnight aria-hidden="true" />
              Jouer une partie
            </ButtonLink>
          }
        >
          Joue une partie ou lie ton compte dans les Réglages : ta séance se construira à partir de tes erreurs.
        </EmptyState>
      </section>
    );
  }

  const next = nextDayStep(steps);
  const left = steps.filter((step) => step.left > 0).length;
  const isStarted = steps.some(({ done }) => done > 0);
  const objectiveId = objective.current?.id ?? null;
  const [weakness] = cards.weaknesses;
  const details: Partial<Record<DayStep["id"], string>> = {
    debrief: "Ta dernière session",
    rappels: "Tes positions de débrief, quelques jours après",
    objectif: "L'exercice de ton objectif",
    erreurs: weakness && `Le plus coûteux : ${WEAKNESS_LABEL[weakness.id].toLowerCase()}`,
  };

  return (
    <section aria-labelledby="seance-titre" className="on-brand brand-panel rounded-lg p-5 shadow-[var(--shadow-stage)] sm:p-7">
      <h2 id="seance-titre" className="mb-1 font-mono text-sm font-bold tracking-wider uppercase">
        Séance du jour
      </h2>
      {next ? (
        <>
          <p className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {isStarted ? "Encore " : ""}
            {left} étape{left > 1 ? "s" : ""}
            {isStarted ? "" : `, tirée${left > 1 ? "s" : ""} de tes parties`}
          </p>
          <p className="mt-0.5 text-sm text-foreground-muted">Environ {minutesLeft} min. Tu peux t&apos;arrêter et reprendre quand tu veux.</p>
        </>
      ) : (
        <p className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-foreground">
          <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-success" />
          {allMinutesLeft > 0 ? `Tes ${length} minutes sont faites` : "Séance terminée, reviens demain"}
        </p>
      )}

      {lengths.length > 0 && allMinutesLeft > 0 && (
        <LengthPicker title={next ? "Combien de temps as-tu ?" : `Encore du temps ? Il reste environ ${allMinutesLeft} min en tout.`} lengths={lengths} selected={next ? length : undefined} />
      )}

      <ol className="mt-4 divide-y divide-border">
        {steps.map((step, index) => (
          <StepRow key={step.id} step={step} number={index + 1} objective={objectiveId} detail={details[step.id]} />
        ))}
      </ol>

      {next ? (
        <ButtonLink href={dayStepHref(next.id)} variant="primary" data-primary-action className="mt-4 w-full sm:w-auto sm:min-w-44">
          {isStarted ? "Reprendre" : "Commencer"}
          <ArrowRight aria-hidden="true" />
        </ButtonLink>
      ) : (
        <ButtonLink href="/jouer" variant="primary" data-primary-action className="mt-4 w-full sm:w-auto">
          <ChessKnight aria-hidden="true" />
          Jouer une partie
        </ButtonLink>
      )}
    </section>
  );
}
