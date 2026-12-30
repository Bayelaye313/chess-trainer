"use client";

/** La position gagnante de la séance, jouée contre le coach : trouver le coup ne suffit pas, il faut ensuite gagner. */
import { useCallback, useEffect, useRef, useState } from "react";
import { Chess, type Move } from "chess.js";
import { ArrowRight, Loader2, RotateCcw, Undo2 } from "lucide-react";
import { useEngine } from "@/client/engine/engine-context";
import { ESPORT_BOARD_OPTIONS, lastMoveSquareStyles } from "@/client/features/board/board-theme";
import { OPPONENT_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { PlayableChessboard, type MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { Button } from "@/components/ui/button";
import { moveSound } from "@/core/analysis/move-fx";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { narrateMove } from "@/core/programme/coach-narration";
import type { PlayOut } from "@/core/programme/guidance";
import { CoachSays, CoachStage } from "./coach-stage";

/** Coups à tenir : assez pour devoir trouver un plan, assez peu pour rester une étape. */
const MOVES_TO_HOLD = 8;
const DEPTH = 13;
/** Sur un appareil lent, le coach répond quand même. */
const MAX_THINK_MS = 3000;
/** Le temps de voir la position avant le premier coup du coach. */
const FIRST_MOVE_DELAY_MS = 600;
/** Chances de gain sous lesquelles l'avantage est perdu ; moins strict si la position de départ est moins nette. */
const HOLD_WIN = 70;
const MAX_DROP = 15;

const uciInput = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined });

interface Turn {
  fen: string;
  last: { from: string; to: string; san: string } | null;
}

type Status =
  | { id: "coach" }
  | { id: "yours" }
  /** Le coup joué a laissé filer l'avantage. */
  | { id: "slipped"; san: string; before: Turn; reply: string }
  | { id: "held"; isMate: boolean }
  | { id: "drawn"; before: Turn }
  | { id: "error" };

export function PlayOutStep({ position, onDone }: { position: PlayOut; onDone: () => void }) {
  const [attempt, setAttempt] = useState(0);
  return <Game key={attempt} position={position} onRestart={() => setAttempt(attempt + 1)} onDone={onDone} />;
}

