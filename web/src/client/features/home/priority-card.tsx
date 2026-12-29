import { ArrowRight, CircleCheck, Target } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { AREA, Versus } from "@/client/features/reports/diagnosis-area";
import type { Priority } from "@/server/queries/diagnosis";

/** « Ta priorité » : le point faible principal et le SEUL exercice à faire pour lui. */
export function PriorityCard({ priority: { area, workedToday } }: { priority: Priority }) {
  const { weakness, exercise } = AREA[area.id];
  return (
    <section aria-labelledby="priorite-titre">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="priorite-titre" className="font-display text-xl font-bold tracking-tight">
          Ta priorité
        </h2>
        <Link href="/rapport" className="inline-flex min-h-11 items-center gap-1 text-sm text-foreground-muted hover:text-foreground">
          Voir le diagnostic
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg border border-border bg-surface p-4">
        <div className="min-w-0">
          <p className="flex items-start gap-2 font-semibold">
            <Target aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
            {weakness}
          </p>
          <p className="mt-1 text-sm text-foreground-muted">
            <Versus area={area} />
          </p>
          {workedToday && (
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
    </section>
  );
}
