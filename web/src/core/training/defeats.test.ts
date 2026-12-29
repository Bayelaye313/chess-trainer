import { describe, expect, it } from "vitest";
import { computeDefeats, type JudgedGame, type JudgedMove } from "./defeats";

const AT = new Date("2026-12-01T12:00:00Z");
/** `evals` : une évaluation (centipions, point de vue du joueur) avant chaque coup, puis après le dernier. Le joueur a les Noirs. */
function game(evals: readonly number[], over: Partial<JudgedGame> = {}): JudgedGame {
  const moves = evals.slice(0, -1).map((cp, i): JudgedMove => ({
    ply: 2 * (i + 1), byPlayer: true, san: `N${i}`, phase: "middlegame", cpBefore: -cp, mateBefore: null, cpAfter: -evals[i + 1], mateAfter: null, clockMs: 200_000, thinkSeconds: 5,
  }));
  return { id: "g", playedAt: AT, opponentName: "X", timeControl: "300", playerColor: "b", result: "1-0", lostOnTime: false, moves, ...over };
}
const causeOf = (one: JudgedGame) => Object.entries(computeDefeats([one]).causes).find(([, count]) => count > 0)?.[0];

describe("computeDefeats", () => {
  it("retient la dernière grosse erreur faite dans une position tenable", () => {
    // 1re erreur rattrapée, la 2e décide, la 3e arrive dans une position déjà perdue.
    const { turningPoints, causes } = computeDefeats([game([300, -300, 0, 0, -400, -400, -900])]);
    expect(causes).toEqual({ big_error: 1, slide: 0, time: 0, unknown: 0 });
    expect(turningPoints).toEqual([{ gameId: "g", playedAt: AT, opponentName: "X", ply: 8, san: "N3", phase: "middlegame", before: 50, after: expect.closeTo(18.65, 1), hadTime: true }]);
  });

  it("distingue la glissade, la pendule et l'arrêt sans raison", () => {
    expect(causeOf(game([0, -50, -120, -200, -300, -500]))).toBe("slide");
    expect(causeOf(game([-200, -300, -500]))).toBe("slide");
    expect(causeOf(game([0, 20, 50], { lostOnTime: true }))).toBe("time");
    expect(causeOf(game([0, -50, -120, -400, -500], { lostOnTime: true }))).toBe("slide");
    expect(causeOf(game([0, 20, 50]))).toBe("unknown");
    expect(causeOf(game([]))).toBe("unknown");
  });

  it("compte un mat encaissé comme une grosse erreur", () => {
    const one = game([0, 0]);
    expect(causeOf({ ...one, moves: [{ ...one.moves[0], cpAfter: null, mateAfter: 1 }] })).toBe("big_error");
  });

  it("dit s'il restait du temps", () => {
    const at = (clockMs: number | null) => computeDefeats([{ ...game([0, -400]), moves: game([0, -400]).moves.map((move) => ({ ...move, clockMs })) }]).turningPoints[0].hadTime;
    expect([at(200_000), at(30_000), at(null)]).toEqual([true, false, null]);
  });

  it("compare les points marqués avec et sans grosse erreur, victoires et nulles comprises", () => {
    const report = computeDefeats([game([0, 100], { result: "0-1" }), game([0, 0], { result: "1/2-1/2" }), game([400, -100, 400], { result: "0-1" }), game([0, -400])]);
    expect(report).toMatchObject({ games: 4, defeats: 1, score: { clean: 0.75, withError: 0.5, gamesWithError: 2 } });
    expect(computeDefeats([])).toMatchObject({ games: 0, defeats: 0, score: { clean: null, withError: null } });
  });

  it("range les tournants du plus récent au plus ancien", () => {
    const later = new Date("2026-12-05T12:00:00Z");
    expect(computeDefeats([game([0, -400], { id: "a" }), game([0, -400], { id: "b", playedAt: later })]).turningPoints.map(({ gameId }) => gameId)).toEqual(["b", "a"]);
  });
});
