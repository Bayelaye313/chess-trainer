import { ArrowRight } from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { ButtonLink } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { RelativeDate } from "@/components/ui/relative-date";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { QUEEN_MIN_GAMES, type QueenEffect, type QueenScore, type QueenSide } from "@/core/training/queen-effect";
import type { FreeQueenTrade } from "@/server/queries/queen-effect";

const oneDecimal = (value: number) => value.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const percent = ({ games, points }: QueenScore) => (games === 0 ? "—" : `${Math.round((100 * points) / games)}\u00a0%`);

function answer({ verdict, isEdgeLeft }: QueenEffect): string {
  if (verdict === "even") return "Avec ou sans les dames, l'écart entre toi et tes adversaires reste à peu près le même.";
  const [better, worse] = verdict === "with" ? ["Avec les dames", "Sans elles"] : ["Sans les dames", "Avec elles"];
  return `${better}, tes adversaires se trompent nettement plus que toi. ${worse}, cet avantage ${isEdgeLeft ? "diminue" : "disparaît"}.`;
}

function advice({ verdict }: QueenEffect): string | null {
  if (verdict === "with") return "Quand échanger les dames ne rapporte rien, garde-les. L'échange reste bon s'il gagne quelque chose, ou si la partie est déjà presque gagnée.";
  if (verdict === "without") return "Quand les deux choix se valent, échange les dames : c'est là que tu fais la différence.";
  return null;
}

function Row({ title, side: { games, own, opponent } }: { title: string; side: QueenSide }) {
  return (
    <li className="px-4 py-3">
      <p className="font-medium">{title}</p>
      <p className="text-sm text-foreground-muted">
        <span className="font-mono text-foreground">{oneDecimal(own)}</span> perdus par coup, contre <span className="font-mono text-foreground">{oneDecimal(opponent)}</span> pour tes adversaires · {games} parties
      </p>
    </li>
  );
}

/** « Avec ou sans les dames ? » (page Progrès). */
export function QueenEffectCard({ effect, trades }: { effect: QueenEffect | null; trades: readonly FreeQueenTrade[] }) {
  const tip = effect && advice(effect);
  return (
    <section aria-labelledby="dames-titre">
      <h2 id="dames-titre" className="font-display text-xl font-bold tracking-tight">
        Joues-tu mieux avec ou sans les dames ?
      </h2>
      <p className="mt-0.5 text-sm text-foreground-muted">{effect ? answer(effect) : `Il faut au moins ${QUEEN_MIN_GAMES} parties avec un échange de dames pour le dire.`}</p>
      {effect && (
        <>
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
            <Row title="Dames sur l'échiquier" side={effect.with} />
            <Row title="Dames échangées" side={effect.without} />
            <li className="px-4 py-3">
              <p className="font-medium">Tes points</p>
              <p className="text-sm text-foreground-muted">
                <span className="font-mono text-foreground">{percent(effect.score.with)}</span> quand les dames sont là au coup 20 ({effect.score.with.games} parties), <span className="font-mono text-foreground">{percent(effect.score.without)}</span> sinon ({effect.score.without.games})
              </p>
            </li>
          </ul>
          <p className="mt-2 text-xs text-foreground-muted">Points de chances de gain perdus à chaque coup, après l&apos;ouverture, dans les parties encore disputées. Moins, c&apos;est mieux.</p>
          {tip && <p className="mt-2 text-sm">{tip}</p>}
          {effect.verdict === "with" && trades.length > 0 && (
            <Disclosure summary="Tes échanges de dames que rien n'imposait" meta={trades.length} className="mt-3 border-b">
              <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                {trades.map(({ gameId, ply, san, keepSan, chances, opponentName, playedAt }) => (
                  <li key={gameId + ply}>
                    <AppLink href={`/analyse/${gameId}?reviewPly=${ply}`} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted">
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">
                          Coup {Math.ceil(ply / 2)}, <span className="font-mono">{san}</span> ({Math.round(chances.trade)}&nbsp;%) ; garder avec <span className="font-mono">{keepSan}</span> ({Math.round(chances.keep)}&nbsp;%)
                        </span>
                        <span className="block truncate text-xs text-foreground-muted">
                          {displayOpponentName(opponentName)} · <RelativeDate date={playedAt} />
                        </span>
                      </span>
                      <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
                    </AppLink>
                  </li>
                ))}
              </ul>
            </Disclosure>
          )}
          <ButtonLink href="/entrainer/echanger" className="mt-3">
            Échanger ou garder ?
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
        </>
      )}
    </section>
  );
}
