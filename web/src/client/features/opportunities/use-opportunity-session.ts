"use client";

/** Déroulé d'une série « Y a-t-il quelque chose ? » : coup adverse, décision, coup joué, correction. */
import { useCallback, useEffect, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { moveSound } from "@/core/analysis/move-fx";
import { ANSWER_SECONDS, judgeAnswer, OUTCOME_SCORE, PUNISH_MAX_LOSS, type AnswerOutcome } from "@/core/training/opportunities";
import { useEngine } from "@/client/engine/engine-context";
import type { MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { moveLoss } from "@/client/features/training/move-loss";
import { recordOpportunityAnswer } from "@/server/actions/opportunities";
import type { OpportunityPosition } from "@/server/queries/opportunities";

export type OpportunityPhase =
  | "start"
  /** Le coup adverse se joue sous les yeux du joueur. */
  | "intro"
  | "deciding"
  | "moving"
  | "checking"
  | "feedback"
  | "summary";

export interface AnswerResult {
  position: OpportunityPosition;
  /** `null` : le moteur n'a pas pu vérifier le coup, l'essai ne compte pas. */
  outcome: AnswerOutcome | null;
  playedSan: string | null;
}

/** Le temps de voir la position d'avant. */
const INTRO_DELAY_MS = 600;
/** Le signal reste seul à l'écran avant que le coup ne s'affiche. */
const SIGNAL_ALONE_MS = 2000;

export function useOpportunitySession(positions: readonly OpportunityPosition[]) {
  const { engine } = useEngine();
  const { playFx } = useMoveFx();
  const [phase, setPhase] = useState<OpportunityPhase>("start");
  const [index, setIndex] = useState(0);
  const [fen, setFen] = useState(positions[0].fenStart);
  const [deadline, setDeadline] = useState(0);
  const [results, setResults] = useState<AnswerResult[]>([]);
  /** Correction : le coup adverse se rejoue, puis le signal s'allume, puis le coup s'affiche. */
  const [correction, setCorrection] = useState<"replay" | "signal" | "move">("signal");
  /** Un seul verdict par position, même si le temps tombe au moment du clic. */
  const answeredRef = useRef(false);
  const position = positions[index];

  const settle = useCallback(
    (outcome: AnswerOutcome | null, playedSan: string | null, seconds: number) => {
      setResults((all) => [...all, { position, outcome, playedSan }]);
      // Le coup joué s'efface : la correction se lit sur la position de départ.
      setFen(position.fen);
      setCorrection(position.signal ? "signal" : "move");
      setPhase("feedback");
      if (outcome === "found" || outcome === "calm") playFx("excellent");
      const score = outcome && OUTCOME_SCORE[outcome];
      if (score === null) return;
      // L'exercice continue même si l'enregistrement échoue.
      recordOpportunityAnswer({ gameId: position.gameId, ply: position.ply, score, seconds }).catch(() => {});
    },
    [position, playFx],
  );

  const show = useCallback(
    (next: number) => {
      answeredRef.current = false;
      setIndex(next);
      setFen(positions[next].fenStart);
      setPhase("intro");
    },
    [positions],
  );

  useEffect(() => {
    if (phase !== "intro") return;
    const play = window.setTimeout(() => {
      setFen(position.fen);
      playFx(moveSound(position.opponentSan));
    }, INTRO_DELAY_MS);
    const start = window.setTimeout(() => {
      setDeadline(Date.now() + ANSWER_SECONDS * 1000);
      setPhase("deciding");
    }, INTRO_DELAY_MS + SETUP_MOVE_ANIMATION_MS);
    return () => {
      window.clearTimeout(play);
      window.clearTimeout(start);
    };
  }, [phase, position, playFx]);

  useEffect(() => {
    if (phase !== "feedback" || correction === "move") return;
    if (correction === "signal") {
      const timer = window.setTimeout(() => setCorrection("move"), SIGNAL_ALONE_MS);
      return () => window.clearTimeout(timer);
    }
    const play = window.setTimeout(() => setFen(position.fen), INTRO_DELAY_MS);
    const light = window.setTimeout(() => setCorrection("signal"), INTRO_DELAY_MS + SETUP_MOVE_ANIMATION_MS);
    return () => {
      window.clearTimeout(play);
      window.clearTimeout(light);
    };
  }, [phase, correction, position]);

  useEffect(() => {
    if (phase !== "deciding" && phase !== "moving") return;
    const timer = window.setTimeout(() => {
      if (answeredRef.current) return;
      answeredRef.current = true;
      settle(judgeAnswer(position.kind, phase === "moving" ? "yes" : "timeout"), null, ANSWER_SECONDS);
    }, deadline - Date.now());
    return () => window.clearTimeout(timer);
  }, [phase, deadline, position, settle]);

  const elapsed = () => ANSWER_SECONDS - (deadline - Date.now()) / 1000;

  function answerNo() {
    if (phase !== "deciding" || answeredRef.current) return;
    answeredRef.current = true;
    settle(judgeAnswer(position.kind, "no"), null, elapsed());
  }

  function onPieceDrop({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean {
    if (phase !== "moving" || answeredRef.current || !targetSquare) return false;
    let move: Move;
    try {
      move = new Chess(position.fen).move({ from: sourceSquare, to: targetSquare, promotion });
    } catch {
      return false;
    }
    answeredRef.current = true;
    const seconds = elapsed();
    setFen(move.after);
    playFx(moveSound(move.san));
    if (position.kind === "quiet") {
      settle("false_alarm", move.san, seconds);
      return true;
    }
    setPhase("checking");
    // Un autre coup que celui du moteur peut très bien punir.
    moveLoss(engine, position, move).then(
      (loss) => settle(judgeAnswer("opportunity", "yes", loss <= PUNISH_MAX_LOSS), move.san, seconds),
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
    correction,
    replay: () => {
      setFen(position.fenStart);
      setCorrection("replay");
    },
    begin: () => show(0),
    answerYes: () => phase === "deciding" && setPhase("moving"),
    answerNo,
    onPieceDrop,
    next: () => (index + 1 < positions.length ? show(index + 1) : setPhase("summary")),
  };
}
