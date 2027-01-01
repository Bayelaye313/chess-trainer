import { describe, expect, it } from "vitest";
import { describeFaultReason, describeThreat, faultReason, isQuiet, replayLine, threatPosition, type FaultLines } from "./fault-reason";

const explain = (lines: Omit<FaultLines, "before" | "after"> & Partial<FaultLines>) => describeFaultReason(faultReason({ before: 60, after: 45, ...lines }));

/** Blancs : roi e1, tour d1, cavalier a3. Noirs : roi g8, tour d8, fou c5. */
const EVEN = "3r2k1/5ppp/8/2b5/8/N7/5PPP/3RK3 w - - 0 1";

describe("faultReason", () => {
  it("nomme le matériel perdu, et quand", () => {
    // La tour s'offre au fou : elle est perdue dès la réponse.
    expect(explain({ fen: EVEN, playedUci: "d1d4", refutation: ["c5d4", "h2h3"], best: ["d1c1", "h7h6"] })).toBe("Tu perds une tour.");
    // Prise puis reprise : la perte date de la prise.
    expect(explain({ fen: "3r2k1/5ppp/8/2b5/8/5N2/5PPP/3RK3 w - - 0 1", playedUci: "d1d4", refutation: ["c5d4", "f3d4", "h7h6"], best: ["d1c1", "h7h6"] })).toBe("Tu perds la qualité (une tour contre un fou).");
    // Un coup d'attente, puis la perte.
    expect(explain({ fen: EVEN, playedUci: "h2h3", refutation: ["h7h6", "d1d4", "c5d4", "h3h4"], best: ["d1c1", "h7h6"] })).toBe("Tu perds une tour au coup suivant.");
  });

  it("ne compte pas un échange égal comme une perte", () => {
    const reason = faultReason({ fen: EVEN, playedUci: "d1d8", refutation: [], best: ["d1c1", "h7h6"], before: 60, after: 45 });
    expect(reason).toEqual({ kind: "unclear" });
    const TRADE = "3rr1k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1";
    expect(explain({ fen: TRADE, playedUci: "d1d8", refutation: ["e8d8", "h2h3"], best: ["h2h3", "h7h6"] })).toMatch(/^Le matériel ne l'explique pas/);
  });

  it("dit la qualité, et ce que gagnait le bon coup", () => {
    const FORK = "3r2k1/5ppp/8/2b5/3B4/8/5PPP/6K1 w - - 0 1";
    expect(explain({ fen: FORK, playedUci: "h2h3", refutation: ["c5d4", "g2g3"], best: ["d4c5", "h7h6"] })).toBe("Tu perds un fou.");
    const SKEWER = "2r3k1/5ppp/8/8/8/7B/5PPP/6K1 w - - 0 1";
    expect(explain({ fen: SKEWER, playedUci: "g1f1", refutation: ["c8d8"], best: ["h3c8", "g7g6"] })).toBe("Le bon coup gagnait une tour.");
    const QUALITY = "6k1/5ppp/8/2b5/8/4p3/3R1PPP/6K1 w - - 0 1";
    expect(explain({ fen: QUALITY, playedUci: "h2h3", refutation: ["e3d2", "g1f1"], best: ["f2e3", "c5e3", "g1f1"] })).toMatch(/^Tu perds une tour/);
  });

  it("compte la prise qui vient d'être jouée : ne pas reprendre, c'est perdre la pièce", () => {
    const lead = { fen: "3r2k1/5ppp/8/8/3N4/4P3/5PPP/6K1 b - - 0 1", moves: ["d8d4"] };
    const fen = "6k1/5ppp/8/8/3r4/4P3/5PPP/6K1 w - - 0 2";
    const lines = { fen, playedUci: "h2h3", refutation: ["d4d8", "g2g3"], best: ["e3d4", "h7h6"] };
    expect(explain({ ...lines, lead })).toBe("Tu perds un cavalier.");
    // Sans l'échange en cours, on ne verrait que le gain manqué.
    expect(explain(lines)).toBe("Le bon coup gagnait une tour.");
  });

  it("s'arrête avant la fin peu fiable de la suite, et au milieu d'aucun échange", () => {
    const wait = ["g8f8", "g1f1", "f8g8", "f1g1"];
    const fen = "3r2k1/5ppp/8/8/8/8/3R1PPP/6K1 w - - 0 1";
    expect(faultReason({ fen, playedUci: "h2h3", refutation: [...wait, ...wait, ...wait, "d8d2"], best: ["h2h4", "g8f8"], before: 60, after: 45 })).toEqual({ kind: "unclear" });
    // La suite finit sur une prise que le joueur peut reprendre.
    expect(faultReason({ fen: "3r2k1/5ppp/8/8/8/2B5/3R1PPP/6K1 w - - 0 1", playedUci: "h2h3", refutation: ["d8d2"], best: ["h2h4", "g8f8"], before: 60, after: 45 })).toEqual({ kind: "unclear" });
  });

  it("met le mat avant le matériel", () => {
    expect(explain({ fen: EVEN, playedUci: "d1d4", refutation: ["c5d4"], best: ["d1d8"], after: 0 })).toBe("Tu te fais mater de force.");
    expect(explain({ fen: EVEN, playedUci: "d1d4", refutation: ["c5d4"], best: ["d1d8"], before: 100 })).toBe("Tu avais un mat forcé.");
  });

  it("dit la dame faite, et avoue quand un pion n'explique pas tout", () => {
    const PAWN = "6k1/8/8/8/8/p7/8/1R4K1 w - - 0 1";
    expect(explain({ fen: PAWN, playedUci: "b1f1", refutation: ["a3a2", "g1g2", "a2a1q", "g2g3"], best: ["b1a1", "g8g7"] })).toBe("Ton adversaire fait une dame au coup suivant.");
    const ONE = "3r2k1/5ppp/8/8/3P4/8/5PPP/3R2K1 w - - 0 1";
    const lines = { fen: ONE, playedUci: "d1c1", refutation: ["d8d4", "h2h3"], best: ["h2h3", "h7h6"] };
    expect(explain(lines)).toBe("Tu perds un pion.");
    expect(explain({ ...lines, after: 30 })).toBe("Tu perds un pion. Ça n'explique pas tout : ta position devient aussi moins bonne.");
  });
});

describe("la menace d'une réponse calme", () => {
  it("reconnaît un coup calme", () => {
    expect(["Nf3", "O-O", "Rxd4", "Bb5+", "Qh4#", "e8=Q"].filter(isQuiet)).toEqual(["Nf3", "O-O"]);
  });

  it("rend la main à l'adversaire, sauf si le joueur est en échec", () => {
    expect(threatPosition(EVEN)).toBe("3r2k1/5ppp/8/2b5/8/N7/5PPP/3RK3 b - - 0 1");
    expect(threatPosition("4r1k1/8/8/8/8/8/8/4K3 w - - 0 1")).toBeNull();
  });

  it("dit ce que gagne le second coup, ou rien", () => {
    const flipped = threatPosition(EVEN)!;
    expect(describeThreat(flipped, ["d8d1", "e1d1", "c5f2", "h2h3"])).toBe("Rxd1+, qui gagne un pion");
    expect(describeThreat(flipped, ["h7h6", "h2h3"])).toBeNull();
    expect(describeThreat(flipped, [])).toBeNull();
    expect(describeThreat("6k1/8/8/8/8/r7/1r6/6K1 b - - 0 1", ["a3a1"])).toBe("Ra1#, mat");
  });
});

it("replayLine s'arrête au premier coup illisible", () => {
  expect(replayLine(EVEN, ["d1d8", "c5f8", "a1a1"]).map(({ san }) => san)).toEqual(["Rxd8+", "Bf8"]);
});
