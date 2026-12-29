"use client";

import { useMemo, type CSSProperties } from "react";
import type { ChessboardOptions, SquareRenderer } from "react-chessboard";
import { PlayableChessboard, type PlayableChessboardOptions } from "@/client/features/board/playable-chessboard";
import { ESPORT_BOARD_OPTIONS } from "@/client/features/board/board-theme";
import { QualityBadge } from "@/client/features/board/quality-badge";
import { MoveFxOverlay } from "@/client/features/games/move-fx-overlay";
import { qualityFx } from "@/core/analysis/move-fx";
import { matedKingSquare } from "@/core/chess/check";
import { OPPONENT_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { describeGameResult, TERMINATION_LABEL } from "@/lib/labels";
import type { ClockState } from "@/core/chess/clock";
import { GameClock } from "./game-clock";
import type { MoveMark, PlayStatus } from "./use-play-game";
import { Flag, Undo2, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

const STATUS_LABEL: Record<Exclude<PlayStatus, "setup" | "over">, string> = {
  loading: "Préparation de la partie…",
  playing: "À toi de jouer",
  evaluating: "Analyse du coup…",
  thinking: "Le moteur réfléchit…",
};

export function BoardPanel({
  fen,
  status,
  playerColor,
  outcome,
  squareStyles,
  moveMark,
  muted,
  onToggleMuted,
  onPieceDrop,
  canDragPiece,
  onTakeback,
  onResign,
  canTakeback,
  clock,
  opponentName,
}: {
  fen: string;
  status: PlayStatus;
  playerColor: "w" | "b";
  outcome: { result: "1-0" | "0-1" | "1/2-1/2"; termination: keyof typeof TERMINATION_LABEL } | null;
  squareStyles: Record<string, CSSProperties>;
  moveMark: MoveMark | null;
  muted: boolean;
  onToggleMuted: () => void;
  onPieceDrop: PlayableChessboardOptions["onPieceDrop"];
  canDragPiece: ChessboardOptions["canDragPiece"];
  onTakeback: () => void;
  onResign: () => void;
  canTakeback: boolean;
  /** `null` : partie sans pendule. */
  clock: ClockState | null;
  opponentName: string;
}) {
  let statusText = "";
  if (status === "over") {
    statusText = outcome
      ? `Partie terminée — ${describeGameResult(outcome.result)} (${TERMINATION_LABEL[outcome.termination]})`
      : "Partie terminée";
  } else if (status !== "setup") {
    statusText = status === "evaluating" && clock ? "Analyse du coup… (pendule arrêtée)" : STATUS_LABEL[status];
  }

  const gameActive = status !== "setup" && status !== "over" && status !== "loading";

  const matedSquare = useMemo(() => matedKingSquare(fen), [fen]);
  const fxKind = moveMark ? qualityFx(moveMark.quality) : null;

  // Même structure pour toutes les cases : en changer remonterait la pièce et casserait son glissement.
  const squareRenderer: SquareRenderer = ({ square, children }) => {
    const mated = square === matedSquare;
    return (
      <div className="relative size-full" style={squareStyles[square]}>
        {mated && <span aria-hidden="true" className="mate-glow" />}
        <div className={mated ? "relative size-full animate-king-fall" : "relative size-full"} data-mated-king={mated || undefined}>
          {children}
        </div>
        {mated && <span aria-hidden="true" className="mate-shockwave" />}
        {moveMark?.square === square && (
          <>
            {fxKind && <MoveFxOverlay key={`fx-${moveMark.ply}`} kind={fxKind} />}
            <span key={`badge-${moveMark.ply}`} data-quality-mark={moveMark.quality} className="pointer-events-none absolute -right-1 -top-1 z-10 animate-quality-pop">
              <QualityBadge quality={moveMark.quality} />
            </span>
          </>
        )}
      </div>
    );
  };

  return (
    <section aria-label="Échiquier de la partie" className="on-brand brand-panel board-stage mx-auto max-w-[592px]">
      <div className="mx-auto w-full max-w-[560px]">
        {clock && <GameClock clock={clock} color={playerColor === "w" ? "b" : "w"} label={opponentName} />}
        <PlayableChessboard
          options={{ ...ESPORT_BOARD_OPTIONS,
            id: "play-board",
            position: fen,
            boardOrientation: playerColor === "w" ? "white" : "black",
            squareRenderer,
            onPieceDrop,
            canDragPiece,
            allowDragging: status === "playing",
            animationDurationInMs: OPPONENT_MOVE_ANIMATION_MS,
          }}
        />
        {clock && <GameClock clock={clock} color={playerColor} label="Toi" />}
      </div>
      <div className="mx-auto mt-1 flex max-w-[560px] items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm text-foreground-muted">
          {statusText}
        </p>
        <button
          type="button"
          onClick={onToggleMuted}
          aria-pressed={muted}
          aria-label="Couper le son"
          title={muted ? "Activer le son" : "Couper le son"}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-foreground-muted hover:bg-surface-raised hover:text-foreground"
        >
          {muted ? <VolumeX aria-hidden="true" className="size-5" /> : <Volume2 aria-hidden="true" className="size-5" />}
        </button>
      </div>

      {gameActive && (
        <div className="mx-auto mt-3 grid max-w-[560px] grid-cols-2 gap-2">
          {!clock && (
            <Button onClick={onTakeback} disabled={!canTakeback}>
              <Undo2 aria-hidden="true" />
              Annuler le coup
            </Button>
          )}
          <Button variant="danger" onClick={onResign}>
            <Flag aria-hidden="true" />
            Abandonner
          </Button>
        </div>
      )}
    </section>
  );
}
