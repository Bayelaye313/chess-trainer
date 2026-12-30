"use client";

/** Déroulé de « Que menace-t-il ? » : le coup calme, sa menace, puis la parade. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { uciOf } from "@/core/analysis/evaluate-move";
import { describeFaultReason, describeThreat, faultReason, replayLine, threatPosition } from "@/core/analysis/fault-reason";
import { moveSound } from "@/core/analysis/move-fx";
import { confirmsThreat, threatScore, type ThreatResult } from "@/core/training/find-threat";
import { SOUND_MAX_LOSS } from "@/core/training/quick-decision";
import { useEngine } from "@/client/engine/engine-context";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import type { MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { judgeMove, rememberAnalyses } from "@/client/features/training/judge-move";
import { recordThreatAnswer } from "@/server/actions/find-threat";
import type { ThreatPosition } from "@/server/queries/find-threat";

export type ThreatPhase =
  | "start"
  /** Le moteur confirme la position suivante. */
  | "preparing"
  /** Le coup calme se joue sous les yeux du joueur. */
  | "intro"
  /** Jouer pour l'adversaire le coup qu'il menace. */
  | "finding"
  /** Jouer la parade. */
  | "answering"
  | "checking"
  | "feedback"
  | "summary";

export interface Threat {
  uci: string;
  san: string;
  /** « Nxg4, qui gagne une dame ». */
  text: string;
}

/** Une position confirmée par le moteur. */
interface ReadyPosition {
  position: ThreatPosition;
  threatFen: string;
  /** `null` : le coup calme ne menace rien. */
  threat: Threat | null;
}

export interface ThreatAnswerResult extends Omit<ThreatResult, "parried"> {
  position: ThreatPosition;
  threat: Threat | null;
  /** Le coup proposé pour l'adversaire ; `null` : « rien de concret ». */
  guessSan: string | null;
  /** `null` : rien à parer, ou coup non vérifié. */
  parried: boolean | null;
  /** Le moteur n'a pas répondu : l'essai ne compte pas. */
  isUnverified: boolean;
  parade: { san: string; before: number; after: number; bestSan: string | null; bestUci: string | null; uci: string; replySan: string | null; why: string | null } | null;
}

const INTRO_DELAY_MS = 900;

