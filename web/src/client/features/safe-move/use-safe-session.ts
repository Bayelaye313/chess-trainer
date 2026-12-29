"use client";

/** Déroulé d'une série « Ce coup est-il sûr ? » : juger le coup, montrer la punition s'il y en a une, correction. */
import { useCallback, useEffect, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { moveInputFromUci } from "@/core/analysis/evaluate-move";
import { moveSound } from "@/core/analysis/move-fx";
import { REPLY_MAX_LOSS, SAFE_SCORE, SAFE_SECONDS, type SafeOutcome } from "@/core/training/safe-move";
import { useEngine } from "@/client/engine/engine-context";
import type { MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { moveLoss } from "@/client/features/training/move-loss";
import { recordSafeAnswer } from "@/server/actions/safe-move";
import type { SafePosition } from "@/server/queries/safe-move";

export type SafePhase =
  | "start"
  | "judging"
  /** Danger bien vu : le joueur montre la réponse adverse. */
  | "replying"
  | "checking"
  | "feedback"
  | "summary";

export interface SafeResult {
  position: SafePosition;
  /** `null` : le moteur n'a pas pu vérifier la réponse, l'essai ne compte pas. */
  outcome: SafeOutcome | null;
  /** Réponse adverse montrée par le joueur. */
  replySan: string | null;
  seconds: number;
}

const afterMove = ({ fen, uci }: SafePosition) => new Chess(fen).move(moveInputFromUci(uci)).after;

export function useSafeSession(positions: readonly SafePosition[]) {
  const { engine } = useEngine();
  const { playFx } = useMoveFx();
  const [phase, setPhase] = useState<SafePhase>("start");
  const [index, setIndex] = useState(0);
  const [fen, setFen] = useState(positions[0].fen);
  const [deadline, setDeadline] = useState(0);
  const [results, setResults] = useState<SafeResult[]>([]);
  /** Un seul jugement par position, même si le temps tombe au moment de la réponse. */
  const judgedRef = useRef(false);
  const secondsRef = useRef(0);
  const position = positions[index];

  const settle = useCallback(
    (outcome: SafeOutcome | null, replySan: string | null = null) => {
      const seconds = secondsRef.current;
      setResults((all) => [...all, { position, outcome, replySan, seconds }]);
      // Un piège se comprend une fois joué ; un coup sûr, depuis la position de départ.
      setFen(position.refutation ? afterMove(position) : position.fen);
      setPhase("feedback");
      if (outcome === null) return;
      if (outcome === "right") playFx("excellent");
      // L'exercice continue même si l'enregistrement échoue.
      recordSafeAnswer({ gameId: position.gameId, ply: position.ply, score: SAFE_SCORE[outcome], seconds }).catch(() => {});
    },
    [position, playFx],
  );

  const show = (next: number) => {
    judgedRef.current = false;
    setIndex(next);
    setFen(positions[next].fen);
    setDeadline(Date.now() + SAFE_SECONDS * 1000);
    setPhase("judging");
  };

  useEffect(() => {
    if (phase !== "judging") return;
    const timer = window.setTimeout(() => {
      if (judgedRef.current) return;
      judgedRef.current = true;
      secondsRef.current = SAFE_SECONDS;
      settle("late");
    }, deadline - Date.now());
    return () => window.clearTimeout(timer);
  }, [phase, deadline, settle]);

  function judge(saysSafe: boolean) {
    if (phase !== "judging" || judgedRef.current) return;
    judgedRef.current = true;
    secondsRef.current = SAFE_SECONDS - (deadline - Date.now()) / 1000;
    const isSafe = position.refutation === null;
    if (saysSafe || isSafe) return settle(saysSafe === isSafe ? "right" : "wrong");
    setFen(afterMove(position));
    playFx(moveSound(position.san));
    setPhase("replying");
  }

  function onPieceDrop({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean {
    if (phase !== "replying" || !targetSquare || !position.replyUci) return false;
    let move: Move;
    try {
      move = new Chess(fen).move({ from: sourceSquare, to: targetSquare, promotion });
    } catch {
      return false;
    }
    const opponentColor = position.playerColor === "w" ? "b" : "w";
    setFen(move.after);
    playFx(moveSound(move.san));
    setPhase("checking");
    moveLoss(engine, { fen: move.before, bestUci: position.replyUci, playerColor: opponentColor }, move).then(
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
    deadline,
    results,
    begin: () => show(0),
    judge,
    onPieceDrop,
    next: () => (index + 1 < positions.length ? show(index + 1) : setPhase("summary")),
  };
}
