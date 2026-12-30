import { ArrowRight, CalendarCheck } from "lucide-react";
import { formatWeek, weekHref } from "@/client/features/reports/week-text";
import { plural } from "@/client/features/reports/progress-measure";
import { AppLink } from "@/components/ui/app-link";
import type { getFinishedWeek } from "@/server/queries/week-report";

/** Le bilan de la semaine finie, seulement en début de semaine. */
export function WeekCard({ week }: { week: Awaited<ReturnType<typeof getFinishedWeek>> }) {
  if (!week) return null;
  return (
    <AppLink href={weekHref(week.start)} className="flex min-h-16 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:bg-surface-muted">
      <CalendarCheck aria-hidden="true" className="size-5 shrink-0 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-foreground">Le bilan de ta semaine est prêt</span>
        <span className="block text-sm text-foreground-muted">
          {formatWeek(week.start)} : {[week.exercises && plural(week.exercises, "exercice"), week.games && plural(week.games, "partie")].filter(Boolean).join(", ")}
        </span>
      </span>
      <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
    </AppLink>
  );
}
