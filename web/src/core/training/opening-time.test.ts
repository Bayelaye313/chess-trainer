import { describe, expect, it } from "vitest";
import { computeOpeningTime, computeQuickExercise, openingLag, type TimedGame } from "./opening-time";

/** 15 coups de chaque camp : `lag` secondes de plus pour le joueur, sur son dernier coup. */
const game = (lag: number, over: Partial<TimedGame> = {}): TimedGame => ({
  timeControl: "300",
  openingName: "Sicilian Defense: Open",
  playerColor: "w",
  moves: Array.from({ length: 30 }, (_, i) => ({ byPlayer: i % 2 === 0, thinkSeconds: i === 28 ? 2 + lag : 2 })),
  ...over,
});
const many = (count: number, lag: number, over?: Partial<TimedGame>) => Array.from({ length: count }, (_, i) => game(lag + (i % 2 ? 5 : -5), over));

it("mesure le retard au 15e coup, seulement si tous les temps sont connus", () => {
  expect(openingLag(game(26))).toBe(26);
  expect(openingLag({ moves: [...game(26).moves, { byPlayer: true, thinkSeconds: 99 }] })).toBe(26);
  expect(openingLag({ moves: game(26).moves.slice(1) })).toBeNull();
  expect(openingLag({ moves: game(26).moves.map((move, i) => (i === 4 ? { ...move, thinkSeconds: null } : move)) })).toBeNull();
});

describe("computeOpeningTime", () => {
  it("garde la cadence la plus jouée et regroupe par famille et par couleur", () => {
    const result = computeOpeningTime([
      ...many(8, 20),
      ...many(4, 10, { playerColor: "b", openingName: "French Defense" }),
      ...many(4, 10, { playerColor: "b", openingName: "French Defense, Advance" }),
      ...many(2, -30, { openingName: null }),
      ...many(9, 200, { timeControl: "600" }),
    ]);
    expect(result).toMatchObject({ timeControl: "300", games: 18, gamesBehind: 16, lag: (8 * 20 + 8 * 10 - 60) / 18 });
    expect(result!.longThinks).toEqual({ player: 12 / 18, opponent: 0 });
    expect(result!.openings).toEqual([
      { family: "Sicilian Defense", playerColor: "w", games: 8, lag: 20, standsOut: expect.any(Boolean) },
      { family: "French Defense", playerColor: "b", games: 8, lag: 10, standsOut: false },
    ]);
  });

  it("ne signale une ouverture que si l'écart est net, et se tait sans assez de parties", () => {
    const flagged = (lag: number) => computeOpeningTime([...many(8, lag), ...many(20, 10, { openingName: "Ruy Lopez" })])!.openings.filter(({ standsOut }) => standsOut).map(({ family }) => family);
    expect(flagged(14)).toEqual([]);
    expect(flagged(40)).toEqual(["Sicilian Defense"]);
    expect(computeOpeningTime(many(7, 20))).toBeNull();
    expect(computeOpeningTime([])).toBeNull();
  });
});

it("ne compte que le premier essai de l'exercice, comparé à la partie sur les mêmes positions", () => {
  const inGame = new Map([["a", true], ["b", false], ["c", null], ["jamais-faite", true]]);
  expect(computeQuickExercise([], inGame)).toBeNull();
  expect(
    computeQuickExercise([{ id: "a", score: 0, seconds: 8 }, { id: "a", score: 1, seconds: 2 }, { id: "b", score: 1, seconds: 4 }, { id: "c", score: 0, seconds: 6 }, { id: "d", score: 1, seconds: 2 }], inGame),
  ).toEqual({ answered: 4, sound: 2, late: 1, seconds: 4, soundInGame: { sound: 1, total: 2 } });
});
