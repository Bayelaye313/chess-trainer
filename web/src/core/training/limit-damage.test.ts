import { describe, expect, it } from "vitest";
import type { ChainMove } from "./error-chains";
import { drawHoldSession, findHoldStarts, judgeHold } from "./limit-damage";

/** `evals` : centipions vus des Blancs, avant chaque demi-coup, puis après le dernier. Le joueur a les Blancs. */
const moves = (evals: readonly number[]): ChainMove[] =>
  evals.slice(0, -1).map((cp, i) => ({ ply: i + 1, side: i % 2 ? "b" : "w", byPlayer: i % 2 === 0, san: `m${i + 1}`, cpBefore: cp, mateBefore: null, cpAfter: evals[i + 1], mateAfter: null }));
const read = (evals: readonly number[]) => findHoldStarts(moves(evals)).map(({ mistake, reply, next, isChained }) => [mistake.ply, reply.ply, next.ply, isChained]);

describe("findHoldStarts", () => {
  it("reprend juste après la faute et la réponse adverse", () => {
    expect(read([0, -150, -150, -150, -150, -150])).toEqual([[1, 2, 3, false]]);
    expect(read([150, 0, 0, -150, -150, -150])).toEqual([[1, 2, 3, true], [3, 4, 5, false]]);
    expect(findHoldStarts(moves([0, -150, -150, -150]))[0].cost).toBeCloseTo(13.5, 0);
  });

  it("écarte la partie déjà jouée et l'erreur adverse en retour", () => {
    expect(read([0, -900, -900, -900])).toEqual([]);
    expect(read([0, -200, 100, 100])).toEqual([]);
  });
});

it("tire au plus cinq positions, une par partie, dont trois fautes enchaînées", () => {
  const make = (prefix: string, count: number, isChained: boolean) => Array.from({ length: count }, (_, i) => ({ id: `${prefix}${i}`, gameId: `${prefix}${i}`, isChained }));
  const drawn = drawHoldSession([...make("a", 10, false), ...make("b", 10, true)], new Map([["b0", { score: 1, at: 1 }]]));
  expect(new Set(drawn.map(({ gameId }) => gameId)).size).toBe(5);
  expect(drawn.filter(({ isChained }) => isChained).length).toBeGreaterThanOrEqual(3);
  expect(drawn.map(({ id }) => id)).not.toContain("b0");
  expect(drawHoldSession(make("a", 2, false), new Map())).toHaveLength(2);
  expect(drawHoldSession([], new Map())).toEqual([]);
  expect(drawHoldSession([...make("a", 10, false), ...make("b", 10, true)], new Map(), undefined, 2)).toHaveLength(2);
});

describe("judgeHold", () => {
  const OPEN = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
  const at = (cpBefore: number | null, cpAfter: number | null, fenAfter = OPEN) => ({ fenAfter, cpBefore, mateBefore: null, cpAfter, mateAfter: null });

  it("compte une faute à partir de dix points, dans les deux camps", () => {
    expect(judgeHold(at(0, -50), "w")).toMatchObject({ before: 50, isFault: false });
    expect(judgeHold(at(0, -150), "w")).toMatchObject({ isFault: true });
    expect(judgeHold(at(0, -150), "b")).toMatchObject({ isFault: false });
    expect(judgeHold({ ...at(0, null), mateAfter: -3 }, "w")).toMatchObject({ after: 0, isFault: true });
  });

  it("accepte la nulle en position inférieure, pas en position supérieure", () => {
    const stalemate = "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1";
    expect(judgeHold(at(-200, null, stalemate), "w")).toMatchObject({ after: 50, isFault: false });
    expect(judgeHold(at(900, null, stalemate), "w")).toMatchObject({ isFault: true });
    expect(judgeHold(at(900, null, "7k/6Q1/6K1/8/8/8/8/8 b - - 0 1"), "w")).toMatchObject({ after: 100, isFault: false });
  });

  it("ne juge pas sans évaluation", () => {
    expect(judgeHold(at(null, 0), "w")).toBeNull();
    expect(judgeHold(at(0, null), "w")).toBeNull();
  });
});
