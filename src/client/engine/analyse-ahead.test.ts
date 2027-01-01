import { expect, it, vi } from "vitest";
import type { PositionEvaluation } from "@/core/analysis/types";
import { createAheadAnalyser } from "./analyse-ahead";

const evaluation = (cp: number) => ({ cp }) as PositionEvaluation;

/** Recherches terminées à la main, dans l'ordre des demandes. */
function setup() {
  const searches: { fen: string; done: (value: PositionEvaluation) => void; fail: (cause: Error) => void }[] = [];
  const search = vi.fn((fen: string) => new Promise<PositionEvaluation>((done, fail) => searches.push({ fen, done, fail })));
  const stop = vi.fn();
  return { searches, search, stop, ahead: createAheadAnalyser(search, stop) };
}

it("ne cherche qu'une fois la position préparée, finie ou non au moment du coup", async () => {
  const { searches, search, stop, ahead } = setup();
  ahead.prepare("a");
  const early = ahead.analyse("a");
  searches[0].done(evaluation(1));
  expect(await early).toEqual(evaluation(1));
  expect(await ahead.analyse("a")).toEqual(evaluation(1));
  void ahead.analyse("b");
  expect(search.mock.calls).toEqual([["a"], ["b"]]);
  expect(stop).not.toHaveBeenCalled();
});

it("coupe une recherche que personne n'attend, et n'en garde pas le résultat", () => {
  const { search, stop, ahead } = setup();
  ahead.prepare("a");
  ahead.prepare("b");
  expect(stop).toHaveBeenCalledTimes(1);
  ahead.cancel();
  expect(stop).toHaveBeenCalledTimes(2);
  void ahead.analyse("a");
  expect(search.mock.calls).toEqual([["a"], ["b"], ["a"]]);
});

it("ne coupe jamais l'analyse d'un coup joué ni une recherche finie", async () => {
  const { searches, stop, ahead } = setup();
  ahead.prepare("a");
  void ahead.analyse("a");
  ahead.cancel();
  ahead.prepare("b");
  searches[1].done(evaluation(2));
  await Promise.resolve();
  ahead.cancel();
  expect(stop).not.toHaveBeenCalled();
});

it("retente après un échec, et repart de zéro à la partie suivante", async () => {
  const { searches, search, ahead } = setup();
  ahead.prepare("a");
  searches[0].fail(new Error("panne"));
  await vi.waitFor(() => {
    void ahead.analyse("a");
    expect(search).toHaveBeenCalledTimes(2);
  });
  ahead.prepare("b");
  searches[2].done(evaluation(3));
  await Promise.resolve();
  ahead.reset();
  void ahead.analyse("b");
  expect(search).toHaveBeenCalledTimes(4);
});
