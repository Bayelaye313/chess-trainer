/**
 * Pour les cours : des pièges plausibles (le coup tentant n'est pas une simple
 * pièce donnée) et des positions de défense (juste avant l'erreur adverse).
 *
 *   node --import tsx scripts/patterns/course-defenses.mts <sortie.json> <part> <parts>
 */
import { writeFileSync } from "node:fs";
import { Chess, type Move } from "chess.js";
import { PATTERNS } from "../../src/core/patterns/catalog";
import { PATTERN_CONTENT } from "../../src/core/patterns/content";
import { patternsAtFirstMove } from "../../src/core/patterns/detect";
import { StockfishProcess } from "../../src/server/engine/stockfish-process";

const [out, part, parts] = process.argv.slice(2);
const DEPTH = 13;
const input = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4) || undefined });
const play = (fen: string, line: readonly string[]) => { const board = new Chess(fen); return line.map((uci) => board.move(input(uci))); };
const value: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
type Line = { kind: "cp" | "mate"; v: number; pv: string[] };
const cp = (line: Line) => (line.kind === "mate" ? (line.v > 0 ? 10_000 : -10_000) : line.v);
const sans = (moves: Move[]) => moves.map((m) => m.san);
const engine = await StockfishProcess.start({ hashMb: 32 });
const result: Record<string, object> = {};

for (const [index, { id }] of PATTERNS.entries()) {
  if (index % Number(parts) !== Number(part)) continue;
  const pool = PATTERN_CONTENT[id].puzzles.filter(({ elo }) => elo > 700 && elo < 1900);
  const defenses: object[] = [], traps: object[] = [];
  for (const { id: puzzle, elo, fen, uci } of pool.slice(0, 60)) {
    if (defenses.length >= 5) break;
    const line = play(fen, uci.split(" "));
    const [before] = (await engine.analyse(fen, DEPTH, 1)) as Line[];
    if (before.pv[0] === line[0].lan || cp(before) < -120 || line.length > 8) continue;
    const [after] = (await engine.analyse(line[0].after, DEPTH, 1)) as Line[];
    if (cp(before) + cp(after) < 250) continue;
    defenses.push({ puzzle, elo, fen, faute: line[0].san, suite: sans(line.slice(1)), bon: sans(play(fen, before.pv.slice(0, 5))), avant: cp(before), apres: -cp(after) });
  }
  let calls = 0;
  for (const { id: puzzle, elo, fen, uci } of pool) {
    if (traps.length >= 5 || calls > 70) break;
    const line = play(fen, uci.split(" ")).slice(1);
    const [best] = line;
    const board = new Chess(best.before);
    const targets = new Set(line.filter((_, i) => i % 2 === 0).map((m) => m.to));
    const tempting = board.moves({ verbose: true }).filter((m) => {
      if (m.lan === best.lan || (m.promotion && m.promotion !== "q") || !/[x+]/.test(m.san)) return false;
      const reply = new Chess(m.after);
      const taken = reply.moves({ verbose: true }).some((r) => r.to === m.to && r.captured && value[m.piece] > value[m.captured ?? "k"] + 1);
      const motif = patternsAtFirstMove({ fen: m.before, line: [m.lan] }).includes(id);
      return motif || (!taken && (targets.has(m.to) || m.piece === best.piece));
    });
    for (const m of tempting.slice(0, 2)) {
      calls += 1;
      const [reply] = (await engine.analyse(m.after, DEPTH, 1)) as Line[];
      if (!reply || cp(reply) < -30) continue;
      traps.push({ puzzle, elo, fen: m.before, faux: m.san, suite: sans(play(m.after, reply.pv.slice(0, 5))), cp: -cp(reply), juste: sans(line) });
      break;
    }
  }
  result[id] = { defenses, traps };
}
engine.quit();
writeFileSync(out, JSON.stringify(result));
console.log(part, Object.keys(result).length, Math.round(performance.now() / 1000));
