import { ArrowRight, CircleCheck, Hourglass, Minus, Target, TriangleAlert, type LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { DIAGNOSIS_MIN_GAMES, type Area, type AreaId, type AreaStatus, type Diagnosis } from "@/core/training/diagnosis";

const number = (value: number, digits = 1) => value.toLocaleString("fr-FR", { maximumFractionDigits: digits });
const seconds = (value: number) => `${number(value, 0)}\u00a0s`;
const points = (value: number) => `${number(value)}\u00a0pt${value >= 2 ? "s" : ""}`;
const percent = (value: number) => `${number(100 * value, 0)}\u00a0%`;

interface AreaText {
  name: string;
  /** Titre quand c'est la faiblesse principale. */
  weakness: string;
  /** Ce que mesurent les deux chiffres. */
  measure: string;
  format: (value: number) => string;
  exercise: { href: string; label: string };
}

const PER_MOVE = "chances de gain perdues par coup";
const AREA: Record<AreaId, AreaText> = {
  opening_time: { name: "Temps dans l'ouverture", weakness: "Tu perds trop de temps dans l'ouverture", measure: "pris pour tes 15 premiers coups", format: seconds, exercise: { href: "/entrainer/decide-vite", label: "Décide vite" } },
  opening: { name: "Coups d'ouverture", weakness: "Tes coups d'ouverture te coûtent", measure: PER_MOVE, format: points, exercise: { href: "/ouvertures", label: "Travailler mes ouvertures" } },
  middlegame: { name: "Milieu de partie", weakness: "Tu perds pied en milieu de partie", measure: `${PER_MOVE}, avec plus d'une minute`, format: points, exercise: { href: "/entrainer", label: "Réviser mes erreurs" } },
  endgame: { name: "Finale", weakness: "Tes finales te coûtent", measure: `${PER_MOVE}, avec plus d'une minute`, format: points, exercise: { href: "/entrainer", label: "Réviser mes erreurs" } },
  low_clock: { name: "Sous la minute", weakness: "Tu joues mal quand le temps manque", measure: `${PER_MOVE}, avec moins d'une minute`, format: points, exercise: { href: "/jouer/terminer", label: "Termine ta partie" } },
  missed_mistakes: { name: "Erreurs adverses", weakness: "Tu laisses passer les erreurs adverses", measure: "de grosses erreurs non punies", format: percent, exercise: { href: "/entrainer/occasions", label: "Y a-t-il quelque chose ?" } },
  wasted_advantage: { name: "Avantages", weakness: "Tu gâches tes avantages", measure: "de parties gagnantes non gagnées", format: percent, exercise: { href: "/jouer/terminer", label: "Termine ta partie" } },
  lost_on_time: { name: "Chutes de pendule", weakness: "Tu perds trop souvent au temps", measure: "de parties perdues au temps", format: percent, exercise: { href: "/jouer/terminer", label: "Termine ta partie" } },
};

const STATUS: Record<AreaStatus, { label: string; icon: LucideIcon; className: string }> = {
  weak: { label: "Point faible", icon: TriangleAlert, className: "text-danger" },
  strong: { label: "Point fort", icon: CircleCheck, className: "text-success" },
  time: { label: "C'est le temps, pas la technique", icon: Hourglass, className: "text-foreground-muted" },
  unproven: { label: "Pas prouvé", icon: Minus, className: "text-foreground-muted" },
  even: { label: "Pas de faiblesse", icon: Minus, className: "text-foreground-muted" },
  rare: { label: "Trop peu de parties", icon: Minus, className: "text-foreground-muted" },
};

function Versus({ area: { id, player, opponent } }: { area: Area }) {
  const { format, measure } = AREA[id];
  if (player === null || opponent === null) return null;
  return (
    <>
      <span className="font-mono text-foreground">{format(player)}</span> contre <span className="font-mono text-foreground">{format(opponent)}</span> pour eux · {measure}
    </>
  );
}

function AreaRow({ area }: { area: Area }) {
  const { label, icon: Icon, className } = STATUS[area.status];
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
export function DiagnosisCard({ data: { games, areas } }: { data: Diagnosis }) {
  const [main, ...others] = areas.filter(({ status }) => status === "weak");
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
        {main ? (
          <>
            <div>
              <p className="flex items-start gap-2 text-lg font-semibold">
                <Target aria-hidden="true" className="mt-1 size-5 shrink-0 text-accent" />
                {AREA[main.id].weakness}
              </p>
              <p className="mt-1 text-sm text-foreground-muted">
                <Versus area={main} />
              </p>
            </div>
            <ButtonLink href={AREA[main.id].exercise.href} variant="primary">
              {AREA[main.id].exercise.label}
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
            {others.length > 0 && <p className="text-sm">Ensuite : {others.map(({ id }) => AREA[id].name.toLowerCase()).join(", ")}.</p>}
          </>
        ) : (
          <p className="text-sm">
            {games < DIAGNOSIS_MIN_GAMES
              ? `Il faut au moins ${DIAGNOSIS_MIN_GAMES} parties analysées pour commencer, et souvent une centaine pour conclure.`
              : "Aucun point faible établi pour l'instant : dans ces domaines, rien ne montre que tu joues moins bien que tes adversaires. Il faut souvent une centaine de parties pour conclure."}
          </p>
        )}
        {endgame && <p className="text-sm">Tes finales semblent faibles, mais avec plus d&apos;une minute tu les joues au moins aussi bien que tes adversaires. C&apos;est le temps qui te manque.</p>}
      </div>

      {games >= DIAGNOSIS_MIN_GAMES && (
        <Disclosure summary="Tout ce qui a été vérifié" meta={areas.length} className="mt-3 border-b">
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {areas.map((area) => (
              <AreaRow key={area.id} area={area} />
            ))}
          </ul>
          <p className="mt-2 text-xs text-foreground-muted">« Pas prouvé » : le chiffre est moins bon que le leur, mais le hasard suffit à l&apos;expliquer. Le diagnostic ne voit que ces {areas.length} domaines.</p>
        </Disclosure>
      )}
    </section>
  );
}
