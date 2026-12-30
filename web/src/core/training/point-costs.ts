/**
 * « Où partent tes points » : ce que chaque genre d'erreur coûte, dans une même
 * unité, le point de partie (victoire 1, nulle ½).
 *
 * Un coup qui fait passer les chances de gain de 60 % à 40 % coûte 0,2 point.
 * Chaque coup n'est compté qu'une fois : les lignes s'additionnent. Vérifié sur
 * 206 parties : 0,64 point par partie prévu ainsi, 0,68 marqué.
 */
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { moveClock } from "@/core/chess/move-times";
import type { GamePhase } from "@/core/chess/types";
import { BIG_ERROR, TENABLE } from "./defeats";
import { CHAIN_FAULT, chainMoves, type ChainMove } from "./error-chains";
import { winLoss } from "./quick-decision";
import { LOW_CLOCK_MS } from "./time-pressure";

/** Ce que les exercices travaillent, puis les petites pertes, coup après coup. */
export const FAULT_COSTS = ["big_error", "missed_chance", "fault", "chained", "flag"] as const;
export const SMALL_COSTS = ["small_opening", "small_middlegame", "small_endgame"] as const;
export type CostId = (typeof FAULT_COSTS)[number] | (typeof SMALL_COSTS)[number];
const COST_IDS: readonly CostId[] = [...FAULT_COSTS, ...SMALL_COSTS];

export const COSTS_MIN_GAMES = 20;
/** 95 % pour l'ENSEMBLE des huit lignes, dans les deux sens (Bonferroni). */
const CERTAIN_Z = 2.74;

export interface CostedMove extends ChainMove {
  phase: GamePhase;
  clockMs: number | null;
  thinkSeconds: number | null;
}

export interface CostedGame {
  timeControl: string | null;
  lostOnTime: { player: boolean; opponent: boolean };
  /** Tous les coups, dans l'ordre. */
  moves: readonly CostedMove[];
}

export interface Cost {
  id: CostId;
  /** Points perdus par partie. */
  player: number;
  opponent: number;
  /** Écart avec les adversaires au-delà du hasard ; `null` sinon. */
  versus: "more" | "less" | null;
}

export interface PointCosts {
  games: number;
  /** Du plus cher au moins cher pour le joueur ; vide sous `COSTS_MIN_GAMES` parties. */
  costs: Cost[];
  total: { player: number; opponent: number };
  /** Part du total perdue par le joueur avec moins d'une minute, chute de pendule comprise. */
  rushed: number;
}

const SMALL: Record<GamePhase, CostId> = { opening: "small_opening", middlegame: "small_middlegame", endgame: "small_endgame" };

export interface CostlyMove<Move extends CostedMove> {
  move: Move;
  id: CostId;
  /** Chances de gain avant le coup, puis perdues, en points. */
  before: number;
  loss: number;
}

/** Les coups d'un camp qui ont coûté quelque chose, chacun sur une seule ligne. */
export function costlyMoves<Move extends CostedMove>(moves: readonly Move[], byPlayer: boolean): CostlyMove<Move>[] {
  const isEvaluated = (move: CostedMove) => move.cpBefore !== null || move.mateBefore !== null;
  const lossOf = (move: CostedMove | undefined) => (move && isEvaluated(move) ? (winLoss(move, move.side) ?? 0) : 0);
  const chained = new Set(chainMoves(moves, byPlayer).flatMap(({ move, isFault, previous }) => (isFault && previous ? [move.ply] : [])));

  return moves.flatMap((move, index) => {
    const loss = lossOf(move);
    if (move.byPlayer !== byPlayer || loss === 0) return [];
    const before = winPercentFromWhitePov(move.cpBefore, move.mateBefore, move.side === "w");
    const id: CostId =
      loss < CHAIN_FAULT ? SMALL[move.phase]
      : lossOf(moves[index - 1]) >= CHAIN_FAULT ? "missed_chance"
      : chained.has(move.ply) ? "chained"
      : loss >= BIG_ERROR && before >= TENABLE ? "big_error"
      : "fault";
    return [{ move, id, before, loss }];
  });
}

/** Points perdus par un camp dans une partie, ligne par ligne. */
export function gameCosts({ timeControl, lostOnTime, moves }: CostedGame, byPlayer: boolean): Record<CostId, number> & { rushed: number } {
  const costs = { ...(Object.fromEntries(COST_IDS.map((id) => [id, 0])) as Record<CostId, number>), rushed: 0 };
  for (const { move, id, loss } of costlyMoves(moves, byPlayer)) {
    costs[id] += loss / 100;
    const clock = moveClock(move, timeControl);
    if (clock && clock.beforeMs < LOW_CLOCK_MS) costs.rushed += loss / 100;
  }

  if (byPlayer ? lostOnTime.player : lostOnTime.opponent) {
    // Ce que valait encore la position quand la pendule est tombée.
    const last = moves.findLast((move) => move.cpAfter !== null || move.mateAfter !== null);
    const own = last && (last.byPlayer === byPlayer ? last.side : last.side === "w" ? "b" : "w");
    costs.flag = last ? winPercentFromWhitePov(last.cpAfter, last.mateAfter, own === "w") / 100 : 0;
    costs.rushed += costs.flag;
  }
  return costs;
}

export function computePointCosts(games: readonly CostedGame[]): PointCosts {
  const count = games.length;
  if (count < COSTS_MIN_GAMES) return { games: count, costs: [], total: { player: 0, opponent: 0 }, rushed: 0 };
  const read = games.map((game) => ({ player: gameCosts(game, true), opponent: gameCosts(game, false) }));
  const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / count;

  const costs = COST_IDS.map((id): Cost => {
    // Partie par partie : les deux camps ont joué les mêmes positions.
    const gaps = read.map(({ player, opponent }) => player[id] - opponent[id]);
    const gap = mean(gaps);
    const spread = Math.sqrt(gaps.reduce((sum, value) => sum + (value - gap) ** 2, 0) / (count - 1) / count);
    const isNet = Math.abs(gap) > CERTAIN_Z * spread;
    return { id, player: mean(read.map(({ player }) => player[id])), opponent: mean(read.map(({ opponent }) => opponent[id])), versus: !isNet ? null : gap > 0 ? "more" : "less" };
  });
  const sum = (side: "player" | "opponent") => costs.reduce((all, cost) => all + cost[side], 0);
  return { games: count, costs: costs.toSorted((a, b) => b.player - a.player), total: { player: sum("player"), opponent: sum("opponent") }, rushed: mean(read.map(({ player }) => player.rushed)) };
}
