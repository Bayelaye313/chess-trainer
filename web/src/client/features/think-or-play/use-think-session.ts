"use client";

/** Déroulé d'une série « Réfléchir ou jouer ? » : un regard, le coup adverse, 6 secondes, correction. */
import { useCallback, useEffect, useRef, useState } from "react";
import { moveSound } from "@/core/analysis/move-fx";
import { THINK_SECONDS, type ThinkChoice } from "@/core/training/think-or-play";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { recordThinkAnswer } from "@/server/actions/think-or-play";
import type { ThinkPosition } from "@/server/queries/think-or-play";

export type ThinkPhase = "start" | "looking" | "deciding" | "feedback" | "summary";

export interface ThinkResult {
  position: ThinkPosition;
  /** `null` : le temps a manqué. */
  answer: ThinkChoice | null;
  seconds: number;
}

/** En partie, on connaît déjà la position : ici, il faut le temps de la découvrir. */
const LOOK_MS = 3000;

export const isCorrect = ({ position, answer }: ThinkResult) => answer === position.choice;

export function useThinkSession(positions: readonly ThinkPosition[]) {
  const { playFx } = useMoveFx();
  const [phase, setPhase] = useState<ThinkPhase>("start");
  const [index, setIndex] = useState(0);
  const [fen, setFen] = useState(positions[0].fenStart);
  const [deadline, setDeadline] = useState(0);
  const [results, setResults] = useState<ThinkResult[]>([]);
  /** Un seul verdict par position, même si le temps tombe au moment de la réponse. */
  const answeredRef = useRef(false);
  const position = positions[index];

  const settle = useCallback(
    (answer: ThinkChoice | null, seconds: number) => {
      if (answeredRef.current) return;
      answeredRef.current = true;
      const result = { position, answer, seconds };
      setResults((all) => [...all, result]);
      setPhase("feedback");
      if (isCorrect(result)) playFx("excellent");
      // L'exercice continue même si l'enregistrement échoue.
      recordThinkAnswer({ gameId: position.gameId, ply: position.ply, correct: isCorrect(result), seconds }).catch(() => {});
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
      setDeadline(Date.now() + THINK_SECONDS * 1000);
      setPhase("deciding");
    }, LOOK_MS + SETUP_MOVE_ANIMATION_MS);
    return () => {
      window.clearTimeout(play);
      window.clearTimeout(start);
    };
  }, [phase, position, playFx]);

  useEffect(() => {
    if (phase !== "deciding") return;
    const timer = window.setTimeout(() => settle(null, THINK_SECONDS), deadline - Date.now());
    return () => window.clearTimeout(timer);
  }, [phase, deadline, settle]);

  return {
    phase,
    position,
    index,
    fen,
    deadline,
    results,
    begin: () => show(0),
    answer: (choice: ThinkChoice) => {
      if (phase === "deciding") settle(choice, THINK_SECONDS - (deadline - Date.now()) / 1000);
    },
    next: () => (index + 1 < positions.length ? show(index + 1) : setPhase("summary")),
  };
}
