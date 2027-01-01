/**
 * Choix de coup « humain » : un réseau (Maia-3), entraîné sur des millions de
 * parties Lichess, donne pour chaque coup la probabilité qu'un joueur d'un
 * classement donné le joue. Ce module traduit la position pour le réseau et
 * tire un coup dans sa réponse ; l'exécution du réseau vit ailleurs
 * (`client/engine/human-engine.ts`).
 *
 * Le réseau voit toujours l'échiquier du côté du joueur au trait : quand les
 * Noirs jouent, rangées et couleurs sont retournées, puis le coup l'est aussi.
 *
 * Fonctions pures : le hasard est injecté (`random`), donc testable.
 */
import { Chess } from "chess.js";
import type { EngineLine } from "../analysis/types";
import { moverScore } from "./weak-move";

export interface HumanPlay {
  /** Classement (échelle Lichess) du joueur imité, de 600 à 2600. */
  rating: number;
  /** Sous 1, les coups les plus courants à ce niveau reviennent plus souvent. */
  temperature: number;
  /** Part des coups gardée, du plus au moins courant : le reste (coups bizarres, étourderies rares) n'est jamais joué. */
  topP: number;
  /** Part des coups (0 à 1) relus avant d'être joués : pièce laissée en prise et prise gratuite sont alors vues. */
  vigilance: number;
}

export interface HumanCandidate {
  uci: string;
  /** Probabilité (0 à 1) qu'un joueur de ce niveau joue ce coup. */
  probability: number;
}

const PIECES = "PNBRQKpnbrqk";
export const BOARD_TOKENS = 64 * PIECES.length;
/** 64 × 64 couples de cases, puis 8 colonnes de départ × 8 d'arrivée × 4 pièces de promotion. */
export const MOVE_COUNT = 64 * 64 + 8 * 8 * 4;
const PROMOTIONS = "qrbn";

/** Position vue par le joueur au trait : 64 cases (a1, b1… h8) × 12 pièces, les siennes d'abord. */
export function encodeBoard(fen: string): Float32Array {
  const [placement, turn] = fen.split(" ");
  const black = turn === "b";
  const tokens = new Float32Array(BOARD_TOKENS);
  placement.split("/").forEach((row, fromTop) => {
    const rank = black ? fromTop : 7 - fromTop;
    let file = 0;
    for (const char of row) {
      if (char >= "1" && char <= "8") {
        file += Number(char);
        continue;
      }
      const piece = (PIECES.indexOf(char) + (black ? 6 : 0)) % 12;
      tokens[(rank * 8 + file) * PIECES.length + piece] = 1;
      file += 1;
    }
  });
  return tokens;
}

/** Rang d'un coup UCI dans la réponse du réseau. */
export function moveIndex(uci: string, black: boolean): number {
  const file = (at: number) => uci.charCodeAt(at) - 97;
  if (uci.length > 4) return 64 * 64 + (file(0) * 8 + file(2)) * 4 + PROMOTIONS.indexOf(uci[4]);
  const rank = (at: number) => (black ? 8 - Number(uci[at]) : Number(uci[at]) - 1);
  return (rank(1) * 8 + file(0)) * 64 + rank(3) * 8 + file(2);
}

/** Coups légaux du plus au moins courant à ce niveau, probabilités normalisées. */
export function rankHumanMoves(fen: string, logits: ArrayLike<number>): HumanCandidate[] {
  const chess = new Chess(fen);
  const black = chess.turn() === "b";
  const scored = chess.moves({ verbose: true }).map((move) => ({ uci: move.lan, logit: logits[moveIndex(move.lan, black)] }));
  const top = Math.max(...scored.map((move) => move.logit));
  const weights = scored.map((move) => Math.exp(move.logit - top));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return scored.map(({ uci }, i) => ({ uci, probability: weights[i] / total })).sort((a, b) => b.probability - a.probability);
}

/** Coups que le bot envisage : les plus courants, jusqu'à couvrir `topP`. */
export function shortlist(ranked: readonly HumanCandidate[], topP: number): HumanCandidate[] {
  let covered = 0;
  const kept: HumanCandidate[] = [];
  for (const candidate of ranked) {
    if (kept.length > 0 && covered >= topP) break;
    kept.push(candidate);
    covered += candidate.probability;
  }
  return kept;
}

/** Perte à partir de laquelle un coup relu est écarté : l'équivalent d'une pièce mineure mal protégée. */
const VISIBLE_LOSS_CP = 200;

function weightedPick(candidates: readonly HumanCandidate[], temperature: number, random: () => number): string {
  const weights = candidates.map(({ probability }) => probability ** (1 / temperature));
  let roll = random() * weights.reduce((sum, weight) => sum + weight, 0);
  for (let i = 0; i < candidates.length; i += 1) {
    roll -= weights[i];
    if (roll < 0) return candidates[i].uci;
  }
  return candidates[candidates.length - 1].uci;
}

/** En dessous, un joueur de ce niveau ne jouerait ce coup que par accident. */
const CREDIBLE_PROBABILITY = 0.03;

/** Un coup humain hors de `avoid` (les coups de la théorie) ; `null` si personne n'en jouerait d'autre à ce niveau. */
export function chooseHumanDeparture(
  fen: string,
  logits: ArrayLike<number>,
  lines: readonly EngineLine[],
  play: HumanPlay,
  avoid: readonly string[],
  random: () => number = Math.random,
): string | null {
  const others = shortlist(rankHumanMoves(fen, logits), play.topP).filter(({ uci, probability }) => probability >= CREDIBLE_PROBABILITY && !avoid.includes(uci));
  const candidates = lines.length > 0 && random() < play.vigilance ? others.filter(isSafe(fen, lines)) : others;
  return candidates.length > 0 ? weightedPick(candidates, play.temperature, random) : null;
}

/** Le coup ne perd rien de visible, d'après une recherche courte. */
function isSafe(fen: string, lines: readonly EngineLine[]): (candidate: HumanCandidate) => boolean {
  const whiteToMove = fen.split(" ")[1] === "w";
  const scores = new Map(lines.map((line) => [line.uci, moverScore(line, whiteToMove)]));
  const best = Math.max(...scores.values());
  return ({ uci }) => best - (scores.get(uci) ?? best) < VISIBLE_LOSS_CP;
}

/**
 * Coup UCI joué dans `fen`, `null` sans coup légal.
 *
 * `lines` : les coups notés par une recherche COURTE du moteur, du point de vue
 * des Blancs. Courte exprès : le bot voit ce qu'un joueur attentif voit en
 * regardant l'échiquier, pas les combinaisons profondes, qu'il rate donc comme
 * un humain. Vide = aucune relecture possible, le réseau décide seul.
 */
export function chooseHumanMove(
  fen: string,
  logits: ArrayLike<number>,
  lines: readonly EngineLine[],
  play: HumanPlay,
  random: () => number = Math.random,
): string | null {
  const ranked = rankHumanMoves(fen, logits);
  if (ranked.length === 0) return null;
  const candidates = shortlist(ranked, play.topP);
  if (lines.length === 0 || random() >= play.vigilance) return weightedPick(candidates, play.temperature, random);

  const safeMove = isSafe(fen, lines);
  const safe = candidates.filter(safeMove);
  if (safe.length > 0) return weightedPick(safe, play.temperature, random);
  // Tout ce qu'il envisageait perd gros : il cherche plus loin, dans l'ordre où un humain y penserait.
  return (ranked.find(safeMove) ?? candidates[0]).uci;
}
