import { CircleCheck, Target } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { SectionTitle } from "@/components/ui/page-header";
import { CHECKPOINTS } from "@/core/training/objective";
import { COSTS_MIN_GAMES } from "@/core/training/point-costs";
import type { DefectWeek } from "@/core/training/week-report";
import type { UserWeek } from "@/server/queries/week-report";
import { COST_TEXT } from "./cost-text";
import { formatShare, ObjectiveVerdict } from "./objective-verdict";
import { plural, PROGRESS_VERDICT } from "./progress-measure";
import { WORK_LABEL } from "./week-text";

const DAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

function Work({ week: { days, minutes, work, isCurrent } }: { week: UserWeek }) {
  const active = days.filter((count) => count > 0).length;
  return (
    <section aria-labelledby="travail-titre">
      <SectionTitle id="travail-titre">Ce que tu as travaillé</SectionTitle>
      <div className="rounded-lg border border-border bg-surface">
        <div className="p-4">
          <ol className="grid max-w-md grid-cols-7 gap-1.5">
            {days.map((count, index) => (
              <li key={DAYS[index]} className="text-center">
                <span aria-hidden="true" className={cx("flex h-9 items-center justify-center rounded-md font-mono text-sm", count > 0 ? "bg-accent text-accent-foreground" : "bg-surface-muted text-foreground-subtle")}>
                  {count || "·"}
                </span>
                <span aria-hidden="true" className="mt-1 block text-xs text-foreground-muted uppercase">
                  {DAYS[index][0]}
                </span>
                <span className="sr-only">
                  {DAYS[index]} : {plural(count, "exercice")}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm">
            {active === 0
              ? isCurrent
                ? "Rien pour l'instant. Ta séance du jour t'attend."
                : "Aucun exercice cette semaine-là."
              : `${plural(days.reduce((sum, count) => sum + count, 0), "exercice")} sur ${plural(active, "jour")}${minutes > 0 ? `, environ ${minutes} min de réflexion` : ""}.`}
          </p>
        </div>
        {work.length > 0 && (
          <ul className="divide-y divide-border border-t border-border">
            {work.map(({ kind, count }) => (
              <li key={kind} className="flex items-baseline justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="font-medium">{WORK_LABEL[kind]}</span>
                <span className="font-mono text-foreground-muted">{count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Memory({ week: { comebacks: { found, total }, isCurrent } }: { week: UserWeek }) {
  return (
    <section aria-labelledby="memoire-titre">
      <SectionTitle id="memoire-titre">Ce que tu as retenu</SectionTitle>
      <div className="rounded-lg border border-border bg-surface p-4">
        {total === 0 ? (
          <p className="text-sm text-foreground-muted">
            {isCurrent ? "Aucune position n'est encore revenue cette semaine." : "Aucune position n'est revenue cette semaine-là."} Celles que tu travailles reviennent quelques jours plus tard : c&apos;est là qu&apos;on voit si elles restent.
          </p>
        ) : (
          <>
            <p className="text-lg font-semibold">
              {found === 0 ? "Aucune" : <span className="font-mono">{found}</span>} sur <span className="font-mono">{total}</span> {found > 1 ? "retrouvées" : "retrouvée"}
            </p>
            <p className="mt-1 text-sm text-foreground-muted">
              Des positions déjà travaillées un autre jour, revenues dans ta séance.{found < total && ` ${found === 0 ? (total > 1 ? "Elles reviendront" : "Elle reviendra") : total - found > 1 ? "Les autres reviendront" : "L'autre reviendra"} vite.`}
            </p>
          </>
        )}
      </div>
    </section>
  );
}

function DefectRow({ defect: { id, share, verdict }, isObjective }: { defect: DefectWeek; isObjective: boolean }) {
  const { label, icon: Icon, className } = PROGRESS_VERDICT[verdict];
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
      <div className="min-w-0">
        <p className="font-medium">
          {COST_TEXT[id].name}
          {isObjective && (
            <span className="ml-2 inline-flex items-center gap-1 text-xs text-accent">
              <Target aria-hidden="true" className="size-3.5" />
              ton objectif
            </span>
          )}
        </p>
        <p className="text-sm text-foreground-muted">
          dans <span className="font-mono text-foreground">{formatShare(share.after)}</span> de tes parties, contre <span className="font-mono text-foreground">{formatShare(share.before)}</span> avant
        </p>
      </div>
      <p className={cx("flex items-center gap-1.5 text-sm", className)}>
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {label}
      </p>
    </li>
  );
}

function Games({ week: { games: { played, points }, compared, defects, objective, verdicts, isCurrent } }: { week: UserWeek }) {
  const changed = defects.filter(({ verdict }) => verdict === "better" || verdict === "worse").length;
  return (
    <section aria-labelledby="parties-titre">
      <SectionTitle id="parties-titre">Ce qui change dans tes parties</SectionTitle>
      <div className="rounded-lg border border-border bg-surface">
        <div className="space-y-2 p-4">
          <p className="text-lg font-semibold">
            {played === 0 ? "Aucune partie en ligne" : `${plural(played, "partie")} en ligne, ${points.toLocaleString("fr-FR")} point${points >= 2 ? "s" : ""}`}
          </p>
          {verdicts.map((verdict) => (
            <ObjectiveVerdict key={verdict.start} verdict={verdict} />
          ))}
          {played > 0 && (
            <p className="text-sm text-foreground-muted">
              {defects.length === 0
                ? `Pour comparer avec tes parties d'avant, il en faut au moins ${COSTS_MIN_GAMES} analysées, à des cadences que tu jouais déjà${isCurrent ? ` : tu en es à ${compared}` : ` : il y en avait ${compared}`}.`
                : `${changed === 0 ? `Rien de net ${isCurrent ? "pour l'instant" : "cette semaine-là"}, et c'est normal : même un défaut divisé par deux passe le plus souvent inaperçu en une semaine.` : "Un écart net ne prouve pas à lui seul que l'exercice en est la cause."}${objective ? ` Ton objectif se juge sur ${CHECKPOINTS[0]} parties.` : ""}`}
            </p>
          )}
        </div>
        {defects.length > 0 && (
          <ul className="divide-y divide-border border-t border-border">
            {defects.map((defect) => (
              <DefectRow key={defect.id} defect={defect} isObjective={defect.id === objective} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** « Ta semaine » : trois questions, et la séance pour continuer. */
export function WeekReportView({ week }: { week: UserWeek }) {
  return (
    <div className="space-y-8">
      <Work week={week} />
      <Memory week={week} />
      <Games week={week} />
      {week.isCurrent && (
        <ButtonLink href="/seance" variant="primary">
          <CircleCheck aria-hidden="true" />
          Ma séance du jour
        </ButtonLink>
      )}
    </div>
  );
}
