import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import type { PressureMeasureId } from "@/core/training/pressure-progress";
import type { PressureProgressReport } from "@/server/queries/pressure-progress";
import { MeasureRow, plural, progressIntro } from "./progress-measure";

const MEASURE: Record<PressureMeasureId, { title: string; detail: string }> = {
  wasted_advantage: { title: "Avantages gâchés", detail: "parties où tu avais +3 ou plus, sans gagner" },
  low_clock_blunder: { title: "Gaffes sous la minute", detail: "coups joués avec moins d'une minute" },
  lost_on_time: { title: "Défaites au temps", detail: "parties perdues à la pendule" },
};

/** « Tes reprises changent-elles tes vraies parties ? » (page Progrès). */
export function PressureProgressCard({ data }: { data: PressureProgressReport }) {
  const { finished, won } = data.replays;
  return (
    <section aria-labelledby="reprises-titre">
      <h2 id="reprises-titre" className="font-display text-xl font-bold tracking-tight">
        Tes reprises changent-elles tes vraies parties ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">{progressIntro(data, { first: "ta première reprise", practice: "les reprises", start: "Termine une première reprise" })}</p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        {data.measures.map((measure) => (
          <MeasureRow key={measure.id} {...MEASURE[measure.id]} measure={measure} />
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <ButtonLink href="/jouer/terminer">
          Reprendre une position gagnante
          <ArrowRight aria-hidden="true" />
        </ButtonLink>
        {finished > 0 && (
          <p className="text-sm text-foreground-muted">
            {plural(finished, "reprise")} {finished > 1 ? "terminées" : "terminée"}, {won} {won > 1 ? "gagnées" : "gagnée"}
          </p>
        )}
      </div>
    </section>
  );
}
