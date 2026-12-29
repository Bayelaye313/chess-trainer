"use client";

/** Déroulé d'une série « Limite la casse » : la faute et sa réponse, trois coups contre le moteur, correction. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { evaluateMove, moveInputFromUci, uciOf } from "@/core/analysis/evaluate-move";
import type { PositionEvaluation } from "@/core/analysis/types";
import { moveSound } from "@/core/analysis/move-fx";
import { HOLD_MOVES, judgeHold } from "@/core/training/limit-damage";
import { useEngine } from "@/client/engine/engine-context";
import type { ChessEngine } from "@/client/engine/types";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import type { MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { recordHoldAnswer } from "@/server/actions/limit-damage";
import type { HoldPosition } from "@/server/queries/limit-damage";

export type HoldPhase =
  | "start"
  /** La réponse adverse se joue sous les yeux du joueur. */
  | "intro"
  | "playing"
  /** Le moteur juge le coup, puis répond. */
  | "thinking"
  | "feedback"
  | "summary";

/** Le coup qui a arrêté l'essai. */
export interface HoldMistake {
  /** Position avant ce coup. */
  fen: string;
  uci: string;
  san: string;
  before: number;
  after: number;
  bestUci: string | null;
  bestSan: string | null;
  replySan: string | null;
}

export interface HoldResult {
  position: HoldPosition;
  /** Coups tenus ; `null` : le moteur n'a pas pu juger, l'essai ne compte pas. */
  held: number | null;
  mistake: HoldMistake | null;
  /** Chances de gain au départ, puis après le dernier coup. */
  chances: { start: number; end: number } | null;
}

/** Le temps de voir la faute avant la réponse. */
const INTRO_DELAY_MS = 900;
/** Plafonné en temps : l'attente reste courte, même sur un téléphone lent. */
const LIMIT = { depth: 16, movetimeMs: 1200 };

type Analyse = (fen: string) => Promise<PositionEvaluation>;

/** Chaque position n'est cherchée qu'une fois : la sienne pendant que le joueur réfléchit, la suivante pour juger ET répondre. */
function rememberAnalyses(engine: ChessEngine | null): Analyse {
  const known = new Map<string, Promise<PositionEvaluation>>();
  return (fen) => {
    const found = known.get(fen);
    if (found) return found;
    const search = engine ? engine.configure({}).then(() => engine.analyse(fen, LIMIT)) : Promise.reject(new Error("Moteur indisponible."));
    known.set(fen, search);
    // Un échec se retente au coup joué.
    search.catch(() => known.delete(fen));
    return search;
  };
}

async function judge(analyse: Analyse, move: Move, playerColor: "w" | "b") {
  const evaluated = await evaluateMove({ analyse }, move.before, uciOf(move), LIMIT);
  const verdict = judgeHold(evaluated, playerColor);
  if (!verdict) throw new Error("Position non évaluée.");
  // La meilleure réponse : elle punit la faute, ou continue la partie.
  const replyUci = new Chess(move.after).isGameOver() ? null : (await analyse(move.after)).bestMoveUci;
  return { ...verdict, bestUci: evaluated.bestUci, bestSan: evaluated.bestSan, reply: replyUci ? new Chess(move.after).move(moveInputFromUci(replyUci)) : null };
}

export function useHoldSession(positions: readonly HoldPosition[]) {
  const { engine } = useEngine();
  const analyse = useMemo(() => rememberAnalyses(engine), [engine]);
  const { playFx } = useMoveFx();
  const [phase, setPhase] = useState<HoldPhase>("start");
  const [index, setIndex] = useState(0);
  const [fen, setFen] = useState(positions[0].fenStart);
  const [lastUci, setLastUci] = useState(positions[0].mistakeUci);
  const [held, setHeld] = useState(0);
  const [results, setResults] = useState<HoldResult[]>([]);
  const turnStartRef = useRef(0);
  const secondsRef = useRef(0);
  const startChancesRef = useRef<number | null>(null);
  const position = positions[index];

  const show = useCallback(
    (next: number) => {
      setIndex(next);
      setFen(positions[next].fenStart);
      setLastUci(positions[next].mistakeUci);
      setHeld(0);
      secondsRef.current = 0;
      startChancesRef.current = null;
      setPhase("intro");
    },
    [positions],
  );

  useEffect(() => {
    if (phase !== "intro") return;
    const play = window.setTimeout(() => {
      setFen(position.fen);
      setLastUci(position.replyUci);
      playFx(moveSound(position.replySan));
    }, INTRO_DELAY_MS);
    const start = window.setTimeout(() => {
      turnStartRef.current = Date.now();
      setPhase("playing");
    }, INTRO_DELAY_MS + SETUP_MOVE_ANIMATION_MS);
    return () => {
      window.clearTimeout(play);
      window.clearTimeout(start);
    };
  }, [phase, position, playFx]);

  // Prêt à juger dès que le joueur aura choisi son coup.
  useEffect(() => {
    if (phase === "playing") analyse(fen).catch(() => {});
  }, [phase, fen, analyse]);

  function settle(result: Omit<HoldResult, "position">) {
    setResults((all) => [...all, { position, ...result }]);
    if (result.mistake) {
      // La correction se lit sur la position où le bon coup existait.
      setFen(result.mistake.fen);
      setLastUci("");
    }
    setPhase("feedback");
    if (result.held === null) return;
    if (result.held === HOLD_MOVES) playFx("excellent");
    // L'exercice continue même si l'enregistrement échoue.
    recordHoldAnswer({ gameId: position.gameId, ply: position.ply, held: result.held, seconds: secondsRef.current }).catch(() => {});
  }

  function onPieceDrop({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean {
    if (phase !== "playing" || !targetSquare) return false;
    let move: Move;
    try {
      move = new Chess(fen).move({ from: sourceSquare, to: targetSquare, promotion });
    } catch {
      return false;
    }
    secondsRef.current += (Date.now() - turnStartRef.current) / 1000;
    setFen(move.after);
    setLastUci(uciOf(move));
    playFx(moveSound(move.san));
    setPhase("thinking");

    judge(analyse, move, position.playerColor).then(
      ({ before, after, isFault, bestUci, bestSan, reply }) => {
        startChancesRef.current ??= before;
        const chances = { start: startChancesRef.current, end: after };
        if (isFault) {
          settle({ held, chances, mistake: { fen: move.before, uci: uciOf(move), san: move.san, before, after, bestUci, bestSan, replySan: reply?.san ?? null } });
          return;
        }
        const count = held + 1;
        setHeld(count);
        if (count === HOLD_MOVES || !reply) return settle({ held: HOLD_MOVES, chances, mistake: null });
        setFen(reply.after);
        setLastUci(uciOf(reply));
        playFx(moveSound(reply.san));
        // Mat ou nulle sur sa réponse : la partie s'arrête sans nouvelle faute.
        if (new Chess(reply.after).isGameOver()) return settle({ held: HOLD_MOVES, chances, mistake: null });
        turnStartRef.current = Date.now();
        setPhase("playing");
      },
      () => settle({ held: null, chances: null, mistake: null }),
    );
    return true;
  }

  return {
    phase,
    position,
    index,
    fen,
    lastUci,
    held,
    results,
    begin: () => show(0),
    onPieceDrop,
    next: () => (index + 1 < positions.length ? show(index + 1) : setPhase("summary")),
  };
}
