import { describe, expect, it } from "vitest";
import { classifyReply, drawSession, judgeAnswer, WARM_UP_SIZE, type Candidate, type LastAnswer, type ReplyRow } from "./opportunities";

const before = (cp: number) => ({ cpBefore: cp, mateBefore: null });
const reply = (over: Partial<ReplyRow> = {}): ReplyRow => ({ cpBefore: 0, mateBefore: null, cpAfter: 0, mateAfter: null, quality: "okay", phase: "middlegame", motifs: [], ...over });

describe("classifyReply", () => {
  it("reconnaît une erreur adverse, punie ou non, des deux côtés", () => {
    expect(classifyReply(before(0), reply({ cpBefore: 400, cpAfter: 380 }), "w")).toEqual({ kind: "opportunity", missed: false });
    expect(classifyReply(before(0), reply({ cpBefore: 400, cpAfter: 50 }), "w")).toEqual({ kind: "opportunity", missed: true });
    expect(classifyReply(before(0), reply({ cpBefore: -400, cpAfter: -50 }), "b")).toEqual({ kind: "opportunity", missed: true });
    expect(classifyReply(before(0), reply({ cpBefore: 400 }), "b")).toBeNull();
  });

  it("sait que mater punit, et que pater non", () => {
    const end = { cpBefore: null, mateBefore: 1, cpAfter: null, mateAfter: null };
    expect(classifyReply(before(100), reply({ ...end, quality: "best" }), "w")).toMatchObject({ missed: false });
    expect(classifyReply(before(100), reply({ ...end, quality: "blunder" }), "w")).toMatchObject({ missed: true });
  });

  it("ne garde comme calmes que des positions équilibrées, sans tactique, hors ouverture", () => {
    expect(classifyReply(before(10), reply({ cpBefore: 20 }), "w")).toEqual({ kind: "quiet", missed: false });
    expect(classifyReply(before(10), reply({ cpBefore: 120 }), "w")).toBeNull();
    expect(classifyReply(before(500), reply({ cpBefore: 500 }), "w")).toBeNull();
    expect(classifyReply(before(10), reply({ cpBefore: 20, motifs: ["fork"] }), "w")).toBeNull();
    expect(classifyReply(before(10), reply({ cpBefore: 20, phase: "opening" }), "w")).toBeNull();
  });
});

describe("drawSession", () => {
  const make = (prefix: string, count: number, over: Partial<Candidate>): Candidate[] =>
    Array.from({ length: count }, (_, i) => ({ id: `${prefix}${i}`, gameId: `${prefix}${i}`, kind: "opportunity", missed: false, ...over }));
  const quiet = make("q", 30, { kind: "quiet" });
  const ids = (session: Candidate[], prefix: string) => session.filter((c) => c.id.startsWith(prefix)).length;

  it("mélange 4 à 6 occasions et des positions calmes, une par partie", () => {
    const counts = new Set<number>();
    for (let i = 0; i < 100; i += 1) {
      const session = drawSession([...make("m", 20, { missed: true }), ...quiet, { id: "double", gameId: "m0", kind: "quiet", missed: false }], new Map());
      expect(session).toHaveLength(10);
      expect(new Set(session.map((c) => c.gameId)).size).toBe(10);
      counts.add(ids(session, "m"));
    }
    expect([...counts].sort()).toEqual([4, 5, 6]);
  });

  it("raccourcit la série pour l'échauffement, sans la rendre prévisible", () => {
    const counts = new Set<number>();
    for (let i = 0; i < 100; i += 1) {
      const session = drawSession([...make("m", 20, { missed: true }), ...quiet], new Map(), WARM_UP_SIZE);
      expect(session).toHaveLength(5);
      counts.add(ids(session, "m"));
    }
    expect([...counts].sort()).toEqual([2, 3]);
  });

  it("commence par les occasions manquées jamais vues, puis celles ratées à l'exercice", () => {
    const candidates = [...make("puni", 9, {}), ...make("rate", 2, {}), ...make("neuf", 2, { missed: true }), ...make("fait", 9, { missed: true }), ...quiet];
    const answers = new Map<string, LastAnswer>([...make("rate", 2, {}).map((c) => [c.id, { score: 0.5, at: 1 }] as const), ...make("fait", 9, {}).map((c) => [c.id, { score: 1, at: 1 }] as const)]);
    for (let i = 0; i < 20; i += 1) {
      const session = drawSession(candidates, answers);
      expect([ids(session, "neuf"), ids(session, "rate"), ids(session, "fait")]).toEqual([2, 2, 0]);
    }
  });

  it("ne repropose pas une position calme tant qu'il en reste de nouvelles", () => {
    const answers = new Map<string, LastAnswer>(quiet.slice(0, 20).map((c) => [c.id, { score: 0, at: 1 }]));
    const session = drawSession([...make("m", 20, { missed: true }), ...quiet], answers);
    expect(session.filter((c) => answers.has(c.id))).toEqual([]);
  });

  it("ne propose rien sans la moindre occasion", () => {
    expect(drawSession(quiet, new Map())).toEqual([]);
  });
});

it("juge la réponse sans confondre rater et fausse alerte", () => {
  expect([judgeAnswer("opportunity", "yes", true), judgeAnswer("opportunity", "yes", false), judgeAnswer("opportunity", "yes"), judgeAnswer("opportunity", "no"), judgeAnswer("opportunity", "timeout")]).toEqual(["found", "seen", "seen", "missed", "missed"]);
  expect([judgeAnswer("quiet", "yes", true), judgeAnswer("quiet", "no"), judgeAnswer("quiet", "timeout")]).toEqual(["false_alarm", "calm", "slow"]);
});
