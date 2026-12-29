import { Minus, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { ShowMore } from "@/components/ui/show-more";
import { TREND_MIN_GAMES, type ErrorTrends, type TrendVerdict, type WeaknessTrend } from "@/core/training/error-trend";
import { WEAKNESS_LABEL } from "@/lib/labels";

const VERDICT: Record<TrendVerdict, { label: string; icon: LucideIcon; className: string }> = {
  improving: { label: "Revient moins souvent", icon: TrendingDown, className: "text-success" },
  worsening: { label: "Revient plus souvent", icon: TrendingUp, className: "text-danger" },
  steady: { label: "Pas d'écart net", icon: Minus, className: "text-foreground-muted" },
  rare: { label: "Trop peu de cas pour conclure", icon: Minus, className: "text-foreground-muted" },
};

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

function practiceText({ practiced, gamesSincePractice }: WeaknessTrend): string {
  if (gamesSincePractice === null) return "Aucun exercice fait";
  const done = `${plural(practiced, "exercice")} ${practiced > 1 ? "faits" : "fait"}`;
  if (gamesSincePractice === 0) return `${done} · aucune partie jouée depuis`;
  return `${done} · ${plural(gamesSincePractice, "partie")} ${gamesSincePractice > 1 ? "jouées" : "jouée"} depuis le premier`;
}

/** « Tes erreurs reviennent-elles moins souvent ? » (page Progrès). */
export function ErrorTrendsCard({ data }: { data: ErrorTrends }) {
  const { gamesPerGroup, trends } = data;
  return (
    <section aria-labelledby="tendances-titre">
      <h2 id="tendances-titre" className="font-display text-xl font-bold tracking-tight">
        Tes erreurs reviennent-elles moins souvent ?
      </h2>
      {gamesPerGroup === 0 ? (
        <p className="mt-0.5 text-sm text-foreground-muted">
          Trop peu de parties pour comparer : il en faut au moins {TREND_MIN_GAMES * 2} analysées, à des cadences comparables.
        </p>
      ) : trends.length === 0 ? (
        <p className="mt-0.5 text-sm text-foreground-muted">Aucune erreur ne se répète dans tes {gamesPerGroup * 2} dernières parties comparables.</p>
      ) : (
        <>
          <p className="mt-0.5 text-sm text-foreground-muted">
            Tes {gamesPerGroup} parties récentes contre {gamesPerGroup} plus anciennes, aux mêmes cadences. Un écart que le hasard peut expliquer n&apos;est pas compté comme un progrès.
          </p>
          <ShowMore limit={5} className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
            {trends.map((trend) => {
              const { label, icon: Icon, className } = VERDICT[trend.verdict];
              return (
                <li key={trend.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">{WEAKNESS_LABEL[trend.id]}</p>
                    <p className="text-sm text-foreground-muted">
                      Dans <span className="font-mono text-foreground">{trend.recent}</span> {trend.recent > 1 ? "parties récentes" : "partie récente"}, contre{" "}
                      <span className="font-mono text-foreground">{trend.before}</span> avant
                    </p>
                    <p className="text-xs text-foreground-muted">{practiceText(trend)}</p>
                  </div>
                  <p className={`flex items-center gap-1.5 text-sm ${className}`}>
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    {label}
                  </p>
                </li>
              );
            })}
          </ShowMore>
        </>
      )}
    </section>
  );
}
