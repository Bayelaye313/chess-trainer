"use client";

/** Déroulé du débrief : le coup adverse, deux essais, correction. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { uciOf } from "@/core/analysis/evaluate-move";
import { describeThreat, faultReason, isQuiet, replayLine, threatPosition, type FaultReason } from "@/core/analysis/fault-reason";
import { moveSound } from "@/core/analysis/move-fx";
import { DEBRIEF_TRIES, type DebriefOutcome } from "@/core/training/debrief";
import { SOUND_MAX_LOSS } from "@/core/training/quick-decision";
import { useEngine } from "@/client/engine/engine-context";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import type { MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { judgeMove, rememberAnalyses } from "@/client/features/training/judge-move";
import { recordDebriefAnswer } from "@/server/actions/debrief";
import type { DebriefPosition } from "@/server/queries/debrief";

export type DebriefPhase =
  | "start"
  /** Le coup adverse se joue sous les yeux du joueur. */
  | "intro"
  | "playing"
  | "checking"
  | "feedback"
  | "summary";

export interface DebriefTry {
  uci: string;
  san: string;
  /** Chances de gain avant et après, et la réponse qui punit. */
  before: number;
  after: number;
  replySan: string | null;
  /** Ce que cet essai coûte ; `null` : pas de suite à lire. */
  reason: FaultReason | null;
}

/** Ce que coûte le coup de la partie ; `null` : il l'a finie, il n'y a pas de suite à lire. */
export function reasonOf({ fen, lead, uci, refutation, bestLine, before, after }: DebriefPosition): FaultReason | null {
  return refutation.length === 0 ? null : faultReason({ fen, lead: lead ?? undefined, playedUci: uci, refutation, best: bestLine, before, after });
}

/** Ce que menace la réponse calme au coup de la partie. */
export interface DebriefThreat {
  replySan: string;
  /** `null` : ni mat ni matériel ; `undefined` : le moteur cherche encore. */
  text: string | null | undefined;
}

/** La réponse calme et la position où l'adversaire rejouerait ; `null` : la réponse parle d'elle-même. */
function quietReply({ fen, uci, refutation }: DebriefPosition): { san: string; threatFen: string } | null {
  const [, reply] = replayLine(fen, [uci, ...refutation]);
  const threatFen = reply && isQuiet(reply.san) ? threatPosition(reply.fen) : null;
  return threatFen ? { san: reply.san, threatFen } : null;
}

export interface DebriefResult {
  position: DebriefPosition;
  /** `null` : le moteur n'a pas pu juger, l'essai ne compte pas. */
  outcome: DebriefOutcome | null;
  /** Les essais ratés. */
  failed: DebriefTry[];
  /** Le bon coup trouvé, s'il n'est pas celui du moteur. */
  otherSan: string | null;
}

const INTRO_DELAY_MS = 900;

