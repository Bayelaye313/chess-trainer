import { ArrowRight, CircleCheck, Minus, TriangleAlert, type LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { lagText } from "@/client/features/quick-decision/format";
import type { MeanMeasure, MeanVerdict } from "@/core/training/opening-time-progress";
import { formatTimeControl } from "@/lib/time-control";
import type { OpeningTimeProgressReport } from "@/server/queries/quick-decision";
import { plural, progressIntro } from "./progress-measure";

const STYLE: Record<MeanVerdict, { icon: LucideIcon; className: string }> = {
  better: { icon: CircleCheck, className: "text-success" },
  worse: { icon: TriangleAlert, className: "text-danger" },
  unclear: { icon: Minus, className: "text-foreground-muted" },
};

function Row({ title, detail, measure: { before, after, verdict }, format, labels }: { title: string; detail: string; measure: MeanMeasure; format: (value: number) => string; labels: Record<MeanVerdict, string> }) {
  const style = verdict && STYLE[verdict];
  const value = (one: number | null) => <span className="font-mono text-foreground">{one === null ? "—" : format(one)}</span>;
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-foreground-muted">{after === null ? value(before) : <>{value(after)} depuis, contre {value(before)} avant</>}</p>
        <p className="text-xs text-foreground-muted">{detail}</p>
      </div>
      {style && (
        <p className={`flex items-center gap-1.5 text-sm ${style.className}`}>
          <style.icon aria-hidden="true" className="size-4 shrink-0" />
          {labels[verdict]}
        </p>
      )}
    </li>
  );
}

const UNCLEAR = "Écart que le hasard peut expliquer";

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
        <Row
          title="Au 15e coup"
          detail="par rapport à ton adversaire, en moyenne"
          measure={lag}
          format={lagText}
          labels={{ better: "Nettement moins de retard", worse: "Nettement plus de retard", unclear: UNCLEAR }}
        />
        <Row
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