function Game({ position: { fen: start, playerColor }, onRestart, onDone }: { position: PlayOut; onRestart: () => void; onDone: () => void }) {
  const { engine, status: engineStatus } = useEngine();
  const { playFx } = useMoveFx();
  const [turn, setTurn] = useState<Turn>({ fen: start, last: null });
  const [status, setStatus] = useState<Status>({ id: "coach" });
  const [held, setHeld] = useState(0);
  const threshold = useRef(HOLD_WIN);
  const isMounted = useRef(true);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const show = useCallback(
    (move: Move) => {
      playFx(moveSound(move.san));
      setTurn({ fen: move.after, last: { from: move.from, to: move.to, san: move.san } });
    },
    [playFx],
  );

  /** Juge la position, puis répond. `played` : le coup de l'élève qui vient d'y mener. */
  const answer = useCallback(
    async (fen: string, played: { san: string; before: Turn; count: number } | null) => {
      if (!engine) return;
      try {
        await engine.configure({});
        const { cp, mate, bestMoveUci } = await engine.analyse(fen, { depth: DEPTH, movetimeMs: MAX_THINK_MS });
        if (!isMounted.current) return;
        if (!bestMoveUci) throw new Error("Aucun coup");
        const win = winPercentFromWhitePov(cp, mate, playerColor === "w");
        if (!played) threshold.current = Math.min(HOLD_WIN, win - MAX_DROP);
        else if (win < threshold.current) return setStatus({ id: "slipped", san: played.san, before: played.before, reply: narrateMove(fen, bestMoveUci, false) });
        if (played) setHeld(played.count);
        if (played && played.count >= MOVES_TO_HOLD) {
          playFx("excellent");
          return setStatus({ id: "held", isMate: false });
        }
        const reply = new Chess(fen).move(uciInput(bestMoveUci));
        show(reply);
        // Une réponse qui annule la partie : l'avantage n'a pas été gardé jusqu'au bout.
        if (new Chess(reply.after).isGameOver() && played) setStatus({ id: "drawn", before: played.before });
        else setStatus({ id: "yours" });
      } catch {
        if (isMounted.current) setStatus({ id: "error" });
      }
    },
    [engine, playerColor, playFx, show],
  );

  useEffect(() => {
    const timer = setTimeout(() => void answer(start, null), FIRST_MOVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [answer, start]);

  function onPieceDrop({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean {
    if (status.id !== "yours" || !targetSquare) return false;
    let move: Move;
    try {
      move = new Chess(turn.fen).move({ from: sourceSquare, to: targetSquare, promotion });
    } catch {
      return false;
    }
    show(move);
    const after = new Chess(move.after);
    if (after.isCheckmate()) {
      setHeld(held + 1);
      setStatus({ id: "held", isMate: true });
    } else if (after.isGameOver()) setStatus({ id: "drawn", before: turn });
    else {
      setStatus({ id: "coach" });
      void answer(move.after, { san: move.san, before: turn, count: held + 1 });
    }
    return true;
  }

  const takeBack = (before: Turn) => {
    setTurn(before);
    setStatus({ id: "yours" });
  };
  const isOver = status.id === "held";

  return (
    <CoachStage
      board={
        <PlayableChessboard
          options={{
            ...ESPORT_BOARD_OPTIONS,
            id: "contre-coach",
            position: turn.fen,
            boardOrientation: playerColor === "w" ? "white" : "black",
            allowDragging: status.id === "yours",
            canDragPiece: ({ piece }) => status.id === "yours" && piece.pieceType.startsWith(playerColor),
            onPieceDrop,
            animationDurationInMs: OPPONENT_MOVE_ANIMATION_MS,
            squareStyles: turn.last ? lastMoveSquareStyles(turn.last.from, turn.last.to) : {},
          }}
        />
      }
    >
      <div>
        <p className="text-sm text-foreground-muted">
          {isOver ? "Avantage gardé" : `Coup ${Math.min(held + 1, MOVES_TO_HOLD)} sur ${MOVES_TO_HOLD}`}
        </p>
        <div aria-hidden="true" className="mt-1.5 flex gap-1">
          {Array.from({ length: MOVES_TO_HOLD }, (_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-[var(--duration-base)] ${i < held || isOver ? "bg-best" : "bg-border"}`} />
          ))}
        </div>
      </div>
      {status.id === "held" ? (
        <CoachSays tone="success" title={status.isMate ? "Échec et mat ! Bien joué." : "Tu as gardé l'avantage jusqu'au bout."}>
          <p>Trouver la combinaison est une chose, la faire fructifier en est une autre. Tu as fait les deux.</p>
        </CoachSays>
      ) : status.id === "slipped" ? (
        <CoachSays tone="warning" title={`${status.san} laisse filer ton avantage.`}>
          <p>Je répondrais : {status.reply.charAt(0).toLowerCase() + status.reply.slice(1)}</p>
        </CoachSays>
      ) : status.id === "drawn" ? (
        <CoachSays tone="warning" title="La partie s'arrête là, sans vainqueur.">
          <p>Tu étais gagnant : reprends ton coup et évite cette sortie de secours.</p>
        </CoachSays>
      ) : status.id === "error" || engineStatus === "error" ? (
        <CoachSays tone="warning" title="Je n'arrive pas à répondre.">
          <p>Le moteur ne s&apos;est pas chargé. Recommence, ou passe à la suite : rien n&apos;est perdu.</p>
        </CoachSays>
      ) : status.id === "coach" ? (
        <CoachSays title="Je réfléchis…">
          <p className="flex items-center gap-2 text-foreground-muted">
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            Je cherche ma meilleure défense.
          </p>
        </CoachSays>
      ) : (
        <CoachSays title={turn.last ? `Je joue ${turn.last.san}. À toi.` : "À toi."}>
          <p>{held === 0 ? `Tu es mieux, et je vais me défendre du mieux possible. Garde ton avantage pendant ${MOVES_TO_HOLD} coups.` : "Avant de jouer : ai-je un échec, une prise ou une menace contre toi ?"}</p>
        </CoachSays>
      )}
      <div className="flex flex-wrap gap-2">
        {isOver && (
          <Button variant="primary" onClick={onDone}>
            Continuer
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
        {(status.id === "slipped" || status.id === "drawn") && (
          <Button variant="primary" onClick={() => takeBack(status.before)}>
            <Undo2 aria-hidden="true" />
            Reprendre ce coup
          </Button>
        )}
        {(isOver || status.id === "error" || held > 0) && (
          <Button onClick={onRestart}>
            <RotateCcw aria-hidden="true" />
            Recommencer
          </Button>
        )}
        {!isOver && (
          <Button variant="ghost" onClick={onDone}>
            Passer
          </Button>
        )}
      </div>
    </CoachStage>
  );
}