export function useDebriefSession(positions: readonly DebriefPosition[]) {
  const { engine } = useEngine();
  const analyse = useMemo(() => rememberAnalyses(engine), [engine]);
  const { playFx } = useMoveFx();
  const [phase, setPhase] = useState<DebriefPhase>("start");
  const [index, setIndex] = useState(0);
  const [fen, setFen] = useState(positions[0].fenStart);
  const [failed, setFailed] = useState<DebriefTry[]>([]);
  const [results, setResults] = useState<DebriefResult[]>([]);
  const [threat, setThreat] = useState<DebriefThreat | null>(null);
  const turnStartRef = useRef(0);
  const secondsRef = useRef(0);
  const firstUciRef = useRef<string | null>(null);
  const position = positions[index];

  const show = useCallback(
    (next: number) => {
      setIndex(next);
      setFen(positions[next].fenStart);
      setFailed([]);
      setThreat(null);
      secondsRef.current = 0;
      firstUciRef.current = null;
      setPhase("intro");
    },
    [positions],
  );

  const giveTurn = () => {
    turnStartRef.current = Date.now();
    setPhase("playing");
  };

  useEffect(() => {
    if (phase !== "intro") return;
    const play = window.setTimeout(() => {
      setFen(position.fen);
      if (position.previousSan) playFx(moveSound(position.previousSan));
    }, INTRO_DELAY_MS);
    const start = window.setTimeout(giveTurn, INTRO_DELAY_MS + SETUP_MOVE_ANIMATION_MS);
    return () => {
      window.clearTimeout(play);
      window.clearTimeout(start);
    };
  }, [phase, position, playFx]);

  // Prêt à juger dès que le joueur aura choisi son coup.
  useEffect(() => {
    if (phase !== "playing") return;
    analyse(position.fen).catch(() => {});
    // Puis l'explication, prête elle aussi quand la correction s'affiche.
    const reply = quietReply(position);
    if (reply) analyse(reply.threatFen).catch(() => {});
  }, [phase, position, analyse]);

  // Une réponse calme ne dit pas pourquoi elle punit : on cherche ce que l'adversaire ferait s'il rejouait.
  useEffect(() => {
    if (phase !== "feedback") return;
    const reply = quietReply(position);
    if (!reply) return;
    const { san: replySan, threatFen } = reply;
    let ignore = false;
    const show = (next: DebriefThreat | null) => {
      if (!ignore) setThreat(next);
    };
    const waiting = window.setTimeout(() => show({ replySan, text: undefined }), 150);
    analyse(threatFen)
      .then(
        ({ pv }) => show({ replySan, text: describeThreat(threatFen, pv) }),
        // Sans moteur, l'explication reste, sans la menace.
        () => show(null),
      )
      .finally(() => window.clearTimeout(waiting));
    return () => {
      ignore = true;
      window.clearTimeout(waiting);
    };
  }, [phase, position, analyse]);

  function settle(outcome: DebriefOutcome | null, tries: DebriefTry[], otherSan: string | null = null) {
    setResults((all) => [...all, { position, outcome, failed: tries, otherSan }]);
    // La correction se lit sur la position où le bon coup existait.
    if (outcome !== "found" && outcome !== "second") setFen(position.fen);
    else playFx("excellent");
    setPhase("feedback");
    if (outcome === null) return;
    // L'exercice continue même si l'enregistrement échoue.
    recordDebriefAnswer({ gameId: position.gameId, ply: position.ply, outcome, playedUci: firstUciRef.current ?? position.uci, seconds: secondsRef.current }).catch(() => {});
  }

  function onPieceDrop({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean {
    if (phase !== "playing" || !targetSquare) return false;
    let move: Move;
    try {
      move = new Chess(position.fen).move({ from: sourceSquare, to: targetSquare, promotion });
    } catch {
      return false;
    }
    const uci = uciOf(move);
    secondsRef.current += (Date.now() - turnStartRef.current) / 1000;
    firstUciRef.current ??= uci;
    setFen(move.after);
    playFx(moveSound(move.san));

    const succeed = () => settle(failed.length === 0 ? "found" : "second", failed, uci === position.bestUci ? null : move.san);
    const fail = (attempt: Omit<DebriefTry, "uci" | "san">) => {
      const tries = [...failed, { uci, san: move.san, ...attempt }];
      if (tries.length === DEBRIEF_TRIES) return settle("missed", tries);
      setFailed(tries);
      setFen(position.fen);
      giveTurn();
    };

    if (uci === position.bestUci) {
      succeed();
      return true;
    }
    // Le coup de la partie est déjà jugé par l'analyse.
    if (uci === position.uci) {
      fail({ before: position.before, after: position.after, replySan: position.replySan, reason: reasonOf(position) });
      return true;
    }
    setPhase("checking");
    judgeMove(analyse, move, position.playerColor)
      .then(async (verdict) => {
        if (verdict.before - verdict.after <= SOUND_MAX_LOSS || !verdict.reply) return { ...verdict, reason: null };
        // Déjà cherchées pour juger le coup.
        const [best, refutation] = await Promise.all([analyse(position.fen), analyse(move.after)]);
        return { ...verdict, reason: faultReason({ fen: position.fen, lead: position.lead ?? undefined, playedUci: uci, refutation: refutation.pv, best: best.pv, before: verdict.before, after: verdict.after }) };
      })
      .then(
      ({ before, after, reply, reason }) => {
        if (before - after <= SOUND_MAX_LOSS) succeed();
        else fail({ before, after, replySan: reply?.san ?? null, reason });
      },
      () => settle(null, failed),
    );
    return true;
  }

  return {
    phase,
    position,
    index,
    fen,
    failed,
    results,
    threat,
    begin: () => show(0),
    onPieceDrop,
    /** Abandonner la recherche : la position compte comme ratée. */
    reveal: () => {
      secondsRef.current += (Date.now() - turnStartRef.current) / 1000;
      settle("missed", failed);
    },
    next: () => (index + 1 < positions.length ? show(index + 1) : setPhase("summary")),
  };
}
