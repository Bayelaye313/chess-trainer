import { describe, expect, it } from "vitest";
import { computePointCosts, gameCosts, type CostedGame, type CostedMove, type CostId } from "./point-costs";

/** `evals` : centipions vus des Blancs, avant chaque demi-coup, puis après le dernier. Le joueur a les Blancs. */
function game(evals: readonly number[], over: Partial<CostedGame> = {}, move: Partial<CostedMove> = {}): CostedGame {
  const moves = evals.slice(0, -1).map((cp, i): CostedMove => ({
    ply: i + 1, side: i % 2 ? "b" : "w", byPlayer: i % 2 === 0, san: `m${i + 1}`, phase: "middlegame", cpBefore: cp, mateBefore: null, cpAfter: evals[i + 1], mateAfter: null, clockMs: 200_000, thinkSeconds: 5, ...move,
  }));
  return { timeControl: "300", lostOnTime: { player: false, opponent: false }, moves, ...over };
}
/** Lignes non nulles, en centièmes de point. */
const read = (one: CostedGame, byPlayer = true) => Object.fromEntries(Object.entries(gameCosts(one, byPlayer)).flatMap(([id, value]) => (value > 0.0001 ? [[id, Math.round(value * 100)]] : [])));

describe("gameCosts", () => {
  it("range chaque perte dans une seule ligne", () => {
    expect(read(game([0, -300]))).toEqual({ big_error: 25 });
    expect(read(game([0, -150]))).toEqual({ fault: 13 });
    // Déjà en dessous d'une position tenable.
    expect(read(game([-100, -500]))).toEqual({ fault: 27 });
    expect(read(game([0, -40]))).toEqual({ small_middlegame: 4 });
    expect(read(game([0, -40], {}, { phase: "endgame" }))).toEqual({ small_endgame: 4 });
    expect(read(game([150, 0, 0, -300]))).toEqual({ fault: 13, chained: 25 });
    // Les Noirs se trompent, le joueur rend tout.
    expect(read(game([0, 0, 300, 0]))).toEqual({ missed_chance: 25 });
    expect(read(game([0, 0, 300, 0]), false)).toEqual({ big_error: 25 });
  });

  it("additionne exactement ce que la partie a coûté", () => {
    const one = game([150, 0, 0, -300, -280, -500, -200, -900]);
    const lost = (byPlayer: boolean) => Object.entries(gameCosts(one, byPlayer)).reduce((sum, [id, value]) => sum + (id === "rushed" ? 0 : value), 0);
    const chances = (cp: number) => 1 / (1 + Math.exp(-0.00368208 * cp));
    expect(chances(150) - lost(true) + lost(false)).toBeCloseTo(chances(-900), 6);
  });

  it("compte ce que valait la position quand la pendule tombe", () => {
    expect(read(game([0, 0], { lostOnTime: { player: true, opponent: false } }))).toEqual({ flag: 50, rushed: 50 });
    expect(read(game([0, 300, 300], { lostOnTime: { player: true, opponent: false } }))).toMatchObject({ flag: 75 });
    expect(read(game([0, 300, 300], { lostOnTime: { player: false, opponent: true } }), false)).toMatchObject({ flag: 25 });
    expect(read(game([], { lostOnTime: { player: true, opponent: false } }))).toEqual({});
  });

  it("isole les pertes faites sous la minute, et ignore un coup sans évaluation", () => {
    expect(read(game([0, -150], {}, { clockMs: 20_000 }))).toEqual({ fault: 13, rushed: 13 });
    expect(read(game([0, -150], { timeControl: null }, { clockMs: null, thinkSeconds: null }))).toEqual({ fault: 13 });
    expect(read(game([0, -150], {}, { cpBefore: null }))).toEqual({});
    expect(read(game([0, -150], {}, { cpAfter: null }))).toEqual({});
  });
});

describe("computePointCosts", () => {
  const versus = (games: CostedGame[], id: CostId) => computePointCosts(games).costs.find((cost) => cost.id === id)?.versus;

  it("fait la moyenne par partie, du plus cher au moins cher", () => {
    const report = computePointCosts([...Array.from({ length: 10 }, () => game([0, -300])), ...Array.from({ length: 10 }, () => game([0, -40]))]);
    expect(report.costs.map(({ id }) => id).slice(0, 2)).toEqual(["big_error", "small_middlegame"]);
    expect(report.costs).toHaveLength(8);
    expect(report.costs[0].player).toBeCloseTo(0.125, 2);
    expect(report.total.player).toBeCloseTo(0.143, 2);
    expect(report.total.opponent).toBe(0);
  });

  it("ne dit « plus » ou « moins » qu'au-delà du hasard", () => {
    const mine = Array.from({ length: 15 }, () => game([0, -300]));
    const calm = Array.from({ length: 15 }, () => game([0, 0]));
    expect(versus([...mine, ...calm], "big_error")).toBe("more");
    expect(versus([...mine.slice(0, 2), ...calm, ...calm], "big_error")).toBeNull();
    expect(versus([...Array.from({ length: 15 }, () => game([0, 0, 300])), ...calm], "big_error")).toBe("less");
  });

  it("attend vingt parties", () => {
    expect(computePointCosts(Array.from({ length: 19 }, () => game([0, -300])))).toEqual({ games: 19, costs: [], total: { player: 0, opponent: 0 }, rushed: 0 });
  });
});
