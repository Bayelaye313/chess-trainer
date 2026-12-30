import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import type { EndgameProgressReport } from "@/server/queries/winning-endgames";
import { MeasureRow, plural, progressIntro } from "./progress-measure";

/** « Gagnes-tu tes finales gagnantes ? » (page Progrès). */
export function EndgameProgressCard({ data }: { data: EndgameProgressReport }) {
  const [escaped] = data.measures;
  const { available, won } = data.practice;
  const isInconclusive = escaped.verdict === null || escaped.verdict === "unclear" || escaped.verdict === "rare";
  return (
    <section aria-labelledby="finales-gagnantes-titre">
      <h2 id="finales-gagnantes-titre" className="font-display text-xl font-bold tracking-tight">
        Gagnes-tu tes finales gagnantes ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {progressIntro(data, { first: "ta première finale reprise", practice: "les finales reprises", start: "Reprends une première finale" })}
        {isInconclusive && " Ces finales sont rares : même deux fois moins de gains manqués peut demander plusieurs centaines de parties avant de se voir ici."}
      </p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        <MeasureRow title="Finales gagnantes non gagnées" detail="parties où tu étais gagnant en finale, finies en nulle ou en défaite" measure={escaped} />
      </ul>
      {available > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <ButtonLink href="/entrainer/finales">
            Gagne ta finale
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
          <p className="text-sm text-foreground-muted">
            {plural(available, "finale")} à reprendre, {won} {won > 1 ? "gagnées" : "gagnée"} à l&apos;entraînement
          </p>
        </div>
      )}
    </section>
  );
}
