/**
 * Saisie d'un coup sans glisser : toucher-toucher (case puis case) et clavier.
 * Fonctions pures, partagées par tous les plateaux (`PlayableChessboard`).
 */
import { Chess, type Square } from "chess.js";

export type BoardOrientation = "white" | "black";

const PIECE_NAME: Record<string, string> = { p: "pion", n: "cavalier", b: "fou", r: "tour", q: "dame", k: "roi" };
/** Accord de l'adjectif : « dame blanche », « tour noire », mais « pion blanc ». */
const FEMININE = new Set(["q", "r"]);

/** Cases d'arrivée légales de la pièce posée sur `from` (sans doublon de promotion). */
export function legalTargets(fen: string, from: string): string[] {
  try {
    return [...new Set(new Chess(fen).moves({ square: from as Square, verbose: true }).map((move) => move.to))];
  } catch {
    return [];
  }
}

/** Déplace le curseur d'une case, dans le sens VU à l'écran ; il s'arrête au bord. */
export function moveCursor(square: string, key: string, orientation: BoardOrientation): string {
  const step = orientation === "white" ? 1 : -1;
  let file = square.charCodeAt(0) - 97;
  let rank = Number(square[1]);
  if (key === "ArrowRight") file += step;
  else if (key === "ArrowLeft") file -= step;
  else if (key === "ArrowUp") rank += step;
  else if (key === "ArrowDown") rank -= step;
  if (file < 0 || file > 7 || rank < 1 || rank > 8) return square;
  return `${String.fromCharCode(97 + file)}${rank}`;
}

export type SquarePress = { type: "select"; square: string } | { type: "clear" } | { type: "move"; from: string; to: string };

/**
 * Effet d'un appui (toucher, clic ou Entrée) sur `square`.
 *
 * Un appui sur une case illégale annule la sélection SANS jouer : sur un
 * puzzle ou un drill, un doigt qui dérape ne doit pas coûter un essai.
 */
export function resolveSquarePress({
  selected,
  square,
  targets,
  movable,
}: {
  selected: string | null;
  square: string;
  /** Cases légales depuis `selected`. */
  targets: readonly string[];
  /** La pièce sur `square` peut-elle être jouée maintenant ? */
  movable: boolean;
}): SquarePress {
  if (selected && selected !== square && targets.includes(square)) return { type: "move", from: selected, to: square };
  if (movable && selected !== square) return { type: "select", square };
  return { type: "clear" };
}

/** « e4, pion blanc » ou « e5, case vide » : texte lu par un lecteur d'écran. */
export function describeSquare(fen: string, square: string): string {
  try {
    const piece = new Chess(fen).get(square as Square);
    if (!piece) return `${square}, case vide`;
    const feminine = FEMININE.has(piece.type);
    const color = piece.color === "w" ? (feminine ? "blanche" : "blanc") : feminine ? "noire" : "noir";
    return `${square}, ${PIECE_NAME[piece.type]} ${color}`;
  } catch {
    return square;
  }
}
