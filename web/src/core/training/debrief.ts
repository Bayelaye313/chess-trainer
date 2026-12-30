/**
 * « Le débrief de ta session » : le résultat des parties enchaînées, et le coup
 * le plus coûteux de chacune.
 */
import { CHAIN_FAULT } from "./error-chains";
import type { ObjectiveId } from "./objective";
import { costlyMoves, gameCosts, type CostedGame, type CostedMove, type CostId } from "./point-costs";

export const DEBRIEF_MOMENTS = 5;

export interface DebriefMove extends CostedMove {
  bestUci: string | null;
}

export interface DebriefGame extends CostedGame {
  id: string;
  opponentName: string | null;
  /** 1, 0,5 ou 0. */
  points: number;
  /** Vide tant que la partie n'est pas analysée. */
  moves: readonly DebriefMove[];
}

export interface DebriefMoment {
  gameId: string;
  opponentName: string | null;
  ply: number;
  san: string;
  kind: CostId;
  /** Chances de gain avant et après le coup, en points. */
  before: number;
  after: number;
  isObjective: boolean;
}

/** Un moment rejoué : trouvé du premier coup, au second essai, ou pas. */
export type DebriefOutcome = "found" | "second" | "missed";
export const DEBRIEF_SCORE: Record<DebriefOutcome, number> = { found: 1, second: 0.5, missed: 0 };
/** Essais avant la solution. */
export const DEBRIEF_TRIES = 2;

export interface Debrief {
  games: number;
  points: number;
  analysed: number;
  /** Un par partie au plus : ceux de l'objectif, puis les plus coûteux. */
  moments: DebriefMoment[];
  /** Parties où il y a un moment à revoir, au-delà de ceux proposés compris. */
  gamesWithMoment: number;
  /** Parties analysées où le défaut de l'objectif apparaît. */
  objective: { id: ObjectiveId; games: number } | null;
}

/** Le pire coup de la partie ; celui de l'objectif passe devant, même moins cher. */
function worstMoment({ id: gameId, opponentName, moves }: DebriefGame, objective: ObjectiveId | null): (DebriefMoment & { loss: number }) | null {
  const [worst] = costlyMoves(moves, true)
    // Une vraie faute, dont on connaît la correction.
    .filter(({ move, loss }) => loss >= CHAIN_FAULT && move.bestUci !== null)
    .toSorted((a, b) => Number(b.id === objective) - Number(a.id === objective) || b.loss - a.loss);
  if (!worst) return null;
  const { move, id, before, loss } = worst;
  return { gameId, opponentName, ply: move.ply, san: move.san, kind: id, before, after: before - loss, isObjective: id === objective, loss };
}

export function computeDebrief(games: readonly DebriefGame[], objective: ObjectiveId | null): Debrief {
  const analysed = games.filter(({ moves }) => moves.length > 0);
  const moments = analysed.flatMap((game) => worstMoment(game, objective) ?? []).toSorted((a, b) => Number(b.isObjective) - Number(a.isObjective) || b.loss - a.loss);
  return {
    games: games.length,
    points: games.reduce((sum, { points }) => sum + points, 0),
    analysed: analysed.length,
    moments: moments.slice(0, DEBRIEF_MOMENTS).map(({ gameId, opponentName, ply, san, kind, before, after, isObjective }) => ({ gameId, opponentName, ply, san, kind, before, after, isObjective })),
    gamesWithMoment: moments.length,
    objective: objective && analysed.length > 0 ? { id: objective, games: analysed.filter((game) => gameCosts(game, true)[objective] > 0).length } : null,
  };
}
