import { CircleCheck, Minus, type LucideIcon } from "lucide-react";
import type { Outcome, Verdict } from "@/core/training/objective";
import { COST_TEXT, formatCost } from "./cost-text";
import { plural } from "./progress-measure";

export const formatShare = (share: number) => `${Math.round(100 * share)}\u00a0%`;

const LABEL: Record<Outcome, { label: string; icon: LucideIcon; className: string }> = {
  reached: { label: "Objectif atteint", icon: CircleCheck, className: "text-success" },
  no_effect: { label: "Pas d'effet visible", icon: Minus, className: "text-foreground-muted" },
  unpracticed: { label: "Pas assez travaillé", icon: Minus, className: "text-foreground-muted" },
  incomparable: { label: "Impossible à mesurer", icon: Minus, className: "text-foreground-muted" },
};

function explain({ outcome, games, days, change }: Verdict): string {
  if (!change || outcome === "incomparable") return "Tu as surtout joué à de nouvelles cadences depuis l'exercice : tes parties d'avant ne sont pas comparables.";
  const shares = `dans ${formatShare(change.share.after)} de tes ${games} parties depuis l'exercice, contre ${formatShare(change.share.before)} avant`;
  const gain = change.cost.before - change.cost.after;
  switch (outcome) {
    case "reached":
      return `C'est arrivé ${shares}.${gain >= 0.005 ? ` Ça te coûte ${formatCost(gain)} point de moins par partie.` : ""}`;
    case "no_effect":
      return `C'est arrivé ${shares}. L'exercice n'a pas suffi, on passe à autre chose.`;
    case "unpracticed":
      return `C'est arrivé ${shares}. L'exercice n'a servi que ${plural(days, "jour")} : on ne peut pas savoir s'il marche.`;
  }
}

/** « Objectif atteint : grosses erreurs ». */
export function ObjectiveVerdict({ verdict }: { verdict: Verdict }) {
  const { label, icon: Icon, className } = LABEL[verdict.outcome];
  return (
    <p className="flex items-start gap-2 text-sm">
      <Icon aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${className}`} />
      <span>
        <span className="font-medium">
          {label} : {COST_TEXT[verdict.id].name.toLowerCase()}.
        </span>{" "}
        <span className="text-foreground-muted">{explain(verdict)}</span>
      </span>
    </p>
  );
}
