import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { quietThreats } from "./quiet-threat";

/** Joue `san` et rend les menaces créées. */
function after(fen: string, san: string) {
  const board = new Chess(fen);
  board.move(san);
  return quietThreats(fen, board.fen());
}

describe("quietThreats", () => {
  it("voit la pièce attaquée par moins cher qu'elle, ou sans défense", () => {
    // Le pion attaque le cavalier défendu.
    expect(after("6k1/5ppp/8/3p4/8/4N3/3P1PPP/6K1 b - - 0 1", "d4")).toEqual([{ uci: "d4e3", san: "dxe3", gain: 2 }]);
    // La tour attaque un fou que rien ne défend.
    expect(after("r5k1/5ppp/8/8/4B3/8/5PPP/6K1 b - - 0 1", "Re8")).toEqual([{ uci: "e8e4", san: "Rxe4", gain: 3 }]);
  });

  it("met le mat en tête", () => {
    expect(after("3q2k1/2b2ppp/8/8/8/8/5PP1/4RRK1 b - - 0 1", "Qd6")?.[0]).toEqual({ uci: "d6h2", san: "Qh2#", gain: null });
    // Un mat existait déjà : ce coup n'en est pas la cause.
    expect(after("6k1/8/8/8/3q4/8/3r1PPP/6K1 b - - 0 1", "Qb2")).toBeNull();
  });

  it("ne voit rien quand tout tient", () => {
    expect(after("6k1/5ppp/8/8/8/4N3/3P1PPP/6K1 b - - 0 1", "h6")).toEqual([]);
    // Attaqué autant de fois que défendu, à valeur égale.
    expect(after("3r2k1/5ppp/8/8/8/8/3R1PPP/3R2K1 b - - 0 1", "h6")).toEqual([]);
  });

  it("se tait quand la réponse serait discutable", () => {
    // Un simple pion à prendre.
    expect(after("r5k1/5ppp/8/8/4P3/8/5PPP/6K1 b - - 0 1", "Re8")).toBeNull();
    // Le fou était déjà en prise avant ce coup.
    expect(after("4r1k1/5ppp/8/8/4B3/8/5PPP/6K1 b - - 0 1", "h6")).toBeNull();
    // Un échec n'est pas un coup calme.
    expect(after("r5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1", "Ra1+")).toBeNull();
  });
});
