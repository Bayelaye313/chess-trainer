import { TENDENCY_MIN_CASES, type ExerciseReport, type OpportunityGroup, type OpportunityGroupId, type OpportunityReport, type Tendency } from "@/core/training/opportunity-report";
import { PHASE_LABEL } from "@/lib/labels";

const GROUP_LABEL: Record<OpportunityGroupId, string> = {
  ...PHASE_LABEL,
  mate: "Un mat à jouer",
  recapture: "Prendre la pièce qu'il vient de jouer",
  capture: "Prendre une autre pièce",
  check: "Un échec sans prise",
  quiet: "Un coup sans prise ni échec",
};

const TENDENCY: Record<Tendency, string> = {
  few: `Trop peu de réponses pour parler d'une habitude\u00a0: il en faut au moins ${TENDENCY_MIN_CASES} de chaque sorte.`,
  misses: "Tu laisses passer des erreurs plus souvent que tu n'en inventes. Après chaque coup adverse, cherche d'abord ce qu'il a cessé de défendre.",
  alarms: "Tu vois plus d'erreurs qu'il n'y en a. Avant de te lancer, cherche sa meilleure réponse à ton coup.",
  even: "Aucun penchant net entre laisser passer et voir des erreurs partout.",
};

const percent = (part: number, total: number) => `${Math.round((100 * part) / total)}\u00a0%`;

function Exercise({ report: { mistakes, punished, seen, timedOut, quiet, falseAlarms, tendency } }: { report: ExerciseReport }) {
  return (
    <div>
      <h3 className="font-semibold">À l&apos;exercice</h3>
      <dl className="mt-2 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-sm text-foreground-muted">Erreurs adverses vues</dt>
          <dd className="font-mono text-2xl font-medium">
            {punished + seen} sur {mistakes}
          </dd>
          <dd className="text-xs text-foreground-muted">
            dont {punished} punie{punished > 1 ? "s" : ""}
            {timedOut > 0 && ` · ${timedOut} fois, le temps a manqué`}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-foreground-muted">Fausses alertes</dt>
          <dd className="font-mono text-2xl font-medium">
            {falseAlarms} sur {quiet}
          </dd>
          <dd className="text-xs text-foreground-muted">positions calmes</dd>
        </div>
      </dl>
      <p className="mt-3 text-sm">{TENDENCY[tendency]}</p>
      <p className="mt-1 text-xs text-foreground-muted">Seul ton premier essai sur chaque position compte. L&apos;exercice choisit d&apos;abord les erreurs que tu as manquées en partie&nbsp;: il est plus dur qu&apos;une vraie partie.</p>
    </div>
  );
}

function Groups({ title, groups }: { title: string; groups: readonly OpportunityGroup[] }) {
  return (
    <div>
      <h4 className="text-sm text-foreground-muted">{title}</h4>
      <ul className="mt-1 divide-y divide-border rounded-lg border border-border bg-surface text-sm">
        {groups
          .filter(({ tally }) => tally.total > 0)
          .map(({ id, tally, standsOut }) => (
            <li key={id} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="min-w-0">
                {GROUP_LABEL[id]}
                {standsOut && <span className="block text-xs font-medium text-danger">Nettement plus souvent manqué</span>}
              </span>
              <span className="shrink-0 font-mono tabular-nums">
                {tally.bad} sur {tally.total}
              </span>
            </li>
          ))}
      </ul>
    </div>
  );
}

/** Bilan cumulé, sur l'accueil de l'exercice et après chaque série. */
export function OpportunityReportPanel({ report: { exercise, games } }: { report: OpportunityReport }) {
  const { all, replyTypes, phases } = games;
  const isUneven = [...replyTypes, ...phases].some(({ standsOut }) => standsOut);
  return (
    <section aria-labelledby="bilan-cumule-titre" className="space-y-6">
      <h2 id="bilan-cumule-titre" className="font-display text-xl font-bold tracking-tight">
        Ce que tu laisses passer
      </h2>
      {exercise && <Exercise report={exercise} />}
      {all.total > 0 && (
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold">Dans tes parties</h3>
            <p className="mt-0.5 text-sm">
              {all.bad} grosse{all.bad > 1 ? "s" : ""} erreur{all.bad > 1 ? "s" : ""} adverse{all.bad > 1 ? "s" : ""} non punie{all.bad > 1 ? "s" : ""} sur {all.total} ({percent(all.bad, all.total)}).{" "}
              {!isUneven && "Aucun type de coup ni aucune phase ne ressort nettement\u00a0: les écarts ci-dessous peuvent venir du hasard."}
            </p>
          </div>
          <Groups title="Non punies, selon le coup à trouver" groups={replyTypes} />
          <Groups title="Non punies, selon la phase" groups={phases} />
        </div>
      )}
    </section>
  );
}
