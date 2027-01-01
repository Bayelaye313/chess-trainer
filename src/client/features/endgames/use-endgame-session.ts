"use client";

/** Une finale jouée jusqu'au mat contre le moteur ; arrêtée dès que le gain s'échappe, puis reprise juste avant. */
import { useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { moveInputFromUci, uciOf } from "@/core/analysis/evaluate-move";
import { moveSound } from "@/core/analysis/move-fx";
import { punchClock, remainingMs, runClock, type ClockState } from "@/core/chess/clock";
import { endgameKind, missedGesture, type EndgameGesture, type EndgameKind } from "@/core/training/endgame-method";
import { MIN_CLOCK_MS, readEscape, type EscapeReason } from "@/core/training/winning-endgame";
import { useEngine } from "@/client/engine/engine-context";
import type { MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { judgeMove, rememberAnalyses } from "@/client/features/training/judge-move";
import { recordEndgameAnswer } from "@/server/actions/winning-endgames";
import type { EndgamePosition } from "@/server/queries/winning-endgames";

export type EndgamePhase =
  | "ready"
  | "playing"
  /** Le moteur juge le coup, puis répond. */
  | "thinking"
  | "escaped"
  | "won"
  /** Le moteur n'a pas répondu : le coup est à rejouer. */
  | "failed";

export interface Escape {
  reason: EscapeReason;
  /** Le coup en cause ; `null` quand le temps est tombé. */
  move: { uci: string; san: string; bestUci: string | null; bestSan: string | null; replySan: string | null; kind: EndgameKind; gesture: EndgameGesture | null } | null;
  chances: { before: number; after: number } | null;
}

/** Rejoue tout depuis la reprise : la répétition ne se voit qu'avec l'historique. */
function boardAfter(fen: string, line: readonly string[]): Chess {
  const board = new Chess(fen);
  for (const uci of line) board.move(moveInputFromUci(uci));
  return board;
}

export function useEndgameSession(position: EndgamePosition, onRecorded: () => void) {
  const { engine } = useEngine();
  const analyse = useMemo(() => rememberAnalyses(engine), [engine]);
  const { playFx } = useMoveFx();
  const [phase, setPhase] = useState<EndgamePhase>("ready");
  /** Coups joués depuis la reprise, réponses comprises. */
  const [line, setLine] = useState<string[]>([]);
  const [escape, setEscape] = useState<Escape | null>(null);
  const [escapes, setEscapes] = useState(0);
  const [clock, setClock] = useState<ClockState | null>(null);
  const [isTimed, setIsTimed] = useState(false);
  const turnRef = useRef({ startedAt: 0, clock: null as ClockState | null });
  const secondsRef = useRef(0);
  // Une réponse du moteur arrivée après un nouveau départ ne compte plus.
  const runRef = useRef(0);
  const { fen: startFen, playerColor } = position;
  const fen = useMemo(() => boardAfter(startFen, line).fen(), [startFen, line]);

  useEffect(() => () => void (runRef.current += 1), []);

  // Prêt à juger dès que le joueur aura choisi son coup.
  useEffect(() => {
    if (phase === "playing") analyse(fen).catch(() => {});
  }, [phase, fen, analyse]);

  function startTurn(nextClock: ClockState | null) {
    const now = Date.now();
    const running = nextClock && runClock(nextClock, playerColor, now);
    turnRef.current = { startedAt: now, clock: running };
    setClock(running);
    setPhase("playing");
  }

  /** Seul le premier passage compte : la suite, après une reprise, est de l'entraînement. */
  function record(isWon: boolean) {
    if (escapes > 0) return;
    recordEndgameAnswer({ gameId: position.gameId, ply: position.ply, isTimed, isWon, seconds: secondsRef.current }).then(onRecorded, () => {});
  }

  function lose(result: Escape) {
    record(false);
    setEscapes((count) => count + 1);
    setEscape(result);
    setPhase("escaped");
  }

  function begin(withClock: boolean) {
    runRef.current += 1;
    secondsRef.current = 0;
    setIsTimed(withClock);
    setLine([]);
    setEscape(null);
    setEscapes(0);
    const { clockMs, incrementMs } = position;
    startTurn(withClock && clockMs !== null ? { w: clockMs, b: clockMs, incrementMs, running: null, since: 0 } : null);
  }

  /** Reprend juste avant le coup en cause, ou depuis le début si le temps est tombé. */
  function resume() {
    runRef.current += 1;
    const isFlag = escape?.reason === "time";
    setEscape(null);
    if (isFlag) setLine([]);
    const saved = turnRef.current.clock;
    if (!saved) return startTurn(null);
    const left = isFlag ? position.clockMs! : Math.max(MIN_CLOCK_MS, saved[playerColor]);
    startTurn({ ...saved, [playerColor]: left, running: null });
  }

  const loseRef = useRef(lose);
  useEffect(() => {
    loseRef.current = lose;
  });
  useEffect(() => {
    if (phase !== "playing" || !clock) return;
    const timer = window.setTimeout(() => {
      secondsRef.current += (Date.now() - turnRef.current.startedAt) / 1000;
      setClock({ ...clock, [playerColor]: 0, running: null });
      loseRef.current({ reason: "time", move: null, chances: null });
    }, remainingMs(clock, playerColor, Date.now()));
    return () => window.clearTimeout(timer);
  }, [phase, clock, playerColor]);

  function onPieceDrop({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean {
    if (phase !== "playing" || !targetSquare) return false;
    const board = boardAfter(startFen, line);
    let move: Move;
    try {
      move = board.move({ from: sourceSquare, to: targetSquare, promotion });
    } catch {
      return false;
    }
    const now = Date.now();
    secondsRef.current += (now - turnRef.current.startedAt) / 1000;
    const stopped = clock && punchClock(clock, playerColor, now);
    setClock(stopped);
    const played = [...line, uciOf(move)];
    setLine(played);
    playFx(moveSound(move.san));
    if (board.isCheckmate()) {
      record(true);
      setPhase("won");
      playFx("excellent");
      return true;
    }
    setPhase("thinking");
    runRef.current += 1;
    const run = runRef.current;

    judgeMove(analyse, move, playerColor).then(
      ({ before, after, bestUci, bestSan, reply }) => {
        if (runRef.current !== run) return;
        let reason = readEscape(board, after);
        if (!reason && reply) {
          board.move(reply.san);
          reason = readEscape(board, after);
        }
        if (reason) {
          // La correction se lit sur la position où le bon coup existait.
          setLine(line);
          const isBest = bestUci === uciOf(move);
          const gesture = reason === "worse" ? missedGesture({ fen: move.before, playedUci: uciOf(move), bestUci, replyUci: reply && uciOf(reply) }) : null;
          lose({
            reason,
            move: { uci: uciOf(move), san: move.san, bestUci: isBest ? null : bestUci, bestSan: isBest ? null : bestSan, replySan: reply?.san ?? null, kind: endgameKind(move.before), gesture },
            chances: { before, after },
          });
          return;
        }
        if (!reply) return setPhase("failed");
        setLine([...played, uciOf(reply)]);
        playFx(moveSound(reply.san));
        startTurn(stopped);
      },
      () => {
        if (runRef.current !== run) return;
        setLine(line);
        setPhase("failed");
      },
    );
    return true;
  }

  return { phase, fen, line, escape, escapes, clock, isTimed, moveCount: Math.ceil(line.length / 2), begin, resume, onPieceDrop };
}
