"use client";

/**
 * L'échiquier JOUABLE de l'application : tout plateau où l'utilisateur joue un
 * coup passe par lui plutôt que par `<Chessboard>` directement. Il garde le
 * contrat de `react-chessboard` (`onPieceDrop`, `canDragPiece`) et y ajoute :
 *
 * - le choix de la pièce à la promotion : `onPieceDrop` n'est appelé qu'une
 *   fois la pièce choisie, avec `promotion` renseigné ;
 * - le toucher-toucher : une pièce, puis sa case d'arrivée ;
 * - le clavier : Tab pour entrer sur l'échiquier, flèches pour déplacer le
 *   curseur, Entrée ou Espace pour choisir, Échap pour annuler.
 *
 * Les trois voies aboutissent au même `onPieceDrop` : les plateaux ne savent
 * pas comment le coup a été saisi.
 */
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { Chessboard, type ChessboardOptions, type PieceDropHandlerArgs, type SquareRenderer } from "react-chessboard";
import { Chess, type Square } from "chess.js";
import { describeSquare, legalTargets, moveCursor, resolveSquarePress } from "@/core/chess/board-input";
import { isPromotionMove, type PromotionPiece } from "@/core/chess/promotion";
import { LAST_MOVE_TINT } from "./board-theme";
import { PromotionPicker } from "./promotion-picker";

/** `promotion` n'est défini que si le coup promeut : à passer tel quel à `chess.move`. */
export type MoveInputArgs = PieceDropHandlerArgs & { promotion?: PromotionPiece };

export type PlayableChessboardOptions = Omit<ChessboardOptions, "position" | "onPieceDrop" | "onSquareClick"> & {
  /** FEN complète (le trait compte) : sert aux cases légales et à la promotion. */
  position: string;
  onPieceDrop: (args: MoveInputArgs) => boolean;
};

interface PendingPromotion {
  args: PieceDropHandlerArgs & { targetSquare: string };
  /** Position où le coup a été demandé : si elle change, la demande est périmée. */
  position: string;
}

function pieceTypeAt(fen: string, square: string): string | null {
  try {
    const piece = new Chess(fen).get(square as Square);
    return piece ? `${piece.color}${piece.type.toUpperCase()}` : null;
  } catch {
    return null;
  }
}

/** Point sur une case libre, anneau autour d'une pièce à prendre. */
function TargetMark({ capture }: { capture: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-legal-target
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 2,
        pointerEvents: "none",
        backgroundImage: capture
          ? "radial-gradient(circle closest-side, transparent 80%, rgb(16 32 48 / .45) 82%, rgb(16 32 48 / .45) 98%, transparent 100%)"
          : "radial-gradient(circle closest-side, rgb(16 32 48 / .45) 28%, transparent 31%)",
      }}
    />
  );
}

