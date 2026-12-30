import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { WeekReportView } from "@/client/features/reports/week-report";
import { formatWeek, weekHref } from "@/client/features/reports/week-text";
import { BackLink } from "@/components/ui/back-link";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { addWeeks, parseWeek } from "@/core/training/week-report";
import { requireUser } from "@/server/auth/session";
import { getWeekReport } from "@/server/queries/week-report";

export const metadata: Metadata = { title: "Ta semaine" };
// La semaine en cours se remplit à chaque exercice.
export const dynamic = "force-dynamic";

/** Le bilan d'une semaine (`?semaine=` un de ses jours) ; sans date, celle en cours. */
export default async function SemainePage({ searchParams }: { searchParams: Promise<{ semaine?: string | string[] }> }) {
  const { id: userId } = await requireUser();
  const { semaine } = await searchParams;
  const week = await getWeekReport(userId, parseWeek(typeof semaine === "string" ? semaine : undefined));
  return (
    <div className="mx-auto w-full max-w-[720px]">
      <PageHeader
        back={<BackLink href="/rapport">Progrès</BackLink>}
        title={week.isCurrent ? "Ta semaine" : "Bilan de la semaine"}
        description={`${formatWeek(week.start)}${week.isCurrent ? ", en cours" : ""}`}
        action={
          <>
            {week.hasEarlier && (
              <ButtonLink href={weekHref(addWeeks(week.start, -1))} variant="ghost">
                <ArrowLeft aria-hidden="true" />
                Avant
              </ButtonLink>
            )}
            {!week.isCurrent && (
              <ButtonLink href={weekHref(addWeeks(week.start, 1))} variant="ghost">
                Après
                <ArrowRight aria-hidden="true" />
              </ButtonLink>
            )}
          </>
        }
      />
      <WeekReportView week={week} />
    </div>
  );
}
