import { ArrowRight, Target } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import type { ObjectiveId } from "@/core/training/objective";
import type { ObjectiveState } from "@/server/queries/objective";
import { COSTS_MIN_GAMES, FAULT_COSTS, SMALL_COSTS, type Cost, type CostId, type PointCosts } from "@/core/training/point-costs";
import { COST_TEXT, formatCost } from "./cost-text";
import { ObjectiveVerdict } from "./objective-verdict";

const VERSUS = { more: { label: "nettement plus qu'eux", className: "text-danger" }, less: { label: "nettement moins qu'eux", className: "text-success" } } as const;

const sum = (costs: readonly Cost[], side: "player" | "opponent") => costs.reduce((all, cost) => all + cost[side], 0);

function CostTable({ title, costs, objective }: { title: string; costs: readonly Cost[]; objective?: ObjectiveId | null }) {
  return (
    <div className="mt-4 overflow-hidden rounded-lg border border-border bg-surface">
      <table className="w-full text-sm">
        <thead className="bg-surface-muted text-left">
          <tr>
            <th scope="col" className="px-4 py-2.5 font-semibold">
              {title}
            </th>
            <th scope="col" className="w-14 px-1 py-2.5 sm:w-16 sm:px-2 text-right font-semibold">
              Toi
            </th>
            <th scope="col" className="w-16 py-2.5 pr-4 pl-1 sm:pl-2 text-right font-normal text-foreground-muted">
              Eux
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border border-t border-border">
          {costs.map(({ id, player, opponent, versus }) => {
            const { name, detail, exercise } = COST_TEXT[id];
            return (
              <tr key={id}>
                <th scope="row" className="px-4 py-3 text-left font-normal">
                  <span className="flex flex-wrap items-center gap-x-2 text-base font-medium">
                    {name}
                    {id === objective && (
                      <span className="inline-flex items-center gap-1 text-xs text-accent">
                        <Target aria-hidden="true" className="size-3.5" />
                        Ton objectif
                      </span>
                    )}
                  </span>
                  <span className="block text-xs text-foreground-muted">
                    {detail}
                    {versus && (
                      <>
                        {" · "}
                        <span className={VERSUS[versus].className}>{VERSUS[versus].label}</span>
                      </>
                    )}
                  </span>
                  {exercise && (
                    <AppLink href={exercise.href} className="-mb-2 inline-flex min-h-11 items-center gap-1 text-accent hover:underline">
                      {exercise.label}
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </AppLink>
                  )}
                </th>
                <td className="px-1 sm:px-2 py-3 text-right align-top font-mono text-lg font-medium">{formatCost(player)}</td>
                <td className="py-3 pr-4 pl-2 text-right align-top font-mono text-lg text-foreground-muted">{formatCost(opponent)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot className="border-t border-border bg-surface-muted">
          <tr>
            <th scope="row" className="px-4 py-2.5 text-left font-medium">
              Total
            </th>
            <td className="px-1 sm:px-2 py-2.5 text-right font-mono font-medium">{formatCost(sum(costs, "player"))}</td>
            <td className="py-2.5 pr-4 pl-2 text-right font-mono text-foreground-muted">{formatCost(sum(costs, "opponent"))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/** « Où partent tes points » (page Progrès). */
export function PointCostsCard({ data: { games, costs, total, rushed }, objective: { id, past } }: { data: PointCosts; objective: ObjectiveState }) {
  const pick = (ids: readonly CostId[]) => costs.filter(({ id }) => ids.includes(id));
  return (
    <section aria-labelledby="couts-titre">
      <h2 id="couts-titre" className="font-display text-xl font-bold tracking-tight">
        Où partent tes points
      </h2>
      {costs.length === 0 ? (
        <p className="mt-0.5 text-sm text-foreground-muted">
          Il faut au moins {COSTS_MIN_GAMES} parties analysées pour le dire ({games} pour l&apos;instant).
        </p>
      ) : (
        <>
          <p className="mt-0.5 text-sm text-foreground-muted">
            Ce que tes erreurs te coûtent en moyenne par partie, une victoire valant 1 point : {formatCost(total.player)} au total, contre {formatCost(total.opponent)} pour tes adversaires.
          </p>
          <CostTable title="Ce qui se travaille" costs={pick(FAULT_COSTS)} objective={id} />
          <CostTable title="Petites pertes, coup après coup" costs={pick(SMALL_COSTS)} />
          {rushed >= 0.01 && (
            <p className="mt-3 text-sm">
              Sur ce total, <span className="font-mono">{formatCost(rushed)}</span> point est perdu avec moins d&apos;une minute à la pendule.
            </p>
          )}
          <p className="mt-2 text-xs text-foreground-muted">
            Calculé sur {games} parties, d&apos;après les chances de gain du moteur. Chaque coup n&apos;est compté qu&apos;une fois. Les montants sont arrondis, et deux coûts proches ne se départagent pas. Les petites pertes sont en partie inévitables : personne ne joue comme le moteur.
          </p>
        </>
      )}
      {past.length > 0 && (
        <>
          <h3 className="mt-6 font-semibold">Tes objectifs passés</h3>
          <ul className="mt-2 divide-y divide-border rounded-lg border border-border bg-surface">
            {past.map((verdict) => (
              <li key={verdict.at} className="px-4 py-3">
                <ObjectiveVerdict verdict={verdict} />
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-foreground-muted">Un écart net ne prouve pas à lui seul que l&apos;exercice en est la cause.</p>
        </>
      )}
    </section>
  );
}
