import { describe, expect, it } from "vitest";
import type { PlayedMove } from "./error-session";
import { computeErrorTrends, matchGames, trendVerdict, type TrendGame } from "./error-trend";

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date("2026-12-28T12:00:00Z").getTime();

/** `age` 0 = la plus récente. */
const game = (age: number, category = "blitz", playerMoves = 30): TrendGame => ({ id: `g${age}`, playedAt: new Date(NOW - age * DAY), category, playerMoves });
const gamesOf = (count: number) => Array.from({ length: count }, (_, age) => game(age));
const error = (age: number, over: Partial<PlayedMove> = {}): PlayedMove => ({
  gameId: `g${age}`, quality: "blunder", phase: "endgame", mateMissed: false, motifs: [], occurredAt: new Date(NOW - age * DAY), ...over,
});
const range = (from: number, count: number) => Array.from({ length: count }, (_, i) => from + i);

describe("trendVerdict", () => {
  it("n'annonce qu'un écart que le hasard n'explique pas", () => {
    expect(trendVerdict(3, 5, 10)).toBe("steady");
    expect(trendVerdict(5, 20, 50)).toBe("improving");
    expect(trendVerdict(20, 5, 50)).toBe("worsening");
    expect(trendVerdict(14, 20, 50)).toBe("steady");
  });

  it("signale les erreurs trop rares, mais pas celles présentes partout", () => {
    expect(trendVerdict(0, 3, 50)).toBe("rare");
    expect(trendVerdict(0, 0, 50)).toBe("rare");
    expect(trendVerdict(50, 50, 50)).toBe("steady");
  });
});

describe("matchGames", () => {
  it("compare à cadences égales, sans partie commune aux deux groupes", () => {
    // Beaucoup de rapides récemment, presque que du blitz avant.
    const games = range(0, 120).map((age) => game(age, age < 20 || age % 5 === 0 ? "rapide" : "blitz"));
    const { recent, before } = matchGames(games);
    const rapid = (group: TrendGame[]) => group.filter((g) => g.category === "rapide").length;
    expect(recent).toHaveLength(50);
    expect(before).toHaveLength(50);
    expect(rapid(recent)).toBe(rapid(before));
    expect(new Set([...recent, ...before].map((g) => g.id)).size).toBe(100);
  });

  it("écarte une cadence jamais jouée avant", () => {
    const games = range(0, 41).map((age) => game(age, age === 0 ? "bullet" : "blitz"));
    const { recent, before } = matchGames(games);
    expect(recent.map((g) => g.id)).toEqual(range(1, 20).map((age) => `g${age}`));
    expect(before).toHaveLength(20);
  });
});

describe("computeErrorTrends", () => {
  it("compte une partie une seule fois, même avec dix erreurs", () => {
    const errors = [...range(0, 10).map(() => error(0)), error(60), error(61)];
    expect(computeErrorTrends(gamesOf(100), errors, [], []).trends).toMatchObject([{ id: "endgame", recent: 1, before: 2, verdict: "rare" }]);
  });

  it("ignore les coups corrects et les parties trop courtes", () => {
    const games = [...gamesOf(40), { ...game(100, "blitz", 5), id: "courte" }];
    const errors = [error(0, { quality: "okay" }), error(1, { gameId: "courte" }), error(2), error(3)];
    expect(computeErrorTrends(games, errors, [], [])).toMatchObject({ gamesPerGroup: 20, trends: [{ recent: 2, before: 0 }] });
  });

  it("met les points faibles de l'accueil en premier, même absents des deux groupes", () => {
    const errors = [error(0), error(1), error(2), error(3, { motifs: ["fork"] }), error(4, { motifs: ["pin"] }), error(5, { motifs: ["pin"] })];
    expect(computeErrorTrends(gamesOf(40), errors, [], ["fork", "missed_mate"]).trends.map((t) => t.id)).toEqual(["fork", "missed_mate", "endgame", "pin"]);
  });

  it("relie les exercices faits aux parties jouées depuis le premier", () => {
    const practiced = [2.5, 1.5].map((age) => ({ weakness: "endgame" as const, firstPracticedAt: new Date(NOW - age * DAY) }));
    const errors = [error(0), error(1), error(2, { motifs: ["pin"] }), error(3, { motifs: ["pin"] })];
    const { trends } = computeErrorTrends(gamesOf(40), errors, practiced, []);
    expect(trends).toMatchObject([
      { id: "endgame", practiced: 2, gamesSincePractice: 3 },
      { id: "pin", practiced: 0, gamesSincePractice: null },
    ]);
  });

  it("se tait tant qu'il n'y a pas dix parties de chaque côté", () => {
    expect(computeErrorTrends(gamesOf(19), [error(0), error(1)], [], ["endgame"])).toEqual({ gamesPerGroup: 0, trends: [] });
    expect(computeErrorTrends(gamesOf(20), [error(0), error(1)], [], []).gamesPerGroup).toBe(10);
  });
});
