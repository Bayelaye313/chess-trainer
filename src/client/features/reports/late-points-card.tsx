import { ArrowRight, CircleCheck, Minus, TriangleAlert, type LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import type { LateScore } from "@/core/training/late-points";
import type { MeanVerdict } from "@/core/training/opening-time-progress";
import type { LatePointsReport } from "@/server/queries/late-points";
import { plural, progressIntro, UNCLEAR } from "./progress-measure";

const VERDICT: Record<MeanVerdict, { label: string; icon: LucideIcon; className: string }> = {
  better: { label: "Tu perds nettement moins de points en fin de partie", icon: CircleCheck, className: "text-success" },
  worse: { label: "Tu perds nettement plus de points en fin de partie", icon: TriangleAlert, className: "text-danger" },
  unclear: { label: UNCLEAR, icon: Minus, className: "text-foreground-muted" },
};

const number = (value: number, digits: number) => value.toLocaleString("fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits });

function gapText({ games, promised, scored }: LateScore): string {
  const gap = Math.round((promised - scored) * games);
  const played = `en ${plural(games, "partie")}`;
  if (gap === 0) return `autant que promis, ${played}`;
  return gap > 0 ? `environ ${plural(gap, "point")} de moins que promis, ${played}` : `environ ${plural(-gap, "point")} de plus que promis, ${played}`;
}

function ScoreRow({ title, score }: { title: string; score: LateScore }) {
  return (
    <li className="px-4 py-3">
      <p className="font-medium">{title}</p>
      <p className="text-sm text-foreground-muted">
        <span className="font-mono text-foreground">{number(score.scored, 2)}</span> point marqué par partie, pour <span className="font-mono text-foreground">{number(score.promised, 2)}</span> promis
      </p>
      <p className="text-xs text-foreground-muted">{gapText(score)}</p>
    </li>
  );
}

/** « Finis-tu tes parties ? » (page Progrès). */
export function LatePointsCard({ data }: { data: LatePointsReport }) {
  const { before, after, verdict, isLeaking, practice } = data;
  const result = verdict && VERDICT[verdict];
  return (
    <section aria-labelledby="fins-titre">
      <h2 id="fins-titre" className="font-display text-xl font-bold tracking-tight">
        Finis-tu tes parties ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {progressIntro(data, { first: "ton premier sprint", practice: "les sprints", start: "Fais une première série de sprints" })}
        {(verdict === null || verdict === "unclear") && " Seules les parties qui passent le 40e coup comptent. Même si tu rattrapais tout, il en faudrait environ 80 pour que ça se voie ici."}
      </p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        {after && <ScoreRow title="Depuis ton premier sprint" score={after} />}
        <ScoreRow title={after ? "Avant" : "Après le 40e coup"} score={before} />
      </ul>
      {result && (
        <p className={`mt-2 flex items-center gap-1.5 text-sm ${result.className}`}>
          <result.icon aria-hidden="true" className="size-4 shrink-0" />
          {result.label}
        </p>
      )}
      {isLeaking && <p className="mt-2 text-sm">{after ? "Tu laisses encore filer" : "Tu laisses filer"} des points en fin de partie, plus que le hasard ne l&apos;explique.</p>}
      <p className="mt-2 text-xs text-foreground-muted">Une victoire vaut 1 point, une nulle ½. Ce qui est promis vient de tes chances de gain au 41e coup.</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <ButtonLink href="/entrainer/sprint">
          Le sprint
          <ArrowRight aria-hidden="true" />
        </ButtonLink>
        {practice.played > 0 && (
          <p className="text-sm text-foreground-muted">
            {plural(practice.played, "sprint")} {practice.played > 1 ? "joués" : "joué"}, {practice.kept} {practice.kept > 1 ? "tenus" : "tenu"}
          </p>
        )}
      </div>
    </section>
  );
}
