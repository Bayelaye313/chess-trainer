"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { defaultPieces } from "react-chessboard";
import { PROMOTION_PIECES, type PromotionPiece } from "@/core/chess/promotion";

const PIECE_LABEL: Record<PromotionPiece, string> = { q: "Dame", r: "Tour", b: "Fou", n: "Cavalier" };

/**
 * Choix de la pièce à la promotion, posé SUR la colonne du pion comme sur
 * Lichess. Échap ou un clic à côté annule : le pion reste où il était.
 */
export function PromotionPicker({
  square,
  color,
  orientation,
  onPick,
  onCancel,
}: {
  square: string;
  color: "w" | "b";
  orientation: "white" | "black";
  onPick: (piece: PromotionPiece) => void;
  onCancel: () => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.querySelector("button")?.focus();
  }, []);

  const file = square.charCodeAt(0) - 97;
  const column = orientation === "white" ? file : 7 - file;
  const atTop = (square[1] === "8") === (orientation === "white");

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // Les écrans hôtes écoutent ←/→ et Espace sur `window` : rien ne doit y remonter d'ici.
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
      return;
    }
    const buttons = [...(listRef.current?.querySelectorAll("button") ?? [])];
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const step =
      event.key === "ArrowDown" || event.key === "ArrowRight" || (event.key === "Tab" && !event.shiftKey)
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft" || event.key === "Tab"
          ? -1
          : 0;
    if (step === 0) return;
    event.preventDefault();
    buttons[(current + step + buttons.length) % buttons.length]?.focus();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choisis la pièce de promotion"
      className="absolute inset-0 z-20 rounded bg-black/50"
      onClick={onCancel}
      onKeyDown={onKeyDown}
    >
      <div
        ref={listRef}
        className={`absolute flex w-[12.5%] flex-col ${atTop ? "top-0" : "bottom-0"}`}
        style={{ left: `${column * 12.5}%` }}
      >
        {PROMOTION_PIECES.map((piece) => (
          <button
            key={piece}
            type="button"
            aria-label={PIECE_LABEL[piece]}
            title={PIECE_LABEL[piece]}
            onClick={(event) => {
              event.stopPropagation();
              onPick(piece);
            }}
            className="aspect-square w-full border border-border-strong bg-board-light hover:bg-white focus-visible:relative focus-visible:z-10 focus-visible:bg-white focus-visible:outline-3 focus-visible:outline-accent"
          >
            {defaultPieces[`${color}${piece.toUpperCase()}`]()}
          </button>
        ))}
      </div>
    </div>
  );
}
