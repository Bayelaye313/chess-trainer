import { expect, it } from "vitest";
import { computeQueenEffect, QUEEN_MIN_GAMES, wasFreeQueenTrade, type QueenGame, type QueenMove } from "./queen-effect";

const move = (isOwn: boolean, hasQueens: boolean, loss: number, before = 50): QueenMove => ({ isOwn, hasQueens, before, after: before - loss });

/** Pertes par coup [joueur, adversaire], avec puis sans les dames ; elles varient un peu d'une partie à l'autre. */
function play(count: number, on: [number, number], off: [number, number], over: Partial<QueenGame> = {}): QueenGame[] {
  return Array.from({ length: count }, (_, i) => {
    const noise = (i % 3) - 1;
    const both = (hasQueens: boolean, [own, opponent]: [number, number]) => [0, 1, 2].flatMap(() => [move(true, hasQueens, own + noise), move(false, hasQueens, opponent - noise)]);
    return { points: 1, hasQueensLater: i % 2 === 0, moves: [...both(true, on), ...both(false, off)], ...over };
  });
}

it("reconnaît un avantage qui disparaît avec les dames", () => {
  const effect = computeQueenEffect(play(60, [2, 5], [3, 3]));
  expect(effect).toMatchObject({ verdict: "with", isEdgeLeft: false, score: { with: { games: 30, points: 30 }, without: { games: 30, points: 30 } } });
  expect(effect!.with.own).toBeCloseTo(2);
  expect(effect!.with.opponent).toBeCloseTo(5);
  expect(computeQueenEffect(play(60, [2, 8], [2, 4]))).toMatchObject({ verdict: "with", isEdgeLeft: true });
  expect(computeQueenEffect(play(60, [3, 3], [2, 5]))).toMatchObject({ verdict: "without", isEdgeLeft: false });
  expect(computeQueenEffect(play(60, [2, 4], [2, 4]))).toMatchObject({ verdict: "even" });
});

it("ne se prononce pas sur quelques parties, même très parlantes", () => {
  expect(computeQueenEffect(play(QUEEN_MIN_GAMES - 1, [1, 9], [3, 3]))).toBeNull();
  // Un écart porté par une seule partie n'est pas net.
  const flat = play(40, [3, 3], [3, 3]);
  const spike: QueenGame = { points: 1, hasQueensLater: null, moves: [...Array.from({ length: 20 }, () => move(false, true, 40)), move(true, true, 0)] };
  expect(computeQueenEffect([...flat, spike])).toMatchObject({ verdict: "even" });
});

it("ignore les parties déjà jouées", () => {
  const decided = play(60, [2, 5], [3, 3]).map((game) => ({ ...game, moves: [...game.moves, move(true, true, 60, 96), move(false, true, 0, 4)] }));
  expect(computeQueenEffect(decided)!.with.own).toBeCloseTo(2);
});

it("ne reproche pas un échange qui s'imposait, ni celui d'une partie gagnée", () => {
  const checked = (trade: number, keep: number) => ({ trade: { chances: trade, line: [] }, keep: { chances: keep, line: [] } });
  expect(wasFreeQueenTrade(checked(52, 52))).toBe(true);
  expect(wasFreeQueenTrade(checked(47, 60))).toBe(true);
  expect(wasFreeQueenTrade(checked(60, 50))).toBe(false);
  expect(wasFreeQueenTrade(checked(87, 85))).toBe(false);
  expect(wasFreeQueenTrade(checked(5, 6))).toBe(false);
});
