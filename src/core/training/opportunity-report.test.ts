import { describe, expect, it } from "vitest";
import { computeOpportunityReport, replyType, type ExerciseAnswer, type ReportCandidate } from "./opportunity-report";

const make = (prefix: string, count: number, over: Partial<ReportCandidate> = {}): ReportCandidate[] =>
  Array.from({ length: count }, (_, i) => ({ id: `${prefix}${i}`, gameId: `${prefix}${i}`, kind: "opportunity", missed: false, replyType: "quiet", phase: "middlegame", ...over }));
const answer = (candidates: ReportCandidate[], score: number, seconds = 5): ExerciseAnswer[] => candidates.map(({ id }) => ({ id, score, seconds }));

it("reconnaît la nature du coup qui punit, le mat d'abord", () => {
  const best = (over: object) => ({ mateBefore: null, bestUci: "d1h5", bestSan: "Qh5", ...over });
  expect(replyType("g7g5", best({ mateBefore: 1, bestSan: "Qh5#" }), "w")).toBe("mate");
  expect(replyType("g7g5", best({ mateBefore: 1 }), "b")).toBe("quiet");
  expect(replyType("g6h5", best({ bestSan: "Qxh5+" }), "w")).toBe("recapture");
  expect(replyType("a7a6", best({ bestSan: "Qxh5+" }), "w")).toBe("capture");
  expect(replyType("a7a6", best({ bestSan: "Qh5+" }), "w")).toBe("check");
});

describe("à l'exercice", () => {
  const mistakes = make("e", 20);
  const quiet = make("q", 20, { kind: "quiet" });
  const report = (answers: ExerciseAnswer[]) => computeOpportunityReport([...mistakes, ...quiet], answers).exercise;

  it("ne compte que le premier essai, et ignore les positions disparues", () => {
    expect(report([])).toBeNull();
    expect(report([{ id: "supprimée", score: 1, seconds: 3 }])).toBeNull();
    expect(
      report([...answer(mistakes.slice(0, 2), 0, 30), ...answer(mistakes.slice(0, 3), 1), ...answer(mistakes.slice(3, 4), 0.5), ...answer(quiet.slice(0, 1), 0), ...answer(quiet.slice(0, 3), 1)]),
    ).toEqual({ mistakes: 4, punished: 1, seen: 1, timedOut: 2, quiet: 3, falseAlarms: 1, tendency: "few" });
  });

  it("ne parle d'un penchant que si l'écart est net", () => {
    const play = (missed: number, alarms: number) =>
      report([...answer(mistakes.slice(0, missed), 0), ...answer(mistakes.slice(missed), 1), ...answer(quiet.slice(0, alarms), 0), ...answer(quiet.slice(alarms), 1)])?.tendency;
    expect([play(14, 2), play(2, 14), play(8, 6), play(1, 0)]).toEqual(["misses", "alarms", "even", "even"]);
  });

  it("une erreur vue sans trouver le coup n'est pas une erreur laissée passer", () => {
    expect(report([...answer(mistakes, 0.5), ...answer(quiet, 1)])?.tendency).toBe("even");
  });
});

describe("dans les parties", () => {
  it("compte par type et par phase, sans les positions calmes", () => {
    const { all, replyTypes, phases } = computeOpportunityReport([...make("a", 3, { missed: true, phase: "endgame" }), ...make("b", 5, { replyType: "mate" }), ...make("q", 9, { kind: "quiet" })], []).games;
    expect(all).toEqual({ bad: 3, total: 8 });
    expect(replyTypes.map(({ id, tally }) => [id, tally.bad, tally.total])).toEqual([["mate", 0, 5], ["recapture", 0, 0], ["capture", 0, 0], ["check", 0, 0], ["quiet", 3, 3]]);
    expect(phases.map(({ id, tally }) => [id, tally.bad, tally.total])).toEqual([["opening", 0, 0], ["middlegame", 0, 5], ["endgame", 3, 3]]);
  });

  it("ne signale un point faible que si le hasard ne suffit pas", () => {
    const weak = (missed: number, total: number) =>
      computeOpportunityReport([...make("m", missed, { missed: true, phase: "endgame" }), ...make("p", total - missed, { phase: "endgame" }), ...make("r", 27, { missed: true }), ...make("s", 73)], [])
        .games.phases.filter(({ standsOut }) => standsOut)
        .map(({ id }) => id);
    expect(weak(7, 12)).toEqual([]);
    expect(weak(20, 26)).toEqual(["endgame"]);
  });
});
