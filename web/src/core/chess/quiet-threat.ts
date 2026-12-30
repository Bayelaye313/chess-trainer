/**
 * Ce qu'un coup calme menace : le mat au coup suivant, ou une prise qui gagne
 * au moins deux pions. Géométrique et sans moteur, pour trier des centaines de
 * coups ; le moteur confirme ensuite.
 */
import { Chess, type Square } from "chess.js";
import { uciOf } from "@/core/analysis/evaluate-move";
import { withTurnFlipped } from "./coach-hints";
import { valueOf } from "./pieces";
import { exchangeGain } from "./sacrifice";

export interface QuietThreat {
  uci: string;
  san: string;
  /** Matériel gagné, en pions ; `null` : mat. */
  gain: number | null;
}

const MIN_GAIN = 2;

/** Peut-être prenable avec profit par le camp au trait : un tri rapide, avant de jouer l'échange pour de vrai. */
function weakSquares(board: Chess): Set<Square> {
  const attacker = board.turn();
  const defender = attacker === "w" ? "b" : "w";
  const weak = new Set<Square>();
  for (const piece of board.board().flat()) {
    if (!piece || piece.color !== defender || piece.type === "k") continue;
    const attackers = board.attackers(piece.square, attacker);
    if (attackers.length === 0) continue;
    const cheapest = Math.min(...attackers.map((square) => valueOf(board.get(square))));
    if (cheapest < valueOf(piece) || attackers.length > board.attackers(piece.square, defender).length) weak.add(piece.square);
  }
  return weak;
}

/** Mats en un et prises gagnantes du camp au trait. */
function strikes(board: Chess): QuietThreat[] {
  const weak = weakSquares(board);
  // Écrire les coups en détail coûte cher : seulement s'il y a quelque chose à prendre ou un mat.
  if (weak.size === 0 && !board.moves().some((san) => san.endsWith("#"))) return [];
  return board.moves({ verbose: true }).flatMap((move): QuietThreat[] => {
    if (move.san.endsWith("#")) return [{ uci: uciOf(move), san: move.san, gain: null }];
    if (!move.captured || !weak.has(move.to)) return [];
    const gain = valueOf({ type: move.captured }) - exchangeGain(new Chess(move.after), move.to);
    return gain > 0 ? [{ uci: uciOf(move), san: move.san, gain }] : [];
  });
}

const weight = ({ gain }: QuietThreat) => gain ?? Infinity;

/**
 * Les menaces que l'adversaire vient de créer en passant de `before` (lui au
 * trait) à `after` (joueur au trait), la plus forte d'abord. `[]` : rien, pas
 * même un pion à prendre. `null` : ni l'un ni l'autre, la réponse serait discutable.
 */
export function quietThreats(before: string, after: string): QuietThreat[] | null {
  const now = new Chess(after);
  const flipped = now.isCheck() ? null : withTurnFlipped(now);
  if (!flipped) return null;
  const all = strikes(flipped).toSorted((a, b) => weight(b) - weight(a));
  if (all.length === 0) return [];
  const [best] = all;
  if (weight(best) < MIN_GAIN) return null;
  // L'adversaire avait déjà aussi fort : ce n'est pas ce coup qui menace.
  return strikes(new Chess(before)).some((old) => weight(old) >= weight(best)) ? null : all.filter((threat) => weight(threat) >= MIN_GAIN);
}
