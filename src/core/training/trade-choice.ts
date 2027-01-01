/**
 * « Échanger ou garder ? » : un échange de pièces de même valeur est possible,
 * et le choix change nettement les chances de gain. Vaut pour les deux camps :
 * une position de l'adversaire pose la même question.
 */
import { Chess, type Color, type Move, type Square } from "chess.js";
import { moveInputFromUci, uciOf } from "@/core/analysis/evaluate-move";
import { valueOf } from "@/core/chess/pieces";
import type { LastAnswer } from "./opportunities";
import { drawQuickSession } from "./quick-decision";
import { FIRST_SAFE_PLY } from "./safe-move";

export const TRADE_SESSION_SIZE = 10;
/** En dessous, les deux choix se défendent : la position n'apprend rien. */
export const CLEAR_GAP = 10;
/** Hors de ces chances de gain, la partie est déjà jouée. */
const MIN_CHANCES = 20;
const MAX_CHANCES = 92;
/** Une pièce est nettement plus active à partir de 3 cases contrôlées de plus, et de moitié plus. */
const isMoreActive = (more: number, less: number) => more - less >= 3 && more >= less * 1.5;
/** Le moteur ne descend aussi bas que pour un mat annoncé. */
const MATED_CHANCES = 1;

export type TradeChoice = "trade" | "keep";

/** Un échange : prendre une pièce de même valeur que l'adversaire peut reprendre. */
function isTradeMove({ captured, piece, after, to: target }: Move): boolean {
  if (!captured || captured === "p" || valueOf({ type: captured }) !== valueOf({ type: piece })) return false;
  return new Chess(after).moves({ verbose: true }).some(({ to }) => to === target);
}

export function listTrades(fen: string): string[] {
  return new Chess(fen).moves({ verbose: true }).filter(isTradeMove).map(uciOf);
}

/** Pour un seul coup, bien plus rapide que `listTrades`. */
export function isTrade(fen: string, uci: string): boolean {
  const chess = new Chess(fen);
  const target = chess.get(uci.slice(2, 4) as Square)?.type;
  return target !== undefined && target !== "p" && isTradeMove(chess.move(moveInputFromUci(uci)));
}

