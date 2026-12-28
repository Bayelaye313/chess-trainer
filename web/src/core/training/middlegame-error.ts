/**
 * Précise une erreur de milieu de partie que ni un mat manqué ni un motif
 * tactique n'expliquent. Tout vient de l'analyse déjà faite à l'import : la
 * meilleure suite avant le coup, et la réponse que le moteur préparait après.
 * Pur, sans chess.js : l'accueil classe toutes les erreurs à chaque affichage.
 */
import { winPercentFromWhitePov } from "../analysis/win-percent";

export type MiddlegameError = "allowed_mate" | "lost_material" | "missed_material" | "wasted_advantage" | "positional";

export interface MiddlegameMove {
  fenBefore: string;
  uci: string;
  side: "w" | "b";
  /** Évaluations POV Blancs, comme en base. */
  cpBefore: number | null;
  mateBefore: number | null;
  mateAfter: number | null;
  /** Meilleure suite depuis `fenBefore` (UCI). */
  bestPv: readonly string[];
  /** Meilleure suite adverse après le coup joué (UCI) ; vide si la partie s'arrête là. */
  replyPv: readonly string[];
}

/** Deux pions : en dessous, l'écart relève de la position plus que du matériel. */
const MATERIAL_SWING = 2;
/** Probabilité de gain à partir de laquelle la position était nettement favorable. */
const ADVANTAGE_WIN_PERCENT = 65;
/** Les suites du moteur s'arrêtent en position calme : douze coups suffisent. */
const MAX_REPLY_PLIES = 12;

const VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function readBoard(fen: string): Map<string, string> {
  const board = new Map<string, string>();
  fen.split(" ")[0].split("/").forEach((row, index) => {
    let file = 0;
    for (const char of row) {
      if (char >= "1" && char <= "8") file += Number(char);
      else {
        board.set(`${"abcdefgh"[file]}${8 - index}`, char);
        file += 1;
      }
    }
  });
  return board;
}

/** Matériel gagné (ou perdu, négatif) par `side` au bout d'une suite supposée légale. */
export function materialSwing(fen: string, line: readonly string[], side: "w" | "b"): number {
  const board = readBoard(fen);
  let swing = 0;
  for (const uci of line) {
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const piece = board.get(from);
    if (!piece) break;
    const kind = piece.toLowerCase();
    const sign = (piece === kind ? "b" : "w") === side ? 1 : -1;
    // Un pion qui change de colonne vers une case vide prend en passant.
    const target = kind === "p" && from[0] !== to[0] && !board.has(to) ? `${to[0]}${from[1]}` : to;
    swing += sign * VALUES[board.get(target)?.toLowerCase() ?? "k"];
    board.delete(target);
    board.delete(from);
    board.set(to, piece);
    const promotion = uci[4];
    if (promotion) {
      swing += sign * (VALUES[promotion] - VALUES.p);
      board.set(to, piece === kind ? promotion : promotion.toUpperCase());
    }
    if (kind === "k" && from[0] === "e" && (to[0] === "g" || to[0] === "c")) {
      const rookFrom = `${to[0] === "g" ? "h" : "a"}${from[1]}`;
      const rook = board.get(rookFrom);
      if (rook) {
        board.delete(rookFrom);
        board.set(`${to[0] === "g" ? "f" : "d"}${from[1]}`, rook);
      }
    }
  }
  return swing;
}

export function classifyMiddlegameError(move: MiddlegameMove): MiddlegameError {
  const white = move.side === "w";
  if (move.mateAfter !== null && (white ? move.mateAfter < 0 : move.mateAfter > 0)) return "allowed_mate";

  const played = materialSwing(move.fenBefore, [move.uci, ...move.replyPv.slice(0, MAX_REPLY_PLIES)], move.side);
  const best = materialSwing(move.fenBefore, move.bestPv.slice(0, MAX_REPLY_PLIES), move.side);
  // Comparer au meilleur coup : du matériel déjà condamné n'est pas perdu par ce coup.
  if (best - played >= MATERIAL_SWING) {
    if (played <= -MATERIAL_SWING) return "lost_material";
    if (best >= MATERIAL_SWING) return "missed_material";
  }
  return winPercentFromWhitePov(move.cpBefore, move.mateBefore, white) >= ADVANTAGE_WIN_PERCENT ? "wasted_advantage" : "positional";
}
