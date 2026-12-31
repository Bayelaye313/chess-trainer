/**
 * Réseau Maia-3 dans un Web Worker : pour une position et un classement, la
 * probabilité de chaque coup chez un vrai joueur. Le choix du coup est dans
 * `core/engine/human-move.ts`.
 *
 * Client uniquement. Les fichiers (~60 Mo : modèle et onnxruntime) sont posés
 * dans public/engine/maia/ par scripts/setup-engine.mjs et ne sont chargés
 * qu'à l'ouverture d'un écran de jeu contre un bot. Le modèle est sous AGPL-3.0,
 * servi comme fichier séparé.
 */
import { encodeBoard } from "@/core/engine/human-move";

const WORKER_URL = "/engine/maia/human-worker.js";
/** Premier chargement du modèle compris ; au-delà, le bot de secours prend la main. */
const LOAD_TIMEOUT_MS = 60_000;
const MOVE_TIMEOUT_MS = 10_000;

interface Reply {
  id: number;
  logits?: Float32Array;
  error?: string;
}

class HumanEngine {
  private readonly worker = new Worker(WORKER_URL);
  private readonly pending = new Map<number, { resolve: (reply: Reply) => void; reject: (error: Error) => void }>();
  private nextId = 0;
  /** Le worker a planté : inutile d'attendre les délais suivants. */
  private crashed: Error | null = null;
  private readonly loaded: Promise<unknown>;

  constructor() {
    this.worker.addEventListener("message", ({ data }: MessageEvent<Reply>) => {
      const waiting = this.pending.get(data.id);
      this.pending.delete(data.id);
      if (data.error) waiting?.reject(new Error(data.error));
      else waiting?.resolve(data);
    });
    this.worker.addEventListener("error", (event) => {
      this.crashed = new Error(`Le réseau du bot a planté : ${event.message || "fichier introuvable"}`);
      for (const { reject } of this.pending.values()) reject(this.crashed);
      this.pending.clear();
    });
    this.loaded = this.send({}, LOAD_TIMEOUT_MS);
  }

  private send(message: { tokens?: Float32Array; rating?: number }, timeoutMs: number): Promise<Reply> {
    if (this.crashed) return Promise.reject(this.crashed);
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error("Le réseau du bot ne répond pas."));
      }, timeoutMs);
      const settle = <T>(done: (value: T) => void) => (value: T) => {
        clearTimeout(timer);
        done(value);
      };
      this.pending.set(id, { resolve: settle(resolve), reject: settle(reject) });
      this.worker.postMessage({ id, ...message });
    });
  }

  async logits(fen: string, rating: number): Promise<Float32Array> {
    await this.loaded;
    const { logits } = await this.send({ tokens: encodeBoard(fen), rating }, MOVE_TIMEOUT_MS);
    if (!logits) throw new Error("Réponse vide du réseau du bot.");
    return logits;
  }

  ready(): Promise<unknown> {
    return this.loaded;
  }

  dispose(): void {
    this.worker.terminate();
  }
}

let shared: HumanEngine | null = null;

/** Réseau partagé par toutes les parties de la page, chargé au premier appel ; rejette s'il est indisponible. */
export async function loadHumanEngine(): Promise<HumanEngine> {
  const engine = (shared ??= new HumanEngine());
  try {
    await engine.ready();
    return engine;
  } catch (cause) {
    // Le prochain appel réessaiera : la panne peut n'être que passagère.
    if (shared === engine) shared = null;
    engine.dispose();
    throw cause;
  }
}
