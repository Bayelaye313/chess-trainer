import { RECALL_DAYS, RETENTION_MIN, type Retention } from "@/core/training/debrief";
import { plural } from "./progress-measure";

function Row({ title, detail, tally: { found, total } }: { title: string; detail: string; tally: Retention["first"] }) {
  return (
    <li className="px-4 py-3">
      <p className="font-medium">{title}</p>
      <p className="text-sm text-foreground-muted">
        {total >= RETENTION_MIN && (
          <>
            <span className="font-mono text-foreground">{Math.round((100 * found) / total)}&nbsp;%</span>{" : "}
          </>
        )}
        {plural(found, "position")} sur {total}
      </p>
      <p className="text-xs text-foreground-muted">{detail}</p>
    </li>
  );
}

/** « Est-ce que ça reste ? » (page Progrès) : les positions ratées au débrief, à leur retour. */
export function RetentionCard({ data: { missed, first, second } }: { data: Retention }) {
  const [soon, later] = RECALL_DAYS;
  return (
    <section aria-labelledby="retention-titre">
      <h2 id="retention-titre" className="font-display text-xl font-bold tracking-tight">
        Est-ce que ça reste ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {plural(missed, "position")} de débrief {missed > 1 ? "n'ont pas été trouvées" : "n'a pas été trouvée"} du premier coup.{" "}
        {first.total === 0
          ? `Les premiers résultats s'afficheront ici à leur retour, au moins ${soon} jours plus tard.`
          : first.total < RETENTION_MIN
            ? `Voici ce que tu retrouves quand elles reviennent. Il faut ${RETENTION_MIN} rappels pour en tirer un pourcentage.`
            : "Voici ce que tu retrouves quand elles reviennent."}
      </p>
      {first.total > 0 && (
        <>
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
            <Row title="Retrouvées au premier rappel" detail={`du premier coup, au moins ${soon} jours après`} tally={first} />
            {second.total > 0 && <Row title="Retrouvées encore au suivant" detail={`du premier coup, au moins ${later} jours plus tard`} tally={second} />}
          </ul>
          <p className="mt-2 text-xs text-foreground-muted">Retrouver une position déjà vue montre que tu t&apos;en souviens, pas encore que tu éviteras l&apos;erreur dans une autre partie. Les rappels faits dans ta séance du jour ne sont pas comptés ici.</p>
        </>
      )}
    </section>
  );
}
