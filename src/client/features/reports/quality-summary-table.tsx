import { ArrowRight } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import type { QualityTally } from "@/core/analysis/timeline";
import type { MoveQuality } from "@/core/chess/types";
import { QUALITY_BADGE_INK_CLASS, QUALITY_BG_CLASS, QUALITY_SYMBOL } from "@/lib/labels";
import { FEAT, FEAT_PARAM, FEATS } from "./feat";

/** `okay` et `book` ne sont ni une réussite ni une faute : ils n'ont rien à faire ici. */
const OTHERS = [
  { quality: "best", one: "meilleur coup", many: "meilleurs coups" },
  { quality: "inaccuracy", one: "imprécision", many: "imprécisions" },
  { quality: "blunder", one: "gaffe", many: "gaffes" },
] as const;

function Badge({ quality }: { quality: MoveQuality }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-sm font-medium ${QUALITY_BG_CLASS[quality]} ${QUALITY_BADGE_INK_CLASS[quality]}`}
    >
      {QUALITY_SYMBOL[quality]}
    </span>
  );
}

/** Décompte des qualités de coup sur toutes les parties analysées. */
export function QualitySummaryTable({ tally }: { tally: QualityTally }) {
  return (
    <section aria-labelledby="qualites-titre">
      <h2 id="qualites-titre" className="font-display text-xl font-bold tracking-tight">
        Qualité de tes coups
      </h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {FEATS.map((id) => {
          const { label, quality, short } = FEAT[id];
          return (
            <li key={id}>
              <AppLink
                href={`/rapport/brillants?${FEAT_PARAM}=${id}`}
                className="group flex h-full items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-border-strong hover:bg-surface-muted"
              >
                <Badge quality={quality} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    <span className="font-mono text-lg">{tally[quality]}</span> {label}
                  </span>
                  <span className="block text-sm text-foreground-muted">{short}</span>
                </span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-foreground-muted transition-transform group-hover:translate-x-0.5" />
              </AppLink>
            </li>
          );
        })}
      </ul>
      <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
        {OTHERS.map(({ quality, one, many }) => (
          <li key={quality} className="flex items-center gap-2 text-sm text-foreground-muted">
            <Badge quality={quality} />
            <span>
              <span className="font-mono text-base text-foreground">{tally[quality]}</span> {tally[quality] > 1 ? many : one}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
