import { OPENING_MIN_GAMES, QUICK_MIN_ANSWERS, type OpeningTime, type QuickExercise } from "@/core/training/opening-time";
import { QUICK_SECONDS } from "@/core/training/quick-decision";
import type { QuickReport } from "@/server/queries/quick-decision";
import { displayOpeningName } from "@/client/features/openings/opening-display";
import { formatTimeControl } from "@/lib/time-control";
import { inSeconds } from "./format";

const perGame = (value: number) => value.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
/** « 26 s de retard », « 4 s d'avance ». */
const lagText = (lag: number) => (Math.round(lag) === 0 ? "à égalité" : `${inSeconds(Math.abs(Math.round(lag)))} ${lag > 0 ? "de retard" : "d'avance"}`);

function Exercise({ exercise: { answered, sound, late, seconds, soundInGame } }: { exercise: QuickExercise }) {
  return (
    <div>
      <h3 className="font-semibold">À l&apos;exercice</h3>
      <dl className="mt-2 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-sm text-foreground-muted">Coups corrects, à temps</dt>
          <dd className="font-mono text-2xl font-medium">
            {sound} sur {answered}
          </dd>
          {late > 0 && <dd className="text-xs text-foreground-muted">{late} fois, le temps a manqué</dd>}
        </div>
        <div>
          <dt className="text-sm text-foreground-muted">Ton temps par coup joué</dt>
          <dd className="font-mono text-2xl font-medium">{seconds === null ? "—" : inSeconds(seconds)}</dd>
          <dd className="text-xs text-foreground-muted">sur {QUICK_SECONDS} possibles</dd>
        </div>
      </dl>
      <p className="mt-3 text-sm">
        {answered < QUICK_MIN_ANSWERS || soundInGame.total === 0
          ? `Encore trop peu de réponses pour comparer avec tes parties : il en faut au moins ${QUICK_MIN_ANSWERS}.`
          : `Dans tes parties, avec tout ton temps, tu avais joué un coup correct ${soundInGame.sound} fois sur ${soundInGame.total} dans ces mêmes positions.`}
      </p>
      <p className="mt-1 text-xs text-foreground-muted">Seul ton premier essai sur chaque position compte.</p>
    </div>
  );
}

function Games({ time: { timeControl, games, lag, gamesBehind, longThinks, openings } }: { time: OpeningTime }) {
  return (
    <div className="space-y-3">
      <div>
        <h3 className="font-semibold">Dans tes parties ({formatTimeControl(timeControl)})</h3>
        <p className="mt-0.5 text-sm">
          Au 15e coup, tu as en moyenne <strong>{lagText(lag)}</strong> sur ton adversaire. Tu as pris plus de temps que lui dans {gamesBehind} parties sur {games}. Tu réfléchis longuement{" "}
          {perGame(longThinks.player)} fois par partie, et lui {perGame(longThinks.opponent)}.
        </p>
      </div>
      {openings.length > 0 && (
        <div>
          <h4 className="text-sm text-foreground-muted">Au 15e coup, selon l&apos;ouverture</h4>
          <ul className="mt-1 divide-y divide-border rounded-lg border border-border bg-surface text-sm">
            {openings.map((opening) => (
              <li key={`${opening.playerColor}${opening.family}`} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="min-w-0">
                  <span className="block font-medium">{displayOpeningName(opening.family)}</span>
                  <span className="block text-xs text-foreground-muted">
                    avec les {opening.playerColor === "w" ? "Blancs" : "Noirs"} · {opening.games} parties
                  </span>
                  {opening.standsOut && <span className="block text-xs font-medium text-danger">Nettement plus de retard qu&apos;ailleurs</span>}
                </span>
                <span className="shrink-0 font-mono tabular-nums">{lagText(opening.lag)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-foreground-muted">
            Ouvertures jouées au moins {OPENING_MIN_GAMES} fois à cette cadence.
            {!openings.some(({ standsOut }) => standsOut) && " Aucune ne ressort nettement : les écarts entre elles peuvent venir du hasard."}
          </p>
        </div>
      )}
    </div>
  );
}

/** Bilan cumulé de « Décide vite », sur l'accueil de l'exercice et après chaque série. */
export function QuickReportPanel({ report: { exercise, time } }: { report: QuickReport }) {
  return (
    <section aria-labelledby="bilan-cumule-titre" className="space-y-6">
      <h2 id="bilan-cumule-titre" className="font-display text-xl font-bold tracking-tight">
        Où passe ton temps
      </h2>
      {exercise && <Exercise exercise={exercise} />}
      {time ? <Games time={time} /> : <p className="text-sm text-foreground-muted">Trop peu de parties avec une pendule pour mesurer ton temps d&apos;ouverture.</p>}
    </section>
  );
}
