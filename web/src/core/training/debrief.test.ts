import { describe, expect, it } from "vitest";
import { computeDebrief, computeRetention, nextRecall, type DebriefGame, type DebriefMove } from "./debrief";

/** `evals` : centipions vus des Blancs, avant chaque demi-coup, puis après le dernier. Le joueur a les Blancs. */
function game(id: string, evals: readonly number[], over: Partial<DebriefGame> = {}, move: Partial<DebriefMove> = {}): DebriefGame {
  const moves = evals.slice(0, -1).map((cp, i): DebriefMove => ({
    ply: i + 1, side: i % 2 ? "b" : "w", byPlayer: i % 2 === 0, san: `m${i + 1}`, phase: "middlegame", bestUci: "a2a3", cpBefore: cp, mateBefore: null, cpAfter: evals[i + 1], mateAfter: null, clockMs: 200_000, thinkSeconds: 5, ...move,
  }));
  return { id, opponentName: "X", points: 0, timeControl: "300", lostOnTime: { player: false, opponent: false }, moves, ...over };
}

describe("computeDebrief", () => {
  it("retient le coup le plus cher de chaque partie, du plus cher au moins cher", () => {
    const debrief = computeDebrief([game("faute", [0, -150]), game("rien", [0, -40], { points: 1 }), game("grosse", [0, -150, -150, -150, 0, -600], { points: 0.5 })], null);
    expect(debrief).toMatchObject({ games: 3, points: 1.5, analysed: 3, gamesWithMoment: 2, objective: null });
    expect(debrief.moments).toEqual([
      { gameId: "grosse", opponentName: "X", ply: 5, san: "m5", kind: "missed_chance", before: 50, after: expect.closeTo(9.9, 1), isObjective: false },
      { gameId: "faute", opponentName: "X", ply: 1, san: "m1", kind: "fault", before: 50, after: expect.closeTo(36.5, 1), isObjective: false },
    ]);
  });

  it("fait passer l'objectif devant, dans la partie comme entre les parties", () => {
    // Une occasion rendue (−40 points), puis une grosse erreur moins chère bien plus loin.
    const both = game("deux", [0, 0, 600, 0, 0, 0, 0, 0, 0, 0, 0, -300]);
    expect(computeDebrief([both], null).moments[0].kind).toBe("missed_chance");
    const debrief = computeDebrief([game("chère", [0, 0, 900, 0]), both], "big_error");
    expect(debrief.moments.map(({ gameId, kind, isObjective }) => [gameId, kind, isObjective])).toEqual([["deux", "big_error", true], ["chère", "missed_chance", false]]);
    expect(debrief.objective).toEqual({ id: "big_error", games: 1 });
  });

  it("compte la pendule tombée, qui n'est pas un coup à revoir", () => {
    expect(computeDebrief([game("temps", [0, 0], { lostOnTime: { player: true, opponent: false } })], "flag")).toMatchObject({ moments: [], objective: { games: 1 } });
  });

  it("s'arrête à cinq moments, et ignore ce qui n'est pas corrigeable", () => {
    const debrief = computeDebrief([...Array.from({ length: 6 }, (_, i) => game(`g${i}`, [0, -300])), game("sans-correction", [0, -900], {}, { bestUci: null })], null);
    expect(debrief.moments).toHaveLength(5);
    expect(debrief.gamesWithMoment).toBe(6);
  });

  it("compte à part les parties pas encore analysées", () => {
    expect(computeDebrief([game("a", []), game("b", [0, -300])], "big_error")).toMatchObject({ games: 2, analysed: 1, objective: { games: 1 } });
    expect(computeDebrief([game("a", [])], "big_error")).toMatchObject({ analysed: 0, objective: null, moments: [] });
  });
});

const on = (day: number, score: number, hour = 12) => ({ score, at: new Date(2026, 11, day, hour) });

describe("nextRecall", () => {
  it("ne rappelle que ce qui n'a pas été trouvé du premier coup", () => {
    expect(nextRecall([])).toBeNull();
    expect(nextRecall([on(1, 1)])).toBeNull();
    // Dès le matin du troisième jour, même après un débrief du soir.
    expect(nextRecall([on(1, 0, 23)])).toEqual(new Date(2026, 11, 4));
    expect(nextRecall([on(1, 0.5)])).toEqual(new Date(2026, 11, 4));
  });

  it("espace après un succès, recommence après un échec, puis s'arrête", () => {
    expect(nextRecall([on(1, 0), on(4, 1)])).toEqual(new Date(2026, 11, 14));
    expect(nextRecall([on(1, 0), on(4, 1), on(14, 0.5)])).toEqual(new Date(2026, 11, 17));
    expect(nextRecall([on(1, 0), on(4, 0), on(7, 1)])).toEqual(new Date(2026, 11, 17));
    expect(nextRecall([on(1, 0), on(4, 1), on(14, 1)])).toBeNull();
  });
});

it("computeRetention : compte le premier rappel, puis le suivant s'il était réussi", () => {
  expect(computeRetention([[on(1, 1)], [on(1, 0)], [on(1, 0.5), on(4, 1), on(14, 0)], [on(1, 0), on(4, 0.5), on(7, 1)], [on(1, 0), on(4, 1)]])).toEqual({ missed: 4, first: { found: 2, total: 3 }, second: { found: 0, total: 1 } });
});
