import { Chess } from "chess.js";
import { expect, it } from "vitest";
import { findReturningEndgames, ESCAPED, findWinningEndgame, MIN_CLOCK_MS, readEscape, sortEndgames, type EndgamePly } from "./winning-endgame";

/** `evals` : centipions vus des Blancs avant chaque demi-coup, puis après le dernier. Le joueur a les Blancs. */
const plies = (evals: readonly (number | null)[], over: (ply: number) => Partial<EndgamePly> = () => ({})): EndgamePly[] =>
  evals.slice(0, -1).map((cp, i) => ({ ply: i + 1, byPlayer: i % 2 === 0, phase: "endgame", cpBefore: cp, mateBefore: null, cpAfter: evals[i + 1], mateAfter: null, clockMs: null, thinkSeconds: null, ...over(i + 1) }));
const read = (list: readonly EndgamePly[], color: "w" | "b" = "w") => {
  const found = findWinningEndgame(list, color, null);
  return found && [found.start.ply, found.last.ply, found.isDecisive];
};

it("reprend trois coups avant que le gain ne s'échappe", () => {
  expect(read(plies([500, 500, 500, 500, 500, 500, 500, 500, 500, 0, 0]))).toEqual([3, 9, true]);
  // La série gagnante est plus courte : on n'entre pas dans une position qui ne l'était pas.
  expect(read(plies([500, 500, 100, 100, 500, 500, 500, 0, 0]))).toEqual([5, 7, true]);
});

it("garde la finale perdue au temps, et ignore celle qui n'a jamais été gagnante", () => {
  expect(read(plies([500, 500, 500, 500]))).toEqual([1, 3, false]);
  // Aucun coup n'a lâché le gain : on remonte plus loin.
  expect(read(plies(Array.from({ length: 32 }, () => 500)))).toEqual([11, 31, false]);
  expect(read(plies([200, 200, 200, 200]))).toBeNull();
  expect(read(plies([null, null, null, null]))).toBeNull();
  expect(read(plies([-500, -500, -500]))).toBeNull();
  expect(read(plies([500, 500, 500], () => ({ phase: "middlegame" })))).toBeNull();
});

it("une promotion ne fait pas sortir de la finale", () => {
  expect(read(plies([500, 500, 900, 900, 900, 0], (ply) => ({ phase: ply === 1 ? "endgame" : "middlegame" })))).toEqual([1, 5, true]);
});

it("rend le temps du joueur, avec un minimum pour jouer", () => {
  const at = (clockMs: number) => findWinningEndgame(plies([500, 0], () => ({ clockMs, thinkSeconds: 5 })), "w", "300")?.clockMs;
  expect(at(40_000)).toBe(45_000);
  expect(at(1_000)).toBe(MIN_CLOCK_MS);
  expect(findWinningEndgame(plies([500, 0]), "w", "300")?.clockMs).toBeNull();
});

it("dit pourquoi le gain s'échappe", () => {
  expect(readEscape(new Chess("8/8/8/8/8/4k3/4p3/4K2R w - - 0 1"), ESCAPED)).toBeNull();
  expect(readEscape(new Chess("8/8/8/8/8/4k3/4p3/4K2R w - - 0 1"), ESCAPED - 1)).toBe("worse");
  expect(readEscape(new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"), 50)).toBe("stalemate");
  expect(readEscape(new Chess("7k/6Q1/6K1/8/8/8/8/8 b - - 0 1"), 100)).toBeNull();
  expect(readEscape(new Chess("7k/8/6K1/8/8/8/8/8 b - - 0 1"), 50)).toBe("material");
  expect(readEscape(new Chess("7k/8/8/8/8/8/8/K6R w - - 100 90"), 100)).toBe("fifty_moves");
  const board = new Chess("7k/8/8/8/8/8/8/K4R2 w - - 0 1");
  for (const san of ["Ka2", "Kg7", "Ka1", "Kh8", "Ka2", "Kg7", "Ka1"]) board.move(san);
  expect(readEscape(board, 100)).toBeNull();
  board.move("Kh8");
  expect(readEscape(board, 100)).toBe("repetition");
});

it("propose d'abord ce qui reste à gagner, puis à refaire avec la pendule", () => {
  const item = (id: string, isWon: boolean, isWonOnTime: boolean, clockMs: number | null = 1) => ({ id, isWon, isWonOnTime, clockMs });
  const sorted = sortEndgames([item("finie", true, true), item("sans-temps", true, false, null), item("pendule", true, false), item("a", false, false), item("b", false, false)]);
  expect(sorted.map(({ id }) => id)).toEqual(["a", "b", "pendule", "finie", "sans-temps"]);
});

it("fait revenir une finale ratée le lendemain, puis de moins en moins vite", () => {
  const at = (day: number, hour = 10) => new Date(Date.UTC(2026, 11, day, hour));
  const failed = (id: string, day: number, hour?: number) => ({ id, isWon: false, at: at(day, hour) });
  const won = (id: string, day: number) => ({ id, isWon: true, at: at(day) });
  const due = (attempts: Parameters<typeof findReturningEndgames>[0], day: number) => findReturningEndgames(attempts, at(day, 12)).map(({ id }) => id);

  // Deux ratés le même jour ne comptent que pour un.
  const once = [failed("x", 1), failed("x", 1, 11)];
  expect([1, 2, 5].map((day) => due(once, day).length)).toEqual([0, 1, 1]);
  const twice = [...once, failed("x", 2)];
  expect([3, 4, 5].map((day) => due(twice, day).length)).toEqual([0, 0, 1]);
  const often = [...twice, failed("x", 5), failed("x", 12)];
  expect([18, 19].map((day) => due(often, day).length)).toEqual([0, 1]);
  // Gagnée, elle ne revient plus ; ratée de nouveau, elle repart du lendemain.
  expect(due([...twice, won("x", 5)], 20)).toEqual([]);
  expect(due([...twice, won("x", 5), failed("x", 6)], 7)).toEqual(["x"]);

  // Refaite aujourd'hui, gagnée ou non, elle reste celle du jour.
  expect(findReturningEndgames([failed("a", 1), failed("b", 2), failed("b", 9), won("b", 9)], at(9, 12))).toEqual([
    { id: "b", doneAt: at(9) },
    { id: "a", doneAt: null },
  ]);
});
