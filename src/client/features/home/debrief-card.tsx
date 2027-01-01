import { ArrowRight, CircleCheck, Target } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { RelativeDate } from "@/components/ui/relative-date";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { plural } from "@/client/features/reports/progress-measure";
import { ButtonLink } from "@/components/ui/button";
import { DEBRIEF_OUTCOME } from "@/client/features/debrief/outcome";
import type { Debrief } from "@/core/training/debrief";
import type { ObjectiveId } from "@/core/training/objective";
import type { CostId } from "@/core/training/point-costs";
import type { PlayedMoment, SessionDebrief } from "@/server/queries/debrief";

/** Ce qui s'est passé à ce coup. Les petites pertes ne sont jamais des moments à revoir. */
const KIND: Partial<Record<CostId, string>> = { big_error: "Grosse erreur", missed_chance: "Occasion manquée", chained: "Faute enchaînée", fault: "Faute" };
const DEFECT: Record<ObjectiveId, { none: string; some: string }> = {
  big_error: { none: "aucune grosse erreur", some: "une grosse erreur" },
  missed_chance: { none: "aucune occasion manquée", some: "une occasion manquée" },
  chained: { none: "aucune faute enchaînée", some: "une faute enchaînée" },
  flag: { none: "aucune chute de pendule", some: "une chute de pendule" },
};

function ObjectiveLine({ objective: { id, games }, analysed }: { objective: NonNullable<Debrief["objective"]>; analysed: number }) {
  const { none, some } = DEFECT[id];
  const isKept = games === 0;
  const Icon = isKept ? CircleCheck : Target;
  return (
    <p className="flex items-start gap-2 text-sm">
      <Icon aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${isKept ? "text-success" : "text-accent"}`} />
      <span>
        {isKept ? "Ton objectif a tenu" : "Ton objectif"} : {isKept ? none : some} dans {isKept ? (analysed > 1 ? `tes ${analysed} parties` : "ta partie") : analysed > 1 ? `${plural(games, "partie")} sur ${analysed}` : "ta partie"}.
      </span>
    </p>
  );
}

function MomentRow({ moment: { gameId, opponentName, ply, san, kind, before, after, isObjective, outcome } }: { moment: PlayedMoment }) {
  const played = outcome && DEBRIEF_OUTCOME[outcome];
  return (
    <li>
      <AppLink href={`/analyse/${gameId}?reviewPly=${ply}`} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">
            Coup {Math.ceil(ply / 2)}, <span className="font-mono">{san}</span> · {displayOpponentName(opponentName)}
          </span>
          <span className="block text-xs text-foreground-muted">
            {KIND[kind]}
            {isObjective && <span className="text-accent"> (ton objectif)</span>} · {Math.round(before)}&nbsp;% de chances de gain, puis {Math.round(after)}&nbsp;%
          </span>
        </span>
        {played ? (
          <span className={`inline-flex shrink-0 items-center gap-1.5 text-xs ${played.className}`}>
            <played.icon aria-hidden="true" className="size-4" />
            {played.short}
          </span>
        ) : (
          <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
        )}
      </AppLink>
    </li>
  );
}

/** « Ta dernière session » : le score, l'objectif, et les coups à revoir une fois rejoués dans la séance. */
export function DebriefCard({ data }: { data: SessionDebrief | null }) {
  if (!data) return null;
  const { playedAt, games, points, analysed, moments, earlier, gamesWithMoment, objective } = data;
  const waiting = games - analysed;
  const others = gamesWithMoment - moments.length;
  const left = moments.filter(({ outcome }) => outcome === null).length;
  /** La liste mène à la solution : elle attend que tout soit rejoué. */
  const isReplayed = moments.length > 0 && left === 0;
  const found = moments.filter(({ outcome }) => outcome === "found" || outcome === "second").length;
  return (
    <section aria-labelledby="debrief-titre">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="debrief-titre" className="font-display text-xl font-bold tracking-tight">
          Ta dernière session
        </h2>
        <p className="text-sm text-foreground-muted">
          <RelativeDate date={playedAt} />
        </p>
      </div>
      <div className="rounded-lg border border-border bg-surface">
        <div className="space-y-2 p-4">
          <p className="text-lg font-semibold">
            {plural(games, "partie")} en ligne, {points.toLocaleString("fr-FR")} point{points >= 2 ? "s" : ""}
          </p>
          {objective && <ObjectiveLine objective={objective} analysed={analysed} />}
          {analysed > 0 && (
            <p className="text-sm text-foreground-muted">
              {moments.length === 0
                ? "Aucune vraie faute à revoir : bien joué."
                : `${plural(moments.length, "moment")} à revoir${moments.length > 1 ? ", un seul par partie" : " : le coup qui t'a coûté le plus cher"}.`}
              {left > 0 && ` ${left < moments.length ? `Il t'en reste ${left} à rejouer` : moments.length > 1 ? "Rejoue-les" : "Rejoue-le"} dans ta séance du jour.`}
              {others > 0 && ` ${plural(others, "autre")} ${others > 1 ? "parties en ont" : "partie en a"} un aussi.`}
            </p>
          )}
          {earlier.length > 0 && (
            <p className="text-sm text-foreground-muted">
              {earlier.length > 1 ? `${earlier.length} moments de tes sessions précédentes t'attendent` : "Un moment d'une session précédente t'attend"} {moments.length > 0 && left > 0 ? "aussi." : "dans ta séance du jour."}
            </p>
          )}
          {waiting > 0 && <p className="text-sm text-foreground-muted">{waiting > 1 ? `${waiting} parties attendent encore leur analyse.` : "Une partie attend encore son analyse."}</p>}
          {isReplayed && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
              <ButtonLink href="/debrief" className="w-full sm:w-auto">
                {earlier.length > 0 ? "Continuer" : moments.length > 1 ? "Tout rejouer" : "Le rejouer"}
                <ArrowRight aria-hidden="true" />
              </ButtonLink>
              <p className="text-sm">
                Débrief terminé : {found} sur {moments.length} {found > 1 ? "retrouvés" : "retrouvé"}.
              </p>
            </div>
          )}
        </div>
        {isReplayed && (
          <ul className="divide-y divide-border border-t border-border">
            {moments.map((moment) => (
              <MomentRow key={moment.gameId} moment={moment} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
