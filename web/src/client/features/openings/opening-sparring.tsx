"use client";

import { ArrowRight, CircleCheck, Loader2, TriangleAlert, Undo2 } from "lucide-react";
import { ESPORT_BOARD_OPTIONS, lastMoveSquareStyles } from "@/client/features/board/board-theme";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { Button } from "@/components/ui/button";
import { useOpeningSparring, type SparringLine, type SparringResult } from "./use-opening-sparring";
import { useSparringMoveBias } from "./use-sparring-move-bias";

const RESULT: Record<SparringResult, string> = { win: "Tu as gagné par mat.", loss: "Tu as perdu par mat.", draw: "Partie nulle." };

/** « 1. e4 e5 2. Nf3 ». */
const moveList = (history: readonly string[]) => history.map((san, index) => (index % 2 === 0 ? `${index / 2 + 1}. ${san}` : san)).join(" ");

/** Une partie dans l'ouverture : l'adversaire suit `line`, la ligne choisie dans le drill. */
export function OpeningSparring({ openingId, line, playerSide }: { openingId: string; line: SparringLine; playerSide: "white" | "black" }) {
  const playerColor = playerSide === "white" ? "w" : "b";
  const { bias } = useSparringMoveBias(openingId, line.key);
  const sparring = useOpeningSparring({ openingId, playerColor, bias });
  const { game, exit, place, result, history, lastMove } = sparring;
  const isOver = game !== null && !exit && place?.replies.length === 0;

  if (!game) {
    return (
      <div className="space-y-3">
        <p className="max-w-[60ch] text-sm text-foreground-muted">
          Ligne : <span className="font-medium text-foreground">{line.label}</span>, celle du drill. Ton adversaire la suit jusqu&apos;au bout, puis joue comme un joueur de club.
        </p>
        <Button variant="primary" disabled={sparring.isStarting} onClick={() => void sparring.start(line)}>
          Lancer le sparring
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,420px)_1fr]">
      <div className="mx-auto w-full max-w-[600px]">
        <PlayableChessboard
          options={{
            ...ESPORT_BOARD_OPTIONS,
            id: "opening-sparring-board",
            position: sparring.fen,
            boardOrientation: playerSide,
            onPieceDrop: sparring.onPieceDrop,
            canDragPiece: ({ piece }) => sparring.canPlay && piece.pieceType.startsWith(playerColor),
            squareStyles: lastMove ? lastMoveSquareStyles(lastMove.slice(0, 2), lastMove.slice(2, 4)) : {},
          }}
        />
      </div>
      <div className="space-y-3 text-sm">
        <p className="font-medium">{game.line.label}</p>
        <div aria-live="polite" className="space-y-3">
          {exit ? (
            <div className="space-y-3">
              <p className="flex items-start gap-2">
                <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
                <span>
                  Ton coup <span className="font-mono font-semibold">{exit.san}</span> sort de l&apos;ouverture. La ligne continuait par <span className="font-mono font-semibold">{exit.expectedSan}</span>.
                </span>
              </p>
              {!result && (
                <Button onClick={sparring.takeBack}>
                  <Undo2 aria-hidden="true" />
                  Reprendre ce coup
                </Button>
              )}
            </div>
          ) : isOver ? (
            <p className="flex items-start gap-2">
              <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
              La ligne est finie, tu l&apos;as suivie jusqu&apos;au bout. À toi de jouer la suite.
            </p>
          ) : (
            <p className="text-foreground-muted">{place?.where === "variation" ? "Tu as pris une autre variante de la même ouverture : ton adversaire te suit." : "Dans l'ouverture."}</p>
          )}
          {result && <p className="font-semibold">{RESULT[result]}</p>}
          {sparring.failed ? (
            <div className="flex flex-wrap items-center gap-3">
              <p>Ton adversaire n&apos;a pas pu répondre.</p>
              <Button onClick={sparring.retry}>Réessayer</Button>
            </div>
          ) : (
            sparring.isOpponentTurn && (
              <p className="flex items-center gap-2 text-foreground-muted">
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                Ton adversaire réfléchit…
              </p>
            )
          )}
        </div>
        {history.length > 0 && <p className="font-mono text-xs leading-relaxed text-foreground-muted">{moveList(history)}</p>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void sparring.start(line)}>Recommencer</Button>
          <Button variant="ghost" onClick={sparring.stop}>
            Quitter
          </Button>
        </div>
      </div>
    </div>
  );
}
