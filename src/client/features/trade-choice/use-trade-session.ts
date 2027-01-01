"use client";

/** Déroulé d'une série « Échanger ou garder ? » : choisir, montrer le coup si le choix est bon, correction. */
import { useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { moveSound } from "@/core/analysis/move-fx";
import { REPLY_MAX_LOSS } from "@/core/training/safe-move";
import { TRADE_SCORE, type TradeChoice, type TradeOutcome } from "@/core/training/trade-choice";
import { useEngine } from "@/client/engine/engine-context";
import type { MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { moveLoss } from "@/client/features/training/move-loss";
import { recordTradeAnswer } from "@/server/actions/trade-choice";
import type { TradePosition } from "@/server/queries/trade-choice";

export type TradePhase =
  | "start"
  | "choosing"
  /** Bon choix : le joueur montre son coup. */
  | "playing"
  | "checking"
  | "feedback"
  | "summary";

export interface TradeResult {
  position: TradePosition;
  /** `null` : le moteur n'a pas pu vérifier le coup, l'essai ne compte pas. */
  outcome: TradeOutcome | null;
  /** Coup montré par le joueur. */
  shownSan: string | null;
}

export function useTradeSession(positions: readonly TradePosition[]) {
  const { engine } = useEngine();
  const { playFx } = useMoveFx();
  const [phase, setPhase] = useState<TradePhase>("start");
  const [index, setIndex] = useState(0);
  const [fen, setFen] = useState(positions[0].fen);
  const [results, setResults] = useState<TradeResult[]>([]);
  const startedRef = useRef(0);
  const secondsRef = useRef(0);
  const position = positions[index];

  function settle(outcome: TradeOutcome | null, shownSan: string | null = null) {
    setResults((all) => [...all, { position, outcome, shownSan }]);
    setFen(position.fen);
    setPhase("feedback");
    if (outcome === null) return;
    if (outcome === "right") playFx("excellent");
    // L'exercice continue même si l'enregistrement échoue.
    recordTradeAnswer({ gameId: position.gameId, ply: position.ply, score: TRADE_SCORE[outcome], seconds: secondsRef.current }).catch(() => {});
  }

  function show(next: number) {
    startedRef.current = Date.now();
    setIndex(next);
    setFen(positions[next].fen);
    setPhase("choosing");
  }

  function choose(choice: TradeChoice) {
    if (phase !== "choosing") return;
    secondsRef.current = (Date.now() - startedRef.current) / 1000;
    if (choice === position.right) setPhase("playing");
    else settle("wrong");
  }

  function onPieceDrop({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean {
    if (phase !== "playing" || !targetSquare) return false;
    let move: Move;
    try {
      move = new Chess(position.fen).move({ from: sourceSquare, to: targetSquare, promotion });
    } catch {
      return false;
    }
    setFen(move.after);
    playFx(moveSound(move.san));
    // Le coup doit suivre le choix annoncé.
    const isTrade = position.trades.includes(sourceSquare + targetSquare);
    if (isTrade !== (position.right === "trade")) {
      settle("half", move.san);
      return true;
    }
    setPhase("checking");
    moveLoss(engine, { fen: position.fen, bestUci: position.options[position.right].uci, playerColor: position.color }, move).then(
      (loss) => settle(loss <= REPLY_MAX_LOSS ? "right" : "half", move.san),
      () => settle(null, move.san),
    );
    return true;
  }

  return {
    phase,
    position,
    index,
    fen,
    results,
    begin: () => show(0),
    choose,
    onPieceDrop,
    next: () => (index + 1 < positions.length ? show(index + 1) : setPhase("summary")),
  };
}
