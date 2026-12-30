import { describe, expect, it } from "vitest";
import { chooseObjective, measureObjective, type GameCosts, type ObjectiveId } from "./objective";

const NONE: Record<ObjectiveId, number> = { big_error: 0, missed_chance: 0, chained: 0, flag: 0 };
const START = Date.UTC(2026, 11, 1);
const HOUR = 3_600_000;
/** Une partie par heure. */
const play = (count: number, costs: (index: number) => { player?: Partial<typeof NONE>; opponent?: Partial<typeof NONE> }): GameCosts[] =>
  Array.from({ length: count }, (_, index) => ({ playedAt: new Date(START + index * HOUR), player: { ...NONE, ...costs(index).player }, opponent: { ...NONE, ...costs(index).opponent } }));
/** `cost` une partie sur deux. */
const often = (index: number, cost: number) => (index % 2 ? cost : 0);

describe("chooseObjective", () => {
  it("prend le défaut le plus cher quand l'écart est net, même si l'adversaire y perd autant", () => {
    const games = play(60, (i) => ({ player: { missed_chance: often(i, 0.4), chained: often(i, 0.1) }, opponent: { missed_chance: often(i, 0.4) } }));
    expect(chooseObjective(games)).toBe("missed_chance");
    expect(chooseObjective(games, "chained")).toBe("missed_chance");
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

describe("measureObjective", () => {
  const games = play(50, (i) => ({ player: { big_error: i < 30 ? 0.2 : 0.1 }, opponent: { big_error: 0.05 } }));

  it("donne le coût actuel tant que l'exercice n'a pas été fait", () => {
    expect(measureObjective("big_error", games, [])).toEqual({ id: "big_error", before: { player: expect.closeTo(0.16, 6), opponent: expect.closeTo(0.05, 6) }, practice: null });
  });

  it("sépare les parties au premier exercice", () => {
    const first = new Date(START + 29.5 * HOUR);
    const dates = [first, first, new Date(START + 60 * HOUR)];
    expect(measureObjective("big_error", games, dates)).toMatchObject({ before: { player: expect.closeTo(0.2, 6) }, practice: { days: 2, games: 20, after: expect.closeTo(0.1, 6) } });
    expect(measureObjective("big_error", games.slice(0, 49), dates).practice).toEqual({ days: 2, games: 19, after: null });
    expect(measureObjective("big_error", games, [new Date(START + 99 * HOUR)]).practice).toEqual({ days: 1, games: 0, after: null });
  });
});
