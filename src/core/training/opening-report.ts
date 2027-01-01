/**
 * Bilan de l'ouverture d'une partie contre un bot : qui a quitté la théorie,
 * à quel coup, ce que le joueur y a perdu, et combien de coups il connaissait.
 */
import { Chess } from "chess.js";
import { locateInOpening, type OpeningBook } from "@/core/engine/opening-replies";
import { winLoss } from "./quick-decision";

export interface EvaluatedPly {
  /** 1 pour le premier coup des Blancs. */
  ply: number;
  san: string;
  bestSan: string | null;
  cpBefore: number | null;
  mateBefore: number | null;
  cpAfter: number | null;
  mateAfter: number | null;
}

export interface OpeningPath {
  /** `theory` : suivie jusqu'au bout ; `game` : partie finie avant elle. */
  endedBy: "player" | "opponent" | "theory" | "game";
  /** Coups joués avant la sortie ou la fin. */
  ply: number;
  /** Coups théoriques du joueur, jusqu'à son premier écart, même repris. */
  knownMoves: number;
}

/** Coups du joueur, après celui de la sortie, sur lesquels on mesure ce que l'inconnu lui coûte. */
const AFTER_MOVES = 5;
/** Une mesure sur moins de coups ne dirait rien. */
const AFTER_MIN_MOVES = 3;
const MAX_EXPECTED = 3;

/** `firstExitPly` : coups joués avant le premier écart du joueur, même repris ensuite. */
export function followOpening(book: OpeningBook, moves: readonly string[], playerColor: "w" | "b", firstExitPly: number | null): OpeningPath {
  const parity = playerColor === "w" ? 0 : 1;
  const close = (endedBy: OpeningPath["endedBy"], ply: number): OpeningPath => {
    const known = Math.min(ply, firstExitPly ?? ply);
    return { endedBy, ply, knownMoves: Math.ceil((known - parity) / 2) };
  };
  for (let ply = 0; ply < moves.length; ply += 1) {
    if (locateInOpening(book, moves.slice(0, ply)).replies.length === 0) return close("theory", ply);
    if (locateInOpening(book, moves.slice(0, ply + 1)).where === "out") return close(ply % 2 === parity ? "player" : "opponent", ply);
  }
  return close(locateInOpening(book, moves).replies.length === 0 ? "theory" : "game", moves.length);
}

export interface OpeningReport extends OpeningPath {
  /** Le coup qui a quitté la théorie ; `null` si personne ne l'a quittée. */
  exitSan: string | null;
  /** Ce que jouait la théorie à sa place, du plus au moins suivi. */
  expected: string[];
  /** Le joueur était sorti plus tôt, puis a repris son coup. */
  hasTakenBack: boolean;
  /** Le coup du joueur à juger : sa sortie, ou sa réponse à celle de l'adversaire. `loss` : chances de gain perdues, sur 100. */
  judged: { san: string; bestSan: string | null; loss: number } | null;
  /** Chances de gain perdues sur ses coups suivants. */
  after: { moves: number; loss: number } | null;
}

export function buildOpeningReport(
  book: OpeningBook,
  moves: readonly string[],
  playerColor: "w" | "b",
  firstExitPly: number | null,
  evaluated: readonly EvaluatedPly[],
): OpeningReport {
  const path = followOpening(book, moves, playerColor, firstExitPly);
  const report: OpeningReport = {
    ...path,
    exitSan: null,
    expected: [],
    hasTakenBack: firstExitPly !== null && (path.endedBy === "player" ? firstExitPly < path.ply : firstExitPly <= path.ply),
    judged: null,
    after: null,
  };
  if (path.endedBy !== "player" && path.endedBy !== "opponent") return report;

  const board = new Chess();
  for (const uci of moves.slice(0, path.ply)) board.move(uci);
  const fen = board.fen();
  report.exitSan = board.move(moves[path.ply]).san;
  report.expected = locateInOpening(book, moves.slice(0, path.ply))
    .replies.toSorted((a, b) => b.games - a.games)
    .slice(0, MAX_EXPECTED)
    .map(({ uci }) => new Chess(fen).move(uci).san);

  // `moves` compte à partir de 0, `ply` en base à partir de 1.
  const own = evaluated.filter(({ ply }) => ply > path.ply).toSorted((a, b) => a.ply - b.ply);
  const [first, ...next] = own.map((move) => ({ move, loss: winLoss(move, playerColor) }));
  if (first && first.loss !== null) report.judged = { san: first.move.san, bestSan: first.move.bestSan, loss: first.loss };
  const following = next.slice(0, AFTER_MOVES).flatMap(({ loss }) => (loss === null ? [] : [loss]));
  if (following.length >= AFTER_MIN_MOVES) report.after = { moves: following.length, loss: following.reduce((sum, loss) => sum + loss, 0) };
  return report;
}
