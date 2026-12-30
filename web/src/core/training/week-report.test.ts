import { describe, expect, it } from "vitest";
import type { GameCosts, ObjectiveId } from "./objective";
import { computeWeekReport, parseWeek, startOfWeek } from "./week-report";

const MONDAY = new Date("2026-12-21T00:00:00Z");
const at = (day: number, hour = 12) => new Date(MONDAY.getTime() + (day * 24 + hour) * 60 * 60 * 1000);
const NONE = { big_error: 0, missed_chance: 0, chained: 0, flag: 0 };
const make = (count: number, playedAt: Date, bad: number, speed = "blitz", id: ObjectiveId = "big_error"): GameCosts[] =>
  Array.from({ length: count }, (_, i) => ({ playedAt, speed, player: { ...NONE, [id]: i < bad ? 0.3 : 0 }, opponent: NONE }));
const report = (games: GameCosts[] = [], over: Partial<Parameters<typeof computeWeekReport<string>>[1]> = {}) => computeWeekReport(MONDAY, { events: [], comebacks: [], ideas: [], games, objective: null, ...over });

describe("semaine", () => {
  it("va du lundi au dimanche", () => {
    for (const day of ["2026-12-21T00:00:00Z", "2026-12-23T10:00:00Z", "2026-12-27T23:59:59Z"]) expect(startOfWeek(new Date(day))).toEqual(MONDAY);
    expect(startOfWeek(new Date("2026-12-28T00:00:00Z"))).toEqual(new Date("2026-12-28T00:00:00Z"));
  });

  it("ne lit que des dates valides", () => {
    expect(parseWeek("2026-12-24")).toEqual(MONDAY);
    for (const bad of [undefined, "", "hier", "2026-13-45", "2026-12-24T00:00"]) expect(parseWeek(bad)).toBeNull();
  });
});

it("ne compte que le travail de la semaine", () => {
  const events = [at(-1), at(0, 0), at(0), at(6, 23), at(7, 0)].map((date, i) => ({ kind: i === 1 ? "débrief" : "carte", at: date, seconds: i === 2 ? null : 90 }));
  const comebacks = [{ at: at(-1), isFound: true }, { at: at(1), isFound: true }, { at: at(2), isFound: false }];
  expect(report([], { events, comebacks, ideas: comebacks.slice(1) })).toEqual({
    days: [2, 0, 0, 0, 0, 0, 1],
    minutes: 3,
    work: [{ kind: "carte", count: 2 }, { kind: "débrief", count: 1 }],
    comebacks: { found: 1, total: 2 },
    ideas: { found: 1, total: 2 },
    compared: 0,
    defects: [],
  });
});

describe("dans les parties", () => {
  const verdictOf = (before: number, after: number, size = 40) => report([...make(200, at(-9), before), ...make(size, at(1), after)]).defects[0];

  it("n'annonce que ce que le hasard n'explique pas", () => {
    expect(verdictOf(100, 5)).toEqual({ id: "big_error", share: { before: 0.5, after: 0.125 }, verdict: "better" });
    expect(verdictOf(40, 24)).toMatchObject({ verdict: "worse" });
    // Écart « significatif » à 95 % seulement : quatre défauts relus chaque semaine en produiraient sans cesse.
    expect(verdictOf(100, 12)).toMatchObject({ verdict: "unclear" });
    expect(verdictOf(4, 1)).toMatchObject({ verdict: "rare" });
  });

  it("attend vingt parties à des cadences déjà jouées", () => {
    expect(report([...make(200, at(-9), 100), ...make(19, at(1), 0)])).toMatchObject({ compared: 19, defects: [] });
    expect(report([...make(200, at(-9), 100), ...make(40, at(1), 0, "bullet")])).toMatchObject({ compared: 0, defects: [] });
    expect(report(make(40, at(1), 10))).toMatchObject({ compared: 0, defects: [] });
  });

  it("met l'objectif en premier", () => {
    const { defects } = report([...make(200, at(-9), 50), ...make(30, at(1), 8)], { objective: "chained" });
    expect(defects.map(({ id }) => id)).toEqual(["chained", "big_error", "missed_chance", "flag"]);
  });
});
