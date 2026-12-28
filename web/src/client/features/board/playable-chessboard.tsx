"use client";

/**
 * L'échiquier JOUABLE de l'application : tout plateau où l'utilisateur joue un
 * coup passe par lui plutôt que par `<Chessboard>` directement. Il garde le
 * contrat de `react-chessboard` (`onPieceDrop`, `canDragPiece`) et y ajoute le
 * choix de la pièce à la promotion : `onPieceDrop` n'est appelé qu'une fois la
 * pièce choisie, avec `promotion` renseigné.
 */
import { useState } from "react";
import { Chessboard, type ChessboardOptions, type PieceDropHandlerArgs } from "react-chessboard";
import { isPromotionMove, type PromotionPiece } from "@/core/chess/promotion";
import { PromotionPicker } from "./promotion-picker";

/** `promotion` n'est défini que si le coup promeut : à passer tel quel à `chess.move`. */
export type MoveInputArgs = PieceDropHandlerArgs & { promotion?: PromotionPiece };

export type PlayableChessboardOptions = Omit<ChessboardOptions, "position" | "onPieceDrop"> & {
  /** FEN complète (le trait compte) : sert à reconnaître une promotion légale. */
  position: string;
  onPieceDrop: (args: MoveInputArgs) => boolean;
};

interface PendingPromotion {
  args: PieceDropHandlerArgs & { targetSquare: string };
  /** Position où le coup a été demandé : si elle change, la demande est périmée. */
  position: string;
}

export function PlayableChessboard({ options }: { options: PlayableChessboardOptions }) {
  const { position, onPieceDrop, boardOrientation = "white" } = options;
  const [pending, setPending] = useState<PendingPromotion | null>(null);
  const activePending = pending?.position === position ? pending : null;

  /** Joue le coup, ou demande d'abord la pièce ; `false` remet la pièce en place en attendant. */
  function submitMove(args: PieceDropHandlerArgs): boolean {
    const { sourceSquare, targetSquare } = args;
    if (targetSquare && isPromotionMove(position, sourceSquare, targetSquare)) {
      setPending({ args: { ...args, targetSquare }, position });
      return false;
    }
    return onPieceDrop(args);
  }

  return (
    <div className="relative">
      <Chessboard options={{ ...options, onPieceDrop: submitMove }} />
      {activePending && (
        <PromotionPicker
          square={activePending.args.targetSquare}
          color={activePending.args.piece.pieceType.startsWith("w") ? "w" : "b"}
          orientation={boardOrientation}
          onCancel={() => setPending(null)}
          onPick={(promotion) => {
            setPending(null);
            onPieceDrop({ ...activePending.args, promotion });
          }}
        />
      )}
    </div>
  );
}
