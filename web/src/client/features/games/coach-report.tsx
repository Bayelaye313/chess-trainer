/**
 * Panneau « Rapport du Coach » de fin de Revue de partie — le diagnostic des
 * lacunes (motifs tactiques et mats manqués, voir
 * `core/analysis/coach-narrative.ts#buildGameCoachFindings`), chacune avec un
 * lien direct vers l'exercice d'Académie qui la corrige
 * (`core/patterns/bridge.ts`).
 */
import { GraduationCap, Target } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { ShowMore } from "@/components/ui/show-more";
import type { CoachFinding } from "@/core/analysis/coach-narrative";
import { patternForMotif, patternHref } from "@/core/patterns/bridge";

function findingKey(finding: CoachFinding): string {
  return `${finding.ply}-${finding.message.tag}-${finding.message.motif ?? ""}`;
}

export function CoachReportPanel({ findings }: { findings: readonly CoachFinding[] }) {
  if (findings.length === 0) return null;

  return (
    <section>
      <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-foreground"><GraduationCap aria-hidden="true" className="size-5 text-foreground-muted" />Rapport du coach</h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        Ce que cette partie t&apos;apprend, avec l&apos;exercice qui corrige.
      </p>
      <ShowMore limit={3} className="mt-3 space-y-2">
        {findings.map((finding) => {
          const pattern = finding.message.motif ? patternForMotif(finding.message.motif) : null;
          // Un mat manqué sans motif nommé (`mateMissed` sans figure reconnue
          // parmi les 6 `Motif`) ne peut pas pointer vers UN thème précis —
          // repli sur la famille « Les figures de mat » tout entière, plutôt
          // que de ne rien proposer.
          const isMissedMate = finding.message.tag === "missed_mate";

          return (
            <li
              key={findingKey(finding)}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-l-4 border-border border-l-inaccuracy bg-surface px-3 py-2"
            >
              <span className="text-sm text-foreground">{finding.message.text}</span>
              {pattern && (
                <AppLink
                  href={patternHref(pattern.id)}
                  className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md border border-border-strong bg-surface-muted px-3 text-sm font-medium text-foreground hover:bg-surface-raised"
                >
                  <Target aria-hidden="true" className="size-4" />
                  Revoir : {pattern.titre}
                </AppLink>
              )}
              {!pattern && isMissedMate && (
                <AppLink
                  href="/apprendre?famille=mats"
                  className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md border border-border-strong bg-surface-muted px-3 text-sm font-medium text-foreground hover:bg-surface-raised"
                >
                  <Target aria-hidden="true" className="size-4" />
                  Réviser les mats (Académie)
                </AppLink>
              )}
            </li>
          );
        })}
      </ShowMore>
    </section>
  );
}
