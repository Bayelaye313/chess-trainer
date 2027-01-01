/**
 * « Pourquoi ? » : ce qu'une faute coûte concrètement, lu dans les suites du
 * moteur. Rien n'est deviné : on rejoue la suite du coup joué et celle du
 * meilleur coup, on compte le matériel de chaque côté, et on ne dit rien
 * (`unclear`) quand il n'explique pas la perte.
 */
import { Chess, type Color, type Move, type PieceSymbol } from "chess.js";
import { withTurnFlipped } from "@/core/chess/coach-hints";
import { PIECE_VALUE, valueOf } from "@/core/chess/pieces";
import { moveInputFromUci } from "./evaluate-move";

/** Demi-coups lus après la position : la fin d'une suite du moteur est trop peu fouillée pour en tirer une raison. */
export const REASON_PLIES = 12;

export interface LineStep {
  uci: string;
  san: string;
  fen: string;
}

/** Une suite du moteur, coup par coup ; coupée au premier coup illisible. */
export function replayLine(fen: string, line: readonly string[]): LineStep[] {
  const board = new Chess(fen);
  const steps: LineStep[] = [];
  for (const uci of line.slice(0, REASON_PLIES)) {
    try {
      steps.push({ uci, san: board.move(moveInputFromUci(uci)).san, fen: board.fen() });
    } catch {
      break;
    }
  }
  return steps;
}

/** Une position et les prises qui viennent de s'y jouer : le coup d'un joueur peut être la fin d'un échange. */
export interface ExchangeLead {
  fen: string;
  moves: readonly string[];
}

export interface FaultLines {
  /** Position avant la faute. */
  fen: string;
  lead?: ExchangeLead;
  playedUci: string;
  /** Suite du moteur après le coup joué, réponse adverse d'abord. */
  refutation: readonly string[];
  /** Suite du moteur sans la faute, meilleur coup d'abord. */
  best: readonly string[];
  /** Chances de gain du joueur avant et après, en points : 0 et 100 sont des mats forcés. */
  before: number;
  after: number;
}

export interface MaterialSwing {
  /** Pièces que le joueur a en moins, puis en plus, échanges égaux retirés. */
  lost: PieceSymbol[];
  gained: PieceSymbol[];
  /** La dame gagnée vient d'un pion promu. */
  promotes: boolean;
}

export type FaultReason =
  | { kind: "mated" }
  | { kind: "missed_mate" }
  | MaterialReason
  /** Rien de lisible dans le matériel. */
  | { kind: "unclear" };

/** Le joueur perd ce matériel, ou le meilleur coup le gagnait. */
export interface MaterialReason extends MaterialSwing {
  kind: "loses" | "missed_gain";
  /** Coups après la faute ; 0 : dès la réponse. */
  moves: number;
  /** Ce que donne l'autre suite, si elle perd (ou gagne) aussi quelque chose. */
  instead: MaterialSwing | null;
  /** Trop peu pour expliquer toute la perte. */
  isPartial: boolean;
}

interface Settled extends MaterialSwing {
  /** Solde du joueur, en pions. */
  balance: number;
  /** Demi-coup où commence le dernier échange ; 0 : avant la suite. */
  plies: number;
}

/** Deux pièces de même valeur s'annulent, qu'elles soient cavalier ou fou. */
function cancel(taken: readonly PieceSymbol[], given: readonly PieceSymbol[]): [PieceSymbol[], PieceSymbol[]] {
  const left = [...given];
  const rest = taken.filter((piece) => {
    const same = left.findIndex((other) => PIECE_VALUE[other] === PIECE_VALUE[piece]);
    if (same < 0) return true;
    left.splice(same, 1);
    return false;
  });
  const sort = (pieces: PieceSymbol[]) => pieces.toSorted((a, b) => PIECE_VALUE[b] - PIECE_VALUE[a]);
  return [sort(rest), sort(left)];
}

