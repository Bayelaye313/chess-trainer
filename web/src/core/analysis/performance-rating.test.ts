import { describe, expect, it } from "vitest";
import { eloFromAccuracy, estimatePerformance, type PerformanceInput } from "./performance-rating";

const game = (change: Partial<PerformanceInput>): PerformanceInput => ({
  botElo: 1500,
  accuracy: 85,
  moveCount: 40,
  result: "1/2-1/2",
  playerColor: "w",
  ...change,
});
const elo = (change: Partial<PerformanceInput>) => estimatePerformance(game(change))!.elo;

describe("eloFromAccuracy", () => {
  it("croît avec la précision et reste borné", () => {
    let previous = 0;
    for (let accuracy = 0; accuracy <= 100; accuracy += 1) {
      const value = eloFromAccuracy(accuracy);
      expect(value).toBeGreaterThanOrEqual(previous);
      previous = value;
    }
    expect(eloFromAccuracy(0)).toBe(400);
    expect(eloFromAccuracy(100)).toBeLessThanOrEqual(2800);
  });
});

describe("estimatePerformance", () => {
  it("n'annonce rien sans coup analysé", () => {
    expect(estimatePerformance(game({ accuracy: null, moveCount: 0 }))).toBeNull();
  });

  it("perdre contre Stockfish à 90 % ne vaut plus 3580", () => {
    const performance = elo({ botElo: 3200, accuracy: 90, result: "0-1" });
    expect(performance).toBeGreaterThan(1000);
    expect(performance).toBeLessThan(2400);
  });

  it("une défaite ne dépasse jamais le vainqueur, une victoire ne descend jamais sous le vaincu", () => {
    for (const botElo of [1500, 2000, 3200]) {
      for (const accuracy of [50, 70, 90, 100]) {
        expect(elo({ botElo, accuracy, result: "0-1" })).toBeLessThanOrEqual(botElo);
        expect(elo({ botElo, accuracy, result: "1-0" })).toBeGreaterThanOrEqual(botElo);
      }
    }
  });

  it("à précision égale, victoire > nulle > défaite", () => {
    const [win, draw, loss] = (["1-0", "1/2-1/2", "0-1"] as const).map((result) => elo({ result }));
    expect(win).toBeGreaterThan(draw);
    expect(draw).toBeGreaterThan(loss);
  });

  it("battre plus fort rapporte plus", () => {
    expect(elo({ botElo: 2000, result: "1-0" })).toBeGreaterThan(elo({ botElo: 600, result: "1-0" }));
  });

  it("juge le résultat du point de vue du joueur, pas des Blancs", () => {
    expect(elo({ result: "0-1", playerColor: "b" })).toBe(elo({ result: "1-0", playerColor: "w" }));
  });

  it("une partie courte pèse moins et n'est jamais plus sûre", () => {
    const short = estimatePerformance(game({ accuracy: 100, moveCount: 4 }))!;
    const long = estimatePerformance(game({ accuracy: 100, moveCount: 60 }))!;
    expect(short.elo).toBeLessThan(long.elo);
    // Marges arrondies à 50 près : la précision pèse trop peu pour toujours les séparer.
    expect(short.margin).toBeGreaterThanOrEqual(long.margin);
  });
});
