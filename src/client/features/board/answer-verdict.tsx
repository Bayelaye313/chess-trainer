/**
 * La fin d'une carte : ce que l'appli a retenu de la réponse, et la suite.
 * Le joueur ne se note pas, l'échiquier a tout vu (`core/puzzle/auto-grade.ts`).
 */
import { CircleCheck, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";
import type { ReviewGrade } from "@/core/puzzle/auto-grade";

const VERDICT: Record<ReviewGrade, { title: string; next: string }> = {
  again: { title: "À revoir", next: "La réponse n'est pas venue du premier coup : cette carte revient vite." },
  hard: { title: "Trouvé, avec un peu de mal", next: "Cette carte revient bientôt, pour ancrer l'idée." },
  good: { title: "Trouvé du premier coup", next: "À chaque réussite, cette carte attend plus longtemps avant de revenir." },
  easy: { title: "Trouvé tout de suite", next: "Tu la connais bien : cette carte va s'espacer plus vite que les autres." },
};

export function AnswerVerdict({ grade, isSaving, onNext, note }: { grade: ReviewGrade; isSaving: boolean; onNext: () => void; /** Remplace la phrase sur le retour de la carte. */ note?: ReactNode }) {
  const { title, next } = VERDICT[grade];
  const isMissed = grade === "again";
  const Icon = isMissed ? RotateCcw : CircleCheck;
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
      <div role="status">
        <p className="flex items-center gap-2 font-semibold">
          <Icon aria-hidden="true" className={`size-5 shrink-0 ${isMissed ? "text-foreground-muted" : "text-success"}`} />
          {title}
        </p>
        <p className="mt-1 text-sm text-foreground-muted">{note ?? next}</p>
      </div>
      <Button variant="primary" onClick={onNext} disabled={isSaving} className="shrink-0">
        {isSaving ? "Enregistrement…" : "Continuer"}
      </Button>
    </div>
  );
}
