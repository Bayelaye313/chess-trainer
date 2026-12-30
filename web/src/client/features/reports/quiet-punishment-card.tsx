import { ArrowRight } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { ButtonLink } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { RelativeDate } from "@/components/ui/relative-date";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { CHAINS_MIN_GAMES } from "@/core/training/error-chains";
import type { Tally } from "@/core/training/pressure-progress";
import type { QuietPunishment } from "@/core/training/quiet-punishment";
import type { PunishmentOverview } from "@/server/queries/quiet-punishment";
import { MeasureRow, plural, progressIntro } from "./progress-measure";

const LISTED = 20;
const percent = ({ bad, total }: Tally) => (total === 0 ? "—" : `${((100 * bad) / total).toLocaleString("fr-FR", { maximumFractionDigits: 1 })}\u00a0%`);

function Row({ title, player, opponent }: { title: string; player: Tally; opponent: Tally }) {
  return (
    <li className="px-4 py-3">
      <p className="font-medium">{title}</p>
      <p className="text-sm text-foreground-muted">
        <span className="font-mono text-foreground">{percent(player)}</span> de tes coups ({player.bad} sur {player.total}) · tes adversaires : <span className="font-mono text-foreground">{percent(opponent)}</span>
      </p>
    </li>
  );
}

function PunishmentRow({ punishment: { gameId, ply, san, replySan, opponentName, playedAt } }: { punishment: QuietPunishment }) {
  return (
    <li>
      <AppLink href={`/analyse/${gameId}?reviewPly=${ply}`} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted">
        <span className="min-w-0 flex-1">
          <span className="block font-medium">
            Coup {Math.ceil(ply / 2)}, <span className="font-mono">{san}</span>, puni par <span className="font-mono">{replySan}</span>
          </span>
          <span className="block truncate text-xs text-foreground-muted">
            {displayOpponentName(opponentName)} · <RelativeDate date={playedAt} />
          </span>
        </span>
        <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
      </AppLink>
    </li>
  );
}

/** Les fautes selon leur punition, avant et depuis le premier exercice. */
function Progress({ progress, worked }: Pick<PunishmentOverview, "progress" | "worked">) {
  const [quiet, sharp] = progress.measures;
  const isInconclusive = quiet.verdict === "unclear" || quiet.verdict === "rare";
  return (
    <div className="mt-5">
      <h3 className="font-semibold">{progress.gamesSince === null ? "Les vois-tu mieux venir ?" : "Depuis « Que menace-t-il ? »"}</h3>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {progressIntro(progress, { first: "ton premier exercice", practice: "les exercices", start: "Fais une première série" })}
        {isInconclusive && " Même deux fois moins de ces fautes peut demander 150 à 200 parties avant de se voir ici."}
      </p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        <MeasureRow title="Fautes punies par un coup calme" detail="sur tes coups dans une partie encore disputée" measure={quiet} />
        {sharp.after && <MeasureRow title="Fautes punies sur-le-champ" detail="pour comparer : si les deux baissent, tu progresses partout, pas seulement face aux coups calmes" measure={sharp} />}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <ButtonLink href="/entrainer/que-menace-t-il">
          Que menace-t-il ?
          <ArrowRight aria-hidden="true" />
        </ButtonLink>
        {worked > 0 && (
          <p className="text-sm text-foreground-muted">
            {plural(worked, "position")} {worked > 1 ? "travaillées" : "travaillée"}
          </p>
        )}
      </div>
    </div>
  );
}

/** « Vois-tu venir les coups calmes ? » (page Progrès). */
export function QuietPunishmentCard({ data: { rates, punishments, progress, worked } }: { data: PunishmentOverview }) {
  return (
    <section aria-labelledby="coups-calmes-titre">
      <h2 id="coups-calmes-titre" className="font-display text-xl font-bold tracking-tight">
        Vois-tu venir les coups calmes ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {rates ? "Une faute punie par une prise ou un échec se voit tout de suite. Punie par un coup calme, elle passe souvent inaperçue." : `Trop peu de parties analysées pour le dire : il en faut au moins ${CHAINS_MIN_GAMES}.`}
      </p>
      {rates && (
        <>
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
            <Row title="Fautes punies par un coup calme" player={rates.player.quiet} opponent={rates.opponent.quiet} />
            <Row title="Fautes punies sur-le-champ" player={rates.player.sharp} opponent={rates.opponent.sharp} />
          </ul>
          {punishments.length > 0 && (
            <Disclosure summary={punishments.length > LISTED ? `Revoir les ${LISTED} dernières` : "Revoir ces fautes"} meta={punishments.length} className="mt-3 border-b">
              <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                {punishments.slice(0, LISTED).map((punishment) => (
                  <PunishmentRow key={`${punishment.gameId}:${punishment.ply}`} punishment={punishment} />
                ))}
              </ul>
            </Disclosure>
          )}
        </>
      )}
      {(rates || worked > 0) && <Progress progress={progress} worked={worked} />}
    </section>
  );
}
