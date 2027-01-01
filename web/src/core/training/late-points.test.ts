import { describe, expect, it } from "vitest";
import { computeLatePoints, isLeakingLately, promisedPoints, type LateGame } from "./late-points";

const SINCE = new Date("2026-12-29T12:00:00Z");
/** `sign` négatif : avant le premier sprint. Une partie sur `every` est perdue, les autres gagnées. */
const games = (count: number, sign: 1 | -1, every: number, speed = "Blitz"): LateGame[] =>
  Array.from({ length: count }, (_, i) => ({ playedAt: new Date(SINCE.getTime() + sign * (i + 1) * 3_600_000), speed, promised: 0.8, scored: i % every === 0 ? 0 : 1 }));

it("isLeakingLately : seules les dernières parties longues décident", () => {
  expect(isLeakingLately(games(40, -1, 2))).toBe(true);
  expect(isLeakingLately(games(19, -1, 1))).toBe(false);
  expect(isLeakingLately([...games(40, -1, 2), ...games(80, 1, 20)])).toBe(false);
});

describe("promisedPoints", () => {
  const ply = (at: number, cpBefore: number | null) => ({ ply: at, cpBefore, mateBefore: null });
  it("lit la première position évaluée après le 40e coup, du côté du joueur", () => {
    const plies = [ply(80, -900), ply(81, null), ply(82, 300), ply(83, 0)];
    const white = promisedPoints(plies, "w")!;
    expect(white).toBeGreaterThan(0.6);
    expect(promisedPoints(plies, "b")).toBeCloseTo(1 - white);
  });
  it("ignore une partie finie avant", () => expect(promisedPoints([ply(79, 0), ply(80, 0)], "w")).toBeNull());
});

describe("computeLatePoints", () => {
  it("donne le point de départ sans sprint, ou avec trop peu de parties depuis", () => {
    const all = games(40, -1, 2);
    const start = { gamesPerGroup: 0, before: { games: 40, scored: 0.5 }, after: null, verdict: null, isLeaking: true };
    expect(computeLatePoints(all, null)).toMatchObject({ ...start, gamesSince: null });
    expect(computeLatePoints([...all, ...games(19, 1, 20)], SINCE)).toMatchObject({ ...start, gamesSince: 19 });
  });

  it("compare des groupes égaux, aux mêmes cadences", () => {
    const result = computeLatePoints([...games(60, -1, 2), ...games(40, 1, 20), ...games(30, 1, 1, "Rapide")], SINCE);
    expect(result).toMatchObject({ gamesSince: 70, gamesPerGroup: 40, before: { games: 40 }, after: { games: 40, scored: 0.95 }, verdict: "better", isLeaking: false });
    expect(computeLatePoints([...games(40, -1, 20), ...games(40, 1, 2)], SINCE)).toMatchObject({ verdict: "worse", isLeaking: true });
    expect(computeLatePoints([...games(40, -1, 2), ...games(40, 1, 2)], SINCE).verdict).toBe("unclear");
  });

  it("tient compte de ce que la position promettait : plus de points dans de meilleures positions n'est pas un progrès", () => {
    const poor = games(40, -1, 2).map((game) => ({ ...game, promised: 0.5 }));
    const rich = games(40, 1, 5).map((game) => ({ ...game, promised: 0.8 }));
    expect(computeLatePoints([...poor, ...rich], SINCE)).toMatchObject({ before: { scored: 0.5 }, after: { scored: 0.8 }, verdict: "unclear" });
  });

  it("ne conclut rien d'un compte vide ou presque", () => {
    expect(computeLatePoints([], null)).toMatchObject({ before: { games: 0 }, isLeaking: false });
    expect(computeLatePoints(games(19, -1, 1), null).isLeaking).toBe(false);
  });
});
