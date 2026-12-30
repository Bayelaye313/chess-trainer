import { ArrowRight, CircleCheck, Target } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { ButtonLink } from "@/components/ui/button";
import { COST_TEXT, formatCost } from "@/client/features/reports/cost-text";
import { plural } from "@/client/features/reports/progress-measure";
import { OBJECTIVE_GAMES, type ObjectiveId, type ObjectiveProgress } from "@/core/training/objective";
import type { Objective } from "@/server/queries/objective";

const TEXT: Record<ObjectiveId, { title: string; detail: string }> = {
  big_error: { title: "Fais moins de grosses erreurs", detail: "Un seul coup, et une position qui tenait est perdue." },
  missed_chance: { title: "Punis les erreurs adverses", detail: "Ton adversaire se trompe, et tu lui rends l'avantage au coup suivant." },
  chained: { title: "N'enchaîne plus les fautes", detail: "Juste après une faute, tu en refais une autre." },
  flag: { title: "Ne perds plus à la pendule", detail: "Ton temps s'épuise alors que ta position vaut encore des points." },
};

function Progress({ before, practice }: { before: ObjectiveProgress["before"]; practice: NonNullable<ObjectiveProgress["practice"]> }) {
  const { days, games, after } = practice;
  const isLongEnough = games >= OBJECTIVE_GAMES;
  return (
    <div className="mt-4">
      <div role="progressbar" aria-labelledby="objectif-parties" aria-valuemin={0} aria-valuemax={OBJECTIVE_GAMES} aria-valuenow={Math.min(games, OBJECTIVE_GAMES)} className="h-2 overflow-hidden rounded-full bg-surface-muted">
        <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (100 * games) / OBJECTIVE_GAMES)}%` }} />
      </div>
      <p id="objectif-parties" className="mt-2 text-sm">
        {isLongEnough ? plural(games, "partie") : `${plural(games, "partie")} sur ${OBJECTIVE_GAMES}`} depuis ton premier exercice, fait sur {plural(days, "jour")}
      </p>
      <p className="mt-1 text-sm text-foreground-muted">
        {after === null ? (
          "Continue l'exercice et joue normalement : tes parties diront s'il marche."
        ) : (
          <>
            <span className="font-mono text-foreground">{formatCost(after)}</span> point perdu par partie depuis, contre <span className="font-mono text-foreground">{formatCost(before.player)}</span> avant.{" "}
            {isLongEnough ? "Un petit écart peut encore venir du hasard." : "Trop tôt pour conclure."}
          </>
        )}
      </p>
    </div>
  );
}

/** « Ton objectif » : un seul défaut, un seul exercice. Rien tant qu'il manque des parties. */
export function ObjectiveCard({ data }: { data: Objective | null }) {
  if (!data) return null;
  const { id, before, practice, workedToday } = data;
  const { title, detail } = TEXT[id];
  const { exercise } = COST_TEXT[id];
  return (
    <section aria-labelledby="objectif-titre">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="objectif-titre" className="font-display text-xl font-bold tracking-tight">
          Ton objectif
        </h2>
        <AppLink href="/rapport" className="inline-flex min-h-11 items-center gap-1 text-sm text-foreground-muted hover:text-foreground">
          Où partent tes points
          <ArrowRight aria-hidden="true" className="size-4" />
        </AppLink>
      </div>
      <div className="rounded-lg border border-border bg-surface p-4">
        <p className="flex items-start gap-2 text-lg font-semibold">
          <Target aria-hidden="true" className="mt-1 size-5 shrink-0 text-accent" />
          {title}
        </p>
        <p className="mt-1 text-sm text-foreground-muted">
          {detail}
          {!practice && (
            <>
              {" "}
              Ça te coûte <span className="font-mono text-foreground">{formatCost(before.player)}</span> point par partie, contre <span className="font-mono text-foreground">{formatCost(before.opponent)}</span> à tes adversaires.
            </>
          )}
        </p>
        {practice ? <Progress before={before} practice={practice} /> : <p className="mt-2 text-sm">C&apos;est l&apos;une des erreurs qui te coûtent le plus. Fais l&apos;exercice, puis joue : tes parties diront s&apos;il marche.</p>}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <ButtonLink href={exercise.href} className="w-full sm:w-auto">
            {exercise.label}
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
          {workedToday && (
            <p className="flex items-center gap-1.5 text-sm text-success">
              <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
              Déjà travaillé aujourd&apos;hui
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