/** Rejoue une suite et relève le matériel aux seuls moments calmes : jamais au milieu d'un échange. */
function readLine(fen: string, lead: ExchangeLead | undefined, line: readonly string[], player: Color): { settled: Settled[]; mate: Color | null } {
  const board = new Chess(lead?.fen ?? fen);
  const start = lead?.moves.length ?? 0;
  const lost: PieceSymbol[] = [];
  const gained: PieceSymbol[] = [];
  const promoted: Color[] = [];
  const settled: Settled[] = [];
  let exchange = 0;
  let wasCapture = false;
  for (const [index, uci] of [...(lead?.moves ?? []), ...line.slice(0, REASON_PLIES)].entries()) {
    let move: Move;
    try {
      move = board.move(moveInputFromUci(uci));
    } catch {
      break;
    }
    const [wins, gives] = move.color === player ? [gained, lost] : [lost, gained];
    if (move.captured) wins.push(move.captured);
    // Un pion promu : une dame de plus, un pion de moins.
    if (move.promotion) {
      wins.push(move.promotion);
      gives.push("p");
      promoted.push(move.color);
    }
    const isCapture = Boolean(move.captured || move.promotion);
    if (isCapture && !wasCapture) exchange = Math.max(0, index - start + 1);
    wasCapture = isCapture;
    if (board.isCheckmate()) return { settled, mate: move.color };
    // Les coups légaux sont longs à établir : inutiles si rien n'attaque la case.
    const canRetake = isCapture && board.isAttacked(move.to, board.turn()) && board.moves({ verbose: true }).some((reply) => reply.to === move.to);
    if (index < start || canRetake || board.isCheck()) continue;
    const [less, more] = cancel(lost, gained);
    const total = (pieces: readonly PieceSymbol[]) => pieces.reduce((sum, type) => sum + valueOf({ type }), 0);
    const winner = total(less) > total(more) ? (player === "w" ? "b" : "w") : player;
    settled.push({ lost: less, gained: more, balance: total(more) - total(less), promotes: promoted.includes(winner) && (winner === player ? more : less)[0] === "q", plies: exchange });
  }
  return { settled, mate: null };
}

/** Le premier moment où le solde final est atteint, et ne bouge presque plus. */
function outcomeOf(settled: readonly Settled[]): Settled | null {
  const last = settled.at(-1);
  if (!last) return null;
  const firstOf = settled.findLastIndex(({ balance }) => Math.abs(balance - last.balance) > 1 || Math.sign(balance) !== Math.sign(last.balance)) + 1;
  return settled[firstOf];
}

/** Au-delà de cette perte de chances de gain, un pion n'explique pas tout. */
const PAWN_EXPLAINS = 20;

export function faultReason({ fen, lead, playedUci, refutation, best, before, after }: FaultLines): FaultReason {
  const player: Color = fen.split(" ")[1] === "b" ? "b" : "w";
  const played = readLine(fen, lead, [playedUci, ...refutation], player);
  if (after === 0 || (played.mate !== null && played.mate !== player)) return { kind: "mated" };
  const better = readLine(fen, lead, best, player);
  if (before === 100 || better.mate === player) return { kind: "missed_mate" };

  const bad = outcomeOf(played.settled);
  const good = outcomeOf(better.settled);
  if (!bad || !good) return { kind: "unclear" };
  const difference = good.balance - bad.balance;
  const reason = (kind: MaterialReason["kind"], { lost, gained, promotes, plies, balance }: Settled, other: Settled): FaultReason => ({
    kind,
    lost,
    gained,
    promotes,
    moves: Math.max(0, Math.floor((plies - 1) / 2)),
    instead: Math.sign(other.balance) === Math.sign(balance) ? { lost: other.lost, gained: other.gained, promotes: other.promotes } : null,
    isPartial: difference < 2 && before - after >= PAWN_EXPLAINS,
  });
  if (bad.balance <= -2 && difference >= 2) return reason("loses", bad, good);
  if (good.balance >= 2 && difference >= 2) return reason("missed_gain", good, bad);
  if (bad.balance < 0 && difference >= 1) return reason("loses", bad, good);
  if (good.balance > 0 && difference >= 1) return reason("missed_gain", good, bad);
  return { kind: "unclear" };
}

