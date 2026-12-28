import { describe, expect, it } from "vitest";
import { isPromotionMove } from "./promotion";

describe("isPromotionMove", () => {
  it("reconnaît une poussée et une prise qui promeuvent", () => {
    const fen = "3r3k/4P3/8/8/8/8/8/K7 w - - 0 1";
    expect(isPromotionMove(fen, "e7", "e8")).toBe(true);
    expect(isPromotionMove(fen, "e7", "d8")).toBe(true);
  });

  it("vaut aussi pour les Noirs", () => {
    expect(isPromotionMove("k7/8/8/8/8/8/4p3/K7 b - - 0 1", "e2", "e1")).toBe(true);
  });

  it("ignore une pièce qui arrive sur la dernière rangée", () => {
    expect(isPromotionMove("7k/4R3/8/8/8/8/8/K7 w - - 0 1", "e7", "e8")).toBe(false);
  });

  it("ignore une promotion illégale : case occupée, pion cloué, mauvais trait", () => {
    expect(isPromotionMove("4r2k/4P3/8/8/8/8/8/K7 w - - 0 1", "e7", "e8")).toBe(false);
    expect(isPromotionMove("7k/K3P2r/8/8/8/8/8/8 w - - 0 1", "e7", "e8")).toBe(false);
    expect(isPromotionMove("7k/4P3/8/8/8/8/8/K7 b - - 0 1", "e7", "e8")).toBe(false);
  });

  it("ne plante pas sur une position invalide", () => {
    expect(isPromotionMove("", "e7", "e8")).toBe(false);
  });
});
