import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import type { TradeMistake, TradeProgressReport } from "@/server/queries/trade-choice";
import { MeasureRow, plural, progressIntro } from "./progress-measure";

const TEXT: Record<TradeMistake, { title: string; detail: string }> = {
  missed: { title: "Bons échanges laissés passer", detail: "positions de tes parties où il fallait échanger" },
  hasty: { title: "Pièces échangées à tort", detail: "positions de tes parties où il fallait garder" },
};

/** « Choisis-tu bien tes échanges ? » (page Progrès). */
export function TradeProgressCard({ data }: { data: TradeProgressReport }) {
  const { failed, recovered } = data.practice;
  const isInconclusive = data.measures.every(({ verdict }) => verdict !== "better" && verdict !== "worse");
  return (
    <section aria-labelledby="echanges-titre">
      <h2 id="echanges-titre" className="font-display text-xl font-bold tracking-tight">
        Choisis-tu bien tes échanges ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {progressIntro(data, { first: "ta première série d'échanges", practice: "les séries", start: "Fais une première série" })}
        {isInconclusive && " Ces erreurs sont rares : même deux fois moins peut demander plus d'un millier de parties avant de se voir ici."}
      </p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        {data.measures.map((measure) => (
          <MeasureRow key={measure.id} {...TEXT[measure.id]} measure={measure} />
        ))}
      </ul>
      {data.unchecked > 0 && <p className="mt-2 text-xs text-foreground-muted">Sans compter {plural(data.unchecked, "partie")} dont les échanges ne sont pas encore vérifiés.</p>}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <ButtonLink href="/entrainer/echanger">
          Échanger ou garder ?
          <ArrowRight aria-hidden="true" />
        </ButtonLink>
        {failed > 0 && (
          <p className="text-sm text-foreground-muted">
            {plural(failed, "position")} {failed > 1 ? "ratées" : "ratée"} à l&apos;entraînement, {recovered} {recovered > 1 ? "réussies" : "réussie"} depuis
          </p>
        )}
      </div>
    </section>
  );
}
