import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { lagText } from "@/client/features/quick-decision/format";
import { formatTimeControl } from "@/lib/time-control";
import type { OpeningTimeProgressReport } from "@/server/queries/quick-decision";
import { MeanRow, plural, progressIntro, UNCLEAR } from "./progress-measure";

/** « Perds-tu moins de temps dans l'ouverture ? » (page Progrès). */
export function OpeningTimeCard({ data }: { data: OpeningTimeProgressReport }) {
  const { progress, answered } = data;
  if (!progress) return null;
  const { lag, loss, timeControl } = progress;
  return (
    <section aria-labelledby="ouverture-temps-titre">
      <h2 id="ouverture-temps-titre" className="font-display text-xl font-bold tracking-tight">
        Perds-tu moins de temps dans l&apos;ouverture ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {progressIntro(progress, { first: "ton premier exercice", practice: "les exercices", start: "Fais une première série" })}
        {lag.verdict === "unclear" && " Un progrès partiel peut demander 200 parties avant de se voir ici."}
      </p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        <MeanRow
          title="Au 15e coup"
          detail="par rapport à ton adversaire, en moyenne"
          measure={lag}
          format={lagText}
          labels={{ better: "Nettement moins de retard", worse: "Nettement plus de retard", unclear: UNCLEAR }}
        />
        <MeanRow
          title="Ce que valent ces 15 coups"
          detail="chances de gain perdues par coup : moins, c'est mieux"
          measure={loss}
          format={(value) => `${value.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} pt${value >= 2 ? "s" : ""}`}
          labels={{ better: "Nettement meilleurs coups", worse: "Nettement moins bons coups", unclear: UNCLEAR }}
        />
      </ul>
      {lag.verdict === "better" && loss.verdict === "worse" && (
        <p className="mt-2 text-sm">Tu gagnes du temps, mais tes coups en souffrent. Garde quelques secondes pour vérifier qu&apos;aucune pièce n&apos;est en prise.</p>
      )}
      <p className="mt-2 text-xs text-foreground-muted">Parties en {formatTimeControl(timeControl)} d&apos;au moins 15 coups.</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <ButtonLink href="/entrainer/decide-vite">
          Décide vite
          <ArrowRight aria-hidden="true" />
        </ButtonLink>
        {answered > 0 && (
          <p className="text-sm text-foreground-muted">
            {plural(answered, "position")} {answered > 1 ? "travaillées" : "travaillée"}
          </p>
        )}
      </div>
    </section>
  );
}
