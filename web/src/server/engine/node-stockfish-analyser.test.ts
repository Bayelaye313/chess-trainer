import { expect, it } from "vitest";
import { NodeStockfishAnalyser } from "./node-stockfish-analyser";

it("analyse sans laisser au processus les gestionnaires d'erreurs de Stockfish", async () => {
  const uncaught = process.listeners("uncaughtException");
  const unhandled = process.listeners("unhandledRejection");

  const { bestMoveUci } = await new NodeStockfishAnalyser().analyse("6k1/5ppp/8/8/8/8/8/R6K w - - 0 1", { depth: 6 });

  expect(bestMoveUci).toBe("a1a8");
  // Les siens relancent toute erreur : une requête coupée arrêterait le serveur.
  expect(process.listeners("uncaughtException")).toEqual(uncaught);
  expect(process.listeners("unhandledRejection")).toEqual(unhandled);
  expect(typeof globalThis.fetch).toBe("function");
}, 30_000);
