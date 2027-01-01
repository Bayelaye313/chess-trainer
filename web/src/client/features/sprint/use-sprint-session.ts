"use client";

/** Déroulé d'une série de sprints : la position, dix coups contre la pendule, puis le verdict. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { uciOf } from "@/core/analysis/evaluate-move";
import { moveSound } from "@/core/analysis/move-fx";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { getBotProfile } from "@/core/chess/bot-profiles";
import { LOW_TIME_MS, pauseClock, remainingMs, runClock, type ClockState } from "@/core/chess/clock";
import { closestBot } from "@/core/training/replay-position";
import { hasKept, SPRINT_MOVES, SPRINT_MS } from "@/core/training/sprint";
import { useEngine } from "@/client/engine/engine-context";
import { loadHumanEngine } from "@/client/engine/human-engine";
import { playFreely } from "@/client/engine/play-freely";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import type { MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { rememberAnalyses, type Analyse } from "@/client/features/training/judge-move";
import { recordSprintAnswer } from "@/server/actions/sprint";
import type { SprintPosition } from "@/server/queries/sprint";

export type SprintPhase =
  | "start"
  /** Le dernier coup adverse se joue, puis le joueur lit la position : la pendule attend. */
  | "intro"
  | "playing"
  | "thinking"
  /** Le moteur compare l'arrivée au départ. */
  | "judging"
  | "feedback"
  | "summary";

/** Ce qui a arrêté le sprint. */
export type SprintEnding = "moves" | "mate" | "mated" | "draw" | "time";

export interface SprintResult {
  position: SprintPosition;
  ending: SprintEnding;
  /** `null` : le moteur n'a pas répondu, l'essai ne compte pas. */
  isKept: boolean | null;
  moves: number;
  leftMs: number;
  /** Chances de gain au départ, puis à l'arrivée ; absentes si le temps est tombé. */
  chances: { start: number; end: number } | null;
}

const INTRO_DELAY_MS = 600;
/** Le temps de lire la position avant que la pendule parte. */
const READING_MS = 3000;
/** Assez pour voir le coup adverse, sans casser le rythme. */
const MIN_REPLY_MS = 350;

const freshClock = (): ClockState => ({ w: SPRINT_MS, b: SPRINT_MS, incrementMs: 0, running: null, since: 0 });

async function chancesIn(analyse: Analyse, fen: string, playerColor: "w" | "b"): Promise<number> {
  const { cp, mate } = await analyse(fen);
  if (cp === null && mate === null) throw new Error("Position non évaluée.");
  return winPercentFromWhitePov(cp, mate, playerColor === "w");
}

