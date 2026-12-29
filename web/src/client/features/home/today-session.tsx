import { ArrowRight, CalendarCheck, ChessKnight, CircleCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { WEAKNESS_LABEL } from "@/lib/labels";
import type { ErrorSessionOverview } from "@/server/queries/spaced-repetition";

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

/** Séance du jour : les erreurs les plus coûteuses et UN bouton pour les travailler. */
export function TodaySession({ overview }: { overview: ErrorSessionOverview }) {
  const { total, done, minutesLeft, weaknesses } = overview;
  const finished = total > 0 && done >= total;

  return (
    <section aria-labelledby="seance-titre">
      {total === 0 ? (
        <>
        <h2 id="seance-titre" className="mb-3 font-display text-xl font-bold tracking-tight">
          Séance du jour
        </h2>
        <EmptyState
          icon={CalendarCheck}
          title="Pas encore d'erreur à travailler"
          action={
            <ButtonLink href="/jouer" variant="primary" data-primary-action>
              <ChessKnight aria-hidden="true" />
              Jouer une partie
            </ButtonLink>
          }
        >
          Joue une partie ou lie ton compte dans les Réglages : ta séance se construira à partir de tes erreurs.
        </EmptyState>
        </>
      ) : (
        <div className="on-brand brand-panel rounded-lg p-5 shadow-[var(--shadow-stage)] sm:p-7">
          <h2 id="seance-titre" className="mb-1 font-mono text-sm font-bold tracking-wider uppercase">
            Séance du jour
          </h2>
          {finished ? (
            <p className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-foreground">
              <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-success" />
              Séance terminée, reviens demain
            </p>
          ) : (
            <>
              <p className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {done > 0 ? `Encore ${plural(total - done, "exercice")}` : `${plural(total, "exercice")} tirés de tes parties`}
              </p>
              <p className="mt-0.5 text-sm text-foreground-muted">
                Environ {minutesLeft} min
                {done > 0 && ` · ${done}/${total} déjà ${done > 1 ? "faits" : "fait"}`}
              </p>
            </>
          )}

          {weaknesses.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm text-foreground-muted">Tes erreurs les plus coûteuses</h3>
              <ul className="mt-1 divide-y divide-border">
                {weaknesses.map((weakness) => (
                  <li key={weakness.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2 text-sm">
                    <span className="font-medium text-foreground">{WEAKNESS_LABEL[weakness.id]}</span>
                    <span className="text-foreground-muted">
                      {plural(weakness.errors, "erreur")} dans {plural(weakness.games, "partie")}
                      {weakness.practiced > 0 && ` · ${plural(weakness.practiced, "exercice")} ${weakness.practiced > 1 ? "faits" : "fait"}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {finished ? (
            <ButtonLink href="/jouer" variant="primary" data-primary-action className="mt-4 w-full sm:w-auto">
              <ChessKnight aria-hidden="true" />
              Jouer une partie
            </ButtonLink>
          ) : (
            <ButtonLink href="/seance" variant="primary" data-primary-action className="mt-4 w-full sm:w-auto sm:min-w-44">
              {done > 0 ? "Reprendre" : "Commencer"}
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
          )}
        </div>
      )}
    </section>
  );
}
