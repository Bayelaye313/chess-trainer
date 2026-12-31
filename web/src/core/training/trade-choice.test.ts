import { expect, it } from "vitest";
import type { LastAnswer } from "./opportunities";
import { drawTradeSession, isFreeChoice, isTrade, listTrades, rightChoice, sanLine, tradeReason, type TradeChoice } from "./trade-choice";

const option = (chances: number, ...line: string[]) => ({ chances, line });
const checked = (trade: number, keep: number) => ({ trade: option(trade), keep: option(keep) });

it("ne retient que les prises de même valeur que l'adversaire peut reprendre", () => {
  // Cavalier contre fou ou cavalier, tous deux défendus par la dame.
  expect(listTrades("r2qk2r/1p2b1pp/p1npbn2/3NppB1/4P3/2N2P2/PPPQ2PP/R3KB1R b KQkq - 0 12").toSorted()).toEqual(["e6d5", "f6d5"]);
  // Tour contre tour : reprise possible, puis impossible.
  expect(listTrades("r2k4/8/8/8/8/8/8/R3K3 w - - 0 1")).toEqual([]);
  expect(listTrades("r1k5/1n6/8/8/8/8/8/R3K3 w - - 0 1")).toEqual([]);
  expect(listTrades("rk6/8/8/8/8/8/8/R3K3 w - - 0 1")).toEqual(["a1a8"]);
  expect(["a1a8", "a1a7", "e1e2"].map((uci) => isTrade("rk6/8/8/8/8/8/8/R3K3 w - - 0 1", uci))).toEqual([true, false, false]);
  // Un pion pris, ou une tour contre un fou, n'est pas un échange.
  expect(listTrades("1k6/b7/8/8/8/8/8/R3K3 w - - 0 1")).toEqual([]);
});

it("écarte les réponses forcées et l'ouverture", () => {
  expect(isFreeChoice(20, "Nd4")).toBe(true);
  for (const san of ["Nxd4", "Bb5+", null]) expect(isFreeChoice(20, san)).toBe(false);
  expect(isFreeChoice(8, "Nd4")).toBe(false);
});

it("ne tranche que si l'écart est net et la partie encore ouverte", () => {
  expect(rightChoice(checked(60, 50))).toBe("trade");
  expect(rightChoice(checked(30, 55))).toBe("keep");
  expect(rightChoice(checked(55, 50))).toBeNull();
  expect(rightChoice(checked(5, 18))).toBeNull();
  expect(rightChoice(checked(97, 60))).toBeNull();
});

it("donne une raison lisible, la plus concrète d'abord", () => {
  // Positions des parties du joueur, suites de Stockfish.
  const loses = { trade: option(34.8, "g2e2", "f4e2", "h3h4", "e2d4", "c4e3"), keep: option(10.6, "c4e3", "e2e3", "g2g4", "e3h3", "h2g1") };
  expect(tradeReason("6k1/p1p2pp1/2P5/8/2N2n2/P6P/4r1RK/8 w - - 0 1", loses, "trade")).toMatchObject({ kind: "loses", san: "Ne3", replySan: "Rxe3", material: 4, isMate: false });

  // Le cavalier en c4 contrôle huit cases, le fou cinq.
  const active = { trade: option(58.1, "d3c4", "b5c4"), keep: option(44.8, "d2e1", "c4e3", "e1e3", "a8b8", "g4g5") };
  expect(tradeReason("r1b2rk1/2q1bppp/p2ppn2/1p6/2nNP1P1/P1NB1P1P/1PPQ4/1K1R3R w - - 0 1", active, "trade")).toEqual({ kind: "activity", own: 5, other: 8 });

  const recapture = { trade: option(38.4, "g4f3", "d1f3", "c6d4", "f3e4", "c7c5"), keep: option(48.6, "e8c8", "c1d2", "c6e5", "a2a4", "a7a6") };
  expect(tradeReason("r3kbnr/ppp1pppp/2n5/q2P4/6b1/2N2N2/PPP2PPP/R1BQKB1R b KQkq - 0 6", recapture, "keep")).toEqual({ kind: "recapture", san: "Qxf3", before: 9, after: 17 });

  const mate = { trade: option(0, "d5c6", "f5f2", "g1h1", "f2h2"), keep: option(47.5, "e2f4", "g4f2") };
  expect(tradeReason("r4rk1/ppp2ppp/2nb4/3B1q2/3P2n1/P1P3Pb/1P2NP1P/RNBQR1K1 w - - 0 1", mate, "keep")).toMatchObject({ kind: "loses", isMate: true, material: 0 });

  const behind = { trade: option(21.4, "c4d4", "c3d4", "d7h3", "b2c3", "h3f1"), keep: option(35.6, "c4c5", "f3f4", "e6c4", "e3f3", "c4e6") };
  expect(tradeReason("8/4ppkp/p2pb1p1/1p4P1/2rRP2P/P1P2P2/1KP1R3/8 b - - 0 1", { ...behind, trade: option(21.4, "c4d4", "c3d4", "e6h3", "b2c3", "h3f1"), keep: option(35.6, "c4c5", "f3f4", "e6c4", "e2f2", "c4e6") }, "keep")).toEqual({ kind: "material", lead: -2 });
});

it("dit quand l'adversaire ferait l'échange lui-même", () => {
  const line = { trade: option(71, "c3e4", "d5e4", "e2e4", "a5d5", "h1h7"), keep: option(39.6, "f2f4", "e4c3", "b2c3", "c6e5", "f4e5") };
  expect(tradeReason("2r1k2r/1p3ppp/p1n1p3/q2pN3/3Pn3/P1N3P1/1PP1QP1P/1K1R3R w k - 0 1", line, "trade")).toEqual({ kind: "their_trade", san: "Nxc3+" });
});

it("arrête la suite au premier coup illisible", () => {
  expect(sanLine("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1", ["e2e4", "e8e7", "h1h8", "e7e6"])).toEqual(["e4", "Ke7"]);
});

it("équilibre la série, sans deux positions de la même partie", () => {
  const position = (gameId: string, right: TradeChoice, ply = 20) => ({ id: `${gameId}:${ply}`, gameId, right });
  const trades = ["a", "b", "c"].map((id) => position(id, "trade"));
  const keeps = ["a", "b", "c", "d", "e", "f", "g"].map((id) => position(id, "keep", 30));
  const none = new Map<string, LastAnswer>();
  const series = drawTradeSession([...trades, ...keeps], none, () => 0.5);
  expect(series.map(({ right }) => right).toSorted()).toEqual(["keep", "keep", "keep", "trade", "trade", "trade"]);
  expect(new Set(series.map(({ gameId }) => gameId)).size).toBe(6);
  expect(drawTradeSession([...trades, ...keeps], none, () => 0.5, 2)).toHaveLength(2);
  expect(drawTradeSession(keeps, none)).toEqual([]);
  // Une position réussie laisse sa place à une autre jamais vue.
  const seen = new Map<string, LastAnswer>([["a:20", { score: 1, at: 1 }]]);
  expect(drawTradeSession([...trades, ...keeps], seen, () => 0.5, 4).map(({ id }) => id)).not.toContain("a:20");
});
