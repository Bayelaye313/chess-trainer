import { describe, expect, it } from "vitest";
import { closestBot, createReplayClock, findReplayStart, type ReplayPly } from "./replay-position";

/** Évaluations avant chaque coup (Blancs) ; `clock` : secondes restantes après le coup. */
function game(evals: (number | "mat" | "mat noir")[], clocks: (number | null)[], player: "w" | "b" = "w"): ReplayPly[] {
  return evals.map((value, index) => ({
    ply: index + 1,
    byPlayer: (index % 2 === 0) === (player === "w"),
    san: `coup${index + 1}`,
    cpBefore: typeof value === "number" ? value : null,
    mateBefore: value === "mat" ? 3 : value === "mat noir" ? -2 : null,
    clockMs: clocks[index] === null ? null : clocks[index]! * 1000,
    thinkSeconds: clocks[index] === null ? null : 2,
  }));
}

describe("position de reprise", () => {
  it("prend la dernière position gagnante, avec les deux pendules", () => {
    const start = findReplayStart(game([0, 0, 400, 400, 350, 350, 100], [290, 280, 200, 190, 100, 90, 50]), "w", "300+3");
    expect(start).toEqual({
      ply: 5,
      moves: ["coup1", "coup2", "coup3", "coup4"],
      cp: 350,
      mate: null,
      // 100 s après un coup de 2 s et 3 s d'incrément : 99 s avant.
      clock: { playerMs: 99_000, opponentMs: 190_000, incrementMs: 3000 },
    });
  });

  it("remonte plus tôt quand la pendule était presque tombée, et garde au mieux si elle l'était toujours", () => {
    expect(findReplayStart(game([400, 400, 500, 500, "mat"], [60, 60, 20, 20, 3]), "w", "300")?.ply).toBe(3);
    expect(findReplayStart(game([400, 400, 500, 500, "mat"], [9, 60, 5, 20, 3]), "w", "300")?.ply).toBe(1);
  });

  it("lit l'avantage du côté des Noirs", () => {
    const start = findReplayStart(game([0, -200, 0, "mat noir", 500, 900], [9, 9, 99, 99, 99, 99], "b"), "b", "300");
    expect(start).toMatchObject({ ply: 4, cp: null, mate: 2 });
    expect(createReplayClock(start!.clock!, "b")).toMatchObject({ w: 99_000, b: 101_000, running: null });
  });

  it("sans temps connu, propose la position sans pendule", () => {
    expect(findReplayStart(game([0, 0, 400], [null, null, null]), "w", "300")).toMatchObject({ ply: 3, clock: null });
  });

  it("écarte une partie sans avantage net ou aux coups incomplets", () => {
    expect(findReplayStart(game([0, 0, 299], [9, 9, 9]), "w", "300")).toBeNull();
    expect(findReplayStart(game([0, 0, 400], [99, 99, 99]).slice(1), "w", "300")).toBeNull();
  });
});

it("choisit le bot le plus proche de l'adversaire", () => {
  expect([closestBot(null), closestBot(500), closestBot(1010), closestBot(1700)]).toEqual(["club", "poussin", "amateur", "club"]);
});
