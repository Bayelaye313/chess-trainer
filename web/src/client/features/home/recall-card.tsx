import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { DEBRIEF_MOMENTS } from "@/core/training/debrief";

/** « Est-ce que ça reste ? » : seulement les jours où des positions du débrief reviennent. */
export function RecallCard({ due }: { due: number }) {
  if (due === 0) return null;
  return (
    <section aria-labelledby="rappels-titre" className="rounded-lg border border-border bg-surface p-4">
      <h2 id="rappels-titre" className="font-display text-xl font-bold tracking-tight">
        Est-ce que ça reste ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {due === 1 ? "Une position que tu n'avais pas trouvée du premier coup au débrief revient" : `${due} positions que tu n'avais pas trouvées du premier coup au débrief reviennent`} aujourd&apos;hui.
        {due > DEBRIEF_MOMENTS && ` Elles se rejouent par ${DEBRIEF_MOMENTS}.`}
      </p>
      <ButtonLink href="/debrief/rappels" className="mt-3 w-full sm:w-auto">
        {due === 1 ? "La rejouer" : due > DEBRIEF_MOMENTS ? `Rejouer les ${DEBRIEF_MOMENTS} premières` : "Les rejouer"}
        <ArrowRight aria-hidden="true" />
      </ButtonLink>
    </section>
  );
}
