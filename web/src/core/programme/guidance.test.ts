import { describe, expect, it } from "vitest";
import { dayStreak, lessonFor, phaseForRating, pickPlayOut, starsOf } from "./guidance";
import type { ProgrammeDay, ProgrammePuzzle } from "./types";

describe("étape selon le classement", () => {
  it("prend la plus haute étape déjà atteinte, la première en dessous de toutes", () => {
    expect(phaseForRating(900).index).toBe(1);
    expect(phaseForRating(1500).index).toBe(1);
    expect(phaseForRating(2019).index).toBe(3);
    expect(phaseForRating(3000).index).toBe(5);
  });
});

describe("étoiles", () => {
  it("1 pour finir, 2 à 60 %, 3 à 90 %", () => {
    expect([0, 5, 6, 8, 9, 10].map((succeeded) => starsOf({ attempted: 10, succeeded }))).toEqual([1, 1, 2, 2, 3, 3]);
    expect(starsOf({ attempted: 0, succeeded: 0 })).toBe(1);
  });
});

describe("série de jours", () => {
  const at = (day: number, hour = 12) => new Date(2026, 0, day, hour);
  it("compte les jours d'affilée, une seule fois par jour", () => {
    expect(dayStreak([at(8), at(9), at(9, 20), at(10)], at(10, 23))).toBe(3);
  });
  it("tient jusqu'à la fin du lendemain, puis repart de zéro", () => {
    expect(dayStreak([at(9), at(10)], at(11, 23))).toBe(2);
    expect(dayStreak([at(9), at(10)], at(12, 1))).toBe(0);
    expect(dayStreak([at(7), at(10)], at(10))).toBe(1);
    expect(dayStreak([], at(10))).toBe(0);
  });
});

describe("leçon d'une idée", () => {
  const day = (semaine: number, jour: number, elo_cible: number, metaphore_id = "x") => ({ semaine, jour, elo_cible, metaphore_id }) as ProgrammeDay;
  const days = [day(1, 1, 1500), day(9, 2, 1800), day(20, 3, 2100), day(20, 7, 2000), day(2, 1, 2000, "y")];
  it("la plus proche du niveau, jamais une révision", () => {
    expect(lessonFor(days, "x", 2000, new Set())?.semaine).toBe(20);
    expect(lessonFor(days, "x", 2000, new Set())?.jour).toBe(3);
  });
  it("les leçons faites passent en dernier", () => {
    expect(lessonFor(days, "x", 2000, new Set(["S20J3"]))?.semaine).toBe(9);
    expect(lessonFor(days, "absent", 2000, new Set())).toBeNull();
  });
});

describe("position à jouer contre le coach", () => {
  const START = "4k3/8/8/8/8/8/4P3/R3K3 w - - 0 1";
  const puzzle = (fen: string, solution_uci: string[], eval_initiale: string, rating_lichess: number) =>
    ({ fen, solution_uci, rating_lichess, verification: { eval_initiale } }) as ProgrammePuzzle;
  it("la plus difficile des positions gagnantes, après la solution", () => {
    const easy = puzzle(START, ["e2e4"], "+6.0", 1500);
    const hard = puzzle(START, ["a1a7"], "+5.0", 1900);
    expect(pickPlayOut([easy, hard])).toEqual({ fen: expect.stringMatching(/^4k3\/R7\/.* b /), playerColor: "w" });
  });
  it("écarte les mats, les avantages trop minces et les parties finies", () => {
    expect(pickPlayOut([puzzle(START, ["e2e4"], "#3", 1500), puzzle(START, ["e2e4"], "+1.2", 1500), puzzle(START, ["e2e4"], "-4", 1500)])).toBeNull();
    expect(pickPlayOut([puzzle("6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1", ["a1a8"], "+9.0", 1500)])).toBeNull();
  });
});
