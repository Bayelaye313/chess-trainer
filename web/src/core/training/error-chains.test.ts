import { describe, expect, it } from "vitest";
import { chainMoves, computeErrorChains, type ChainGame, type ChainMove } from "./error-chains";

const AT = new Date("2026-12-01T12:00:00Z");
/** `evals` : centipions vus des Blancs, avant chaque demi-coup, puis après le dernier. Le joueur a les Blancs. */
const moves = (evals: readonly number[]): ChainMove[] =>
  evals.slice(0, -1).map((cp, i) => ({ ply: i + 1, side: i % 2 ? "b" : "w", byPlayer: i % 2 === 0, san: `m${i + 1}`, cpBefore: cp, mateBefore: null, cpAfter: evals[i + 1], mateAfter: null }));
const game = (id: string, evals: readonly number[], playedAt = AT): ChainGame => ({ id, playedAt, opponentName: "X", moves: moves(evals) });
const read = (evals: readonly number[]) => chainMoves(moves(evals), true).map(({ move, isFault, previous }) => [move.ply, isFault, previous?.ply ?? null]);

describe("chainMoves", () => {
  it("rattache une faute aux deux coups suivants, pas au troisième", () => {
    expect(read([0, -150, -150, -150, -150, -150, -150, -150])).toEqual([[1, true, null], [3, false, 1], [5, false, 1], [7, false, null]]);
  });

  it("garde la faute la plus proche", () => {
    expect(read([150, 0, 0, -150, -150, -150])).toEqual([[1, true, null], [3, true, 1], [5, false, 3]]);
  });

  it("écarte la chance manquée après une erreur adverse, et la partie déjà jouée", () => {
    // Les Noirs se trompent au 2e demi-coup, le joueur rend l'avantage au 3e.
    expect(read([0, 0, 200, 0])).toEqual([[1, false, null]]);
    expect(read([0, -900, -900, -1500])).toEqual([[1, true, null]]);
  });

  it("ignore un coup sans évaluation", () => {
    const [one] = moves([0, -300]);
    expect(chainMoves([{ ...one, cpBefore: null }], true)).toEqual([]);
    expect(chainMoves([{ ...one, cpAfter: null }], true)).toEqual([]);
  });
});

describe("computeErrorChains", () => {
  it("compte les deux camps et liste les enchaînements du plus récent au plus ancien", () => {
    const later = new Date("2026-12-05T12:00:00Z");
    const report = computeErrorChains([game("a", [150, 0, 0, -150]), game("b", [150, 0, 0, -150], later), game("c", [0, 0, 0, 0])]);
    expect(report).toMatchObject({ games: 3, player: { after: { bad: 2, total: 2 }, otherwise: { bad: 2, total: 4 } }, opponent: { otherwise: { bad: 0, total: 1 } }, verdict: null });
    expect(report.chains.map(({ gameId, first, second }) => [gameId, first.ply, second.ply])).toEqual([["b", 1, 3], ["a", 1, 3]]);
  });

  it("ne conclut que sur un écart net", () => {
    const calm = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const many = (id: string, count: number, evals: readonly number[]) => Array.from({ length: count }, (_, i) => game(`${id}${i}`, evals));
    // Une faute, puis une autre au coup suivant.
    expect(computeErrorChains([...many("x", 20, [150, 0, 0, -150, -150, -150, -150]), ...many("y", 60, calm)]).verdict).toBe("chains");
    // Une seule faute par partie : jamais d'enchaînement.
    expect(computeErrorChains([...many("x", 30, [150, 0, 0, 0, 0, 0, 0]), ...many("y", 30, calm)]).verdict).toBe("unclear");
    expect(computeErrorChains(many("x", 19, [150, 0, 0, -150, -150, -150, -150])).verdict).toBeNull();
    expect(computeErrorChains([])).toMatchObject({ games: 0, verdict: null, chains: [] });
  });
});
