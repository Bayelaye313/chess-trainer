"use client";

/** Une partie d'entraînement dans UNE ouverture : l'adversaire suit la ligne choisie, puis joue comme un joueur de club. */
import { useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import type { MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { useEngine } from "@/client/engine/engine-context";
import { playHumanMove } from "@/client/engine/play-human-move";
import type { ChessEngine } from "@/client/engine/types";
import { uciOf } from "@/core/analysis/evaluate-move";
import { getBotProfile } from "@/core/chess/bot-profiles";
import { locateInOpening, type OpeningBook } from "@/core/engine/opening-replies";
import { BookOpponentPolicy } from "@/core/engine/opponent-policy";
import { finishSparringSession, recordSparringMove, startSparringSession } from "@/server/actions/sparring";

export interface SparringLine extends OpeningBook {
  key: string;
  label: string;
}

export type SparringResult = "win" | "loss" | "draw";

interface Game {
  /** Figée au départ : changer de chapitre dans le drill ne change pas la partie en cours. */
  line: SparringLine;
  sessionId: string;
  moves: readonly string[];
}

/** Le coup du joueur qui a quitté l'ouverture. */
export interface OpeningExit {
  san: string;
  /** Ce que la ligne attendait. */
  expectedSan: string;
  /** Coups joués avant lui. */
  ply: number;
}

const REPLY_DELAY_MS = 500;
const OPPONENT = getBotProfile("club");
const policy = new BookOpponentPolicy({ temperature: 0.35, deviationRate: 0.5 });

function boardAfter(moves: readonly string[]): Chess {
  const board = new Chess();
  for (const uci of moves) board.move(uci);
  return board;
}

/** Hors de la ligne : un joueur humain de club, ou Stockfish bridé si son réseau manque. */
async function playFreely(engine: ChessEngine, fen: string): Promise<string | null> {
  if (OPPONENT.human) {
    await engine.configure({});
    const uci = await playHumanMove(engine, fen, OPPONENT.human).catch(() => null);
    if (uci) return uci;
  }
  await engine.configure({ elo: OPPONENT.elo ?? undefined });
  return engine.play(fen, { movetimeMs: REPLY_DELAY_MS });
}

/** Le premier coup du joueur absent de l'ouverture, s'il en reste une à suivre. */
function findExit(book: OpeningBook, moves: readonly string[], playerColor: "w" | "b"): OpeningExit | null {
  // Une fois la ligne finie, chacun joue ce qu'il veut.
  for (let ply = playerColor === "w" ? 0 : 1; ply < Math.min(moves.length, book.line.length); ply += 2) {
    const { where, replies } = locateInOpening(book, moves.slice(0, ply));
    if (where === "out" || replies.length === 0) return null;
    if (locateInOpening(book, moves.slice(0, ply + 1)).where !== "out") continue;
    const expected = replies.toSorted((a, b) => b.games - a.games)[0].uci;
    return { san: boardAfter(moves.slice(0, ply)).move(moves[ply]).san, expectedSan: boardAfter(moves.slice(0, ply)).move(expected).san, ply };
  }
  return null;
}

export function useOpeningSparring({ openingId, playerColor, bias }: { openingId: string; playerColor: "w" | "b"; bias: Readonly<Record<string, number>> }) {
  const { engine } = useEngine();
  const [game, setGame] = useState<Game | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  /** L'adversaire n'a pas pu répondre ; augmenter `attempt` le fait réessayer. */
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const biasRef = useRef(bias);
  useEffect(() => {
    biasRef.current = bias;
  }, [bias]);

  const board = useMemo(() => boardAfter(game?.moves ?? []), [game?.moves]);
  const exit = useMemo(() => (game ? findExit(game.line, game.moves, playerColor) : null), [game, playerColor]);
  const place = useMemo(() => (game ? locateInOpening(game.line, game.moves) : null), [game]);
  const result: SparringResult | null = !board.isGameOver() ? null : !board.isCheckmate() ? "draw" : board.turn() === playerColor ? "loss" : "win";
  const isOpponentTurn = game !== null && result === null && board.turn() !== playerColor;

  /** `uci` joué après `current` : enregistré, et la partie close si c'est le dernier coup. */
  function play(current: Game, uci: string) {
    const before = boardAfter(current.moves);
    const fenBefore = before.fen();
    const byPlayer = before.turn() === playerColor;
    before.move(uci);
    const moves = [...current.moves, uci];
    setGame({ ...current, moves });
    // La partie continue même si l'enregistrement échoue.
    const saved = recordSparringMove({ sessionId: current.sessionId, ply: moves.length, fenBefore, uci, byPlayer }).catch(() => {});
    if (!before.isGameOver()) return;
    const outcome = !before.isCheckmate() ? "draw" : byPlayer ? "win" : "loss";
    void saved.then(() => finishSparringSession({ sessionId: current.sessionId, result: outcome, theoryExitPly: exitPly(current.line, moves) })).catch(() => {});
  }

  const playRef = useRef(play);
  useEffect(() => {
    playRef.current = play;
  });

  useEffect(() => {
    if (!game || !isOpponentTurn) return;
    let ignore = false;
    const fen = boardAfter(game.moves).fen();
    const { replies } = locateInOpening(game.line, game.moves);
    const timer = window.setTimeout(async () => {
      const inOpening = policy.choose(replies.map((reply) => ({ ...reply, userBias: biasRef.current[reply.uci] })));
      const uci = inOpening ?? (engine && !ignore ? await playFreely(engine, fen).catch(() => null) : null);
      if (ignore) return;
      if (uci) playRef.current(game, uci);
      // Le moteur charge encore : l'effet repart dès qu'il est prêt.
      else if (engine) setFailed(true);
    }, REPLY_DELAY_MS);
    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [game, isOpponentTurn, engine, attempt]);

  function close() {
    if (game && !result) void finishSparringSession({ sessionId: game.sessionId, result: "aborted", theoryExitPly: exitPly(game.line, game.moves) }).catch(() => {});
    setFailed(false);
    setGame(null);
  }

  return {
    game,
    fen: board.fen(),
    history: board.history(),
    lastMove: game?.moves.at(-1) ?? null,
    place,
    exit,
    result,
    isStarting,
    isOpponentTurn,
    failed,
    canPlay: game !== null && result === null && !isOpponentTurn,
    start: async (line: SparringLine) => {
      close();
      setIsStarting(true);
      try {
        setGame({ line, sessionId: await startSparringSession({ openingId, variationKey: line.key, policy: "book", targetElo: OPPONENT.nominalElo }), moves: [] });
      } finally {
        setIsStarting(false);
      }
    },
    stop: close,
    retry: () => {
      setFailed(false);
      setAttempt((value) => value + 1);
    },
    /** Revient juste avant le coup qui a quitté l'ouverture. */
    takeBack: () => {
      if (!game || !exit || result) return;
      engine?.stop();
      setFailed(false);
      setGame({ ...game, moves: game.moves.slice(0, exit.ply) });
    },
    onPieceDrop: ({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean => {
      if (!game || !targetSquare || result || isOpponentTurn) return false;
      try {
        play(game, uciOf(boardAfter(game.moves).move({ from: sourceSquare, to: targetSquare, promotion })));
        return true;
      } catch {
        return false;
      }
    },
  };
}

/** Premier demi-coup absent de l'ouverture. */
function exitPly(book: OpeningBook, moves: readonly string[]): number | undefined {
  const index = moves.findIndex((_, ply) => locateInOpening(book, moves.slice(0, ply + 1)).where === "out");
  return index < 0 ? undefined : index + 1;
}
