import { describe, expect, it } from "vitest";
import { compareTallies, computePressureProgress, type PressureGame, type Tally } from "./pressure-progress";

const DAY = 24 * 60 * 60 * 1000;
const SINCE = new Date("2026-12-29T12:00:00Z");
const NONE: Tally = { bad: 0, total: 0 };

/** `day` négatif : avant la première reprise. */
const game = (day: number, wasted: boolean, speed = "Blitz"): PressureGame => ({
  playedAt: new Date(SINCE.getTime() + day * DAY),
  speed,
  tallies: { wasted_advantage: { bad: Number(wasted), total: 1 }, low_clock_blunder: NONE, lost_on_time: { bad: 0, total: 1 } },
});
const games = (count: number, sign: 1 | -1, wasted: number, speed?: string) => Array.from({ length: count }, (_, i) => game(sign * (i + 1), i < wasted, speed));
const ones = (count: number, bad: number): Tally[] => Array.from({ length: count }, (_, i) => ({ bad: Number(i < bad), total: 1 }));

describe("compareTallies", () => {
  it("n'annonce qu'un écart que le hasard n'explique pas", () => {
    expect(compareTallies(ones(40, 20), ones(40, 4))).toBe("better");
    expect(compareTallies(ones(40, 4), ones(40, 20))).toBe("worse");
    expect(compareTallies(ones(40, 12), ones(40, 8))).toBe("unclear");
    expect(compareTallies(ones(40, 6), ones(40, 0))).toBe("rare");
  });

  it("ne prend pas une seule mauvaise partie pour une habitude", () => {
    const calm = Array.from({ length: 20 }, () => ({ bad: 0, total: 10 }));
    // 15 gaffes de part et d'autre du même total : groupées dans une partie, ou réparties.
    expect(compareTallies([{ bad: 15, total: 20 }, ...calm], calm)).toBe("unclear");
    expect(compareTallies(calm.map((tally, i) => ({ ...tally, bad: Number(i < 15) })), calm)).toBe("better");
  });
});

describe("computePressureProgress", () => {
  it("sans reprise, ou avec trop peu de parties depuis, donne seulement le point de départ", () => {
    expect(computePressureProgress(games(30, -1, 9), null)).toMatchObject({
      gamesSince: null, gamesPerGroup: 0, measures: [{ before: { bad: 9, total: 30 }, after: null, verdict: null }, { before: NONE }, { before: { bad: 0, total: 30 } }],
    });
    expect(computePressureProgress([...games(30, -1, 9), ...games(19, 1, 0)], SINCE)).toMatchObject({
      gamesSince: 19, gamesPerGroup: 0, measures: [{ before: { bad: 9, total: 30 }, after: null }, {}, {}],
    });
  });

  it("compare des groupes égaux, aux mêmes cadences", () => {
    // Le bullet joué avant n'a pas d'équivalent après, et inversement pour la rapide.
    const all = [...games(60, -1, 30), ...games(30, 1, 3), ...games(50, -1, 50, "Bullet"), ...games(50, 1, 50, "Rapide")];
    const result = computePressureProgress(all, SINCE);
    expect(result).toMatchObject({ gamesSince: 80, gamesPerGroup: 30 });
    expect(result.measures).toEqual([
      { id: "wasted_advantage", before: { bad: 30, total: 30 }, after: { bad: 3, total: 30 }, verdict: "better" },
      { id: "low_clock_blunder", before: NONE, after: NONE, verdict: "rare" },
      { id: "lost_on_time", before: { bad: 0, total: 30 }, after: { bad: 0, total: 30 }, verdict: "rare" },
    ]);
  });
});
