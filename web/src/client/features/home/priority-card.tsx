import { ArrowRight, CircleCheck, Target } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { AREA, FixedLine, followUpText, nextExercise, Versus } from "@/client/features/reports/diagnosis-area";
import type { FollowedDiagnosis, Priority } from "@/server/queries/diagnosis";

/** Un point réglé reste une nouvelle pendant ce nombre de parties ; ensuite, seule la page Progrès le rappelle. */
const NEWS_GAMES = 100;

function CurrentPriority({ priority: { area, followUp, workedToday } }: { priority: Priority }) {
  const exercise = nextExercise(area.id, followUp);
  // Le suivi porte sur l'exercice du domaine, pas sur celui qui le remplace.
  const isDone = workedToday && followUp?.stage !== "stuck";
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <p className="flex items-start gap-2 font-semibold">
          <Target aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
          {AREA[area.id].weakness}
        </p>
        <p className="mt-1 text-sm text-foreground-muted">
          <Versus area={area} />
        </p>
        {followUp && <p className="mt-1 text-sm">{followUpText(followUp)}</p>}
        {isDone && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-success">
            <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
            Déjà travaillé aujourd&apos;hui
          </p>
        )}
      </div>
      <ButtonLink href={exercise.href} className="w-full sm:w-auto">
        {exercise.label}
        <ArrowRight aria-hidden="true" />
      </ButtonLink>
    </div>
  );
}

/** « Ta priorité » : le point faible principal et le SEUL exercice à faire pour lui. Rien si aucun n'est établi. */
export function PriorityCard({ data: { priority, fixed } }: { data: FollowedDiagnosis }) {
  const news = fixed.filter(({ games }) => games <= NEWS_GAMES);
  if (!priority && news.length === 0) return null;
  return (
    <section aria-labelledby="priorite-titre">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="priorite-titre" className="font-display text-xl font-bold tracking-tight">
          {priority ? "Ta priorité" : "Point faible réglé"}
        </h2>
        <Link href="/rapport" className="inline-flex min-h-11 items-center gap-1 text-sm text-foreground-muted hover:text-foreground">
          Voir le diagnostic
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
        {news.map((followUp) => (
          <FixedLine key={followUp.id} followUp={followUp} />
        ))}
        {priority && <CurrentPriority priority={priority} />}
      </div>
    </section>
  );
}
