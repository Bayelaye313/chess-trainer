import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import type { EngineLine } from "../analysis/types";
import { chooseWeakMove, plausibility, type WeakPlay } from "./weak-move";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const START_BLACK = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
const line = (uci: string, cp: number | null, mate: number | null = null): EngineLine => ({ uci, cp, mate });
const play = (change: Partial<WeakPlay> = {}): WeakPlay => ({ temperature: 50, mistakeRate: 0, maxMistakeCp: 600, ...change });

/** Générateur déterministe (mulberry32), pour des fréquences reproductibles. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DRAWS = 400;

function frequencies(fen: string, lines: EngineLine[], weak: WeakPlay, recapture: string | null = null): Record<string, number> {
  const random = seeded(7);
  const counts: Record<string, number> = {};
  for (let i = 0; i < DRAWS; i += 1) {
    const uci = chooseWeakMove(fen, lines, weak, recapture, random)!;
    counts[uci] = (counts[uci] ?? 0) + 1 / DRAWS;
  }
  return counts;
}

describe("chooseWeakMove", () => {
  it("sans taux d'erreur, ne joue que des coups corrects, les meilleurs plus souvent", () => {
    const freq = frequencies(START, [line("e2e4", 30), line("a2a3", -30), line("g2g4", -150)], play());
    expect(freq.e2e4).toBeGreaterThan(freq.a2a3);
    expect(freq.g2g4).toBeUndefined();
  });

  it("commet des erreurs à la fréquence demandée, jamais au-delà de la perte maximale", () => {
    const lines = [line("e2e4", 30), line("g2g4", -150), line("f2f3", -900)];
    const freq = frequencies(START, lines, play({ mistakeRate: 0.3 }));
    expect(freq.g2g4).toBeGreaterThan(0.23);
    expect(freq.g2g4).toBeLessThan(0.37);
    expect(freq.f2f3).toBeUndefined();
  });

  it("lit les scores du point de vue du camp au trait", () => {
    // POV Blancs : -20 est le meilleur score pour les Noirs.
    const freq = frequencies(START_BLACK, [line("e7e5", -20), line("g7g5", 200)], play());
    expect(Object.keys(freq)).toEqual(["e7e5"]);
  });

  it("dans une position gagnée, un gain un peu moindre n'est pas une erreur", () => {
    const freq = frequencies(START, [line("e2e4", 2500), line("d2d4", 1300)], play());
    expect(freq.d2d4).toBeGreaterThan(0.3);
  });

  it("préfère un mat à un simple gain", () => {
    expect(Object.keys(frequencies(START, [line("d2d4", 5000), line("e2e4", null, 1)], play()))).toEqual(["e2e4"]);
  });

  it("se trompe moins quand une pièce est en prise", () => {
    const fen = "7k/8/8/3q4/4P3/8/8/K7 w - - 0 1";
    const freq = frequencies(fen, [line("e4d5", 0), line("e4e5", -500)], play({ mistakeRate: 0.5 }));
    expect(freq.e4e5).toBeLessThan(0.28);
    expect(freq.e4e5).toBeGreaterThan(0.1);
  });

  it("joue quand même s'il n'a qu'un coup, et renvoie null sans ligne légale", () => {
    expect(chooseWeakMove(START, [line("e2e4", -800)], play({ mistakeRate: 1 }))).toBe("e2e4");
    expect(chooseWeakMove(START, [], play())).toBeNull();
    expect(chooseWeakMove(START, [line("e2e5", 0)], play())).toBeNull();
  });
});

describe("plausibility", () => {
  const move = (fen: string, san: string) => new Chess(fen).move(san);

  it("met la reprise devant la prise, et la prise devant un coup calme", () => {
    const fen = "7k/8/8/3q4/4P3/8/8/K7 w - - 0 1";
    expect(plausibility(move(fen, "exd5"), "d5")).toBeGreaterThan(plausibility(move(fen, "exd5"), null));
    expect(plausibility(move(fen, "exd5"), null)).toBeGreaterThan(plausibility(move(fen, "e5"), null));
  });

  it("décote les retraits et les promenades du roi, mais pas le roque", () => {
    const fen = "r3k2r/pppppppp/8/8/8/5N2/PPPPPPPP/R3K2R w KQkq - 0 1";
    expect(plausibility(move(fen, "Ng1"), null)).toBeLessThan(plausibility(move(fen, "Ne5"), null));
    expect(plausibility(move(fen, "Kf1"), null)).toBeLessThan(plausibility(move(fen, "O-O"), null));
  });

  it("une sous-promotion reste rare", () => {
    const fen = "8/P6k/8/8/8/8/8/K7 w - - 0 1";
    expect(plausibility(move(fen, "a8=N"), null)).toBeLessThan(plausibility(move(fen, "a8=Q"), null) / 10);
  });
});
