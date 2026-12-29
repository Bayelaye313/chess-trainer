import { describe, expect, it } from "vitest";
import { computeTiming, type TimedMove } from "./time-pressure";

/** `games` parties : 10 coups à l'aise, 5 sous la minute ; `lowBlunder(partie)` gaffes sous la minute. */
function play(games: number, lowBlunders: (game: number) => number, speed = "Blitz"): TimedMove[] {
  return Array.from({ length: games }, (_, game) =>
    Array.from({ length: 15 }, (_, i) => ({
      gameId: `${speed}-${game}`,
      speed,
      beforeMs: i < 10 ? 120_000 : 30_000,
      thinkSeconds: 6,
      blunder: i < 10 ? i === 0 && game % 10 === 0 : i - 10 < lowBlunders(game),
    })),
  ).flat();
}
const lowClock = (moves: TimedMove[]) => computeTiming(moves)[0]?.factors.find((factor) => factor.id === "low_clock");

describe("computeTiming", () => {
  it("annonce un écart net, réparti sur beaucoup de parties", () => {
    expect(lowClock(play(60, (game) => (game % 3 === 0 ? 1 : 0)))).toEqual({
      id: "low_clock",
      inside: { moves: 300, blunders: 20 },
      outside: { moves: 600, blunders: 6 },
      verdict: "worse",
    });
  });

  it("ne conclut pas quand quelques parties font tout l'écart", () => {
    // Mêmes 20 gaffes, mais toutes dans 4 parties.
    expect(lowClock(play(60, (game) => (game < 4 ? 5 : 0)))?.verdict).toBe("unclear");
  });

  it("ne compare pas avec trop peu de gaffes", () => {
    expect(lowClock(play(30, () => 0))?.verdict).toBe("rare");
  });

  it("sépare les cadences et écarte celles qui comptent trop peu de parties", () => {
    const timing = computeTiming([...play(25, () => 0, "Rapide"), ...play(40, () => 0), ...play(5, () => 1, "Bullet")]);
    expect(timing.map(({ speed, games }) => [speed, games])).toEqual([["Blitz", 40], ["Rapide", 25]]);
  });

  it("juge la vitesse seulement avec du temps en réserve", () => {
    const [blitz] = computeTiming(play(40, () => 1).map((move) => ({ ...move, thinkSeconds: move.beforeMs < 60_000 ? 1 : 6 })));
    expect(blitz.factors.find((factor) => factor.id === "fast_move")?.inside.moves).toBe(0);
  });
});
