import { ArrowRight, CircleCheck, Minus, TriangleAlert, type LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import type { ProgressVerdict } from "@/core/training/pressure-progress";
import { OPENING_GAMES, WARM_UP_MIN_SERIES, type Score, type WarmUpEffect } from "@/core/training/warm-up-effect";
import { plural } from "./progress-measure";

const VERDICT: Record<ProgressVerdict, { label: string; icon: LucideIcon; className: string }> = {
  better: { label: "Tu démarres nettement mieux échauffé.", icon: CircleCheck, className: "text-success" },
  worse: { label: "Tu démarres nettement moins bien échauffé.", icon: TriangleAlert, className: "text-danger" },
  unclear: { label: "Écart que le hasard peut expliquer.", icon: Minus, className: "text-foreground-muted" },
  rare: { label: "Trop peu de cas pour conclure.", icon: Minus, className: "text-foreground-muted" },
};

function ScoreRow({ title, score: { points, games } }: { title: string; score: Score }) {
  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3">
      <span className="min-w-0 font-medium">{title}</span>
      <span className="shrink-0 text-right text-sm text-foreground-muted">
        <span className="font-mono text-base text-foreground">{games === 0 ? "—" : `${Math.round((100 * points) / games)}\u00a0%`}</span>
        <span className="block text-xs">{plural(games, "partie")}</span>
      </span>
    </li>
  );
}

function intro({ cold, warm, verdict }: WarmUpEffect): string {
  if (!warm) {
    return `Les points que tu marques dans tes ${OPENING_GAMES} premières parties, puis dans la suite de la même série. Échauffe-toi avant certaines séries, et tu verras si tu démarres mieux.`;
  }
  const counts = `Depuis ton premier échauffement : ${plural(warm.series, "série")} avec, ${cold.series} sans.`;
  if (verdict === null) return `${counts} La comparaison commence à ${WARM_UP_MIN_SERIES} de chaque.`;
  return verdict === "better" || verdict === "worse"
    ? `${counts} Un écart net ne prouve pas à lui seul que l'échauffement en est la cause.`
    : `${counts} Même un vrai effet peut demander environ 80 séries de chaque avant de se voir ici.`;
}

/** « L'échauffement t'aide-t-il à démarrer ? » (page Progrès). */
export function WarmUpCard({ data }: { data: WarmUpEffect }) {
  const { cold, warm, verdict } = data;
  const result = verdict && VERDICT[verdict];
  return (
    <section aria-labelledby="echauffement-titre">
      <h2 id="echauffement-titre" className="font-display text-xl font-bold tracking-tight">
        L&apos;échauffement t&apos;aide-t-il à démarrer ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">{intro(data)}</p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        {warm && <ScoreRow title={`${OPENING_GAMES} premières parties, échauffé`} score={warm.opening} />}
        <ScoreRow title={`${OPENING_GAMES} premières parties, sans échauffement`} score={cold.opening} />
        <ScoreRow title="Suite de la série, sans échauffement" score={cold.later} />
      </ul>
      {result && (
        <p className={`mt-2 flex items-center gap-1.5 text-sm ${result.className}`}>
          <result.icon aria-hidden="true" className="size-4 shrink-0" />
          {result.label}
        </p>
      )}
      <p className="mt-2 text-xs text-foreground-muted">
        Une série : des parties espacées de moins d&apos;une heure. Elle compte comme échauffée si tu as fait l&apos;exercice dans les 30 minutes avant sa première partie. Pour une comparaison juste,
        décide à l&apos;avance quels jours tu t&apos;échauffes, par exemple un jour sur deux.
      </p>
      <ButtonLink href="/jouer/echauffement" className="mt-3">
        S&apos;échauffer
        <ArrowRight aria-hidden="true" />
      </ButtonLink>
    </section>
  );
}
