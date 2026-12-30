import { ArrowRight, CircleCheck, Target } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { ButtonLink } from "@/components/ui/button";
import { COST_TEXT, formatCost } from "@/client/features/reports/cost-text";
import { plural } from "@/client/features/reports/progress-measure";
import { formatShare, ObjectiveVerdict } from "@/client/features/reports/objective-verdict";
import { CHECKPOINTS, MIN_PRACTICE_DAYS, type ObjectiveId, type ObjectiveProgress } from "@/core/training/objective";
import type { getObjective, Objective } from "@/server/queries/objective";

const TEXT: Record<ObjectiveId, { title: string; detail: string }> = {
  big_error: { title: "Fais moins de grosses erreurs", detail: "Un seul coup, et une position qui tenait est perdue." },
  missed_chance: { title: "Punis les erreurs adverses", detail: "Ton adversaire se trompe, et tu lui rends l'avantage au coup suivant." },
  chained: { title: "N'enchaîne plus les fautes", detail: "Juste après une faute, tu en refais une autre." },
  flag: { title: "Ne perds plus à la pendule", detail: "Ton temps s'épuise alors que ta position vaut encore des points." },
};

function Progress({ days, games, skipped, target, change }: NonNullable<ObjectiveProgress["practice"]>) {
  const isSecond = target !== CHECKPOINTS[0];
  return (
    <div className="mt-4">
      <div role="progressbar" aria-labelledby="objectif-parties" aria-valuemin={0} aria-valuemax={target} aria-valuenow={games} className="h-2 overflow-hidden rounded-full bg-surface-muted">
        <div className="h-full rounded-full bg-accent" style={{ width: `${(100 * games) / target}%` }} />
      </div>
      <p id="objectif-parties" className="mt-2 text-sm">
        {plural(games, "partie")} sur {target} avant le {isSecond ? "bilan final" : "bilan"} · exercice fait sur {plural(days, "jour")}
      </p>
      <p className="mt-1 text-sm text-foreground-muted">
        {change ? (
          <>
            C&apos;est arrivé dans <span className="font-mono text-foreground">{formatShare(change.share.after)}</span> de tes parties depuis l&apos;exercice, contre <span className="font-mono text-foreground">{formatShare(change.share.before)}</span> avant. {isSecond ? `${CHECKPOINTS[0]} parties n'ont pas suffi à conclure.` : "Trop tôt pour conclure."}
          </>
        ) : (
          "Continue l'exercice et joue à tes cadences habituelles : tes parties diront s'il marche."
        )}
      </p>
      {skipped > 0 && (
        <p className="mt-1 text-sm text-foreground-muted">
          {skipped > 1 ? `${skipped} autres parties ne comptent pas` : "Une autre partie ne compte pas"} : tu jouais trop peu à cette cadence avant l&apos;exercice pour comparer.
        </p>
      )}
      {days < MIN_PRACTICE_DAYS && <p className="mt-1 text-sm">Fais l&apos;exercice sur au moins {MIN_PRACTICE_DAYS} jours : sinon, impossible de savoir s&apos;il marche.</p>}
    </div>
  );
}

function CurrentObjective({ objective: { id, cost, practice, workedToday }, isInSession }: { objective: Objective; isInSession: boolean }) {
  const { title, detail } = TEXT[id];
  const { exercise } = COST_TEXT[id];
  return (
    <div>
      <p className="flex items-start gap-2 text-lg font-semibold">
        <Target aria-hidden="true" className="mt-1 size-5 shrink-0 text-accent" />
        {title}
      </p>
      <p className="mt-1 text-sm text-foreground-muted">
        {detail}
        {!practice && (
          <>
            {" "}
            Ça te coûte <span className="font-mono text-foreground">{formatCost(cost.player)}</span> point par partie, contre <span className="font-mono text-foreground">{formatCost(cost.opponent)}</span> à tes adversaires.
          </>
        )}
      </p>
      {practice ? <Progress {...practice} /> : <p className="mt-2 text-sm">C&apos;est l&apos;une des erreurs qui te coûtent le plus. Fais l&apos;exercice, puis joue : tes parties diront s&apos;il marche.</p>}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        {!isInSession ? (
          <ButtonLink href={exercise.href} className="w-full sm:w-auto">
            {exercise.label}
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
        ) : (
          !workedToday && <p className="text-sm text-foreground-muted">Son exercice, « {exercise.label} », est dans ta séance du jour.</p>
        )}
        {workedToday && (
          <p className="flex items-center gap-1.5 text-sm text-success">
            <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
            Déjà travaillé aujourd&apos;hui
          </p>
        )}
      </div>
    </div>
  );
}

/** « Ton objectif » : un seul défaut, un seul exercice, et le dernier verdict tant qu'il est récent. `isInSession` : l'exercice est une étape de la séance du jour. */
export function ObjectiveCard({ data: { current, news }, isInSession }: { data: Awaited<ReturnType<typeof getObjective>>; isInSession: boolean }) {
  if (!current && !news) return null;
  return (
    <section aria-labelledby="objectif-titre">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="objectif-titre" className="font-display text-xl font-bold tracking-tight">
          {news && current ? "Ton nouvel objectif" : "Ton objectif"}
        </h2>
        <AppLink href="/rapport" className="inline-flex min-h-11 items-center gap-1 text-sm text-foreground-muted hover:text-foreground">
          Où partent tes points
          <ArrowRight aria-hidden="true" className="size-4" />
        </AppLink>
      </div>
      <div className="space-y-4 rounded-lg border border-border bg-surface p-4">
        {news && <ObjectiveVerdict verdict={news} />}
        {current ? <CurrentObjective objective={current} isInSession={isInSession} /> : <p className="text-sm">Aucun autre défaut ne ressort de tes parties pour l&apos;instant.</p>}
      </div>
    </section>
  );
}
