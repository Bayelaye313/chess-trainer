import { CircleCheck, Minus, TriangleAlert, type LucideIcon } from "lucide-react";
import { Disclosure } from "@/components/ui/disclosure";
import { FAST_MOVE_SECONDS, LONG_THINK_SECONDS, TIMING_MIN_GAMES, type BlunderShare, type TimeFactor, type TimeFactorId, type TimeVerdict } from "@/core/training/time-pressure";
import type { TimePressure } from "@/server/queries/time-pressure";

const FACTOR: Record<TimeFactorId, { title: string; inside: string; outside: string }> = {
  low_clock: { title: "Moins d'une minute à la pendule", inside: "sous la minute", outside: "avec plus de temps" },
  long_think: { title: `${LONG_THINK_SECONDS} secondes ou plus sur un coup`, inside: "après une longue réflexion", outside: "sur les autres coups" },
  fast_move: { title: `Moins de ${FAST_MOVE_SECONDS} secondes sur un coup`, inside: "en jouant vite", outside: "en prenant ton temps" },
};

const VERDICT: Record<TimeVerdict, { label: string; icon: LucideIcon; className: string }> = {
  worse: { label: "Tu gaffes nettement plus", icon: TriangleAlert, className: "text-danger" },
  better: { label: "Tu gaffes nettement moins", icon: CircleCheck, className: "text-success" },
  unclear: { label: "Écart que le hasard peut expliquer", icon: Minus, className: "text-foreground-muted" },
  rare: { label: "Trop peu de cas pour conclure", icon: Minus, className: "text-foreground-muted" },
};

function Rate({ moves, blunders }: BlunderShare) {
  const rate = moves === 0 ? "—" : `${((100 * blunders) / moves).toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
  return <span className="font-mono text-foreground">{rate}</span>;
}

function Factor({ factor }: { factor: TimeFactor }) {
  const { title, inside, outside } = FACTOR[factor.id];
  const { label, icon: Icon, className } = VERDICT[factor.verdict];
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-foreground-muted">
          <Rate {...factor.inside} /> de gaffes {inside}, <Rate {...factor.outside} /> {outside}
        </p>
        <p className="text-xs text-foreground-muted">
          {factor.inside.blunders} gaffe{factor.inside.blunders > 1 ? "s" : ""} sur {factor.inside.moves} coup{factor.inside.moves > 1 ? "s" : ""}
          {factor.id === "long_think" && factor.verdict === "worse" && " · tu réfléchis peut-être plus longtemps parce que la position est difficile"}
        </p>
      </div>
      <p className={`flex items-center gap-1.5 text-sm ${className}`}>
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {label}
      </p>
    </li>
  );
}

function FactorList({ factors }: { factors: readonly TimeFactor[] }) {
  return (
    <ul className="mt-1.5 divide-y divide-border rounded-lg border border-border bg-surface">
      {factors.map((factor) => (
        <Factor key={factor.id} factor={factor} />
      ))}
    </ul>
  );
}

interface SpeedFactors {
  speed: string;
  games: number;
  factors: readonly TimeFactor[];
}

function Speeds({ speeds }: { speeds: readonly SpeedFactors[] }) {
  return (
    <div className="space-y-4">
      {speeds.map(({ speed, games, factors }) => (
        <div key={speed}>
          <h3 className="text-sm font-medium text-foreground-muted">
            {speed} · {games} parties
          </h3>
          <FactorList factors={factors} />
        </div>
      ))}
    </div>
  );
}

const isNet = ({ verdict }: TimeFactor) => verdict === "worse" || verdict === "better";
const keep = (speeds: readonly SpeedFactors[], test: (factor: TimeFactor) => boolean) =>
  speeds.map((speed) => ({ ...speed, factors: speed.factors.filter(test) })).filter(({ factors }) => factors.length > 0);

/** « La pendule te fait-elle gaffer ? » (page Progrès) : les écarts nets, le reste replié. */
export function TimePressureCard({ data: { speeds, lostOnTime } }: { data: TimePressure }) {
  const net = keep(speeds, isNet);
  const others = keep(speeds, (factor) => !isNet(factor));
  const otherCount = others.reduce((sum, { factors }) => sum + factors.length, 0);
  return (
    <section aria-labelledby="pendule-titre">
      <h2 id="pendule-titre" className="font-display text-xl font-bold tracking-tight">
        La pendule te fait-elle gaffer ?
      </h2>
      {speeds.length === 0 ? (
        <p className="mt-0.5 text-sm text-foreground-muted">
          Trop peu de parties avec pendule pour le dire : il en faut au moins {TIMING_MIN_GAMES} dans une même cadence, importées de Chess.com ou Lichess.
        </p>
      ) : (
        <>
          <p className="mt-0.5 text-sm text-foreground-muted">
            Tes coups hors ouverture, tant que la partie n&apos;est pas déjà perdue.
            {lostOnTime > 0 && ` Tu as aussi perdu ${lostOnTime} partie${lostOnTime > 1 ? "s" : ""} au temps.`}
          </p>
          <div className="mt-3">
            {net.length > 0 ? <Speeds speeds={net} /> : <p>Rien de net : ni le manque de temps, ni la vitesse ne te font clairement gaffer plus.</p>}
          </div>
          {otherCount > 0 && (
            <Disclosure summary="Les mesures sans écart net" meta={otherCount} className="mt-4 border-b">
              <Speeds speeds={others} />
            </Disclosure>
          )}
        </>
      )}
    </section>
  );
}
