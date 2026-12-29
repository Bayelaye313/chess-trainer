"use client";

/** Déroulé d'une série « Décide vite » : un regard, le coup adverse, 8 secondes, correction. */
import { useCallback, useEffect, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { moveSound } from "@/core/analysis/move-fx";
import { QUICK_SECONDS, SOUND_MAX_LOSS, type QuickOutcome } from "@/core/training/quick-decision";
import { useEngine } from "@/client/engine/engine-context";
import type { MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { moveLoss } from "@/client/features/training/move-loss";
import { recordQuickDecision } from "@/server/actions/quick-decision";
import type { QuickPosition } from "@/server/queries/quick-decision";

export type QuickPhase =
  | "start"
  /** En partie, on connaît déjà la position : ici, il faut le temps de la découvrir. */
  | "looking"
  | "deciding"
  | "checking"
  | "feedback"
  | "summary";

export interface QuickResult {
  position: QuickPosition;
  /** `null` : le moteur n'a pas pu vérifier le coup, l'essai ne compte pas. */
  outcome: QuickOutcome | null;
  playedSan: string | null;
  seconds: number;
}

const LOOK_MS = 3000;

export function useQuickSession(positions: readonly QuickPosition[]) {
  const { engine } = useEngine();
  const { playFx } = useMoveFx();
  const [phase, setPhase] = useState<QuickPhase>("start");
  const [index, setIndex] = useState(0);
  const [fen, setFen] = useState(positions[0].fenStart);
  const [deadline, setDeadline] = useState(0);
  const [results, setResults] = useState<QuickResult[]>([]);
  /** Un seul verdict par position, même si le temps tombe au moment du coup. */
  const answeredRef = useRef(false);
  const position = positions[index];

  const settle = useCallback(
    (outcome: QuickOutcome | null, playedSan: string | null, seconds: number) => {
      setResults((all) => [...all, { position, outcome, playedSan, seconds }]);
      if (outcome !== "sound") setFen(position.fen);
      setPhase("feedback");
      if (outcome === "sound") playFx("excellent");
      if (outcome === null) return;
      // L'exercice continue même si l'enregistrement échoue.
      recordQuickDecision({ gameId: position.gameId, ply: position.ply, sound: outcome === "sound", seconds }).catch(() => {});
    },
    [position, playFx],
  );

  const show = (next: number) => {
    answeredRef.current = false;
    setIndex(next);
    setFen(positions[next].fenStart);
    setPhase("looking");
  };

  useEffect(() => {
    if (phase !== "looking") return;
    const play = window.setTimeout(() => {
      setFen(position.fen);
      playFx(moveSound(position.opponentSan));
    }, LOOK_MS);
    const start = window.setTimeout(() => {
      setDeadline(Date.now() + QUICK_SECONDS * 1000);
      setPhase("deciding");
    }, LOOK_MS + SETUP_MOVE_ANIMATION_MS);
    return () => {
      window.clearTimeout(play);
      window.clearTimeout(start);
    };
  }, [phase, position, playFx]);

  useEffect(() => {
    if (phase !== "deciding") return;
    const timer = window.setTimeout(() => {
      if (answeredRef.current) return;
      answeredRef.current = true;
      settle("late", null, QUICK_SECONDS);
    }, deadline - Date.now());
    return () => window.clearTimeout(timer);
  }, [phase, deadline, settle]);

  function onPieceDrop({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean {
    if (phase !== "deciding" || answeredRef.current || !targetSquare) return false;
    let move: Move;
    try {
      move = new Chess(position.fen).move({ from: sourceSquare, to: targetSquare, promotion });
    } catch {
      return false;
    }
    answeredRef.current = true;
    const seconds = QUICK_SECONDS - (deadline - Date.now()) / 1000;
    setFen(move.after);
    playFx(moveSound(move.san));
    setPhase("checking");
    moveLoss(engine, position, move).then(
      (loss) => settle(loss <= SOUND_MAX_LOSS ? "sound" : "poor", move.san, seconds),
      () => settle(null, move.san, seconds),
    );
    return true;
  }

  return {
    phase,
    position,
    index,
    fen,
    deadline,
    results,
    begin: () => show(0),
    onPieceDrop,
    next: () => (index + 1 < positions.length ? show(index + 1) : setPhase("summary")),
  };
}