const ONE: Record<PieceSymbol, string> = { p: "un pion", n: "un cavalier", b: "un fou", r: "une tour", q: "une dame", k: "un roi" };
const MANY: Record<PieceSymbol, string> = { p: "pions", n: "cavaliers", b: "fous", r: "tours", q: "dames", k: "rois" };

/** « une tour et 2 pions ». */
function pieceList(pieces: readonly PieceSymbol[]): string {
  const words = [...Map.groupBy(pieces, (piece) => piece)].map(([piece, { length }]) => (length === 1 ? ONE[piece] : `${length} ${MANY[piece]}`));
  return words.length > 1 ? `${words.slice(0, -1).join(", ")} et ${words.at(-1)}` : words[0];
}

/** « une tour contre 2 pions ». */
const trade = (more: readonly PieceSymbol[], less: readonly PieceSymbol[]) => pieceList(more) + (less.length > 0 ? ` contre ${pieceList(less)}` : "");

const isExchange = (more: readonly PieceSymbol[], less: readonly PieceSymbol[]) => more.length === 1 && more[0] === "r" && less.length === 1 && (less[0] === "n" || less[0] === "b");

/** La raison, en une ou deux phrases. */
export function describeFaultReason(reason: FaultReason): string {
  if (reason.kind === "mated") return "Tu te fais mater de force.";
  if (reason.kind === "missed_mate") return "Tu avais un mat forcé.";
  if (reason.kind === "unclear") return `Le matériel ne l'explique pas, au moins sur les ${REASON_PLIES / 2} coups qui suivent : c'est ta position qui devient moins bonne.`;
  const isLoss = reason.kind === "loses";
  const [more, less] = isLoss ? [reason.lost, reason.gained] : [reason.gained, reason.lost];
  const what = isExchange(more, less) ? `la qualité (${trade(more, less)})` : trade(more, less);
  const when = reason.moves === 0 ? "" : reason.moves === 1 ? " au coup suivant" : ` en ${reason.moves + 1} coups`;
  const fact = reason.promotes
    ? isLoss ? `Ton adversaire fait une dame${when}.` : `Tu pouvais faire une dame${when}.`
    : `${isLoss ? "Tu perds" : "Le bon coup gagnait"} ${what}${when}.`;
  const instead = reason.instead && (isLoss ? ` Avec le bon coup, tu perdais seulement ${trade(reason.instead.lost, reason.instead.gained)}.` : ` Le tien gagne seulement ${trade(reason.instead.gained, reason.instead.lost)}.`);
  return fact + (instead ?? "") + (reason.isPartial ? " Ça n'explique pas tout : ta position devient aussi moins bonne." : "");
}

/** Un coup calme : ni prise, ni échec, ni promotion. Sa force ne se voit pas sur le moment. */
export const isQuiet = (san: string) => !/[x+#=]/.test(san);

/** La position où l'adversaire rejouerait aussitôt, pour lire ce qu'il menace ; `null` si le joueur est en échec. */
export function threatPosition(fen: string): string | null {
  const board = new Chess(fen);
  return board.isCheck() ? null : (withTurnFlipped(board)?.fen() ?? null);
}

const THREAT_PLIES = 6;

/** Ce que l'adversaire ferait d'un second coup : `threatFen` vient de `threatPosition`, `line` en est la suite du moteur. `null` : ni mat ni matériel. */
export function describeThreat(threatFen: string, line: readonly string[]): string | null {
  const [first] = replayLine(threatFen, line);
  if (!first) return null;
  const threatener: Color = threatFen.split(" ")[1] === "b" ? "b" : "w";
  const { settled, mate } = readLine(threatFen, undefined, line.slice(0, THREAT_PLIES), threatener);
  if (mate === threatener) return first.san.endsWith("#") ? `${first.san}, mat` : `${first.san}, puis mat`;
  const outcome = outcomeOf(settled);
  if (!outcome || outcome.balance < 1) return null;
  return outcome.promotes ? `${first.san}, pour faire une dame` : `${first.san}, qui gagne ${trade(outcome.gained, outcome.lost)}`;
}
