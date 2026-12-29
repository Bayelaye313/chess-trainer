import { ArrowRight, CircleCheck, Hourglass, Minus, Target, TriangleAlert, type LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { DIAGNOSIS_MIN_GAMES, type Area, type AreaStatus } from "@/core/training/diagnosis";
import type { FollowedDiagnosis } from "@/server/queries/diagnosis";
import { AREA, FixedLine, followUpText, nextExercise, Versus } from "./diagnosis-area";

const STATUS: Record<AreaStatus, { label: string; icon: LucideIcon; className: string }> = {
  weak: { label: "Point faible", icon: TriangleAlert, className: "text-danger" },
  strong: { label: "Point fort", icon: CircleCheck, className: "text-success" },
  time: { label: "C'est le temps, pas la technique", icon: Hourglass, className: "text-foreground-muted" },
  unproven: { label: "Pas prouvé", icon: Minus, className: "text-foreground-muted" },
  even: { label: "Pas de faiblesse", icon: Minus, className: "text-foreground-muted" },
  rare: { label: "Trop peu de parties", icon: Minus, className: "text-foreground-muted" },
};

const FIXED = { ...STATUS.strong, label: "Réglé depuis l'exercice" };

function AreaRow({ area, isFixed }: { area: Area; isFixed: boolean }) {
  const { label, icon: Icon, className } = isFixed ? FIXED : STATUS[area.status];
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
      <div className="min-w-0">
        <p className="font-medium">{AREA[area.id].name}</p>
        <p className="text-sm text-foreground-muted">
          <Versus area={area} />
        </p>
      </div>
      <p className={`flex items-center gap-1.5 text-sm ${className}`}>
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {label}
      </p>
    </li>
  );
}

/** « Ton vrai point faible » : le joueur contre ses adversaires, en tête de Progrès. */
export function DiagnosisCard({ data: { games, areas, priority, fixed } }: { data: FollowedDiagnosis }) {
  const isFixed = ({ id }: Area) => fixed.some((followUp) => followUp.id === id);
  const main = priority?.area;
  const others = areas.filter((area) => area.status === "weak" && area !== main && !isFixed(area));
  const exercise = priority && nextExercise(priority.area.id, priority.followUp);
  const endgame = areas.find(({ status }) => status === "time");
  return (
    <section aria-labelledby="diagnostic-titre">
      <h2 id="diagnostic-titre" className="font-display text-xl font-bold tracking-tight">
        Ton vrai point faible
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        Toi contre tes adversaires, dans les mêmes parties ({games}). Un écart ne compte que s&apos;il dépasse le hasard et se retrouve dans tes parties anciennes comme récentes.
      </p>

      <div className="mt-3 space-y-3 rounded-lg border border-border bg-surface p-4">
        {fixed.map((followUp) => (
          <FixedLine key={followUp.id} followUp={followUp} />
        ))}
        {main && exercise ? (
          <>
            <div>
              <p className="flex items-start gap-2 text-lg font-semibold">
                <Target aria-hidden="true" className="mt-1 size-5 shrink-0 text-accent" />
                {AREA[main.id].weakness}
              </p>
              <p className="mt-1 text-sm text-foreground-muted">
                <Versus area={main} />
              </p>
              {priority.followUp && <p className="mt-1 text-sm">{followUpText(priority.followUp)}</p>}
            </div>
            <ButtonLink href={exercise.href} variant="primary">
              {exercise.label}
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
            {others.length > 0 && <p className="text-sm">Ensuite : {others.map(({ id }) => AREA[id].name.toLowerCase()).join(", ")}.</p>}
          </>
        ) : (
          <p className="text-sm">
            {games < DIAGNOSIS_MIN_GAMES
              ? `Il faut au moins ${DIAGNOSIS_MIN_GAMES} parties analysées pour commencer, et souvent une centaine pour conclure.`
              : fixed.length > 0
                ? "Aucun autre point faible établi pour l'instant."
                : "Aucun point faible établi pour l'instant : dans ces domaines, rien ne montre que tu joues moins bien que tes adversaires. Il faut souvent une centaine de parties pour conclure."}
          </p>
        )}
        {endgame && <p className="text-sm">Tes finales semblent faibles, mais avec plus d&apos;une minute tu les joues au moins aussi bien que tes adversaires. C&apos;est le temps qui te manque.</p>}
      </div>

      {games >= DIAGNOSIS_MIN_GAMES && (
        <Disclosure summary="Tout ce qui a été vérifié" meta={areas.length} className="mt-3 border-b">
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {areas.map((area) => (
              <AreaRow key={area.id} area={area} isFixed={isFixed(area)} />
            ))}
          </ul>
          <p className="mt-2 text-xs text-foreground-muted">« Pas prouvé » : le chiffre est moins bon que le leur, mais le hasard suffit à l&apos;expliquer. Le diagnostic ne voit que ces {areas.length} domaines.</p>
        </Disclosure>
      )}
    </section>
  );
}
