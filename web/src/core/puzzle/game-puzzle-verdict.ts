/**
 * Contrôle complet d'un puzzle tiré d'une partie : analyse pli par pli, puis
 * verdict (garder ou purger). Partagé par l'audit automatique après import
 * (`server/import/audit-puzzles.ts`) et `scripts/audit-game-puzzles.mts`.
 * Les règles elles-mêmes vivent dans `game-puzzle-audit.ts`.
 */
import { Chess } from "chess.js";
import type { MistakeDeckId } from "@/core/chess/decks";
import {
  buildGameErrorComment,
  flipLine,
  isAccusationRefuted,
  isForcedMateFor,
  isForcedReply,
  judgeSolverPly,
  materialSwingAlong,
  recalibrateGamePuzzleDeck,
  type EngineLine,
} from "./game-puzzle-audit";

export const AUDIT_DEPTH = 16;
const SOLVER_MULTIPV = 5;
const REPLY_MULTIPV = 3;

export interface AuditEngine {
  /** Lignes triées (la meilleure d'abord), score du point de vue du camp au trait. */
  analyse(fen: string, depth: number, multiPv: number, searchMove?: string): Promise<EngineLine[]>;
}

export interface AuditedPuzzle {
  id: string;
  fenBefore: string;
  solution: readonly string[];
  solutionSan: readonly string[];
  playedUci: string | null;
}

export interface PlyRecord {
  i: number;
  fen: string;
  expected: string;
  lines: EngineLine[];
  /** Score du coup attendu (`searchmoves`) quand il n'est pas dans `lines`. */
  expectedLine: EngineLine | null;
}

export interface AnalysisRecord {
  id: string;
  error: string | null;
  plies: PlyRecord[];
  /** Meilleure ligne après le coup joué dans la partie (POV de l'adversaire, au trait). */
  afterPlayed: EngineLine | null;
  /** Le coup joué matait : impossible d'y voir une faute. */
  playedMates: boolean;
}

export type PuzzleVerdict =
  | { action: "purge"; reason: string }
  | {
      action: "keep";
      deck: MistakeDeckId;
      solution: string[];
      solutionSan: string[];
      truncatedFrom: number | null;
      alternatives: string[][] | null;
      coachComment: string | null;
    };

function tryMove(board: Chess, uci: string): boolean {
  try {
    board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return true;
  } catch {
    return false;
  }
}

export async function analyseGamePuzzle(engine: AuditEngine, puzzle: AuditedPuzzle): Promise<AnalysisRecord> {
  const record: AnalysisRecord = { id: puzzle.id, error: null, plies: [], afterPlayed: null, playedMates: false };
  const { solution, playedUci } = puzzle;
  let board: Chess;
  try {
    board = new Chess(puzzle.fenBefore);
  } catch {
    return { ...record, error: "fen invalide" };
  }
  if (solution.length === 0) return { ...record, error: "solution vide" };

  // Coup joué dans la partie : légal ? matait-il ? sinon, meilleure réponse adverse.
  if (playedUci) {
    const played = new Chess(puzzle.fenBefore);
    if (!tryMove(played, playedUci)) return { ...record, error: `coup joué illégal ${playedUci}` };
    if (played.isCheckmate()) record.playedMates = true;
    else if (played.isDraw() || played.isStalemate()) record.afterPlayed = { kind: "cp", v: 0, pv: [] };
    else record.afterPlayed = (await engine.analyse(played.fen(), AUDIT_DEPTH, 1))[0] ?? null;
  }

  for (let i = 0; i < solution.length; i += 1) {
    const fen = board.fen();
    const expected = solution[i];
    const legal = board.moves({ verbose: true }).some((m) => m.from + m.to + (m.promotion ?? "") === expected);
    if (!legal) return { ...record, error: `coup ${expected} illégal au pli ${i}` };

    const solverPly = i % 2 === 0;
    const lines = await engine.analyse(fen, AUDIT_DEPTH, solverPly ? SOLVER_MULTIPV : REPLY_MULTIPV);
    const inLines = lines.some((line) => line.pv[0] === expected);
    const expectedLine = inLines ? null : ((await engine.analyse(fen, AUDIT_DEPTH, 1, expected))[0] ?? null);
    record.plies.push({ i, fen, expected, lines, expectedLine });

    // Arrêt dès le premier pli non forcé : la suite serait tronquée là de toute façon.
    const ok = solverPly ? judgeSolverPly(expected, lines, expectedLine).ok : isForcedReply(expected, lines, expectedLine);
    if (!ok) break;
    tryMove(board, expected);
    if (board.isGameOver()) break;
  }
  return record;
}

export function decideGamePuzzle(puzzle: AuditedPuzzle, record: AnalysisRecord): PuzzleVerdict {
  const purge = (reason: string): PuzzleVerdict => ({ action: "purge", reason });
  if (record.error) return purge(`illegal: ${record.error}`);

  const { solution, solutionSan, playedUci, fenBefore } = puzzle;
  const [first] = record.plies;
  if (!first) return purge("no-line");
  const firstVerdict = judgeSolverPly(first.expected, first.lines, first.expectedLine);
  if (!firstVerdict.ok) return purge(firstVerdict.reason);

  // L'accusation : le coup joué dans la partie était-il vraiment une faute ?
  if (!playedUci) return purge("accusation-refuted: coup joué inconnu");
  if (playedUci === first.expected) return purge("accusation-refuted: coup joué = solution");
  if (record.playedMates) return purge("accusation-refuted: le coup joué matait");
  if (!record.afterPlayed) return purge("no-line");
  const best = first.lines.find((line) => line.pv[0] === first.expected) ?? first.expectedLine!;
  if (isAccusationRefuted(best, record.afterPlayed)) return purge("accusation-refuted");

  // Suite : tronquée au dernier coup du solveur dont tout le chemin est forcé.
  let keep = 1;
  const alternatives: string[][] = [firstVerdict.alternatives];
  for (const ply of record.plies.slice(1)) {
    if (ply.i % 2 === 1) {
      if (!isForcedReply(ply.expected, ply.lines, ply.expectedLine)) break;
      alternatives.push([]);
      continue;
    }
    const verdict = judgeSolverPly(ply.expected, ply.lines, ply.expectedLine);
    if (!verdict.ok) break;
    alternatives.push(verdict.alternatives);
    keep = ply.i + 1;
  }
  const keptAlternatives = alternatives.slice(0, keep);

  const me = new Chess(fenBefore).turn();
  const deck = recalibrateGamePuzzleDeck({
    fenBefore,
    mateMissed: isForcedMateFor(best) && !isForcedMateFor(flipLine(record.afterPlayed)),
    materialLostByPlayed: -materialSwingAlong(fenBefore, [playedUci, ...record.afterPlayed.pv], me),
    materialWonByBest: materialSwingAlong(fenBefore, best.pv, me),
  });
  const comment = buildGameErrorComment({ fenBefore, playedUci, best, afterPlayed: record.afterPlayed, deck });

  return {
    action: "keep",
    deck,
    solution: solution.slice(0, keep),
    solutionSan: solutionSan.slice(0, keep),
    truncatedFrom: keep < solution.length ? solution.length : null,
    alternatives: keptAlternatives.some((list) => list.length > 0) ? keptAlternatives : null,
    coachComment: comment?.raw ?? null,
  };
}
