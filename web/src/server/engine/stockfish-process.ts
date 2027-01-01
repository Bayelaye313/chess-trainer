/**
 * Stockfish dans un processus à part, pour toutes les analyses du serveur :
 * celle de `node-stockfish-analyser.ts` calcule dans le processus qui l'appelle
 * et retarderait les pages. Sans `server-only` : le script d'audit l'utilise aussi.
 */
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { constants, setPriority } from "node:os";
import { resolve } from "node:path";
import { createInterface } from "node:readline";
import type { PositionEvaluation } from "@/core/analysis/types";
import type { EngineLine } from "@/core/puzzle/game-puzzle-audit";
import type { AuditEngine } from "@/core/puzzle/game-puzzle-verdict";

const COMMAND_TIMEOUT_MS = 60_000;

/** La build WASM du projet, lancée par Node : rien à installer. */
function bundledEngine(): string {
  return resolve(/* turbopackIgnore: true */ process.cwd(), "node_modules/stockfish/bin/stockfish-18-lite-single.js");
}

export class StockfishProcess implements AuditEngine {
  private readonly proc: ChildProcessWithoutNullStreams;
  private onLine: ((line: string) => void) | null = null;
  private onFailure: ((cause: Error) => void) | null = null;
  private failure: Error | null = null;
  private multiPv = 0;

  private constructor(binary: string, isUrgent: boolean) {
    const [command, args] = binary.endsWith(".js") ? [process.execPath, [binary]] : [binary, []];
    this.proc = spawn(/* turbopackIgnore: true */ command, args, { stdio: ["pipe", "pipe", "pipe"], windowsHide: true });
    this.proc.stderr.resume();
    this.proc.on("error", (cause) => this.fail(cause));
    this.proc.on("exit", () => this.fail(new Error("Stockfish s'est arrêté.")));
    this.proc.stdin.on("error", (cause) => this.fail(cause));
    createInterface({ input: this.proc.stdout }).on("line", (line) => this.onLine?.(line));
    try {
      // Un contrôle de fond n'est jamais pressé : il laisse la place au reste.
      if (this.proc.pid && !isUrgent) setPriority(this.proc.pid, constants.priority.PRIORITY_BELOW_NORMAL);
    } catch {
      // Priorité refusée par le système : sans conséquence.
    }
  }

  static async start({ binary = bundledEngine(), hashMb = 64, isUrgent = false }: { binary?: string; hashMb?: number; isUrgent?: boolean } = {}): Promise<StockfishProcess> {
    const engine = new StockfishProcess(binary, isUrgent);
    try {
      await engine.command("uci", (line) => line === "uciok");
      engine.send("setoption name Threads value 1");
      engine.send(`setoption name Hash value ${hashMb}`);
      await engine.command("isready", (line) => line === "readyok");
      return engine;
    } catch (cause) {
      engine.quit();
      throw cause;
    }
  }

  private fail(cause: Error) {
    this.failure ??= cause;
    this.onFailure?.(this.failure);
  }

  private send(command: string) {
    this.proc.stdin.write(`${command}\n`);
  }

  /** Envoie `command` et attend la ligne qui la termine. */
  private command(command: string, isLast: (line: string) => boolean, onLine?: (line: string) => void): Promise<void> {
    if (this.failure) return Promise.reject(this.failure);
    return new Promise((done, reject) => {
      const settle = (finish: () => void) => {
        clearTimeout(timeout);
        this.onLine = null;
        this.onFailure = null;
        finish();
      };
      const timeout = setTimeout(() => this.fail(new Error("Stockfish n'a pas répondu à temps.")), COMMAND_TIMEOUT_MS);
      this.onFailure = (cause) => settle(() => reject(cause));
      this.onLine = (line) => {
        onLine?.(line);
        if (isLast(line)) settle(done);
      };
      this.send(command);
    });
  }

  /** Lignes triées (la meilleure d'abord), score du point de vue du camp au trait. */
  async analyse(fen: string, depth: number, multiPv: number, searchMove?: string): Promise<EngineLine[]> {
    if (multiPv !== this.multiPv) {
      this.send(`setoption name MultiPV value ${multiPv}`);
      await this.command("isready", (line) => line === "readyok");
      this.multiPv = multiPv;
    }
    const lines = new Map<number, EngineLine>();
    this.send(`position fen ${fen}`);
    await this.command(
      `go depth ${depth}${searchMove ? ` searchmoves ${searchMove}` : ""}`,
      (line) => line.startsWith("bestmove"),
      (line) => {
        if (!line.startsWith("info") || line.includes("bound")) return;
        const match = line.match(/ multipv (\d+) .*?score (cp|mate) (-?\d+).*? pv (.+)$/);
        if (match) lines.set(Number(match[1]), { kind: match[2] as "cp" | "mate", v: Number(match[3]), pv: match[4].trim().split(/\s+/) });
      },
    );
    return [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, line]) => line);
  }

  /** Les deux meilleurs coups, du point de vue des Blancs : même réponse que `NodeStockfishAnalyser`. */
  async evaluate(fen: string, depth: number): Promise<PositionEvaluation> {
    const sign = fen.split(" ")[1] === "b" ? -1 : 1;
    const found = await this.analyse(fen, depth, 2);
    const lines = found.map(({ kind, v, pv }) => ({ uci: pv[0], cp: kind === "cp" ? sign * v : null, mate: kind === "mate" ? sign * v : null }));
    const [best, second] = lines;
    if (!best) throw new Error("Stockfish n'a proposé aucun coup.");
    return { cp: best.cp, mate: best.mate, bestMoveUci: best.uci, pv: [...found[0].pv], depth, secondBest: second ? { cp: second.cp, mate: second.mate } : null, lines };
  }

  /** Oublie la partie précédente. */
  async newGame(): Promise<void> {
    this.send("ucinewgame");
    await this.command("isready", (line) => line === "readyok");
  }

  quit() {
    this.failure ??= new Error("Stockfish est fermé.");
    this.proc.kill();
  }
}