/** Après une prise ou un échec, la réponse est souvent forcée : ce n'est plus un choix. */
export function isFreeChoice(ply: number, previousSan: string | null): boolean {
  return ply >= FIRST_SAFE_PLY && previousSan !== null && !/[x+#]/.test(previousSan);
}

/** Une option : ses chances de gain pour le camp au trait, et sa meilleure suite. */
export interface TradeOption {
  chances: number;
  line: string[];
}

export interface CheckedTrade {
  trade: TradeOption;
  keep: TradeOption;
}

/** Ce qu'il fallait faire ; `null` si le choix ne change pas grand-chose. */
export function rightChoice({ trade, keep }: CheckedTrade): TradeChoice | null {
  const best = Math.max(trade.chances, keep.chances);
  if (Math.abs(trade.chances - keep.chances) < CLEAR_GAP || best < MIN_CHANCES || best > MAX_CHANCES) return null;
  return trade.chances > keep.chances ? "trade" : "keep";
}

function material(chess: Chess, color: Color): number {
  return chess.board().flat().reduce((sum, piece) => sum + (piece && piece.type !== "k" ? (piece.color === color ? 1 : -1) * valueOf(piece) : 0), 0);
}

/** Matériel après le dernier coup de `color` dans la suite : sa reprise est alors déjà jouée. */
function finalMaterial(fen: string, line: readonly string[], color: Color): number {
  const chess = new Chess(fen);
  let last: number | null = null;
  for (const uci of line) {
    if (chess.move(moveInputFromUci(uci)).color === color) last = material(chess, color);
  }
  return last ?? material(chess, color);
}

function controlled(chess: Chess, from: Square, color: Color): number {
  let count = 0;
  for (const file of "abcdefgh") {
    for (let rank = 1; rank <= 8; rank += 1) if (chess.attackers(`${file}${rank}` as Square, color).includes(from)) count += 1;
  }
  return count;
}

export type TradeReason =
  /** L'autre choix perd du matériel, ou la partie. */
  | { kind: "loses"; san: string; replySan: string; material: number; isMate: boolean }
  /** Sans l'échange, l'adversaire le fait lui-même avec ce coup. */
  | { kind: "their_trade"; san: string }
  /** La reprise donne à la pièce adverse `after` cases contrôlées au lieu de `before`. */
  | { kind: "recapture"; san: string; before: number; after: number }
  /** Avance de matériel : elle pèse plus quand il reste moins de pièces. Négatif : retard. */
  | { kind: "material"; lead: number }
  /** Cases contrôlées par la pièce du joueur et par celle qu'elle prendrait. */
  | { kind: "activity"; own: number; other: number };

/** Une raison qui se lit sur l'échiquier ; `null` quand seul le calcul du moteur départage. */
export function tradeReason(fen: string, { trade, keep }: CheckedTrade, right: TradeChoice): TradeReason | null {
  const wrong = right === "trade" ? keep : trade;
  const [wrongUci, replyUci, ...rest] = wrong.line;
  const chess = new Chess(fen);
  const color = chess.turn();
  const enemy = color === "w" ? "b" : "w";
  const lead = material(chess, color);
  if (replyUci) {
    const board = new Chess(fen);
    const first = board.move(moveInputFromUci(wrongUci));
    const reply = board.move(moveInputFromUci(replyUci));
    const isMate = wrong.chances < MATED_CHANCES;
    const lost = lead - finalMaterial(reply.after, rest, color);
    if (isMate || lost >= 1) return { kind: "loses", san: first.san, replySan: reply.san, material: isMate ? 0 : lost, isMate };
    if (right === "trade" && !first.captured && listTrades(first.after).includes(replyUci)) return { kind: "their_trade", san: reply.san };
    if (right === "keep" && reply.to === first.to && reply.piece !== "p" && reply.piece !== "k") {
      const before = controlled(chess, reply.from, enemy);
      const after = controlled(board, reply.to, enemy);
      if (isMoreActive(after, before)) return { kind: "recapture", san: reply.san, before, after };
    }
  }

  const { from, to } = moveInputFromUci(trade.line[0]) as { from: Square; to: Square };
  const own = controlled(chess, from, color);
  const other = controlled(chess, to, enemy);
  if (right === "trade" ? isMoreActive(other, own) : isMoreActive(own, other)) return { kind: "activity", own, other };

  if (right === "trade" ? lead >= 1 : lead <= -1) return { kind: "material", lead };
  return null;
}

/** La suite en notation courte, arrêtée au premier coup illisible. */
export function sanLine(fen: string, line: readonly string[]): string[] {
  const chess = new Chess(fen);
  const sans: string[] = [];
  for (const uci of line) {
    let move: Move;
    try {
      move = chess.move(moveInputFromUci(uci));
    } catch {
      break;
    }
    sans.push(move.san);
  }
  return sans;
}

/** Autant d'échanges que de refus, une position par partie : répondre toujours pareil ne rapporte rien. */
export function drawTradeSession<Position extends { id: string; gameId: string; right: TradeChoice }>(
  positions: readonly Position[],
  answers: ReadonlyMap<string, LastAnswer>,
  random: () => number = Math.random,
  size = TRADE_SESSION_SIZE,
): Position[] {
  const half = Math.ceil(size / 2);
  // Les bons échanges sont les plus rares : ils choisissent leurs parties d'abord.
  const trades = drawQuickSession(positions.filter(({ right }) => right === "trade"), answers, random, half);
  const used = new Set(trades.map(({ gameId }) => gameId));
  const keeps = drawQuickSession(positions.filter(({ right, gameId }) => right === "keep" && !used.has(gameId)), answers, random, half);
  const count = Math.min(trades.length, keeps.length);
  return [...trades.slice(0, count), ...keeps.slice(0, count)]
    .map((position) => ({ position, order: random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, size)
    .map(({ position }) => position);
}

export type TradeOutcome =
  /** Bon choix, et un coup qui le réalise bien. */
  | "right"
  /** Bon choix, mais le coup montré ne convient pas. */
  | "half"
  | "wrong";
export const TRADE_SCORE: Record<TradeOutcome, number> = { right: 1, half: 0.5, wrong: 0 };
