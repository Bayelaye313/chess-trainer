import { ArrowRight } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { ButtonLink } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { RelativeDate } from "@/components/ui/relative-date";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { CHAIN_FAULT, CHAINS_MIN_GAMES, type ErrorChain } from "@/core/training/error-chains";
import type { Tally } from "@/core/training/pressure-progress";
import type { ChainsOverview } from "@/server/queries/error-chains";
import { MeasureRow, plural, progressIntro } from "./progress-measure";

const LISTED = 20;
const percent = ({ bad, total }: Tally) => (total === 0 ? "—" : `${Math.round((100 * bad) / total)}\u00a0%`);
const moveNumber = (ply: number) => Math.ceil(ply / 2);

function Row({ title, player, opponent }: { title: string; player: Tally; opponent: Tally }) {
  return (
    <li className="px-4 py-3">
      <p className="font-medium">{title}</p>
      <p className="text-sm text-foreground-muted">
        <span className="font-mono text-foreground">{percent(player)}</span> de fautes ({player.bad} sur {player.total}) · tes adversaires : <span className="font-mono text-foreground">{percent(opponent)}</span>
      </p>
    </li>
  );
}

function ChainRow({ chain: { gameId, first, second, opponentName, playedAt } }: { chain: ErrorChain }) {
  return (
    <li>
      <AppLink href={`/analyse/${gameId}?reviewPly=${first.ply}`} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted">
        <span className="min-w-0 flex-1">
          <span className="block font-medium">
            Coup {moveNumber(first.ply)}, <span className="font-mono">{first.san}</span>, puis coup {moveNumber(second.ply)}, <span className="font-mono">{second.san}</span>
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

const INTRO: Record<"chains" | "unclear" | "missing", string> = {
  chains: "Oui. Juste après une faute, tu en refais une nettement plus souvent que d'habitude.",
  unclear: "Rien ne le montre : l'écart peut venir du hasard.",
  missing: `Trop peu de fautes ou de parties analysées pour le dire : il faut au moins ${CHAINS_MIN_GAMES} parties.`,
};

/** Les fautes en chaîne, avant et depuis le premier exercice. */
function Progress({ progress, worked }: Pick<ChainsOverview, "progress" | "worked">) {
  const [after, otherwise] = progress.measures;
  const isInconclusive = after.verdict === "unclear" || after.verdict === "rare";
  return (
    <div className="mt-5">
      <h3 className="font-semibold">{progress.gamesSince === null ? "Enchaînes-tu moins ?" : "Depuis « Limite la casse »"}</h3>
      <p className="mt-0.5 text-sm text-foreground-muted">
        {progressIntro(progress, { first: "ton premier exercice", practice: "les exercices", start: "Fais une première série" })}
        {isInconclusive && " Ces moments sont rares : même deux fois moins de fautes en chaîne peut demander 200 à 300 parties avant de se voir ici."}
      </p>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
        <MeasureRow title="Fautes juste après une faute" detail="dans les deux coups qui suivent" measure={after} />
        {after.after && <MeasureRow title="Fautes le reste du temps" detail="pour comparer : si les deux baissent, tu progresses partout, pas seulement après une faute" measure={otherwise} />}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <ButtonLink href="/entrainer/limite-la-casse">
          Limite la casse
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

/** « Enchaînes-tu les fautes ? » (page Progrès). */
export function ErrorChainsCard({ data: { verdict, player, opponent, chains, progress, worked } }: { data: ChainsOverview }) {
  return (
    <section aria-labelledby="enchainement-titre">
      <h2 id="enchainement-titre" className="font-display text-xl font-bold tracking-tight">
        Enchaînes-tu les fautes ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">{INTRO[verdict ?? "missing"]}</p>
      {verdict && (
        <>
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
            <Row title="Dans les deux coups après une faute" player={player.after} opponent={opponent.after} />
            <Row title="Le reste du temps" player={player.otherwise} opponent={opponent.otherwise} />
          </ul>
          {verdict === "chains" && <p className="mt-3 text-sm">Après une faute, la position n&apos;est plus celle que tu avais en tête. Avant de jouer, demande-toi : qu&apos;est-ce qui a changé, et que menace-t-il maintenant ?</p>}
          {chains.length > 0 && (
            <Disclosure summary={chains.length > LISTED ? `Revoir les ${LISTED} derniers enchaînements` : "Revoir ces enchaînements"} meta={chains.length} className="mt-3 border-b">
              <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                {chains.slice(0, LISTED).map((chain) => (
                  <ChainRow key={`${chain.gameId}:${chain.second.ply}`} chain={chain} />
                ))}
              </ul>
            </Disclosure>
          )}
          <p className="mt-2 text-xs text-foreground-muted">
            Faute : un coup qui te retire au moins {CHAIN_FAULT} points de chances de gain, tant que la partie est disputée. Les fautes se regroupent aussi parce que certains moments d&apos;une partie sont plus difficiles : tout l&apos;écart ne vient pas de toi.
          </p>
        </>
      )}
      {((verdict && chains.length > 0) || worked > 0) && <Progress progress={progress} worked={worked} />}
    </section>
  );
}
