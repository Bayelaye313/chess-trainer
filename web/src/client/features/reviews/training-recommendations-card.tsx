"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, CalendarCheck, SlidersHorizontal } from "lucide-react";
import { groupRecommendationCards } from "@/core/training/recommendations";
import type { TrainingPreferences } from "@/core/training/preferences";
import type { TrainingRecommendationDto } from "@/server/queries/training";
import type { DailySessionState } from "@/server/queries/daily-plan";
import { formatTrainingHeadline, formatTrainingProof } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { writeSeanceQueue, type SeanceItem } from "@/client/features/home/seance-queue";
import { TrainingPlanSettings } from "./training-plan-settings";

/**
 * `opening-due` encode `${openingId}:${variationKey}` (voir
 * `listTrainingRecommendations`) : split sur le PREMIER « : ». Même route
 * que la file des révisions d'ouverture (`/ouvertures/[slug]?drill=<clé>`).
 */
function openingHref(entityId: string): string {
  const separator = entityId.indexOf(":");
  if (separator === -1) return "/ouvertures";
  const openingId = entityId.slice(0, separator);
  const variationKey = entityId.slice(separator + 1);
  return `/ouvertures/${openingId}?drill=${encodeURIComponent(variationKey)}`;
}

/** Lien d'une action. Les exercices passent par la Séance du jour, jamais par cette liste. */
export function recommendationHref(recommendation: TrainingRecommendationDto): string {
  if (recommendation.entityType === "review") {
    const [gameId, ply] = recommendation.entityId.split(":");
    return `/analyse/${gameId}?reviewPly=${ply}`;
  }
  if (recommendation.entityType === "opening") return openingHref(recommendation.entityId);
  if (recommendation.entityType === "trap") return `/pieges/${recommendation.entityId}`;
  return "/entrainer";
}

const PRIORITY_TITLE = "Priorité locale : échéance, fréquence et ampleur de tes propres erreurs — pas un score moteur.";

/**
 * « Pour aller plus loin » : ouvertures, pièges et parties à revoir, après la
 * Séance du jour (`home/today-session.tsx`). « Continuer » enregistre la file :
 * la barre `SeanceBar` enchaîne ensuite les actions sans repasser par l'accueil.
 */
export function TrainingPlan({
  recommendations,
  preferences,
  sessionState,
}: {
  recommendations: TrainingRecommendationDto[];
  preferences: TrainingPreferences;
  sessionState: DailySessionState | null;
}) {
  const router = useRouter();
  const cards = groupRecommendationCards(recommendations);
  const items: SeanceItem[] = cards.map(({ item }) => ({
    href: recommendationHref(item),
    label: formatTrainingHeadline(item.reasonCode),
  }));

  function start() {
    writeSeanceQueue({ items, index: 0 });
    router.push(items[0].href);
  }

  const [first, ...rest] = cards;
  const completion = sessionState?.completion;

  return (
    <section aria-labelledby="plan-titre">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="plan-titre" className="font-display text-xl font-bold tracking-tight">
          Pour aller plus loin
        </h2>
        <Sheet
          title="Régler mon plan"
          description="Choisis tes objectifs et le nombre d'actions de ta séance."
          trigger={
            <Button variant="ghost" size="md">
              <SlidersHorizontal aria-hidden="true" />
              Régler mon plan
            </Button>
          }
        >
          <TrainingPlanSettings preferences={preferences} sessionState={sessionState} />
        </Sheet>
      </div>

      {first ? (
        <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
          <p className="text-sm text-foreground-muted">
            Prochaine action · <span className="font-mono">1/{cards.length}</span>
          </p>
          <p className="mt-1 text-lg font-medium text-foreground">{formatTrainingHeadline(first.item.reasonCode)}</p>
          {formatTrainingProof(first.item) && <p className="mt-0.5 text-sm text-foreground-muted">{formatTrainingProof(first.item)}</p>}
          <Button variant="secondary" className="mt-4 w-full sm:w-auto sm:min-w-44" onClick={start}>
            Continuer
            <ArrowRight aria-hidden="true" />
          </Button>

          {rest.length > 0 && (
            <ol aria-label="Actions suivantes" className="mt-4 divide-y divide-border border-t border-border">
              {rest.map(({ item, count }, index) => (
                <li key={item.id} className="flex min-h-12 items-center gap-3 py-2 text-sm">
                  <span className="w-6 shrink-0 font-mono text-foreground-subtle">{index + 2}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-foreground">
                      {formatTrainingHeadline(item.reasonCode)}
                      {count > 1 && <span className="ml-1.5 font-mono text-foreground-muted">×{count}</span>}
                    </span>
                    {formatTrainingProof(item) && <span className="block truncate text-xs text-foreground-muted">{formatTrainingProof(item)}</span>}
                  </span>
                  <span className="shrink-0 text-xs text-foreground-subtle" title={PRIORITY_TITLE}>
                    Priorité {Math.round(item.priority)}
                  </span>
                </li>
              ))}
            </ol>
          )}

          {completion && sessionState && (
            <div className="mt-4 border-t border-border pt-3">
              <div className="flex items-baseline justify-between text-sm">
                <span className="flex items-center gap-1.5 text-foreground-muted">
                  <CalendarCheck aria-hidden="true" className="size-4" />
                  Réalisé aujourd&apos;hui
                </span>
                <span className="font-mono">
                  {completion.completedPoints}/{sessionState.session.effortPoints} pts
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                <div className="h-full rounded-full bg-best" style={{ width: `${completion.percent}%` }} />
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="rounded-lg border border-border bg-surface p-4 text-sm text-foreground-muted">
          Rien d&apos;urgent côté ouvertures, pièges et parties à revoir.
        </p>
      )}
    </section>
  );
}