export function useSprintSession(positions: readonly SprintPosition[]) {
  const { engine } = useEngine();
  const analyse = useMemo(() => rememberAnalyses(engine), [engine]);
  const { playFx } = useMoveFx();
  const [phase, setPhase] = useState<SprintPhase>("start");
  const [index, setIndex] = useState(0);
  const [fen, setFen] = useState(positions[0].fenStart);
  const [lastUci, setLastUci] = useState<string | null>(null);
  const [moveCount, setMoveCount] = useState(0);
  const [clock, setClock] = useState<ClockState>(freshClock);
  const [results, setResults] = useState<SprintResult[]>([]);
  /** Garde tous les coups depuis le départ, pour reconnaître une répétition. */
  const boardRef = useRef(new Chess());
  const position = positions[index];
  const { playerColor } = position;

  // Plusieurs secondes à charger : autant commencer tout de suite. Un échec est traité au premier coup du bot.
  useEffect(() => {
    void loadHumanEngine().catch(() => undefined);
  }, []);

  const show = (next: number) => {
    setIndex(next);
    setFen(positions[next].fenStart);
    setLastUci(null);
    setMoveCount(0);
    setClock(freshClock());
    boardRef.current = new Chess(positions[next].fen);
    setPhase("intro");
  };

  useEffect(() => {
    if (phase !== "intro") return;
    // Le départ se juge pendant que le joueur lit.
    analyse(position.fen).catch(() => {});
    const play = window.setTimeout(() => {
      setFen(position.fen);
      setLastUci(position.previousUci);
      playFx(moveSound(position.previousSan));
    }, INTRO_DELAY_MS);
    const start = window.setTimeout(
      () => {
        setClock((current) => runClock(current, position.playerColor, Date.now()));
        setPhase("playing");
      },
      INTRO_DELAY_MS + SETUP_MOVE_ANIMATION_MS + READING_MS,
    );
    return () => {
      window.clearTimeout(play);
      window.clearTimeout(start);
    };
  }, [phase, position, playFx, analyse]);

  const settle = useCallback(
    (result: Omit<SprintResult, "position">) => {
      setResults((all) => [...all, { position, ...result }]);
      setPhase("feedback");
      if (result.isKept === null) return;
      if (result.isKept) playFx("excellent");
      // L'exercice continue même si l'enregistrement échoue.
      recordSprintAnswer({ gameId: position.gameId, ply: position.ply, isKept: result.isKept, seconds: (SPRINT_MS - result.leftMs) / 1000 }).catch(() => {});
    },
    [position, playFx],
  );

  async function judge(ending: Exclude<SprintEnding, "time">, moves: number, leftMs: number) {
    setPhase("judging");
    try {
      const start = await chancesIn(analyse, position.fen, playerColor);
      const end = ending === "mate" ? 100 : ending === "mated" ? 0 : ending === "draw" ? 50 : await chancesIn(analyse, boardRef.current.fen(), playerColor);
      settle({ ending, moves, leftMs, chances: { start, end }, isKept: ending === "mate" || hasKept(start, end) });
    } catch {
      settle({ ending, moves, leftMs, chances: null, isKept: null });
    }
  }

  // Un seul minuteur, armé pour l'instant exact où le temps tombe.
  useEffect(() => {
    if (phase !== "playing") return;
    const left = remainingMs(clock, playerColor, Date.now());
    const flag = window.setTimeout(() => {
      setClock((current) => pauseClock(current, Date.now()));
      settle({ ending: "time", moves: moveCount, leftMs: 0, chances: null, isKept: false });
    }, left);
    const alert = left > LOW_TIME_MS ? window.setTimeout(() => playFx("lowTime"), left - LOW_TIME_MS) : undefined;
    return () => {
      window.clearTimeout(flag);
      window.clearTimeout(alert);
    };
  }, [phase, clock, playerColor, moveCount, settle, playFx]);

  async function reply(moves: number, paused: ClockState, leftMs: number) {
    const board = boardRef.current;
    const startedAt = Date.now();
    try {
      if (!engine) throw new Error("Moteur indisponible.");
      const uci = await playFreely(engine, board.fen(), getBotProfile(closestBot(position.opponentRating)), MIN_REPLY_MS);
      if (!uci) throw new Error("Aucun coup.");
      await new Promise((resolve) => setTimeout(resolve, MIN_REPLY_MS - (Date.now() - startedAt)));
      const move = board.move(uci);
      setFen(move.after);
      setLastUci(uci);
      playFx(moveSound(move.san));
      if (board.isCheckmate()) return void judge("mated", moves, leftMs);
      if (board.isGameOver()) return void judge("draw", moves, leftMs);
      setClock(runClock(paused, playerColor, Date.now()));
      setPhase("playing");
    } catch {
      settle({ ending: "moves", moves, leftMs, chances: null, isKept: null });
    }
  }

  function onPieceDrop({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean {
    if (phase !== "playing" || !targetSquare) return false;
    const now = Date.now();
    const leftMs = remainingMs(clock, playerColor, now);
    // Minuteur ralenti (onglet en arrière-plan) : le temps réel fait foi.
    if (leftMs <= 0) return false;
    const board = boardRef.current;
    let move: Move;
    try {
      move = board.move({ from: sourceSquare, to: targetSquare, promotion });
    } catch {
      return false;
    }
    const paused = pauseClock(clock, now);
    const moves = moveCount + 1;
    setClock(paused);
    setFen(move.after);
    setLastUci(uciOf(move));
    setMoveCount(moves);
    playFx(moveSound(move.san));
    if (board.isCheckmate()) void judge("mate", moves, leftMs);
    else if (board.isGameOver()) void judge("draw", moves, leftMs);
    else if (moves === SPRINT_MOVES) void judge("moves", moves, leftMs);
    else {
      setPhase("thinking");
      void reply(moves, paused, leftMs);
    }
    return true;
  }

  return {
    phase,
    position,
    index,
    fen,
    lastUci,
    moveCount,
    clock,
    results,
    begin: () => show(0),
    onPieceDrop,
    next: () => (index + 1 < positions.length ? show(index + 1) : setPhase("summary")),
  };
}
