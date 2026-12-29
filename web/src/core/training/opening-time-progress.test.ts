import { describe, expect, it } from "vitest";
import { computeOpeningTimeProgress, type OpeningGame } from "./opening-time-progress";

const SINCE = new Date("2026-12-29T12:00:00Z");
/** `sign` négatif : avant le premier exercice. Le retard et la perte oscillent autour de la valeur donnée. */
const games = (count: number, sign: 1 | -1, lag: number, loss: number | null, timeControl = "300"): OpeningGame[] =>
  Array.from({ length: count }, (_, i) => ({
    playedAt: new Date(SINCE.getTime() + sign * (i + 1) * 60 * 60 * 1000),
    timeControl,
    lag: lag + (i % 2 ? 10 : -10),
    loss: loss === null ? null : loss + (i % 2 ? 0.5 : -0.5),
  }));

describe("computeOpeningTimeProgress", () => {
  it("donne seulement le point de départ sans exercice, ou avec trop peu de parties depuis", () => {
    expect(computeOpeningTimeProgress([], null)).toBeNull();
    const start = { timeControl: "300", gamesPerGroup: 0, lag: { before: 26, after: null, verdict: null }, loss: { before: 2, after: null, verdict: null } };
    expect(computeOpeningTimeProgress([...games(30, -1, 26, 2), ...games(9, -1, 90, 9, "600")], null)).toEqual({ ...start, gamesSince: null });
    expect(computeOpeningTimeProgress([...games(30, -1, 26, 2), ...games(19, 1, 0, 1)], SINCE)).toEqual({ ...start, gamesSince: 19 });
  });

  it("compare des groupes égaux, les plus proches du premier exercice, à la même cadence", () => {
    const old = games(20, -1, 200, 9).map((game) => ({ ...game, playedAt: new Date(game.playedAt.getTime() - 1e10) }));
    const result = computeOpeningTimeProgress([...old, ...games(20, -1, 26, 2), ...games(20, 1, 6, 2), ...games(30, 1, 90, 9, "600")], SINCE);
    expect(result).toEqual({
      timeControl: "300", gamesSince: 20, gamesPerGroup: 20,
      lag: { before: 26, after: 6, verdict: "better" }, loss: { before: 2, after: 2, verdict: "unclear" },
    });
  });

  it("voit aussi un recul, et une vitesse payée par de moins bons coups", () => {
    const verdicts = (lag: number, loss: number | null) => {
      const result = computeOpeningTimeProgress([...games(20, -1, 26, 2), ...games(20, 1, lag, loss)], SINCE)!;
      return [result.lag.verdict, result.loss.verdict];
    };
    expect(verdicts(46, 1)).toEqual(["worse", "better"]);
    expect(verdicts(6, 3)).toEqual(["better", "worse"]);
    expect(verdicts(22, null)).toEqual(["unclear", null]);
  });
});
