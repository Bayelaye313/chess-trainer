import { ArrowRight, CircleCheck, Minus, TriangleAlert, type LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PROGRESS_MIN_GAMES, type PressureMeasure, type PressureMeasureId, type ProgressVerdict, type Tally } from "@/core/training/pressure-progress";
import type { PressureProgressReport } from "@/server/queries/pressure-progress";

const MEASURE: Record<PressureMeasureId, { title: string; detail: string }> = {
  wasted_advantage: { title: "Avantages gâchés", detail: "parties où tu avais +3 ou plus, sans gagner" },
  low_clock_blunder: { title: "Gaffes sous la minute", detail: "coups joués avec moins d'une minute" },
  lost_on_time: { title: "Défaites au temps", detail: "parties perdues à la pendule" },
};

const VERDICT: Record<ProgressVerdict, { label: string; icon: LucideIcon; className: string }> = {
  better: { label: "Nettement moins souvent", icon: CircleCheck, className: "text-success" },
  worse: { label: "Nettement plus souvent", icon: TriangleAlert, className: "text-danger" },
  unclear: { label: "Écart que le hasard peut expliquer", icon: Minus, className: "text-foreground-muted" },
  rare: { label: "Trop peu de cas pour conclure", icon: Minus, className: "text-foreground-muted" },
};

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

function Rate({ bad, total }: Tally) {
  const rate = total === 0 ? "—" : `${((100 * bad) / total).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;
  return (
    <>
      <span className="font-mono text-foreground">{rate}</span>
      {total > 0 && ` (${bad} sur ${total})`}
    </>
  );
}

function Measure({ measure: { id, before, after, verdict } }: { measure: PressureMeasure }) {
  const { title, detail } = MEASURE[id];
  const result = verdict && VERDICT[verdict];
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-foreground-muted">
          {after ? (
            <>
              <Rate {...after} /> depuis, contre <Rate {...before} /> avant
            </>
          ) : (
            <Rate {...before} />
          )}
        </p>
        <p className="text-xs text-foreground-muted">{detail}</p>
      </div>
      {result && (
        <p className={`flex items-center gap-1.5 text-sm ${result.className}`}>
          <result.icon aria-hidden="true" className="size-4 shrink-0" />
          {result.label}
        </p>
      )}
    </li>
  );
}

function intro({ gamesSince, gamesPerGroup }: PressureProgressReport): string {
  if (gamesSince === null) return "Voici ton point de départ. Termine une première reprise, et tes parties suivantes diront si ça change quelque chose.";
  if (gamesPerGroup === 0) {
    const played = gamesSince === 0 ? "Aucune partie jouée" : `${plural(gamesSince, "partie")} ${gamesSince > 1 ? "jouées" : "jouée"}`;
    return `Ton point de départ, avant ta première reprise. ${played} depuis : la comparaison s'affichera à partir de ${PROGRESS_MIN_GAMES} parties, aux cadences que tu jouais déjà.`;
  }
  return `Tes ${gamesPerGroup} parties depuis ta première reprise contre ${gamesPerGroup} jouées avant, aux mêmes cadences. Un écart net ne prouve pas à lui seul que les reprises en sont la cause.`;
}

/** « Tes reprises changent-elles tes vraies parties ? » (page Progrès). */
export function PressureProgressCard({ data }: { data: PressureProgressReport }) {
  const { finished, won } = data.replays;
  return (
    <section aria-labelledby="reprises-titre">
      <h2 id="reprises-titre" className="font-display text-xl font-bold tracking-tight">
        Tes reprises changent-elles tes vraies parties ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">{intro(data)}</p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        {data.measures.map((measure) => (
          <Measure key={measure.id} measure={measure} />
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
