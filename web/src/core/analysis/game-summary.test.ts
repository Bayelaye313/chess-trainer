import { describe, expect, it } from "vitest";
import { buildGameSummary, type GameSummaryInput } from "./game-summary";
import type { KeyMoment } from "./timeline";

const game = (partial: Partial<GameSummaryInput>): GameSummaryInput => ({ accuracy: 80, brilliants: 0, criticals: 0, blunders: 0, keyMoments: [], ...partial });
const missedMate = { ply: 12, kind: "missed_mate" } as KeyMoment;

describe("buildGameSummary", () => {
  it("donne la précision et l'absence de gaffe", () => {
    expect(buildGameSummary(game({}))).toBe("Partie solide : 80 % de précision. Aucune gaffe du premier au dernier coup.");
  });

  it("accorde le singulier et le pluriel des gaffes", () => {
    expect(buildGameSummary(game({ blunders: 1 }))).toContain("1 gaffe a pesé lourd.");
    expect(buildGameSummary(game({ blunders: 3 }))).toContain("3 gaffes ont pesé lourd.");
  });

  it("signale les mats manqués", () => {
    expect(buildGameSummary(game({ brilliants: 1, keyMoments: [missedMate] }))).toContain("Mais un mat forcé t'a échappé.");
    expect(buildGameSummary(game({ keyMoments: [missedMate, missedMate] }))).toContain("Mais 2 mats forcés t'ont échappé.");
  });

  it("n'affirme pas « aucune gaffe » sans coup évalué", () => {
    expect(buildGameSummary(game({ accuracy: null }))).toBe("Analyse partielle : pas assez de coups évalués pour juger ta précision.");
  });
});
