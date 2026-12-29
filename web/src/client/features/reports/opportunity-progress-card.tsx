import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import type { OpportunityProgressReport } from "@/server/queries/opportunities";
import { MeasureRow, plural, progressIntro } from "./progress-measure";

/** « Punis-tu mieux les erreurs adverses ? » (page Progrès). */
export function OpportunityProgressCard({ data }: { data: OpportunityProgressReport }) {
  const [measure] = data.measures;
  const isInconclusive = measure.verdict === "unclear" || measure.verdict === "rare";
  return (
    <section aria-labelledby="occasions-titre">
      <h2 id="occasions-titre" className="font-display text-xl font-bold tracking-tight">
        Punis-tu mieux les erreurs adverses ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {progressIntro(data, { first: "ton premier exercice", practice: "les exercices", start: "Fais une première série" })}
        {isInconclusive && " Ces erreurs sont rares, environ une toutes les deux parties : même un vrai progrès peut demander 200 parties avant de se voir ici."}
      </p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        <MeasureRow title="Erreurs adverses non punies" detail="grosses erreurs de ton adversaire que tu as laissées passer" measure={measure} />
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <ButtonLink href="/entrainer/occasions">
          Y a-t-il quelque chose ?
          <ArrowRight aria-hidden="true" />
        </ButtonLink>
        {data.answered > 0 && (
          <p className="text-sm text-foreground-muted">
            {plural(data.answered, "position")} {data.answered > 1 ? "travaillées" : "travaillée"}
          </p>
        )}
      </div>
    </section>
  );
}
