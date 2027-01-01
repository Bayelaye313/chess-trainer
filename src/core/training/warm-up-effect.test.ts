import { describe, expect, it } from "vitest";
import { computeWarmUpEffect, type ScoredGame } from "./warm-up-effect";

const START = new Date("2026-12-29T12:00:00Z").getTime();
const at = (minutes: number) => new Date(START + minutes * 60 * 1000);
const DAY = 24 * 60;
/** Une partie toutes les 10 minutes à partir de `minutes`. */
const series = (minutes: number, ...points: number[]): ScoredGame[] => points.map((value, i) => ({ playedAt: at(minutes + 10 * i), points: value }));

describe("computeWarmUpEffect", () => {
  it("sans échauffement, compare les deux premières parties à la suite", () => {
    // Dans le désordre. Une pause de 60 minutes garde la même série, 61 en ouvre une autre.
    const games = [...series(131, 1), ...series(0, 0, 0.5), ...series(70, 1)];
    expect(computeWarmUpEffect(games, [])).toEqual({
      cold: { series: 2, opening: { points: 1.5, games: 3 }, later: { points: 1, games: 1 } },
      warm: null,
      verdict: null,
    });
  });

  it("reconnaît l'exercice fait dans les 30 minutes avant la première partie", () => {
    const warmed = (minutes: number) => computeWarmUpEffect(series(0, 1, 0, 1), [at(minutes)]).warm;
    expect(warmed(-30)).toEqual({ series: 1, opening: { points: 1, games: 2 } });
    expect(warmed(-31)).toBeNull();
    // Entre deux parties : la série était déjà commencée.
    expect(warmed(5)).toBeNull();
  });

  it("ne compare qu'aux séries jouées depuis le premier échauffement", () => {
    const games = [...series(-2 * DAY, 0, 0), ...series(0, 1), ...series(DAY, 1, 0, 1)];
    expect(computeWarmUpEffect(games, [at(-10)])).toEqual({
      cold: { series: 1, opening: { points: 1, games: 2 }, later: { points: 1, games: 1 } },
      warm: { series: 1, opening: { points: 1, games: 1 } },
      verdict: null,
    });
  });

  it("ne conclut qu'avec assez de séries, et si l'écart est net", () => {
    const verdict = (count: number, warmPoints: number, coldPoints: number) => {
      const days = Array.from({ length: count }, (_, i) => i);
      const games = days.flatMap((i) => [...series(2 * i * DAY, warmPoints, i % 2), ...series((2 * i + 1) * DAY, coldPoints, i % 2)]);
      return computeWarmUpEffect(games, days.map((i) => at(2 * i * DAY - 5))).verdict;
    };
    expect(verdict(9, 1, 0)).toBeNull();
    expect(verdict(20, 1, 0)).toBe("better");
    expect(verdict(20, 0, 1)).toBe("worse");
    expect(verdict(20, 1, 1)).toBe("unclear");
  });
});
