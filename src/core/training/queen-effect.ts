/**
 * « Avec ou sans les dames » : le joueur perd-il moins que ses adversaires à
 * chaque coup, et cet avantage survit-il à l'échange des dames ? Comparer les
 * deux camps dans les mêmes parties écarte le niveau, la cadence et l'ouverture.
 * La marge d'erreur se calcule par PARTIE, pas par coup.
 */
import type { CheckedTrade } from "./trade-choice";

/** Parties avec des coups joués sans les dames, et autant avec, pour en parler. */
export const QUEEN_MIN_GAMES = 30;
/** Hors de ces chances de gain, un coup ne peut presque plus rien perdre, ou presque plus rien gagner. */
const MIN_CHANCES = 10;
const MAX_CHANCES = 90;
const SIGNIFICANT_Z = 2.39;
/** Au-delà, l'échange valait nettement mieux : il s'imposait. */
const FREE_MAX_GAIN = 5;
/** Au-delà, la partie est presque gagnée : simplifier est une bonne idée. */
const WINNING = 80;

export interface QueenMove {
  isOwn: boolean;
  hasQueens: boolean;
  /** Chances de gain du camp qui joue, avant et après son coup. */
  before: number;
  after: number;
}

export interface QueenGame {
  /** 1, 0,5 ou 0. */
  points: number;
  /** Coups après l'ouverture, des deux camps. */
  moves: readonly QueenMove[];
  /** Les dames sont-elles encore là au coup 20 ? `null` : partie finie avant. */
  hasQueensLater: boolean | null;
}

/** Chances de gain perdues par coup. */
export interface QueenSide {
  games: number;
  own: number;
  opponent: number;
}

export interface QueenScore {
  games: number;
  points: number;
}

export interface QueenEffect {
  with: QueenSide;
  without: QueenSide;
  /** Là où le joueur domine nettement plus ses adversaires ; `even` : rien de net. */
  verdict: "with" | "without" | "even";
  /** L'avantage est-il net dans la moins bonne des deux situations ? */
  isEdgeLeft: boolean;
  /** Points marqués selon que les dames sont là au coup 20. */
  score: { with: QueenScore; without: QueenScore };
}

interface Loss {
  own: number;
  ownMoves: number;
  opponent: number;
  opponentMoves: number;
}

function measure(games: readonly QueenGame[], hasQueens: boolean) {
  const perGame = games.flatMap(({ moves }): Loss[] => {
    const sum: Loss = { own: 0, ownMoves: 0, opponent: 0, opponentMoves: 0 };
    for (const move of moves) {
      if (move.hasQueens !== hasQueens || move.before < MIN_CHANCES || move.before > MAX_CHANCES) continue;
      const loss = Math.max(0, move.before - move.after);
      if (move.isOwn) {
        sum.own += loss;
        sum.ownMoves += 1;
      } else {
        sum.opponent += loss;
        sum.opponentMoves += 1;
      }
    }
    return sum.ownMoves > 0 && sum.opponentMoves > 0 ? [sum] : [];
  });
  const total = (key: keyof Loss) => perGame.reduce((sum, game) => sum + game[key], 0);
  const own = total("own") / (total("ownMoves") || 1);
  const opponent = total("opponent") / (total("opponentMoves") || 1);
  const variance = perGame.reduce((sum, game) => sum + ((game.opponent - opponent * game.opponentMoves) / total("opponentMoves") - (game.own - own * game.ownMoves) / total("ownMoves")) ** 2, 0);
  return { side: { games: perGame.length, own, opponent }, edge: opponent - own, variance };
}

function score(games: readonly QueenGame[], hasQueens: boolean): QueenScore {
  const group = games.filter(({ hasQueensLater }) => hasQueensLater === hasQueens);
  return { games: group.length, points: group.reduce((sum, { points }) => sum + points, 0) };
}

/** `null` : trop peu de parties. */
export function computeQueenEffect(games: readonly QueenGame[]): QueenEffect | null {
  const on = measure(games, true);
  const off = measure(games, false);
  if (Math.min(on.side.games, off.side.games) < QUEEN_MIN_GAMES) return null;
  const spread = Math.sqrt(on.variance + off.variance);
  const z = spread === 0 ? 0 : (on.edge - off.edge) / spread;
  const verdict = z >= SIGNIFICANT_Z ? "with" : z <= -SIGNIFICANT_Z ? "without" : "even";
  const weaker = on.edge > off.edge ? off : on;
  return {
    with: on.side,
    without: off.side,
    verdict,
    isEdgeLeft: weaker.edge > 0 && weaker.edge ** 2 >= SIGNIFICANT_Z ** 2 * weaker.variance,
    score: { with: score(games, true), without: score(games, false) },
  };
}

/** Le joueur a pris la dame alors que garder valait autant, dans une partie encore à jouer. */
export function wasFreeQueenTrade({ trade, keep }: CheckedTrade): boolean {
  return trade.chances - keep.chances <= FREE_MAX_GAIN && Math.max(trade.chances, keep.chances) < WINNING && trade.chances >= MIN_CHANCES;
}