export function useThreatSession({ positions, spares }: { positions: readonly ThreatPosition[]; spares: readonly ThreatPosition[] }) {
  const { engine } = useEngine();
  const analyse = useMemo(() => rememberAnalyses(engine), [engine]);
  const { playFx } = useMoveFx();
  const [phase, setPhase] = useState<ThreatPhase>("start");
  const [index, setIndex] = useState(0);
  const [current, setCurrent] = useState<ReadyPosition | null>(null);
  const [fen, setFen] = useState(positions[0].fenStart);
  const [guess, setGuess] = useState<{ san: string | null; found: boolean } | null>(null);
  const [results, setResults] = useState<ThreatAnswerResult[]>([]);
  const turnStartRef = useRef(0);
  const secondsRef = useRef(0);
  const sparesRef = useRef([...spares]);
  const readyRef = useRef(new Map<number, Promise<ReadyPosition | null>>());

  /** La position `at` si le moteur la confirme, sinon une remplaçante ; `null` : aucune ne convient. */
  const prepare = useCallback(
    (at: number): Promise<ReadyPosition | null> => {
      const known = readyRef.current.get(at);
      if (known) return known;
      const search = (async () => {
        for (let position: ThreatPosition | undefined = positions[at]; position; ) {
          const isThreat = position.threats.length > 0;
          const threatFen = threatPosition(position.fen);
          if (threatFen) {
            const [now, next] = await Promise.all([analyse(position.fen), analyse(threatFen)]);
            if (confirmsThreat(isThreat, threatFen, now, next)) {
              const [first] = replayLine(threatFen, next.pv);
              return { position, threatFen, threat: isThreat ? { uci: first.uci, san: first.san, text: describeThreat(threatFen, next.pv)! } : null };
            }
          }
          const spare = sparesRef.current.findIndex(({ threats }) => threats.length > 0 === isThreat);
          position = spare < 0 ? undefined : sparesRef.current.splice(spare, 1)[0];
        }
        return null;
      })();
      readyRef.current.set(at, search);
      // Un échec du moteur se retente.
      search.catch(() => readyRef.current.delete(at));
      return search;
    },
    [positions, analyse],
  );

  /** Passe à la première position confirmée à partir de `from`. */
  const show = useCallback(
    async (from: number) => {
      setPhase("preparing");
      for (let at = from; at < positions.length; at += 1) {
        const ready = await prepare(at).catch(() => null);
        if (!ready) continue;
        setIndex(at);
        setCurrent(ready);
        setFen(ready.position.fenStart);
        setGuess(null);
        secondsRef.current = 0;
        setPhase("intro");
        return;
      }
      setPhase("summary");
    },
    [positions, prepare],
  );

  useEffect(() => {
    if (phase !== "intro" || !current) return;
    const play = window.setTimeout(() => {
      setFen(current.position.fen);
      playFx(moveSound(current.position.quietSan));
    }, INTRO_DELAY_MS);
    const start = window.setTimeout(() => {
      // L'échiquier passe à l'adversaire : c'est son prochain coup qu'on cherche.
      setFen(current.threatFen);
      turnStartRef.current = Date.now();
      setPhase("finding");
    }, INTRO_DELAY_MS + SETUP_MOVE_ANIMATION_MS);
    return () => {
      window.clearTimeout(play);
      window.clearTimeout(start);
    };
  }, [phase, current, playFx]);

  // La suivante se prépare pendant que le joueur réfléchit.
  useEffect(() => {
    if (phase === "finding" && index + 1 < positions.length) prepare(index + 1).catch(() => {});
  }, [phase, index, positions, prepare]);

  const stopClock = () => {
    secondsRef.current += (Date.now() - turnStartRef.current) / 1000;
  };

  function settle({ position, threat }: ReadyPosition, answer: Pick<ThreatAnswerResult, "found" | "guessSan" | "parried" | "parade"> & { isUnverified?: boolean }) {
    const result: ThreatAnswerResult = { position, threat, isThreat: threat !== null, isUnverified: false, ...answer };
    setResults((all) => [...all, result]);
    setPhase("feedback");
    if (result.isUnverified) return;
    const score = threatScore(result);
    if (score === 1) playFx("excellent");
    // L'exercice continue même si l'enregistrement échoue.
    recordThreatAnswer({ gameId: position.gameId, ply: position.ply, score, seconds: secondsRef.current }).catch(() => {});
  }

  function decide(ready: ReadyPosition, san: string | null, found: boolean) {
    setFen(ready.position.fen);
    setGuess({ san, found });
    if (!ready.threat) return settle(ready, { found, guessSan: san, parried: null, parade: null });
    turnStartRef.current = Date.now();
    setPhase("answering");
  }

  function tryMove({ sourceSquare, targetSquare, promotion }: MoveInputArgs): Move | null {
    if (!targetSquare) return null;
    try {
      return new Chess(fen).move({ from: sourceSquare, to: targetSquare, promotion });
    } catch {
      return null;
    }
  }

  function onPieceDrop(args: MoveInputArgs): boolean {
    if (!current || (phase !== "finding" && phase !== "answering")) return false;
    const move = tryMove(args);
    if (!move) return false;
    stopClock();
    const uci = uciOf(move);
    setFen(move.after);
    playFx(moveSound(move.san));
    const { position, threat, threatFen } = current;

    if (phase === "finding") {
      if (!threat) decide(current, move.san, false);
      else if (uci === threat.uci || position.threats.some((one) => one.uci === uci)) decide(current, move.san, true);
      else {
        setPhase("checking");
        // Un autre coup presque aussi fort est une vraie menace aussi.
        judgeMove(analyse, move, threatFen.split(" ")[1] === "w" ? "w" : "b").then(
          ({ before, after }) => decide(current, move.san, before - after <= SOUND_MAX_LOSS),
          () => decide(current, move.san, false),
        );
      }
      return true;
    }

    setPhase("checking");
    const { found, san: guessSan } = guess!;
    judgeMove(analyse, move, position.playerColor)
      .then(async ({ before, after, bestSan, bestUci, reply }) => {
        const parried = before - after <= SOUND_MAX_LOSS;
        // Déjà cherchées pour juger le coup.
        const [best, refutation] = parried || !reply ? [] : await Promise.all([analyse(position.fen), analyse(move.after)]);
        const why = best && refutation ? describeFaultReason(faultReason({ fen: position.fen, playedUci: uci, refutation: refutation.pv, best: best.pv, before, after })) : null;
        return { parried, parade: { san: move.san, uci, before, after, bestSan, bestUci, replySan: reply?.san ?? null, why } };
      })
      .then(
        ({ parried, parade }) => {
          // La correction se lit sur la position où la parade existait.
          if (!parried) setFen(position.fen);
          settle(current, { found, guessSan, parried, parade });
        },
        () => {
          setFen(position.fen);
          settle(current, { found, guessSan, parried: null, parade: null, isUnverified: true });
        },
      );
    return true;
  }

  return {
    phase,
    current,
    index,
    fen,
    guess,
    results,
    begin: () => void show(0),
    onPieceDrop,
    /** « Rien de concret ». */
    sayNothing: () => {
      if (phase !== "finding" || !current) return;
      stopClock();
      decide(current, null, current.threat === null);
    },
    next: () => void show(index + 1),
  };
}
