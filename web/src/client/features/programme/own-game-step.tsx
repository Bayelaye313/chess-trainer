"use client";

/** Le concept du jour dans les parties du joueur : il rejoue le moment où il l'a laissé passer. */
import { useEffect, useState } from "react";
import { AppLink } from "@/components/ui/app-link";
import { Chess, type Move } from "chess.js";
import { ArrowRight, Lightbulb, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RelativeDate } from "@/components/ui/relative-date";
import { useEngine } from "@/client/engine/engine-context";
import type { ChessEngine } from "@/client/engine/types";
import { circledSquareStyles, ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, LICHESS_BRUSH } from "@/client/features/board/board-theme";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { PlayableChessboard, type MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { evaluateMove, uciOf } from "@/core/analysis/evaluate-move";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import type { CoachBrief } from "@/core/programme/coach-briefs";
import { narrateMove } from "@/core/programme/coach-narration";
import type { OwnGameExample } from "@/core/programme/dto";
import { logTrainingEvent } from "@/server/actions/training";
import { CoachSays, CoachStage } from "./coach-stage";

const INTRO_DELAY_MS = 700;
const ATTEMPTS = 3;
const CHECK_DEPTH = 16;
/** Points de chances de gain qu'un autre bon coup peut coûter. */
const MAX_LOSS = 5;

async function isGoodMove(engine: ChessEngine | null, { fen, bestUci, playerColor }: OwnGameExample, move: Move): Promise<boolean> {
  const uci = uciOf(move);
  if (uci === bestUci) return true;
  const after = new Chess(move.after);
  if (after.isCheckmate()) return true;
  if (after.isGameOver()) return false;
  if (!engine) throw new Error("Moteur indisponible.");
  await engine.configure({});
  const { cpBefore, mateBefore, cpAfter, mateAfter } = await evaluateMove(engine, fen, uci, { depth: CHECK_DEPTH });
  const isWhite = playerColor === "w";
  return winPercentFromWhitePov(cpBefore, mateBefore, isWhite) - winPercentFromWhitePov(cpAfter, mateAfter, isWhite) <= MAX_LOSS;
}

export function OwnGameStep({ examples, brief, onDone }: { examples: readonly OwnGameExample[]; brief: CoachBrief; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const isLast = index + 1 === examples.length;
  return (
    <Example
      key={index}
      example={examples[index]}
      brief={brief}
      position={examples.length > 1 ? `${index + 1} sur ${examples.length}` : null}
      nextLabel={isLast ? "Passer aux exercices" : "Position suivante"}
      onNext={() => (isLast ? onDone() : setIndex(index + 1))}
    />
  );
}

type Status = "intro" | "searching" | "checking" | "wrong" | "unverified" | "found" | "revealed";

function Example({ example, brief, position, nextLabel, onNext }: { example: OwnGameExample; brief: CoachBrief; position: string | null; nextLabel: string; onNext: () => void }) {
  const { engine } = useEngine();
  const { opponent, fen, bestUci, playedUci, playedSan, gameId, ply, playerColor } = example;
  const [shown, setShown] = useState(opponent?.fenBefore ?? fen);
  const [status, setStatus] = useState<Status>(opponent ? "intro" : "searching");
  const [failures, setFailures] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [tried, setTried] = useState<string | null>(null);
  const over = status === "found" || status === "revealed";
  const canMove = status === "searching" || status === "wrong" || status === "unverified";

  useEffect(() => {
    if (status !== "intro") return;
    const play = window.setTimeout(() => setShown(fen), INTRO_DELAY_MS);
    const start = window.setTimeout(() => setStatus("searching"), INTRO_DELAY_MS + SETUP_MOVE_ANIMATION_MS);
    return () => {
      window.clearTimeout(play);
      window.clearTimeout(start);
    };
  }, [status, fen]);

  function finish(outcome: "found" | "revealed") {
    setStatus(outcome);
    // La séance continue même si l'enregistrement échoue.
    logTrainingEvent({ kind: "review", entityId: `${gameId}:${ply}`, sourceGameId: gameId, score: outcome === "found" && !hinted ? 1 : 0, hintsUsed: hinted ? 1 : 0 }).catch(() => {});
  }

  function onPieceDrop({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean {
    if (!canMove || !targetSquare) return false;
    let move: Move;
    try {
      move = new Chess(fen).move({ from: sourceSquare, to: targetSquare, promotion });
    } catch {
      return false;
    }
    setTried(move.san);
    setShown(move.after);
    setStatus("checking");
    isGoodMove(engine, example, move).then(
      (good) => {
        if (good) return finish("found");
        setShown(fen);
        setFailures(failures + 1);
        if (failures + 1 >= ATTEMPTS) finish("revealed");
        else setStatus("wrong");
      },
      () => {
        setShown(fen);
        setStatus("unverified");
      },
    );
    return true;
  }

  const arrow = (uci: string, color: string) => ({ startSquare: uci.slice(0, 2), endSquare: uci.slice(2, 4), color });
  const lastMove = opponent && shown === fen ? lastMoveSquareStyles(opponent.uci.slice(0, 2), opponent.uci.slice(2, 4)) : {};

  return (
    <CoachStage
      board={
        <PlayableChessboard
          options={{
            ...ESPORT_BOARD_OPTIONS,
            id: `partie-${gameId}-${ply}`,
            position: shown,
            boardOrientation: playerColor === "w" ? "white" : "black",
            allowDragging: canMove,
            canDragPiece: ({ piece }) => canMove && piece.pieceType.startsWith(playerColor),
            onPieceDrop,
            animationDurationInMs: status === "intro" ? SETUP_MOVE_ANIMATION_MS : ESPORT_BOARD_OPTIONS.animationDurationInMs,
            squareStyles: { ...lastMove, ...(hinted && !over ? circledSquareStyles([bestUci.slice(0, 2)]) : {}) },
            arrows: over && shown === fen ? [arrow(playedUci, LICHESS_BRUSH.red), arrow(bestUci, LICHESS_BRUSH.green)] : [],
          }}
        />
      }
    >
      <p className="text-sm text-foreground-muted">
        {position && `${position} · `}Ta partie contre {displayOpponentName(example.opponentName)}, <RelativeDate date={example.playedAt} />
      </p>
      {over ? (
        <CoachSays tone={status === "found" ? "success" : "warning"} title={status === "found" ? `Bravo, ${tried} est le bon choix.` : "Voilà ce qu'il fallait voir."}>
          <p>
            {status === "found" ? "L'idée la plus forte : " : ""}
            {narrateMove(fen, bestUci, true)}
          </p>
          <p>Ce jour-là, tu avais joué {playedSan}. {brief.reflexe}</p>
        </CoachSays>
      ) : status === "checking" ? (
        <CoachSays>
          <p className="flex items-center gap-2">
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            Je regarde {tried}…
          </p>
        </CoachSays>
      ) : status === "wrong" ? (
        <CoachSays tone="warning" title={`${tried} laisse passer ta chance.`}>
          <p>{brief.question}</p>
        </CoachSays>
      ) : status === "unverified" ? (
        <CoachSays tone="warning">
          <p>Je n&apos;ai pas pu vérifier {tried}. Cet essai ne compte pas, rejoue ton coup.</p>
        </CoachSays>
      ) : (
        <CoachSays title={status === "intro" ? "Regarde son dernier coup…" : opponent ? `Il vient de jouer ${opponent.san}. À toi.` : "À toi de jouer."}>
          <p>Tu as déjà eu cette position. {brief.question}</p>
        </CoachSays>
      )}
      <div className="flex flex-wrap gap-2">
        {over ? (
          <Button variant="primary" onClick={onNext}>
            {nextLabel}
            <ArrowRight aria-hidden="true" />
          </Button>
        ) : (
          <>
            <Button disabled={!canMove || hinted} onClick={() => setHinted(true)}>
              <Lightbulb aria-hidden="true" />
              Quelle pièce ?
            </Button>
            <Button variant="ghost" disabled={!canMove} onClick={() => finish("revealed")}>
              Montre-moi
            </Button>
          </>
        )}
      </div>
      {over && (
        <AppLink href={`/analyse/${gameId}?reviewPly=${ply}`} className="inline-flex min-h-11 items-center text-sm font-medium text-accent underline-offset-4 hover:underline">
          Revoir ce moment dans la partie
        </AppLink>
      )}
    </CoachStage>
  );
}
