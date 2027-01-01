import "server-only";
/**
 * Plusieurs Stockfish se partagent une partie, par paquets de positions voisines :
 * le premier libre prend le paquet suivant.
 * Dans des processus à part, pour que les pages restent rapides pendant ce temps.
 * Comparé à une analyse plus profonde, le résultat vaut celui d'un seul moteur.
 */
import { availableParallelism } from "node:os";
import type { PositionEvaluation } from "@/core/analysis/types";
import { StockfishProcess } from "./stockfish-process";

export interface TeamEngine {
  evaluate(fen: string, depth: number): Promise<PositionEvaluation>;
  newGame(): Promise<void>;
  quit(): void;
}

const MAX_ENGINES = 3;
/**
 * Voisines, les positions s'aident : le moteur se souvient de la précédente.
 * Plus petits, les paquets perdraient cette aide ; plus grands, un moteur
 * tombé sur les positions difficiles ferait attendre les autres.
 */
const BATCH = 12;
/** Chaque moteur analyse peu de positions : inutile de réserver plus de mémoire. */
const HASH_MB = 16;
/** Au-delà, le moteur est en panne : la partie attendra la synchro suivante. */
const MAX_FAILURES = 3;

/** Au plus la moitié du processeur. */
const teamSize = () => Math.max(1, Math.min(MAX_ENGINES, Math.floor(availableParallelism() / 2)));

export class EngineTeam {
  private readonly engines: (TeamEngine | null)[];

  constructor(
    private readonly startEngine: () => Promise<TeamEngine> = () => StockfishProcess.start({ hashMb: HASH_MB, isUrgent: true }),
    size = teamSize(),
  ) {
    this.engines = Array.from({ length: size }, () => null);
  }

  /**
   * Évalue les positions d'une partie, dans l'ordre où elles ont été jouées.
   * Une position qui fait échouer le moteur manque au résultat ; une panne
   * qui dure interrompt tout.
   */
  async evaluateGame(fens: readonly string[], depth: number, onProgress?: (share: number) => void): Promise<Map<string, PositionEvaluation>> {
    const positions = [...new Set(fens)];
    const found = new Map<string, PositionEvaluation>();
    let next = 0;
    let done = 0;
    let failures = 0;
    const results = await Promise.allSettled(
      this.engines.map(async (_, index) => {
        await this.engines[index]?.newGame();
        while (next < positions.length) {
          const batch = positions.slice(next, (next += BATCH));
          for (const fen of batch) {
            // Un autre moteur a déjà constaté la panne.
            if (failures >= MAX_FAILURES) return;
            const engine = (this.engines[index] ??= await this.startEngine());
            try {
              found.set(fen, await engine.evaluate(fen, depth));
            } catch (cause) {
              engine.quit();
              this.engines[index] = null;
              failures += 1;
              if (failures >= MAX_FAILURES) throw cause;
            }
            done += 1;
            onProgress?.(done / positions.length);
          }
        }
      }),
    );
    // Tous les moteurs ont fini avant de signaler l'échec : aucun moteur ne tourne encore.
    const failed = results.find((result) => result.status === "rejected");
    if (failed) throw failed.reason;
    return found;
  }

  quit(): void {
    this.engines.forEach((engine, index) => {
      engine?.quit();
      this.engines[index] = null;
    });
  }
}
