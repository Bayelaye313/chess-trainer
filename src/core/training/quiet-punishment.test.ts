import { describe, expect, it } from "vitest";
import { computePunishments, punishmentRates, type PunishedMove } from "./quiet-punishment";

/** `evals` : centipions vus des Blancs avant chaque demi-coup, puis après le dernier ; `best` : meilleur coup à chaque demi-coup. Le joueur a les Blancs. */
function line(evals: readonly number[], best: Record<number, string | null> = {}): PunishedMove[] {
  return evals.slice(0, -1).map((cp, i) => ({
    ply: i + 1, side: i % 2 ? "b" : "w", byPlayer: i % 2 === 0, san: `m${i + 1}`, bestSan: best[i + 1] === undefined ? "Nf3" : best[i + 1], cpBefore: cp, mateBefore: null, cpAfter: evals[i + 1], mateAfter: null,
  }));
}

describe("punishmentRates", () => {
  it("range chaque faute selon la réponse qui la punit", () => {
    expect(punishmentRates(line([0, -300], {}), true)).toEqual({ quiet: { bad: 0, total: 1 }, sharp: { bad: 0, total: 1 } });
    expect(punishmentRates(line([0, -300, -300], { 2: "Bc5" }), true)).toEqual({ quiet: { bad: 1, total: 1 }, sharp: { bad: 0, total: 1 } });
    for (const san of ["Bxf2", "Qh4+", "Qh2#"]) expect(punishmentRates(line([0, -300, -300], { 2: san }), true)).toEqual({ quiet: { bad: 0, total: 1 }, sharp: { bad: 1, total: 1 } });
    expect(punishmentRates(line([0, -300, -300], { 2: null }), true).sharp.bad).toBe(0);
  });

  it("compte aussi l'adversaire, jamais une occasion rendue", () => {
    expect(punishmentRates(line([0, 0, 300, 300], { 3: "Rd1" }), false).quiet).toEqual({ bad: 1, total: 1 });
    // L'adversaire vient de se tromper : rater sa chance n'est pas se faire punir.
    expect(punishmentRates(line([0, 0, 300, 0, 0], { 4: "Bc5" }), true).quiet).toEqual({ bad: 0, total: 1 });
  });
});

it("computePunishments attend assez de parties, et liste de la plus récente à la plus ancienne", () => {
  const game = (n: number) => ({ id: `g${n}`, playedAt: new Date(2026, 0, n + 1), opponentName: "X", moves: line([0, -300, -300], { 2: n % 2 ? "Bxf2" : "Bc5" }) });
  const few = computePunishments([game(0), game(1), game(2)]);
  expect(few.rates).toBeNull();
  expect(few.punishments.map(({ gameId, ply, san, replySan }) => [gameId, ply, san, replySan])).toEqual([["g2", 1, "m1", "Bc5"], ["g0", 1, "m1", "Bc5"]]);
  expect(computePunishments(Array.from({ length: 20 }, (_, i) => game(i))).rates?.player).toEqual({ quiet: { bad: 10, total: 20 }, sharp: { bad: 10, total: 20 } });
});
