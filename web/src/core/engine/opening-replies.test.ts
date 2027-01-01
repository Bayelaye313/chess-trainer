import { describe, expect, it } from "vitest";
import { findOpeningExit, findOpponentExit, locateInOpening } from "./opening-replies";

const italian = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5"];
const evans = [...italian, "b2b4", "c5b4"];
const pianissimo = [...italian, "d2d3", "g8f6"];
const twoKnights = [...italian.slice(0, 5), "g8f6", "f3g5"];
const book = { line: italian, variations: [evans, pianissimo, [...pianissimo, "c2c3"], twoKnights] };

describe("locateInOpening", () => {
  it("suit la ligne choisie, coup par coup", () => {
    italian.forEach((uci, index) => expect(locateInOpening(book, italian.slice(0, index))).toEqual({ where: "line", replies: [{ uci, games: 1 }] }));
  });

  it("continue dans les variantes de l'ouverture une fois la ligne finie", () => {
    expect(locateInOpening(book, italian)).toEqual({ where: "line", replies: [{ uci: "b2b4", games: 1 }, { uci: "d2d3", games: 2 }] });
    expect(locateInOpening(book, evans)).toEqual({ where: "variation", replies: [] });
  });

  it("suit le joueur dans une autre variante de la même ouverture", () => {
    expect(locateInOpening(book, twoKnights.slice(0, 6))).toEqual({ where: "variation", replies: [{ uci: "f3g5", games: 1 }] });
  });

  it("dit quand la partie est sortie de l'ouverture", () => {
    expect(locateInOpening(book, ["d2d4"])).toEqual({ where: "out", replies: [] });
    expect(locateInOpening(book, [...italian.slice(0, 4), "f1b5"])).toEqual({ where: "out", replies: [] });
  });

  it("retrouve la ligne quand les coups sont joués dans un autre ordre", () => {
    const london = { line: ["d2d4", "d7d5", "c1f4", "g8f6", "e2e3", "e7e6"], variations: [] };
    expect(locateInOpening(london, ["d2d4", "g8f6", "c1f4", "d7d5"])).toEqual({ where: "line", replies: [{ uci: "e2e3", games: 1 }] });
  });
});

describe("findOpeningExit", () => {
  it("nomme le coup du joueur qui sort de l'ouverture, et celui qu'elle attendait", () => {
    expect(findOpeningExit(book, [...italian.slice(0, 4), "f1b5", "a7a6"], "w")).toEqual({ san: "Bb5", expectedSan: "Bc4", ply: 4, isAfterLine: false });
    expect(findOpeningExit(book, [...italian, "a2a3"], "w")).toEqual({ san: "a3", expectedSan: "d3", ply: 6, isAfterLine: true });
  });

  it("ne reproche rien au joueur qui la suit, ni après sa fin, ni quand l'adversaire en sort", () => {
    expect(findOpeningExit(book, italian, "w")).toBeNull();
    expect(findOpeningExit(book, [...evans, "c2c3"], "w")).toBeNull();
    expect(findOpeningExit(book, ["e2e4", "c7c5", "b1c3"], "w")).toBeNull();
  });
});

describe("findOpponentExit", () => {
  it("nomme le coup par lequel l'adversaire sort le premier", () => {
    expect(findOpponentExit(book, ["e2e4", "c7c5", "b1c3"], "w")).toBe("c5");
  });

  it("ne lui reproche ni une sortie du joueur, ni la fin de la théorie", () => {
    expect(findOpponentExit(book, [...italian.slice(0, 4), "f1b5", "a7a6"], "w")).toBeNull();
    expect(findOpponentExit(book, [...evans, "c2c3"], "b")).toBeNull();
    expect(findOpponentExit(book, italian, "w")).toBeNull();
  });
});
