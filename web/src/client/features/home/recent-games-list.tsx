import { AppLink } from "@/components/ui/app-link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { GameSummary } from "@/server/queries/games";
import { IMPORT_SOURCE_LABEL, accuracyTextClass } from "@/lib/labels";
import { formatTimeControl } from "@/lib/time-control";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { GetGamesActions } from "@/components/ui/get-games-actions";
import { RelativeDate } from "@/components/ui/relative-date";
import { GameOpponent, GameOutcome } from "./game-row";

function sourceLabel(source: GameSummary["source"]): string {
  return source === "local" ? "Contre le bot" : IMPORT_SOURCE_LABEL[source];
}

/**
 * Liste de parties. `compact` (accueil) : une ligne par partie, sans
 * cadence ni source. Pagination par liens (`paginationHref`).
 */
export function RecentGamesList({
  games,
  page,
  hasMore,
  pageSize,
  paginationHref,
  gameHref,
  compact = false,
}: {
  games: GameSummary[];
  page: number;
  hasMore: boolean;
  pageSize: number;
  paginationHref: (page: number) => string;
  gameHref: (id: string) => string;
  compact?: boolean;
}) {
  if (games.length === 0 && page === 1) {
    return (
      <EmptyState title="Aucune partie pour l'instant" action={<GetGamesActions play />}>
        Joue contre un bot ou lie ton compte Chess.com / Lichess dans les Réglages.
      </EmptyState>
    );
  }

  return (
    <div className="space-y-3">
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {games.map((game) => {
          return (
            <li key={game.id}>
              <AppLink href={gameHref(game.id)} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted">
                <GameOutcome game={game} />
                <span className="min-w-0 flex-1">
                  <GameOpponent game={game} />
                  <span className="block truncate text-xs text-foreground-muted">
                    {compact ? null : (
                      <>
                        <span className="max-sm:hidden">{sourceLabel(game.source)} · </span>
                        {formatTimeControl(game.timeControl)} ·{" "}
                      </>
                    )}
                    <RelativeDate date={game.playedAt} />
                  </span>
                </span>
                <span className={`shrink-0 font-mono text-sm ${accuracyTextClass(game.accuracy)}`} title="Précision">
                  {game.accuracy !== null ? `${game.accuracy} %` : "—"}
                </span>
              </AppLink>
            </li>
          );
        })}
      </ul>

      {(page > 1 || hasMore) && (
        <nav aria-label="Pagination des parties" className="flex flex-wrap justify-between gap-x-3">
          <AppLink href={paginationHref(page - 1)} aria-disabled={page <= 1} className={buttonClass("ghost", "md", page <= 1 ? "pointer-events-none opacity-40" : "")}>
            <ArrowLeft aria-hidden="true" />
            Plus récentes
          </AppLink>
          <AppLink href={paginationHref(page + 1)} aria-disabled={!hasMore} className={buttonClass("ghost", "md", !hasMore ? "pointer-events-none opacity-40" : "")}>
            Plus anciennes <span className="max-sm:hidden">({pageSize} par page)</span>
            <ArrowRight aria-hidden="true" />
          </AppLink>
        </nav>
      )}
    </div>
  );
}
