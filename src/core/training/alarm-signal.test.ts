import { describe, expect, it } from "vitest";
import { findAlarmSignal, SIGNAL } from "./alarm-signal";

/** Positions tirées de vraies parties, sauf mention contraire. */
describe("le signal à voir après un coup adverse", () => {
  it("pièce posée sans gardien", () => {
    expect(findAlarmSignal({ fenStart: "6k1/8/8/8/1b6/8/8/3R2K1 b - - 0 1", opponentUci: "b4d6", fen: "6k1/8/3b4/8/8/8/8/3R2K1 w - - 1 2", line: ["d1d6"] })).toEqual({
      id: "unguarded",
      cue: "Il vient de poser son fou en d6, et personne ne le garde.",
      squares: ["d6"],
    });
  });

  it("gardien parti : c'est le dernier coup qui a créé l'occasion", () => {
    // La tour b4 gardait le cavalier d4 ; elle s'en va.
    expect(findAlarmSignal({ fenStart: "7k/8/8/8/1r1n4/8/8/3R2K1 b - - 0 1", opponentUci: "b4b7", fen: "7k/1r6/8/8/3n4/8/8/3R2K1 w - - 1 2", line: ["d1d4"] })?.cue).toBe(
      "Son cavalier en d4 n'a plus de gardien : la pièce qui vient de bouger le protégeait.",
    );
  });

  it("fourchette : les deux cibles, pas la case du coup", () => {
    expect(
      findAlarmSignal({ fenStart: "k3r3/p2n2p1/5p1p/1NPp4/1P6/2B2P2/P5PP/3K4 b - - 6 33", opponentUci: "a8b7", fen: "4r3/pk1n2p1/5p1p/1NPp4/1P6/2B2P2/P5PP/3K4 w - - 7 34", line: ["b5d6", "b7c6", "d6e8"] }),
    ).toMatchObject({ id: "fork", squares: ["e8", "b7"] });
  });

  it("alignement : ce qui se cache derrière", () => {
    expect(
      findAlarmSignal({
        fenStart: "r3kb1r/ppp1np1p/2n5/3pP3/3P1p1q/2P2KpP/PP4P1/RNBQ1B1R w kq - 0 12",
        opponentUci: "c1f4",
        fen: "r3kb1r/ppp1np1p/2n5/3pP3/3P1B1q/2P2KpP/PP4P1/RN1Q1B1R b kq - 0 12",
        line: ["h4h5", "f3g3", "h5d1"],
      }),
    ).toEqual({ id: "line", cue: "Son roi en f3 cache sa dame en d1 : même ligne, l'un derrière l'autre.", squares: ["f3", "d1"] });
  });

  it("mat : le roi, avant tout le reste", () => {
    expect(
      findAlarmSignal({ fenStart: "6k1/2r2ppp/8/8/8/8/5PPP/R5K1 b - - 0 1", opponentUci: "c7b7", fen: "6k1/1r3ppp/8/8/8/8/5PPP/R5K1 w - - 1 2", line: ["a1a8", "b7b8", "a8b8"] }),
    ).toMatchObject({ id: "king", squares: ["g8"] });
  });

  it("rien de simple à montrer, ou suite illisible : aucun signal inventé", () => {
    const pawns = { fenStart: "8/6pp/6k1/8/5P1P/5K2/8/8 b - - 0 42", opponentUci: "g6f5", fen: "8/6pp/8/5k2/5P1P/5K2/8/8 w - - 1 43" };
    expect(findAlarmSignal({ ...pawns, line: ["h4h5", "g7g6", "h5g6", "f5g6"] })).toBeNull();
    expect(findAlarmSignal({ ...pawns, line: ["a1a8"] })).toBeNull();
  });

  it("chaque signal donne une question à se poser en partie", () => {
    for (const { title, question } of Object.values(SIGNAL)) {
      expect(title.length).toBeLessThanOrEqual(40);
      expect(question.endsWith("?")).toBe(true);
    }
  });
});
