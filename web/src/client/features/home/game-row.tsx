import { CircleMinus, CircleX, Trophy, type LucideIcon } from "lucide-react";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { GAME_OUTCOME_LABEL, gameOutcomeForPlayer } from "@/lib/labels";
import type { GameSummary } from "@/server/queries/games";

type Outcome = ReturnType<typeof gameOutcomeForPlayer>;

/** Résultat : icône + libellé (jamais la couleur seule). */
const OUTCOME_STYLE: Record<Outcome, { icon: LucideIcon; className: string }> = {
  win: { icon: Trophy, className: "text-success" },
  loss: { icon: CircleX, className: "text-danger" },
  draw: { icon: CircleMinus, className: "text-foreground-muted" },
  unknown: { icon: CircleMinus, className: "text-foreground-subtle" },
};

export function GameOutcome({ game }: { game: Pick<GameSummary, "result" | "playerColor"> }) {
  const outcome = gameOutcomeForPlayer(game.result, game.playerColor);
  const { icon: Icon, className } = OUTCOME_STYLE[outcome];
  return (
    <span className={`inline-flex w-24 shrink-0 items-center gap-1.5 font-medium ${className}`}>
      <Icon aria-hidden="true" className="size-4" />
      {GAME_OUTCOME_LABEL[outcome]}
    </span>
  );
}

export function GameOpponent({ game }: { game: Pick<GameSummary, "playerColor" | "opponentName" | "opponentRating"> }) {
  return (
    <span className="block truncate font-medium text-foreground">
      <span className="sr-only">{game.playerColor === "w" ? "Avec les Blancs contre " : "Avec les Noirs contre "}</span>
      <span
        aria-hidden="true"
        className={`mr-1.5 inline-block size-2.5 rounded-full border border-border-strong align-middle ${game.playerColor === "w" ? "bg-[#f4f1ea]" : "bg-[#1b1b1b]"}`}
      />
      {displayOpponentName(game.opponentName)}
      {game.opponentRating ? <span className="ml-1.5 font-mono text-xs text-foreground-muted">{game.opponentRating}</span> : null}
    </span>
  );
}
