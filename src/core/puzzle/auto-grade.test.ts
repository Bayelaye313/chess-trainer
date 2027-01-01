import { describe, expect, it } from "vitest";
import { correctGrade, FAST_MS, gradeAnswer, isRightFirstMove, SLOW_MS, type PuzzleAnswer } from "./auto-grade";

const FOUND: PuzzleAnswer = { isSolved: true, isFirstMoveRight: true, mistakes: 0, moveCount: 1, thinkingMs: 30_000 };

describe("gradeAnswer", () => {
  it.each<[string, Partial<PuzzleAnswer>, string]>([
    ["trouvé du premier coup", {}, "good"],
    ["trouvé tout de suite", { thinkingMs: FAST_MS }, "easy"],
    ["trouvé après une longue réflexion", { thinkingMs: SLOW_MS + 1 }, "hard"],
    ["le temps se compte par coup à trouver", { moveCount: 3, thinkingMs: 3 * SLOW_MS }, "good"],
    ["un raté plus loin dans la suite", { moveCount: 3, mistakes: 1, thinkingMs: 1000 }, "hard"],
    ["premier coup faux, trouvé ensuite", { isFirstMoveRight: false, mistakes: 1, thinkingMs: 1000 }, "again"],
    ["bon début, suite jamais trouvée", { isSolved: false, moveCount: 3, mistakes: 3 }, "again"],
  ])("%s", (_, change, grade) => {
    expect(gradeAnswer({ ...FOUND, ...change })).toBe(grade);
  });
});

describe("isRightFirstMove", () => {
  const puzzle = { fenBefore: "6k1/5ppp/8/8/8/8/8/R3Q1K1 w - - 0 1", solution: ["a1a8"] };

  it("accepte la solution, un coup équivalent et un autre mat au dernier coup", () => {
    expect(isRightFirstMove(puzzle, "a1a8")).toBe(true);
    expect(isRightFirstMove(puzzle, "e1e8")).toBe(true);
    expect(isRightFirstMove({ ...puzzle, alternatives: [["a1a7"]] }, "a1a7")).toBe(true);
  });

  it("refuse un autre coup, un coup impossible et un mat hors de la suite", () => {
    expect(isRightFirstMove(puzzle, "a1a7")).toBe(false);
    expect(isRightFirstMove(puzzle, "a1b8")).toBe(false);
    expect(isRightFirstMove({ ...puzzle, solution: ["a1a7", "g8f8", "a7a8"] }, "e1e8")).toBe(false);
  });
});

it("correctGrade : le premier coup prime sur le bouton, la fin inconnue reste prudente", () => {
  expect(correctGrade("again", true, 1)).toBe("good");
  expect(correctGrade("again", true, 3)).toBe("hard");
  expect(correctGrade("easy", true, 3)).toBe("easy");
  expect(correctGrade("good", false, 1)).toBe("again");
});
