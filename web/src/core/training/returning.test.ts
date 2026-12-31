import { expect, it } from "vitest";
import { findReturning } from "./returning";

it("fait revenir une position ratée le lendemain, puis de moins en moins vite", () => {
  const at = (day: number, hour = 10) => new Date(Date.UTC(2026, 11, day, hour));
  const failed = (id: string, day: number, hour?: number) => ({ id, isRight: false, at: at(day, hour) });
  const right = (id: string, day: number) => ({ id, isRight: true, at: at(day) });
  const due = (attempts: Parameters<typeof findReturning>[0], day: number) => findReturning(attempts, at(day, 12)).map(({ id }) => id);

  // Deux ratés le même jour ne comptent que pour un.
  const once = [failed("x", 1), failed("x", 1, 11)];
  expect([1, 2, 5].map((day) => due(once, day).length)).toEqual([0, 1, 1]);
  const twice = [...once, failed("x", 2)];
  expect([3, 4, 5].map((day) => due(twice, day).length)).toEqual([0, 0, 1]);
  const often = [...twice, failed("x", 5), failed("x", 12)];
  expect([18, 19].map((day) => due(often, day).length)).toEqual([0, 1]);
  // Réussie, elle ne revient plus ; ratée de nouveau, elle repart du lendemain.
  expect(due([...twice, right("x", 5)], 20)).toEqual([]);
  expect(due([...twice, right("x", 5), failed("x", 6)], 7)).toEqual(["x"]);

  // Refaite aujourd'hui, réussie ou non, elle reste celle du jour.
  expect(findReturning([failed("a", 1), failed("b", 2), failed("b", 9), right("b", 9)], at(9, 12))).toEqual([
    { id: "b", doneAt: at(9) },
    { id: "a", doneAt: null },
  ]);
});