export function PlayableChessboard({ options }: { options: PlayableChessboardOptions }) {
  const { position, onPieceDrop, canDragPiece, allowDragging = true, boardOrientation = "white", squareStyles, squareRenderer: hostRenderer } = options;
  const [pending, setPending] = useState<PendingPromotion | null>(null);
  const [selection, setSelection] = useState<{ square: string; position: string } | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [keyboardActive, setKeyboardActive] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const helpId = useId();

  function isMovable(square: string): boolean {
    const pieceType = pieceTypeAt(position, square);
    if (!allowDragging || !pieceType) return false;
    return canDragPiece?.({ isSparePiece: false, piece: { pieceType }, square }) ?? true;
  }

  // Une sélection ou une promotion demandée dans une AUTRE position est périmée.
  // Idem si le coup n'est plus permis (partie finie pendant le choix de la pièce).
  const activePending = pending?.position === position && isMovable(pending.args.sourceSquare) ? pending : null;
  const selected = selection?.position === position && isMovable(selection.square) ? selection.square : null;
  const targets = selected ? legalTargets(position, selected) : [];
  const cursorSquare = cursor ?? (boardOrientation === "white" ? "e2" : "e7");

  /**
   * `react-chessboard` rend chaque pièce focalisable et y branche son propre
   * glisser au clavier (25 px par flèche, inutilisable). L'échiquier est un
   * seul arrêt de tabulation : c'est son conteneur qui gère le clavier.
   */
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const untab = () => {
      for (const piece of board.querySelectorAll('[tabindex="0"]')) piece.setAttribute("tabindex", "-1");
    };
    untab();
    const observer = new MutationObserver(untab);
    observer.observe(board, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  /** Joue le coup, ou demande d'abord la pièce ; `false` remet la pièce en place en attendant. */
  function submitMove(args: PieceDropHandlerArgs): boolean {
    const { sourceSquare, targetSquare } = args;
    // Un doigt qui tremble sur sa pièce est un toucher, pas un coup illégal.
    if (sourceSquare === targetSquare) {
      setSelection({ square: sourceSquare, position });
      return false;
    }
    setSelection(null);
    if (targetSquare && isPromotionMove(position, sourceSquare, targetSquare)) {
      setPending({ args: { ...args, targetSquare }, position });
      return false;
    }
    return onPieceDrop(args);
  }

  function pressSquare(square: string) {
    const press = resolveSquarePress({ selected, square, targets, movable: isMovable(square) });
    if (press.type === "select") setSelection({ square: press.square, position });
    else if (press.type === "clear") setSelection(null);
    else {
      const pieceType = pieceTypeAt(position, press.from);
      if (pieceType) submitMove({ piece: { isSparePiece: false, position: press.from, pieceType }, sourceSquare: press.from, targetSquare: press.to });
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!keyboardActive || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key.startsWith("Arrow")) setCursor(moveCursor(cursorSquare, event.key, boardOrientation));
    else if (event.key === "Enter" || event.key === " ") pressSquare(cursorSquare);
    else if (event.key === "Escape" && selected) setSelection(null);
    else return;
    // Les écrans hôtes écoutent ←/→ et Espace sur `window` : la frappe est pour l'échiquier.
    event.preventDefault();
    event.stopPropagation();
  }

  /**
   * À la souris, l'échiquier ne garde pas le focus : ←/→ doivent continuer de
   * parcourir la partie ou le cours après un clic sur une pièce.
   */
  function onFocus(event: FocusEvent<HTMLDivElement>) {
    if (event.target === boardRef.current && event.target.matches(":focus-visible")) setKeyboardActive(true);
    else event.target.blur();
  }

  function closePicker() {
    setPending(null);
    if (keyboardActive || cursor !== null) boardRef.current?.focus();
  }

  const squareRenderer: SquareRenderer = (args) => {
    const { square, piece, children } = args;
    const content = hostRenderer?.(args) ?? <div style={{ width: "100%", height: "100%", ...squareStyles?.[square] }}>{children}</div>;
    const isCursor = keyboardActive && square === cursorSquare;
    return (
      <>
        {/* Toujours présent, teinté ou non : sélectionner ne doit pas remonter la pièce. */}
        <div
          data-selected-square={square === selected || undefined}
          style={{ width: "100%", height: "100%", backgroundColor: square === selected ? LAST_MOVE_TINT : undefined }}
        >
          {content}
        </div>
        {targets.includes(square) && <TargetMark capture={piece !== null} />}
        {isCursor && (
          <span
            aria-hidden="true"
            data-board-cursor={square}
            style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none", boxShadow: "inset 0 0 0 3px #fff, inset 0 0 0 5px #102030" }}
          />
        )}
      </>
    );
  };

  const announcement = !keyboardActive
    ? ""
    : `${describeSquare(position, cursorSquare)}${cursorSquare === selected ? ", sélectionnée" : targets.includes(cursorSquare) ? ", coup possible" : ""}`;

  return (
    <div className="relative">
      <div
        ref={boardRef}
        role="application"
        aria-label="Échiquier"
        aria-describedby={helpId}
        tabIndex={0}
        className="rounded focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        onFocusCapture={onFocus}
        onBlur={() => setKeyboardActive(false)}
        onKeyDownCapture={onKeyDown}
      >
        <Chessboard options={{ ...options, squareRenderer, onPieceDrop: submitMove, onSquareClick: ({ square }) => pressSquare(square) }} />
      </div>
      <p id={helpId} className="sr-only">
        Flèches pour se déplacer, Entrée pour choisir une pièce puis sa case d&apos;arrivée, Échap pour annuler.
      </p>
      <p aria-live="assertive" className="sr-only">
        {announcement}
      </p>
      {activePending && (
        <PromotionPicker
          square={activePending.args.targetSquare}
          color={activePending.args.piece.pieceType.startsWith("w") ? "w" : "b"}
          orientation={boardOrientation}
          onCancel={closePicker}
          onPick={(promotion) => {
            closePicker();
            onPieceDrop({ ...activePending.args, promotion });
          }}
        />
      )}
    </div>
  );
}
