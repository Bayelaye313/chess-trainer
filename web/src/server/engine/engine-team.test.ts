import { describe, expect, it, vi } from "vitest";
import type { PositionEvaluation } from "@/core/analysis/types";
import { EngineTeam, type TeamEngine } from "./engine-team";
import { StockfishProcess } from "./stockfish-process";

const evaluation = (cp: number): PositionEvaluation => ({ cp, mate: null, bestMoveUci: null, pv: [], depth: 1, secondBest: null, lines: [] });

function fakeEngine(isBroken: (fen: string) => boolean = () => false) {
  return { evaluate: vi.fn(async (fen: string) => (isBroken(fen) ? Promise.reject(new Error("panne")) : evaluation(Number(fen)))), newGame: vi.fn(async () => {}), quit: vi.fn() } satisfies TeamEngine;
}

const FENS = ["0", "1", "2", "3", "4", "5", "6"];

describe("EngineTeam", () => {
  it("partage la partie par paquets de positions voisines, sans calculer deux fois une position répétée", async () => {
    const engines: ReturnType<typeof fakeEngine>[] = [];
    const team = new EngineTeam(async () => engines[engines.push(fakeEngine()) - 1], 3);
    const shares: number[] = [];
    const fens = Array.from({ length: 30 }, (_, ply) => String(ply));
    const found = await team.evaluateGame([...fens, "2"], 13, (share) => shares.push(share));
    expect(found.size).toBe(30);
    expect(found.get("4")?.cp).toBe(4);
    expect(engines.map((engine) => engine.evaluate.mock.calls.map(([fen]) => fen))).toEqual([fens.slice(0, 12), fens.slice(12, 24), fens.slice(24)]);
    expect(shares).toHaveLength(30);
    expect(shares.at(-1)).toBe(1);

    await team.evaluateGame(["8", "9", "10"], 13);
    expect(engines).toHaveLength(3);
    expect(engines[0].newGame).toHaveBeenCalledOnce();
    team.quit();
    expect(engines.every((engine) => engine.quit.mock.calls.length === 1)).toBe(true);
  });

  it("saute une position qui fait tomber le moteur, et le relance", async () => {
    const start = vi.fn(async () => fakeEngine((fen) => fen === "1"));
    const found = await new EngineTeam(start, 1).evaluateGame(FENS, 13);
    expect(found.has("1")).toBe(false);
    expect(found.size).toBe(FENS.length - 1);
    expect(start).toHaveBeenCalledTimes(2);
  });

  it("abandonne quand la panne dure, ou quand le moteur ne démarre pas", async () => {
    await expect(new EngineTeam(async () => fakeEngine(() => true), 2).evaluateGame(FENS, 13)).rejects.toThrow("panne");
    await expect(new EngineTeam(() => Promise.reject(new Error("introuvable")), 2).evaluateGame(FENS, 13)).rejects.toThrow("introuvable");
  });

  it("rend l'évaluation du vrai moteur du point de vue des Blancs", async () => {
    const team = new EngineTeam(() => StockfishProcess.start({ hashMb: 16 }), 1);
    const mate = "6k1/5ppp/8/8/8/8/8/R6K w - - 0 1";
    const blackUp = "q5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1";
    try {
      const found = await team.evaluateGame([mate, blackUp], 8);
      expect(found.get(mate)).toMatchObject({ mate: 1, cp: null, bestMoveUci: "a1a8" });
      expect(found.get(blackUp)?.mate).toBe(-1);
      expect(found.get(blackUp)?.lines).toHaveLength(2);
    } finally {
      team.quit();
    }
  }, 30_000);
});
