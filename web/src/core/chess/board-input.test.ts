import { describe, expect, it } from "vitest";
import { describeSquare, legalTargets, moveCursor, resolveSquarePress } from "./board-input";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

describe("legalTargets", () => {
  it("liste les cases légales de la pièce", () => {
    expect(legalTargets(START, "g1").sort()).toEqual(["f3", "h3"]);
    expect(legalTargets(START, "e7")).toEqual([]);
  });

  it("ne répète pas une case de promotion", () => {
    expect(legalTargets("7k/4P3/8/8/8/8/8/K7 w - - 0 1", "e7")).toEqual(["e8"]);
  });

  it("renvoie une liste vide sur une position invalide", () => {
    expect(legalTargets("n'importe quoi", "e2")).toEqual([]);
  });
});

describe("moveCursor", () => {
  it("suit le sens de l'écran selon l'orientation", () => {
    expect(moveCursor("e2", "ArrowUp", "white")).toBe("e3");
    expect(moveCursor("e2", "ArrowRight", "white")).toBe("f2");
    expect(moveCursor("e7", "ArrowUp", "black")).toBe("e6");
    expect(moveCursor("e7", "ArrowRight", "black")).toBe("d7");
  });

  it("s'arrête au bord", () => {
    expect(moveCursor("a1", "ArrowLeft", "white")).toBe("a1");
    expect(moveCursor("a1", "ArrowDown", "white")).toBe("a1");
    expect(moveCursor("h8", "ArrowDown", "black")).toBe("h8");
  });
});

describe("resolveSquarePress", () => {
  const targets = ["e3", "e4"];

  it("sélectionne, puis joue sur une case légale", () => {
    expect(resolveSquarePress({ selected: null, square: "e2", targets: [], movable: true })).toEqual({ type: "select", square: "e2" });
    expect(resolveSquarePress({ selected: "e2", square: "e4", targets, movable: false })).toEqual({ type: "move", from: "e2", to: "e4" });
  });

  it("change de pièce, ou désélectionne au second appui", () => {
    expect(resolveSquarePress({ selected: "e2", square: "d2", targets, movable: true })).toEqual({ type: "select", square: "d2" });
    expect(resolveSquarePress({ selected: "e2", square: "e2", targets, movable: true })).toEqual({ type: "clear" });
  });

  it("annule sans jouer sur une case illégale", () => {
    expect(resolveSquarePress({ selected: "e2", square: "e5", targets, movable: false })).toEqual({ type: "clear" });
  });
});

describe("describeSquare", () => {
  it("nomme la pièce et accorde sa couleur", () => {
    expect(describeSquare(START, "e2")).toBe("e2, pion blanc");
    expect(describeSquare(START, "d8")).toBe("d8, dame noire");
    expect(describeSquare(START, "e4")).toBe("e4, case vide");
  });
});
