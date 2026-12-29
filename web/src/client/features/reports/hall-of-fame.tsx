"use client";

import { Chessboard } from "react-chessboard";
import { ArrowRight, Sparkles } from "lucide-react";
import { circledSquareStyles, ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, qualityRingColor } from "@/client/features/board/board-theme";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { useUrlState } from "@/client/navigation/use-trail";
import { AppLink } from "@/components/ui/app-link";
import { EmptyState } from "@/components/ui/empty-state";
import { ShowMore } from "@/components/ui/show-more";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { describeSacrifice } from "@/core/analysis/sacrifice-text";
import type { GameResult } from "@/core/chess/types";
import { QUALITY_BADGE_INK_CLASS, QUALITY_BG_CLASS, QUALITY_SYMBOL } from "@/lib/labels";
import type { MasterpieceEntry } from "@/server/queries/games";
import { FEAT, FEAT_PARAM, FEATS, parseFeat, type Feat } from "./feat";

function outcome(result: GameResult, playerColor: "w" | "b"): string {
  if (result === "1/2-1/2") return "nulle";
  return (result === "1-0") === (playerColor === "w") ? "gagnée" : "perdue";
}
const neverDraggable = () => false;

function FeatCard({ entry }: { entry: MasterpieceEntry }) {
  const { gameId, ply, san, uci, quality, given, result } = entry;
  const to = uci.slice(2, 4);
  return (
    <li>
      <AppLink
        href={`/analyse/${gameId}?reviewPly=${ply}`}
        className="group flex h-full gap-4 rounded-lg border border-border bg-surface p-3 transition-colors hover:border-border-strong hover:bg-surface-muted"
      >
        <div className="pointer-events-none w-32 shrink-0 self-start sm:w-40" aria-hidden="true">
          <Chessboard
            options={{
              ...ESPORT_BOARD_OPTIONS,
              id: `feat-${gameId}-${ply}`,
              position: entry.fenAfter,
              boardOrientation: entry.playerColor === "w" ? "white" : "black",
              canDragPiece: neverDraggable,
              showNotation: false,
              squareStyles: {
                ...lastMoveSquareStyles(uci.slice(0, 2), to, qualityRingColor(quality)),
                ...(given && !given.hasMoved ? circledSquareStyles([given.square]) : {}),
              },
            }}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="flex items-center gap-2 font-medium">
            <span
              aria-hidden="true"
              className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${QUALITY_BG_CLASS[quality]} ${QUALITY_BADGE_INK_CLASS[quality]}`}
            >
              {QUALITY_SYMBOL[quality]}
            </span>
            <span className="font-mono">{san}</span>
          </p>
          {given && <p className="mt-1 text-sm">{describeSacrifice(given)}.</p>}
          <p className="mt-1 text-sm text-foreground-muted [overflow-wrap:anywhere]">
            Coup {Math.ceil(ply / 2)} contre {displayOpponentName(entry.opponentName)}
          </p>
          <p className="text-sm text-foreground-muted">
            {entry.playedAt.toLocaleDateString("fr-FR")}
            {result && `, partie ${outcome(result, entry.playerColor)}`}
          </p>
          <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-medium">
            Revoir ce coup
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </AppLink>
    </li>
  );
}

export interface FeatGroup {
  total: number;
  /** Les plus récents d'abord. */
  entries: readonly MasterpieceEntry[];
}

/** Coups brillants et coups critiques, chacun dans son onglet (`?qualite=`). */
export function HallOfFame({ initial, groups }: { initial: Feat; groups: Record<Feat, FeatGroup> }) {
  const { params, setUrl } = useUrlState();
  const value = params.get(FEAT_PARAM);
  const feat = value === null ? initial : parseFeat(value);

  return (
    <Tabs value={feat} onValueChange={(next) => setUrl({ [FEAT_PARAM]: next })}>
      <TabsList aria-label="Type de coup">
        {FEATS.map((id) => (
          <TabsTrigger key={id} value={id}>
            {FEAT[id].label}
            <span className="font-mono text-foreground-muted">{groups[id].total}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {FEATS.map((id) => {
        const { total, entries } = groups[id];
        return (
          <TabsContent key={id} value={id} className="space-y-4">
            <p className="max-w-[65ch]">
              <strong className="font-semibold">{FEAT[id].question}</strong> {FEAT[id].rule}
            </p>
            {entries.length === 0 ? (
              <EmptyState icon={Sparkles} title={FEAT[id].empty}>
                Ils apparaîtront ici à mesure que tes parties sont analysées.
              </EmptyState>
            ) : (
              <>
                <ShowMore limit={8} className="grid gap-3 md:grid-cols-2">
                  {entries.map((entry) => (
                    <FeatCard key={`${entry.gameId}-${entry.ply}`} entry={entry} />
                  ))}
                </ShowMore>
                {total > entries.length && <p className="text-sm text-foreground-muted">Les {entries.length} plus récents sur {total}.</p>}
              </>
            )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
