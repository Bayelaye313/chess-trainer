import { X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { PageHeader } from "@/components/ui/page-header";
import type { DayStep } from "@/core/training/day-session";
import type { ObjectiveId } from "@/core/training/objective";
import { SkipStep } from "./series-end";
import { dayStepText } from "./step-text";

/** Où l'on en est dans la séance, l'exercice de l'étape, et de quoi la passer ou s'arrêter. */
export function DayStepHeader({ steps, current, objective }: { steps: readonly DayStep[]; current: DayStep; objective: ObjectiveId | null }) {
  const { title, detail } = dayStepText(current.id, objective);
  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm text-foreground-muted">
          Séance · étape {steps.indexOf(current) + 1} sur {steps.length}
        </p>
        <div className="-mr-2 flex shrink-0">
          <SkipStep />
          <ButtonLink href="/" variant="ghost">
            <X aria-hidden="true" />
            Fermer
          </ButtonLink>
        </div>
      </div>
      <ol aria-label="Étapes de la séance" className="mb-5 flex gap-1.5">
        {steps.map((step) => (
          <li key={step.id} aria-current={step === current ? "step" : undefined} className={cx("h-1.5 flex-1 rounded-full", step === current ? "bg-accent" : step.left === 0 ? "bg-best" : "bg-surface-muted")}>
            <span className="sr-only">
              {dayStepText(step.id, objective).title} : {step === current ? "en cours" : step.left === 0 ? "faite" : "à faire"}
            </span>
          </li>
        ))}
      </ol>
      <PageHeader title={title} description={detail} />
    </>
  );
}
