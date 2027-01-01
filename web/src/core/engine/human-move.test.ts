import { Chess, DEFAULT_POSITION } from "chess.js";
import { describe, expect, it } from "vitest";
import type { EngineLine } from "../analysis/types";
import { BOARD_TOKENS, chooseHumanDeparture, chooseHumanMove, encodeBoard, MOVE_COUNT, moveIndex, rankHumanMoves, shortlist, type HumanPlay } from "./human-move";

const PLAY: HumanPlay = { rating: 1500, temperature: 1, topP: 0.9, vigilance: 1 };
const line = (uci: string, cp: number): EngineLine => ({ uci, cp, mate: null });

/** Réponse du réseau où seuls ces coups ont un poids. */
function logitsFor(fen: string, weights: Record<string, number>): Float32Array {
  const logits = new Float32Array(MOVE_COUNT).fill(-20);
  for (const [uci, probability] of Object.entries(weights)) logits[moveIndex(uci, fen.split(" ")[1] === "b")] = Math.log(probability);
  return logits;
}

describe("encodeBoard", () => {
  it("pose une pièce par case occupée, les siennes d'abord", () => {
    const tokens = encodeBoard(DEFAULT_POSITION);
    expect(tokens.length).toBe(BOARD_TOKENS);
    expect(tokens.reduce((sum, value) => sum + value, 0)).toBe(32);
    expect(tokens[4 * 12 + 5]).toBe(1); // roi blanc en e1
    expect(tokens[60 * 12 + 11]).toBe(1); // roi noir en e8
  });

  it("montre aux Noirs le même échiquier qu'aux Blancs, retourné", () => {
    const white = encodeBoard("4k3/8/8/8/4P3/8/8/R3K3 w - - 0 1");
    const black = encodeBoard("r3k3/8/8/4p3/8/8/8/4K3 b - - 0 1");
    expect(black).toEqual(white);
  });
});

describe("moveIndex", () => {
  it("suit la numérotation du réseau, retournée pour les Noirs", () => {
    expect(moveIndex("e2e4", false)).toBe(12 * 64 + 28);
    expect(moveIndex("e7e5", true)).toBe(moveIndex("e2e4", false));
    expect(moveIndex("a7a8q", false)).toBe(4096);
    expect(moveIndex("h7h8n", false)).toBe(4351);
    expect(moveIndex("h2h1n", true)).toBe(4351);
  });

  it("donne un rang distinct à chaque coup légal", () => {
    const moves = new Chess("r3k2r/1P4P1/8/8/8/8/1p4p1/R3K2R w KQkq - 0 1").moves({ verbose: true }).map((move) => moveIndex(move.lan, false));
    expect(new Set(moves).size).toBe(moves.length);
    expect(Math.max(...moves)).toBeLessThan(MOVE_COUNT);
  });
});

describe("rankHumanMoves et shortlist", () => {
  it("classe les coups légaux et écarte la queue des coups rares", () => {
    const ranked = rankHumanMoves(DEFAULT_POSITION, logitsFor(DEFAULT_POSITION, { e2e4: 0.6, d2d4: 0.35, a2a4: 0.05 }));
    expect(ranked).toHaveLength(20);
    expect(ranked.reduce((sum, { probability }) => sum + probability, 0)).toBeCloseTo(1);
    expect(shortlist(ranked, 0.9).map(({ uci }) => uci)).toEqual(["e2e4", "d2d4"]);
  });

  it("garde toujours au moins un coup", () => {
    expect(shortlist([{ uci: "e2e4", probability: 1 }], 0)).toHaveLength(1);
  });
});

describe("chooseHumanMove", () => {
  // Dame noire en prise en d5, sur la diagonale du pion e4.
  const hanging = "rnb1kbnr/ppp1pppp/8/3q4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1";
  const lines = [line("e4d5", 900), line("b1c3", 100), line("a2a3", 0)];
  const distracted = logitsFor(hanging, { a2a3: 0.95, b1c3: 0.04, e4d5: 0.01 });

  it("ne laisse pas passer une prise gratuite, même quand le réseau n'y pense pas", () => {
    for (const roll of [0, 0.5, 0.99]) expect(chooseHumanMove(hanging, distracted, lines, PLAY, () => roll)).toBe("e4d5");
  });

  it("n'offre pas une pièce s'il a une alternative naturelle", () => {
    const logits = logitsFor(DEFAULT_POSITION, { e2e4: 0.7, d2d4: 0.3 });
    const choose = (roll: number) => chooseHumanMove(DEFAULT_POSITION, logits, [line("d2d4", 30), line("e2e4", -300)], PLAY, () => roll);
    expect([0, 0.5, 0.99].map(choose)).toEqual(["d2d4", "d2d4", "d2d4"]);
  });

  it("sans vigilance, ou sans moteur, joue comme l'humain imité", () => {
    expect(chooseHumanMove(hanging, distracted, lines, { ...PLAY, vigilance: 0 }, () => 0.5)).toBe("a2a3");
    expect(chooseHumanMove(hanging, distracted, [], PLAY, () => 0.5)).toBe("a2a3");
  });

  it("lit les notes du côté des Noirs quand ils jouent", () => {
    const fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
    const logits = logitsFor(fen, { e7e5: 0.5, g7g5: 0.5 });
    expect(chooseHumanMove(fen, logits, [line("e7e5", 20), line("g7g5", 250)], PLAY, () => 0.99)).toBe("e7e5");
  });

  it("reste muet quand la partie est finie", () => {
    const mated = "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
    expect(chooseHumanMove(mated, new Float32Array(MOVE_COUNT), [], PLAY)).toBeNull();
  });
});

describe("chooseHumanDeparture", () => {
  const logits = logitsFor(DEFAULT_POSITION, { e2e4: 0.6, d2d4: 0.25, g1f3: 0.13, a2a4: 0.02 });

  it("évite les coups de la théorie", () => {
    for (const roll of [0, 0.5, 0.99]) expect(chooseHumanDeparture(DEFAULT_POSITION, logits, [], { ...PLAY, topP: 0.97 }, ["e2e4", "d2d4"], () => roll)).toBe("g1f3");
  });

  it("renonce plutôt que de jouer un coup que personne ne jouerait, ou qui perd gros", () => {
    expect(chooseHumanDeparture(DEFAULT_POSITION, logits, [], { ...PLAY, topP: 1 }, ["e2e4", "d2d4", "g1f3"], () => 0)).toBeNull();
    const losing = [line("e2e4", 30), line("g1f3", -400)];
    expect(chooseHumanDeparture(DEFAULT_POSITION, logits, losing, { ...PLAY, topP: 0.97 }, ["e2e4", "d2d4"], () => 0)).toBeNull();
  });
});
