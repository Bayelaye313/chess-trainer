import { describe, expect, it } from "vitest";
import { chooseObjective, followObjective, nextObjectives, type GameCosts, type ObjectiveId, type Verdict } from "./objective";

const NONE: Record<ObjectiveId, number> = { big_error: 0, missed_chance: 0, chained: 0, flag: 0 };
const START = Date.UTC(2026, 11, 1);
const HOUR = 3_600_000;
const at = (hour: number) => new Date(START + hour * HOUR);
/** Une partie par heure. */
const play = (count: number, costs: (index: number) => { player?: Partial<typeof NONE>; opponent?: Partial<typeof NONE>; speed?: string }): GameCosts[] =>
  Array.from({ length: count }, (_, index) => ({ playedAt: at(index), speed: costs(index).speed ?? "5+0", player: { ...NONE, ...costs(index).player }, opponent: { ...NONE, ...costs(index).opponent } }));
/** `cost` une partie sur deux. */
const often = (index: number, cost: number) => (index % 2 ? cost : 0);

describe("chooseObjective", () => {
  it("prend le défaut le plus cher quand l'écart est net, même si l'adversaire y perd autant", () => {
    const games = play(60, (i) => ({ player: { missed_chance: often(i, 0.4), chained: often(i, 0.1) }, opponent: { missed_chance: often(i, 0.4) } }));
    expect(chooseObjective(games)).toBe("missed_chance");
    expect(chooseObjective(games, "chained")).toBe("missed_chance");
    expect(chooseObjective(games, null, ["chained", "flag"])).toBe("chained");
  });

  it("entre coûts proches, prend celui où le joueur perd plus que ses adversaires, et garde celui déjà affiché", () => {
    const games = play(60, (i) => ({ player: { missed_chance: often(i, 0.32), big_error: often(i + 1, 0.3) }, opponent: { missed_chance: often(i, 0.3), big_error: often(i, 0.2) } }));
    expect(chooseObjective(games)).toBe("big_error");
    expect(chooseObjective(games, "missed_chance")).toBe("missed_chance");
  });

  it("attend vingt parties, et ne corrige pas ce qui ne coûte rien", () => {
    expect(chooseObjective(play(19, () => ({ player: { flag: 0.5 } })))).toBeNull();
    expect(chooseObjective(play(20, () => ({ player: { flag: 0.5 } })))).toBe("flag");
    expect(chooseObjective(play(20, () => ({})))).toBeNull();
  });
});

describe("followObjective", () => {
  /** 100 parties avant l'exercice, une sur deux avec le défaut ; depuis, une sur `every`. */
  const around = (after: number, every: number) => play(100 + after, (i) => ({ player: { big_error: i < 100 ? often(i, 0.2) : i % every ? 0 : 0.2 } }));
  const first = at(99.5);
  /** Un exercice par jour. */
  const daily = (days: number) => Array.from({ length: days }, (_, day) => at(99.5 + 24 * day));
  const follow = (after: number, every: number, exercises = daily(5)) => followObjective("big_error", around(after, every), exercises);

  it("donne le coût actuel tant que l'exercice n'a pas été fait", () => {
    expect(followObjective("big_error", play(20, () => ({ player: { big_error: 0.2 }, opponent: { big_error: 0.1 } })), [])).toEqual({ id: "big_error", cost: { player: expect.closeTo(0.2), opponent: expect.closeTo(0.1) }, practice: null });
  });

  it("ne conclut pas avant le premier bilan, même si l'écart saute aux yeux", () => {
    expect(follow(19, 1000)).toMatchObject({ practice: { days: 5, games: 19, target: 150, skipped: 0, change: null } });
    expect(follow(149, 1000)).toMatchObject({ practice: { games: 149, target: 150, change: { share: { before: 0.5, after: expect.closeTo(0, 6) }, cost: { before: expect.closeTo(0.1) } } } });
  });

  it("annonce l'objectif atteint au premier bilan, et ne se dédit plus", () => {
    const verdict = { id: "big_error", outcome: "reached", games: 150, change: { share: { before: 0.5, after: expect.closeTo(0.2) }, cost: { before: expect.closeTo(0.1), after: expect.closeTo(0.04) } } };
    expect(follow(150, 5)).toMatchObject(verdict);
    expect(follow(290, 5)).toMatchObject(verdict);
    // Un progrès net compte, même avec peu d'exercice.
    expect(follow(150, 5, [first])).toMatchObject({ outcome: "reached", days: 1 });
  });

  it("arrête un exercice qui n'aide pas, s'il a vraiment servi", () => {
    expect(follow(150, 2)).toMatchObject({ outcome: "no_effect", games: 150, days: 5 });
    expect(follow(150, 2, daily(4))).toMatchObject({ practice: { games: 150, target: 300, days: 4 } });
    expect(follow(300, 2, daily(4))).toMatchObject({ outcome: "unpracticed", games: 300, days: 4 });
    // Le cinquième jour vient après le bilan.
    expect(follow(150, 2, [...daily(4), at(400)])).toMatchObject({ practice: { target: 300 } });
  });

  it("attend le bilan final quand le progrès n'est pas net", () => {
    // 50 % avant, 42 % depuis.
    const games = play(400, (i) => ({ player: { big_error: i < 100 ? often(i, 0.2) : i % 12 < 5 ? 0.2 : 0 } }));
    expect(followObjective("big_error", games.slice(0, 250), daily(5))).toMatchObject({ practice: { games: 150, target: 300 } });
    expect(followObjective("big_error", games, daily(5))).toMatchObject({ outcome: "no_effect", games: 300 });
  });

  it("ne compare qu'à cadences égales", () => {
    // Le défaut ne vient que de la cadence rapide : en jouer moins n'est pas un progrès.
    const mixed = play(300, (i) => {
      const isFast = i < 150 ? i % 5 > 0 : i % 5 === 0;
      return { speed: isFast ? "1+0" : "10+0", player: { flag: isFast ? 0.3 : 0 } };
    });
    expect(followObjective("flag", mixed, Array.from({ length: 5 }, (_, day) => at(149.5 + 24 * day)))).toMatchObject({ outcome: "no_effect", change: { share: { before: expect.closeTo(0.2), after: expect.closeTo(0.2) } } });

    const moved = play(400, (i) => ({ speed: i < 100 ? "5+0" : "10+0", player: { flag: often(i, 0.3) } }));
    expect(followObjective("flag", moved.slice(0, 399), daily(5))).toMatchObject({ practice: { games: 0, skipped: 299, change: null } });
    expect(followObjective("flag", moved, daily(5))).toMatchObject({ outcome: "incomparable", games: 0, change: null });
  });
});

describe("nextObjectives", () => {
  const past = (...verdicts: [ObjectiveId, Verdict["outcome"]][]) => verdicts.map(([id, outcome]): Verdict => ({ id, outcome, games: 150, days: 5, change: null }));

  it("change toujours de défaut, et laisse de côté ce qu'un exercice n'a pas réglé", () => {
    expect(nextObjectives([])).toHaveLength(4);
    expect(nextObjectives(past(["chained", "reached"], ["big_error", "no_effect"], ["flag", "reached"]))).toEqual(["missed_chance", "flag"]);
    expect(nextObjectives(past(["flag", "no_effect"], ["chained", "no_effect"], ["missed_chance", "unpracticed"], ["big_error", "no_effect"]))).toEqual(["big_error", "missed_chance", "chained"]);
  });
});
