import { describe, expect, it } from "vitest";
import { classifyMiddlegameError, materialSwing, type MiddlegameMove } from "./middlegame-error";

// Blancs : Ta1, Cc3 ; Noirs : Fb4 (attaque c3), Td8.
const FEN = "3r2k1/5ppp/8/8/1b6/2N5/5PPP/R5K1 w - - 0 25";
const move = (over: Partial<MiddlegameMove> = {}): MiddlegameMove => ({
  fenBefore: FEN, uci: "g2g3", side: "w", cpBefore: 0, mateBefore: null, mateAfter: null, bestPv: ["c3e4"], replyPv: ["g7g6"], ...over,
});

describe("materialSwing", () => {
  it("compte prises, reprises et camp", () => {
    expect(materialSwing(FEN, ["g2g3", "b4c3"], "w")).toBe(-3);
    expect(materialSwing(FEN, ["g2g3", "b4c3"], "b")).toBe(3);
  });

  it("gère prise en passant, promotion et roque", () => {
    expect(materialSwing("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", ["e5d6"], "w")).toBe(1);
    expect(materialSwing("3r2k1/4P3/8/8/8/8/8/4K3 w - - 0 1", ["e7d8q"], "w")).toBe(13);
    expect(materialSwing("4k3/8/8/8/8/8/5q2/4K2R w K - 0 1", ["e1g1", "e8e7", "f1f2"], "w")).toBe(9);
  });
});

describe("classifyMiddlegameError", () => {
  it("nomme le mat subi, pour les deux camps", () => {
    expect(classifyMiddlegameError(move({ mateAfter: -2 }))).toBe("allowed_mate");
    expect(classifyMiddlegameError(move({ mateAfter: 2 }))).not.toBe("allowed_mate");
    expect(classifyMiddlegameError(move({ side: "b", mateAfter: 2 }))).toBe("allowed_mate");
  });

  it("distingue matériel perdu et gain manqué", () => {
    expect(classifyMiddlegameError(move({ replyPv: ["b4c3"] }))).toBe("lost_material");
    expect(classifyMiddlegameError(move({ bestPv: ["a1a8", "g7g6", "a8d8"] }))).toBe("missed_material");
  });

  it("n'accuse pas d'avoir perdu du matériel déjà condamné", () => {
    expect(classifyMiddlegameError(move({ bestPv: ["h2h3", "b4c3"], replyPv: ["b4c3"] }))).toBe("positional");
  });

  it("sépare l'avantage gaspillé de l'erreur de position", () => {
    expect(classifyMiddlegameError(move({ cpBefore: 300 }))).toBe("wasted_advantage");
    expect(classifyMiddlegameError(move({ cpBefore: 300, side: "b" }))).toBe("positional");
    expect(classifyMiddlegameError(move({ replyPv: [] }))).toBe("positional");
  });
});
