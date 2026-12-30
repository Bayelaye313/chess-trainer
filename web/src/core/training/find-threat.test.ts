import { describe, expect, it, vi } from "vitest";
import type { PositionEvaluation } from "@/core/analysis/types";
import type { QuietThreat } from "@/core/chess/quiet-threat";
import { confirmsThreat, drawThreatSeries, isContested, THREAT_SESSION_SIZE, threatScore } from "./find-threat";

const THREAT: QuietThreat[] = [{ uci: "a1a2", san: "Ra2", gain: 3 }];
/** Un candidat sur deux menace. */
const candidates = Array.from({ length: 60 }, (_, i) => ({ id: `g${i}:12`, gameId: `g${i}`, missed: i >= 50, threats: i % 2 ? THREAT : [] }));
const detect = ({ threats }: { threats: QuietThreat[] }) => threats;

describe("drawThreatSeries", () => {
  it("mêle menaces et coups sans menace, une position par partie, et s'arrête tôt", () => {
    const spy = vi.fn(detect);
    const { positions, spares } = drawThreatSeries(candidates, spy, new Map());
    expect(positions).toHaveLength(THREAT_SESSION_SIZE);
    const calm = positions.filter(({ threats }) => threats.length === 0).length;
    expect([2, 3]).toContain(calm);
    expect(spares).toHaveLength(7);
    expect(new Set([...positions, ...spares].map(({ gameId }) => gameId)).size).toBe(15);
    expect(spy.mock.calls.length).toBeLessThan(60);
  });

  it("commence par ce qui a précédé une faute, finit par ce qui est déjà réussi", () => {
    const { positions, spares } = drawThreatSeries(candidates, detect, new Map());
    // Les dix fautes : cinq menaces, cinq coups calmes, toutes retenues.
    expect([...positions, ...spares].filter(({ missed }) => missed)).toHaveLength(10);
    const done = new Map(candidates.slice(20).map(({ id }) => [id, { score: 1, at: 1 }]));
    const again = drawThreatSeries(candidates, detect, done);
    expect([...again.positions, ...again.spares].filter(({ id }) => !done.has(id)).length).toBeGreaterThanOrEqual(12);
  });

  it("n'offre rien sans menace, et ignore les cas discutables", () => {
    expect(drawThreatSeries(candidates, () => [], new Map())).toEqual({ positions: [], spares: [] });
    expect(drawThreatSeries(candidates, () => null, new Map()).positions).toEqual([]);
    expect(drawThreatSeries(candidates.slice(0, 4), detect, new Map()).positions).toHaveLength(4);
  });
});

describe("confirmsThreat", () => {
  // Noirs au trait : la tour e8 prend le fou e4.
  const FEN = "4r1k1/5ppp/8/8/4B3/8/5PPP/6K1 b - - 0 1";
  const at = (cp: number, pv: string[] = []): PositionEvaluation => ({ cp, mate: null, bestMoveUci: pv[0] ?? null, pv, depth: 16, secondBest: null, lines: [] });
  it("exige un gain réel et une prise lisible", () => {
    expect(confirmsThreat(true, FEN, at(0), at(-500, ["e8e4", "h2h3"]))).toBe(true);
    // La prise existe, mais ne change rien à la partie.
    expect(confirmsThreat(true, FEN, at(-500), at(-510, ["e8e4", "h2h3"]))).toBe(false);
    expect(confirmsThreat(true, FEN, at(0), at(-500, ["h7h6"]))).toBe(false);
  });
  it("refuse un coup soi-disant calme qui prépare quelque chose", () => {
    expect(confirmsThreat(false, FEN, at(0), at(-40, ["h7h6"]))).toBe(true);
    expect(confirmsThreat(false, FEN, at(0), at(-300, ["h7h6"]))).toBe(false);
    expect(confirmsThreat(false, FEN, at(0), at(-40, ["e8e4", "h2h3"]))).toBe(false);
  });
});

it("partage le score entre la menace et la parade", () => {
  expect(threatScore({ isThreat: true, found: true, parried: true })).toBe(1);
  expect(threatScore({ isThreat: true, found: false, parried: true })).toBe(0.5);
  expect(threatScore({ isThreat: true, found: false, parried: false })).toBe(0);
  expect(threatScore({ isThreat: false, found: true, parried: null })).toBe(1);
  expect(threatScore({ isThreat: false, found: false, parried: null })).toBe(0);
});

it("écarte les parties déjà jouées d'avance", () => {
  expect(isContested({ cpBefore: 0, mateBefore: null }, "w")).toBe(true);
  expect(isContested({ cpBefore: 900, mateBefore: null }, "w")).toBe(false);
  expect(isContested({ cpBefore: 900, mateBefore: null }, "b")).toBe(false);
  expect(isContested({ cpBefore: null, mateBefore: null }, "w")).toBe(false);
});
