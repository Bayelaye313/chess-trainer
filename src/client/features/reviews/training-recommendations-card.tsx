"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, SlidersHorizontal } from "lucide-react";
import { groupRecommendationCards } from "@/core/training/recommendations";
import type { TrainingRecommendationDto } from "@/server/queries/training";
import { withTrail } from "@/lib/trail";
import { formatTrainingHeadline, formatTrainingProof } from "@/lib/labels";
import { Button, ButtonLink } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { writeSeanceQueue, type SeanceItem } from "@/client/features/home/seance-queue";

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

/**
 * « Pour aller plus loin » : ouvertures, pièges et parties à revoir, après la
 * Séance du jour (`home/today-session.tsx`). « Continuer » enregistre la file :
 * la barre `SeanceBar` enchaîne ensuite les actions sans repasser par l'accueil.
 * Le plan se règle dans les Réglages, seul endroit qui porte le formulaire.
 */
export function TrainingPlan({ recommendations }: { recommendations: TrainingRecommendationDto[] }) {
  const router = useRouter();
  const cards = groupRecommendationCards(recommendations);
  const items: SeanceItem[] = cards.map(({ item }) => ({
    href: recommendationHref(item),
    label: formatTrainingHeadline(item.reasonCode),
  }));

  function start() {
    writeSeanceQueue({ items, index: 0 });
    router.push(withTrail(items[0].href, ["/"]));
  }

  const [first, ...rest] = cards;

  return (
    <section aria-labelledby="plan-titre">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="plan-titre" className="font-display text-xl font-bold tracking-tight">
          Pour aller plus loin
        </h2>
        <ButtonLink href="/plus#plan" variant="ghost">
          <SlidersHorizontal aria-hidden="true" />
          Régler mon plan
        </ButtonLink>
      </div>

      {first ? (
        <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
          <p className="text-sm text-foreground-muted">
            Prochaine action
          </p>
          <p className="mt-1 text-lg font-medium text-foreground">{formatTrainingHeadline(first.item.reasonCode)}</p>
          {formatTrainingProof(first.item) && <p className="mt-0.5 text-sm text-foreground-muted">{formatTrainingProof(first.item)}</p>}
          <Button variant="secondary" className="mt-4 w-full sm:w-auto sm:min-w-44" onClick={start}>
            Continuer
            <ArrowRight aria-hidden="true" />
          </Button>

          {rest.length > 0 && (
            <Disclosure summary="Ensuite" meta={rest.length} className="mt-4">
            <ol aria-label="Actions suivantes" className="divide-y divide-border">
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
                </li>
              ))}
            </ol>
            </Disclosure>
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

