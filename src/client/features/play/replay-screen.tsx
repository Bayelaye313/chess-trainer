"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Chess } from "chess.js";
import { ListOrdered } from "lucide-react";
import { Chessboard } from "react-chessboard";
import type { BotProfileId } from "@/core/chess/bot-profiles";
import { closestBot } from "@/core/training/replay-position";
import type { ReplayPosition } from "@/server/queries/replay-positions";
import { ESPORT_BOARD_OPTIONS } from "@/client/features/board/board-theme";
import { BoardPanel } from "./board-panel";
import { BOT_DISPLAY } from "./bot-display";
import { PlayCoachBubble } from "./coach-bubble";
import { GameResultPanel } from "./game-result-panel";
import { MoveFeed } from "./move-feed";
import { ReplayPicker } from "./replay-picker";
import { usePlayGame } from "./use-play-game";

/** Position après `moves` ; `null` si un coup est illisible. */
function positionAfter(moves: readonly string[]): string | null {
  const chess = new Chess();
  try {
    for (const san of moves) chess.move(san);
    return chess.fen();
  } catch {
    return null;
  }
}

/** « Termine ta partie » (`/jouer/terminer`) : même logique de jeu que `PlayScreen`, départ imposé. */
export function ReplayScreen({ positions }: { positions: ReplayPosition[] }) {
  const router = useRouter();
  const game = usePlayGame();
  const [selectedId, setSelectedId] = useState(positions[0].gameId);
  const topRef = useRef<HTMLDivElement>(null);
  const [chosenBot, setChosenBot] = useState<BotProfileId | null>(null);

  const selected = positions.find((position) => position.gameId === selectedId) ?? positions[0];
  const profileId = chosenBot ?? closestBot(selected.opponentRating);
  const preview = useMemo(() => positionAfter(selected.moves), [selected]);

  const picking = game.status === "setup" || game.status === "over";
  const justPlayed = game.status === "over" && game.replay?.gameId === selected.gameId;
  const showGame = !picking || justPlayed;

  // Le résultat est en base : la liste se met à jour.
  useEffect(() => {
    if (game.saved) router.refresh();
  }, [game.saved, router]);

  // Sur mobile, la liste est sous l'échiquier : on y remonte pour voir la position, et ne pas perdre de temps au lancement.
  const showBoard = () => {
    if (topRef.current && topRef.current.getBoundingClientRect().top < 0) topRef.current.scrollIntoView();
  };

  return (
    <div ref={topRef} className="grid scroll-mt-20 gap-6 lg:grid-cols-[minmax(0,592px)_minmax(300px,1fr)] lg:items-start">
      {showGame ? (
        <BoardPanel
          fen={game.fen}
          status={game.status}
          playerColor={game.playerColor}
          outcome={game.outcome}
          squareStyles={game.squareStyles}
          moveMark={game.moveMark}
          muted={game.muted}
          onToggleMuted={game.toggleMuted}
          onPieceDrop={game.onPieceDrop}
          canDragPiece={game.canDragPiece}
          onTakeback={game.handleTakeback}
          onResign={game.handleResign}
          canTakeback={game.clock === null && game.status === "playing" && game.feed.length >= 2}
          clock={game.clock}
          opponentName={BOT_DISPLAY[game.botProfile.id].name}
        />
      ) : (
        <section aria-label="Position à reprendre" className="on-brand brand-panel board-stage mx-auto w-full max-w-[592px]">
          {preview && (
            <Chessboard
              options={{
                ...ESPORT_BOARD_OPTIONS,
                id: "replay-preview",
                position: preview,
                boardOrientation: selected.playerColor === "w" ? "white" : "black",
                allowDragging: false,
              }}
            />
          )}
        </section>
      )}

      <div className="space-y-5">
        {game.error && (
          <p role="alert" className="rounded-md border border-blunder/40 bg-blunder/10 px-4 py-2 text-sm text-danger">
            {game.error}
          </p>
        )}
        {game.botFallback && (
          <p role="status" className="rounded-md border border-border bg-surface-muted px-4 py-2 text-sm text-foreground-muted">
            Le jeu humain du bot n&apos;a pas pu être chargé : il joue en mode simplifié, moins naturel.
          </p>
        )}

        {justPlayed && (
          <GameResultPanel
            outcome={game.outcome}
            botProfile={game.botProfile}
            accuracy={game.accuracy}
            performance={game.performance}
            playerColor={game.playerColor}
            savedGameId={game.savedGameId}
            replay
          />
        )}

        {showGame && game.coachMessage && <PlayCoachBubble message={game.coachMessage} />}

        {picking && (
          <ReplayPicker
            positions={positions}
            selected={selected}
            onSelect={(gameId) => {
              setSelectedId(gameId);
              showBoard();
            }}
            profileId={profileId}
            onProfile={setChosenBot}
            engineReady={game.engineReady}
            retry={justPlayed}
            onStart={() => {
              showBoard();
              void game.startNewGame(selected.playerColor, profileId, null, null, selected);
            }}
          />
        )}

        {!picking && game.feed.length === 0 && (
          <p className="text-sm text-foreground-muted">Tu es gagnant : garde l&apos;avantage jusqu&apos;au bout. Le coach commente chacun de tes coups ici.</p>
        )}

        {showGame && game.feed.length > 0 && (
          <section aria-labelledby="coups-joues">
            <h2 id="coups-joues" className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground-muted">
              <ListOrdered aria-hidden="true" className="size-4" />
              Coups depuis la reprise
            </h2>
            <MoveFeed feed={game.feed} firstPly={game.replay?.ply} />
          </section>
        )}
      </div>
    </div>
  );
}
