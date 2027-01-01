import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { uciOf } from "@/core/analysis/evaluate-move";
import { buildOpeningReport, followOpening, type EvaluatedPly } from "./opening-report";

const ucis = (line: string) => {
  const board = new Chess();
  return line.split(" ").map((san) => uciOf(board.move(san)));
};
const IDENTITY = "e4 e5 Nf3 Nc6 Bc4";
const book = { line: ucis(IDENTITY), variations: [`${IDENTITY} Bc5 c3 Nf6 d3`, `${IDENTITY} Nf6 d3 Be7`, `${IDENTITY} Nf6 d3 Bc5`].map(ucis) };
const evaluated = (ply: number, san: string, cpBefore: number, cpAfter: number): EvaluatedPly => ({ ply, san, bestSan: "best", cpBefore, cpAfter, mateBefore: null, mateAfter: null });

describe("followOpening", () => {
  it.each([
    ["sortie du joueur", `${IDENTITY} Bc5 a3`, "w", { endedBy: "player", ply: 6, knownMoves: 3 }],
    ["sortie de l'adversaire", `${IDENTITY} h6 d3`, "w", { endedBy: "opponent", ply: 5, knownMoves: 3 }],
    ["les mêmes coups, vus des Noirs", `${IDENTITY} h6 d3`, "b", { endedBy: "player", ply: 5, knownMoves: 2 }],
    ["théorie jouée jusqu'au bout", `${IDENTITY} Bc5 c3 Nf6 d3 a6`, "w", { endedBy: "theory", ply: 9, knownMoves: 5 }],
    ["théorie finie sur le dernier coup", `${IDENTITY} Bc5 c3 Nf6 d3`, "w", { endedBy: "theory", ply: 9, knownMoves: 5 }],
    ["partie finie avant la théorie", "e4 e5 Nf3", "w", { endedBy: "game", ply: 3, knownMoves: 2 }],
  ] as const)("%s", (_, line, color, expected) => {
    expect(followOpening(book, ucis(line), color, null)).toEqual(expected);
  });

  it("compte les coups connus jusqu'au premier écart, même repris", () => {
    expect(followOpening(book, ucis(`${IDENTITY} Bc5 c3 Nf6 d3`), "w", 2)).toEqual({ endedBy: "theory", ply: 9, knownMoves: 1 });
    expect(followOpening(book, ucis(IDENTITY), "b", 1).knownMoves).toBe(0);
  });
});

describe("buildOpeningReport", () => {
  it("juge le coup du joueur qui sort, et dit ce que jouait la théorie", () => {
    const report = buildOpeningReport(book, ucis(`${IDENTITY} Bc5 a3 Nf6`), "w", 6, [evaluated(5, "Bc4", 30, 30), evaluated(7, "a3", 30, -150)]);
    expect(report).toMatchObject({ exitSan: "a3", expected: ["c3"], hasTakenBack: false, after: null });
    expect(report.judged?.san).toBe("a3");
    expect(report.judged!.loss).toBeGreaterThan(10);
  });

  it("juge la réponse du joueur quand l'adversaire sort, puis ses coups suivants", () => {
    const report = buildOpeningReport(book, ucis(`${IDENTITY} h6 d3`), "w", null, [
      evaluated(5, "Bc4", 30, 30),
      evaluated(7, "d3", 60, 60),
      ...[9, 11, 13, 15, 17, 19].map((ply) => evaluated(ply, "x", 0, -50)),
    ]);
    expect(report).toMatchObject({ endedBy: "opponent", exitSan: "h6", expected: ["Nf6", "Bc5"], judged: { san: "d3", loss: 0 }, after: { moves: 5 } });
  });

  it("signale un écart repris", () => {
    expect(buildOpeningReport(book, ucis(`${IDENTITY} Bc5 c3 Nf6 d3`), "w", 6, []).hasTakenBack).toBe(true);
    expect(buildOpeningReport(book, ucis(`${IDENTITY} Bc5 c3 Nf6 d3`), "w", null, []).hasTakenBack).toBe(false);
  });

  it("ne juge rien tant que personne n'est sorti", () => {
    expect(buildOpeningReport(book, ucis("e4 e5 Nf3"), "w", null, [evaluated(1, "e4", 30, 30)])).toMatchObject({ endedBy: "game", exitSan: null, judged: null, after: null });
  });
});
