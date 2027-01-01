import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { RelativeDate } from "@/components/ui/relative-date";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { BIG_ERROR, DEFEAT_CAUSES, DEFEATS_MIN, type DefeatCause, type TurningPoint } from "@/core/training/defeats";
import type { GamePhase } from "@/core/chess/types";
import type { DefeatsOverview } from "@/server/queries/defeats";
import { MeasureRow, plural, progressIntro } from "./progress-measure";

const CAUSE: Record<DefeatCause, { title: string; detail: string }> = {
  big_error: { title: "Une seule grosse erreur", detail: "la position tenait encore, ce coup l'a fait basculer" },
  slide: { title: "Petit à petit", detail: "plusieurs petites pertes, sans tournant net" },
  time: { title: "Au temps", detail: "la pendule est tombée alors que la position tenait encore" },
  unknown: { title: "Sans explication", detail: "partie arrêtée alors que rien n'était perdu, ou trop peu analysée" },
};
const PHASE: Record<GamePhase, string> = { opening: "dans l'ouverture", middlegame: "en milieu de partie", endgame: "en finale" };
const score = (value: number) => value.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** En dessous, une moyenne de points ne veut rien dire. */
const MIN_SCORE_GAMES = 20;
const MIN_TURNING_POINTS = 5;

function TurningPointRow({ point: { gameId, ply, san, before, after, opponentName, playedAt, hadTime } }: { point: TurningPoint }) {
  return (
    <li>
      <Link href={`/analyse/${gameId}?reviewPly=${ply}`} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">
            Coup {Math.ceil(ply / 2)}, <span className="font-mono">{san}</span> · {displayOpponentName(opponentName)}
          </span>
          <span className="block text-xs text-foreground-muted">
            {Math.round(before)}&nbsp;% de chances de gain, puis {Math.round(after)}&nbsp;%{hadTime === false && " · moins d'une minute"} · <RelativeDate date={playedAt} />
          </span>
        </span>
        <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
      </Link>
    </li>
  );
}

/** Les grosses erreurs, avant et depuis le premier exercice. */
function Progress({ progress, judged }: Pick<DefeatsOverview, "progress" | "judged">) {
  const [measure] = progress.measures;
  const isInconclusive = measure.verdict === "unclear" || measure.verdict === "rare";
  return (
    <div className="mt-5">
      <h3 className="font-semibold">{progress.gamesSince === null ? "Fais-tu moins de grosses erreurs ?" : "Depuis « Ce coup est-il sûr ? »"}</h3>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {progressIntro(progress, { first: "ton premier exercice", practice: "les exercices", start: "Fais une première série" })}
        {isInconclusive && " Même deux fois moins de grosses erreurs peut demander 150 parties avant de se voir ici."}
      </p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        <MeasureRow title="Grosses erreurs" detail="sur les coups joués dans une position tenable, parties gagnées comprises" measure={measure} />
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <ButtonLink href="/entrainer/coup-sur">
          Ce coup est-il sûr ?
          <ArrowRight aria-hidden="true" />
        </ButtonLink>
        {judged > 0 && (
          <p className="text-sm text-foreground-muted">
            {plural(judged, "coup")} {judged > 1 ? "travaillés" : "travaillé"}
          </p>
        )}
      </div>
    </div>
  );
}

function Details({ data: { defeats, causes, turningPoints, score: points, games, progress, judged } }: { data: DefeatsOverview }) {
  const timed = turningPoints.filter(({ hadTime }) => hadTime !== null);
  const mainPhase = [...Map.groupBy(turningPoints, ({ phase }) => phase)].find(([, points]) => points.length > turningPoints.length / 2);
  const cleanGames = games - points.gamesWithError;
  return (
    <>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        {DEFEAT_CAUSES.filter((cause) => causes[cause] > 0).map((cause) => (
          <li key={cause} className="flex items-center justify-between gap-4 px-4 py-3">
            <div className="min-w-0">
              <p className="font-medium">{CAUSE[cause].title}</p>
              <p className="text-xs text-foreground-muted">{CAUSE[cause].detail}</p>
            </div>
            <p className="shrink-0 text-sm text-foreground-muted">
              <span className="font-mono text-lg font-medium text-foreground">{causes[cause]}</span> sur {defeats}
            </p>
          </li>
        ))}
      </ul>
      {turningPoints.length >= MIN_TURNING_POINTS && (
        <p className="mt-3 text-sm">
          {mainPhase && `Ces grosses erreurs arrivent surtout ${PHASE[mainPhase[0]]} (${mainPhase[1].length} sur ${turningPoints.length}). `}
          {timed.length > 0 && `Tu avais encore plus d'une minute dans ${timed.filter(({ hadTime }) => hadTime).length} cas sur ${timed.length}.`}
        </p>
      )}
      {points.clean !== null && points.withError !== null && Math.min(cleanGames, points.gamesWithError) >= MIN_SCORE_GAMES && (
        <p className="mt-1 text-sm">
          Sans grosse erreur, tu marques <span className="font-mono">{score(points.clean)}</span> point par partie ; avec au moins une, <span className="font-mono">{score(points.withError)}</span>.
        </p>
      )}
      {turningPoints.length > 0 && (
        <Disclosure summary="Revoir ces tournants" meta={turningPoints.length} className="mt-3 border-b">
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {turningPoints.map((point) => (
              <TurningPointRow key={point.gameId} point={point} />
            ))}
          </ul>
        </Disclosure>
      )}
      <p className="mt-2 text-xs text-foreground-muted">
        Grosse erreur : un coup qui te retire au moins {BIG_ERROR} points de chances de gain dans une position tenable. Ce n&apos;est pas une comparaison avec tes adversaires : ils en font aussi.
      </p>
      {(turningPoints.length > 0 || judged > 0) && <Progress progress={progress} judged={judged} />}
    </>
  );
}

/** « Pourquoi tu perds » (page Progrès). */
export function DefeatsCard({ data }: { data: DefeatsOverview }) {
  const { defeats, causes } = data;
  const isOneMove = causes.big_error > defeats / 2;
  return (
    <section aria-labelledby="defaites-titre">
      <h2 id="defaites-titre" className="font-display text-xl font-bold tracking-tight">
        Pourquoi tu perds
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {defeats < DEFEATS_MIN
          ? `${defeats === 0 ? "Aucune défaite analysée" : `Seulement ${plural(defeats, "défaite")} ${defeats > 1 ? "analysées" : "analysée"}`} : il en faut au moins ${DEFEATS_MIN} pour en tirer quelque chose.`
          : isOneMove
            ? "Plus d'une défaite sur deux tient à un seul coup, dans une position que tu pouvais encore tenir."
            : `Tes ${defeats} défaites, selon le moment où la partie t'a échappé.`}
      </p>
      {defeats >= DEFEATS_MIN && <Details data={data} />}
    </section>
  );
}
