import { describe, expect, it } from "vitest";
import type { LastAnswer } from "./opportunities";
import { drawQuickSession, isSlowDecision, wasSound } from "./quick-decision";

const before = (cp: number) => ({ cpBefore: cp, mateBefore: null });
const reply = (over = {}) => ({ ply: 15, thinkSeconds: 12, cpBefore: 20, mateBefore: null, ...over });

describe("isSlowDecision", () => {
  it("retient une réflexion longue pour la cadence", () => {
    expect(isSlowDecision(before(20), reply(), "w", "300")).toBe(true);
    expect(isSlowDecision(before(20), reply({ thinkSeconds: 10 }), "w", "300")).toBe(false);
    expect(isSlowDecision(before(20), reply(), "w", "600")).toBe(false);
    expect(isSlowDecision(before(20), reply({ thinkSeconds: 21 }), "w", "600+5")).toBe(true);
    expect(isSlowDecision(before(20), reply({ thinkSeconds: null }), "w", "300")).toBe(false);
    expect(isSlowDecision(before(20), reply(), "w", null)).toBe(false);
  });

  it("s'arrête aux coups 5 à 15, des deux côtés", () => {
    const at = (ply: number) => isSlowDecision(before(20), reply({ ply }), "w", "300");
    expect([8, 9, 30, 31].map(at)).toEqual([false, true, true, false]);
  });

  it("écarte les positions décidées et celles où l'adversaire vient de se tromper", () => {
    expect(isSlowDecision(before(400), reply({ cpBefore: 400 }), "w", "300")).toBe(false);
    expect(isSlowDecision(before(0), reply({ cpBefore: 150 }), "w", "300")).toBe(false);
    // Le même saut, vu des Noirs, est une erreur du joueur au coup d'avant.
    expect(isSlowDecision(before(0), reply({ cpBefore: 150 }), "b", "300")).toBe(true);
  });
});

it("juge le coup de la partie du point de vue du joueur", () => {
  const move = { cpBefore: 0, mateBefore: null, cpAfter: -100, mateAfter: null };
  expect([wasSound(move, "w"), wasSound(move, "b"), wasSound({ ...move, cpAfter: -40 }, "w"), wasSound({ ...move, cpAfter: null }, "w")]).toEqual([false, true, true, null]);
});

describe("drawQuickSession", () => {
  const make = (prefix: string, count: number) => Array.from({ length: count }, (_, i) => ({ id: `${prefix}${i}`, gameId: `${prefix}${i}` }));

  it("prend dix positions au plus, une par partie", () => {
    const session = drawQuickSession([...make("a", 30), { id: "double", gameId: "a0" }], new Map());
    expect(session).toHaveLength(10);
    expect(new Set(session.map(({ gameId }) => gameId)).size).toBe(10);
    expect(drawQuickSession([], new Map())).toEqual([]);
  });

  it("commence par le jamais vu, puis les ratés, puis les réussites les plus anciennes", () => {
    const answers = new Map<string, LastAnswer>([
      ...make("rate", 3).map(({ id }) => [id, { score: 0, at: 9 }] as const),
      ...make("fait", 9).map(({ id }, i) => [id, { score: 1, at: i }] as const),
    ]);
    const ids = drawQuickSession([...make("fait", 9), ...make("rate", 3), ...make("neuf", 5)], answers).map(({ id }) => id);
    expect(ids.slice(0, 5).sort()).toEqual(["neuf0", "neuf1", "neuf2", "neuf3", "neuf4"]);
    expect(ids.slice(5, 8).sort()).toEqual(["rate0", "rate1", "rate2"]);
    expect(ids.slice(8)).toEqual(["fait0", "fait1"]);
  });
});
