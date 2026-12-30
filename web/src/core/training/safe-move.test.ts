import { describe, expect, it } from "vitest";
import type { LastAnswer } from "./opportunities";
import { drawSafeSession, findRefutation, judgeMove, SAFE_SESSION_SIZE, type SafeCandidate } from "./safe-move";

/** 1.e4 e5 2.Nf3 Nc6, trait aux Blancs. */
const FEN = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";

describe("findRefutation", () => {
  it("compte le matériel vraiment perdu, reprise comprise", () => {
    // Nxe5 Nxe5 : cavalier contre pion.
    expect(findRefutation(FEN, "f3e5", ["c6e5", "d2d4"], false)).toEqual({ line: ["Nxe5", "d4"], material: 2, isMate: false });
    // Bb5 a6 Bxc6 dxc6 : un échange, rien de perdu.
    expect(findRefutation(FEN, "f1b5", ["a7a6", "b5c6", "d7c6", "d2d3"], false)).toBeNull();
  });

  it("garde un mat même sans matériel perdu, et se tait sans suite", () => {
    expect(findRefutation(FEN, "a2a3", ["d8h4"], true)).toEqual({ line: ["Qh4"], material: 0, isMate: true });
    expect(findRefutation(FEN, "f3e5", [], false)).toBeNull();
    expect(findRefutation(FEN, "f3e5", ["a1a8"], false)).toBeNull();
  });
});

it("ne juge que les coups franchement sûrs ou dangereux", () => {
  const judge = (before: number, after: number, ply = 20) => judgeMove({ ply, cpBefore: -before, mateBefore: null, cpAfter: -after, mateAfter: null }, "b");
  expect(judge(0, -20)).toBe("safe");
  expect(judge(0, -400)).toBe("trap");
  // Gain raté, perte moyenne, déjà perdu, déjà gagné, ouverture.
  expect([judge(500, 50), judge(0, -100), judge(-300, -300), judge(900, 900), judge(0, -400, 10)]).toEqual([null, null, null, null, null]);
  expect(judgeMove({ ply: 20, cpBefore: 0, mateBefore: null, cpAfter: null, mateAfter: 2 }, "b")).toBe("trap");
  expect(judgeMove({ ply: 20, cpBefore: null, mateBefore: null, cpAfter: 0, mateAfter: null }, "b")).toBeNull();
});

describe("drawSafeSession", () => {
  const trap = { line: ["Qxd4"], material: 3, isMate: false };
  const make = (id: string, san: string, isTrap: boolean, phase: SafeCandidate["phase"] = "middlegame"): SafeCandidate => ({ id, gameId: id, san, phase, refutation: isTrap ? trap : null });
  const many = (count: number, prefix: string, san: string, isTrap: boolean, phase?: SafeCandidate["phase"]) => Array.from({ length: count }, (_, i) => make(`${prefix}${i}`, san, isTrap, phase));
  const safeOf = (session: readonly SafeCandidate[]) => session.filter(({ refutation }) => !refutation);

  it("associe chaque piège à un coup sûr du même genre", () => {
    const session = drawSafeSession([...many(8, "p", "Qxd4", true), ...many(30, "calme", "Nf3", false), ...many(6, "prise", "Bxc6", false), ...many(9, "finale", "Rxa7", false, "endgame")], new Map());
    expect(session).toHaveLength(SAFE_SESSION_SIZE);
    expect(safeOf(session).every(({ san }) => san === "Bxc6")).toBe(true);
    expect(new Set(session.map(({ gameId }) => gameId)).size).toBe(SAFE_SESSION_SIZE);
  });

  it("se contente d'un autre genre à défaut, et reste équilibrée", () => {
    expect(safeOf(drawSafeSession([...many(2, "p", "Qxd4", true), ...many(9, "calme", "Nf3", false)], new Map()))).toHaveLength(2);
    expect(drawSafeSession([...many(5, "p", "Qxd4", true), make("seul", "Nf3", false)], new Map())).toHaveLength(2);
    expect(drawSafeSession(many(9, "calme", "Nf3", false), new Map())).toEqual([]);
    for (const size of [3, 6]) expect(drawSafeSession([...many(9, "p", "Qxd4", true), ...many(9, "s", "Nf3", false)], new Map(), undefined, size)).toHaveLength(size);
    expect(drawSafeSession(many(9, "p", "Qxd4", true), new Map())).toEqual([]);
  });

  it("montre d'abord les pièges jamais vus", () => {
    const answers = new Map<string, LastAnswer>([["p0", { score: 1, at: 1 }], ["p1", { score: 0, at: 1 }]]);
    const session = drawSafeSession([...many(7, "p", "Qd4", true), ...many(20, "s", "Nf3", false)], answers);
    expect(session.filter(({ refutation }) => refutation).map(({ id }) => id).toSorted()).toEqual(["p2", "p3", "p4", "p5", "p6"]);
  });
});
