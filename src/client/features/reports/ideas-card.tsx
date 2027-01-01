import { CircleCheck, Hourglass, Repeat, RotateCcw, type LucideIcon } from "lucide-react";
import { ShowMore } from "@/components/ui/show-more";
import { ACQUIRED_STREAK, type IdeaProgress, type IdeaStatus } from "@/core/training/idea-test";
import { WEAKNESS_LABEL } from "@/lib/labels";
import { plural } from "./progress-measure";

const STATUS: Record<IdeaStatus, { label: string; icon: LucideIcon; className: string }> = {
  acquired: { label: "Idée comprise", icon: CircleCheck, className: "text-success" },
  position: { label: "Position retenue, idée à confirmer", icon: Hourglass, className: "text-foreground" },
  missed: { label: "L'idée ne passe pas encore", icon: RotateCcw, className: "text-danger" },
  learning: { label: "En apprentissage", icon: Repeat, className: "text-foreground-muted" },
};

/** « Qu'est-ce qui est vraiment acquis ? » (page Progrès). */
export function IdeasCard({ ideas }: { ideas: readonly IdeaProgress[] }) {
  return (
    <section aria-labelledby="idees-titre">
      <h2 id="idees-titre" className="font-display text-xl font-bold tracking-tight">
        Qu&apos;est-ce qui est vraiment acquis ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        Se souvenir d&apos;une position n&apos;est pas comprendre l&apos;idée. Une idée est comprise quand tu la retrouves {ACQUIRED_STREAK} fois de suite, sans avertissement, dans des positions jamais travaillées.
      </p>
      <ShowMore limit={4} className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        {ideas.map(({ id, status, positions, tests, hasFreshCard }) => {
          const { label, icon: Icon, className } = STATUS[status];
          return (
            <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
              <div className="min-w-0">
                <p className="font-medium">{WEAKNESS_LABEL[id]}</p>
                <p className="text-sm text-foreground-muted">
                  {plural(positions.worked, "position")} {positions.worked > 1 ? "travaillées" : "travaillée"}, dont {positions.retained === 0 ? "aucune" : <span className="font-mono text-foreground">{positions.retained}</span>} {positions.retained > 1 ? "retenues" : "retenue"}
                  {tests.total > 0 && (
                    <>
                      {" · "}idée retrouvée <span className="font-mono text-foreground">{tests.found}</span> fois sur <span className="font-mono text-foreground">{tests.total}</span>
                    </>
                  )}
                </p>
                {!hasFreshCard && (status === "position" || status === "missed") && <p className="text-xs text-foreground-muted">Tes parties n&apos;ont plus d&apos;autre position de ce type : la vérification attend la prochaine.</p>}
              </div>
              <p className={`flex items-center gap-1.5 text-sm ${className}`}>
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {label}
              </p>
            </li>
          );
        })}
      </ShowMore>
    </section>
  );
}
