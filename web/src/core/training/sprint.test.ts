import { describe, expect, it } from "vitest";
import { costliestMoves, drawSprintSession, findSprintStart, hasKept, longestThink, reflexesOf, SPRINT_FROM_PLY, SPRINT_SESSION_SIZE, type SprintPly } from "./sprint";

/** Coups du joueur (Blancs) à partir de `from`, avec l'évaluation avant chacun ; le dernier nombre est celle de la fin. */
function game(from: number, ...evals: number[]): SprintPly[] {
  return evals.slice(0, -1).flatMap((cp, index) => {
    const ply = from + index * 2;
    return [
      { ply, side: "w" as const, byPlayer: true, cpBefore: cp, mateBefore: null, cpAfter: evals[index + 1], mateAfter: null },
      { ply: ply + 1, side: "b" as const, byPlayer: false, cpBefore: evals[index + 1], mateBefore: null, cpAfter: evals[index + 1], mateAfter: null },
    ];
  });
}

describe("findSprintStart", () => {
  it("part deux coups avant la faute la plus chère", () => {
    const found = findSprintStart(game(61, 300, 300, 150, 300, 300, 300, -300))!;
    expect(found.start.ply).toBe(67);
    expect(found.slip?.ply).toBe(71);
  });

  it("ne remonte ni avant la fin de partie, ni dans une position perdue", () => {
    expect(findSprintStart(game(59, 300, 300, -300))).toMatchObject({ start: { ply: SPRINT_FROM_PLY }, slip: { ply: 61 } });
    expect(findSprintStart(game(61, -500, 300, -300))).toMatchObject({ start: { ply: 63 }, slip: { ply: 63 } });
  });

  it("sans faute, prend la première position à garder", () => {
    expect(findSprintStart(game(61, -500, 200, 200, 200))).toMatchObject({ start: { ply: 63 }, slip: null });
  });

  it("écarte une partie courte, perdue ou déjà gagnée", () => {
    expect(findSprintStart(game(41, 300, 300, -300))).toBeNull();
    expect(findSprintStart(game(61, -500, -500))).toBeNull();
    expect(findSprintStart(game(61, 2000, 2000))).toBeNull();
  });

  it("lit les chances du côté des Noirs", () => {
    const black = game(61, -500, -500).map((ply) => ({ ...ply, side: ply.side === "w" ? ("b" as const) : ("w" as const), ply: ply.ply + 1 }));
    expect(findSprintStart(black)?.start.ply).toBe(62);
  });
});

it("hasKept : une position gagnante peut baisser tant qu'elle le reste ; une égale ne doit pas céder", () => {
  expect(hasKept(97, 66)).toBe(true);
  expect(hasKept(97, 60)).toBe(false);
  expect(hasKept(50, 40)).toBe(true);
  expect(hasKept(50, 30)).toBe(false);
  expect(hasKept(60, 50)).toBe(true);
});

it("costliestMoves : les deux coups les plus chers, et rien si aucun n'approche d'une faute", () => {
  expect(costliestMoves([2, 12, -30, 40, 8])).toEqual([3, 1]);
  expect(costliestMoves([2, 6, -5])).toEqual([]);
});

it("reflexesOf : le geste, et le coup joué sans regarder", () => {
  expect(reflexesOf({ gesture: "king", spentMs: 1500 })).toEqual(["king", "quick"]);
  expect(reflexesOf({ gesture: null, spentMs: 4000 })).toEqual([]);
});

it("longestThink : le coup le plus long, même s'il n'a jamais été joué", () => {
  expect(longestThink([{ san: "Kd4", spentMs: 3000 }, { san: "Kc4", spentMs: 18_000 }])).toEqual({ san: "Kc4", spentMs: 18_000 });
  expect(longestThink([{ san: "Kd4", spentMs: 3000 }])).toEqual({ san: null, spentMs: 27_000 });
});

it("drawSprintSession : surtout des avantages perdus, une position par partie", () => {
  const all = Array.from({ length: 20 }, (_, i) => ({ id: `${i}`, gameId: `${i}`, hasSlipped: i < 10 }));
  const drawn = drawSprintSession(all, new Map());
  expect(new Set(drawn.map(({ id }) => id)).size).toBe(SPRINT_SESSION_SIZE);
  expect(drawn.filter(({ hasSlipped }) => hasSlipped).length).toBeGreaterThanOrEqual(3);
});
