/**
 * Réunit la matière des cours : positions variées, pièges (coups tentants que
 * le moteur réfute) et parties complètes des champions, avec leurs tournants.
 *
 *   node --import tsx scripts/patterns/course-material.mts <dossier pgn> <sortie.json> <part> <parts>
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Chess, type Move } from "chess.js";
import { PATTERNS } from "../../src/core/patterns/catalog";
import { PATTERN_CONTENT } from "../../src/core/patterns/content";
import { patternsAtFirstMove } from "../../src/core/patterns/detect";
import type { StoredPuzzle } from "../../src/core/patterns/types";
import { StockfishProcess } from "../../src/server/engine/stockfish-process";

const [folder, out, part, parts] = process.argv.slice(2);
const input = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4) || undefined });
const play = (fen: string, line: readonly string[]) => { const board = new Chess(fen); return line.map((uci) => board.move(input(uci))); };
type Line = { kind: "cp" | "mate"; v: number; pv: string[] };
const cp = (line: Line) => (line.kind === "mate" ? (line.v > 0 ? 10_000 : -10_000) : line.v);

const engine = await StockfishProcess.start({ hashMb: 32 });

function varied(puzzles: readonly StoredPuzzle[], count: number) {
  const rows = puzzles.filter(({ elo, uci, cle }) => elo >= 750 && elo <= 1900 && uci.split(" ").length <= 8 && cle <= 2).map((puzzle) => {
    const [setup, ...moves] = play(puzzle.fen, puzzle.uci.split(" "));
    const mine = moves.filter((_, i) => i % 2 === 0);
    const shape = mine.map((m) => m.piece + (m.captured ? "x" + m.captured : "") + (/[+#]/.test(m.san) ? "+" : "")).join(" ");
    return { puzzle, setup, moves, shape };
  });
  const chosen: typeof rows = [];
  for (const cut of [(s: string) => s, (s: string) => s.split(" ")[0] + s.split(" ").length]) void cut;
  const seen = new Set<string>();
  for (const row of rows.sort((a, b) => a.puzzle.elo - b.puzzle.elo)) {
    if (seen.has(row.shape)) continue;
    seen.add(row.shape);
    chosen.push(row);
  }
  const step = Math.max(1, chosen.length / count);
  return Array.from({ length: Math.min(count, chosen.length) }, (_, i) => chosen[Math.floor(i * step)]);
}

async function traps(id: string, puzzles: readonly StoredPuzzle[]) {
  const found: object[] = [];
  let calls = 0;
  for (const { id: puzzle, fen, uci, elo } of puzzles.filter((p) => p.elo > 700 && p.elo < 2000)) {
    if (found.length >= 3 || calls >= 45) break;
    const [setup, best, , later] = uci.split(" ");
    const [first] = play(fen, [setup]);
    const board = new Chess(first.after);
    const good = board.moves({ verbose: true }).find((m) => m.lan === best)!;
    const last = later ?? best;
    const tempting = board.moves({ verbose: true }).filter((m) => {
      if (m.lan === best || (m.promotion && m.promotion !== "q")) return false;
      if (id.startsWith("mat-")) return /\+/.test(m.san) && !/#/.test(m.san) && (m.piece === good.piece || m.to === last.slice(2, 4));
      const patterns = patternsAtFirstMove({ fen: first.after, line: [m.lan] });
      return patterns.includes(id) && id !== "coup-tranquille" || (/[x+]/.test(m.san) && (m.to === good.to || m.piece === good.piece));
    });
    for (const move of tempting.slice(0, 2)) {
      calls += 1;
      const [reply] = (await engine.analyse(move.after, 13, 1)) as Line[];
      if (!reply || cp(reply) < 0) continue;
      const line = play(move.after, reply.pv.slice(0, 5));
      found.push({ puzzle, elo, fen: first.after, faux: move.san, juste: good.san, suite: line.map((m) => m.san), cp: -cp(reply), motif: patternsAtFirstMove({ fen: first.after, line: [move.lan] }).includes(id) });
      break;
    }
  }
  return found;
}

const files = new Map<string, string[]>();
const gamesOf = (file: string) => {
  if (!files.has(file)) files.set(file, readFileSync(join(folder, file), "latin1").split(/\r?\n(?=\[Event )/));
  return files.get(file)!;
};
const names = readdirSync(folder);

async function fullGame(champion: (typeof PATTERN_CONTENT)[string]["champions"][number]) {
  const bare = (name: string) => name.replace(/^[A-Z]\. /, "");
  const candidates = names.filter((name) => [champion.blancs, champion.noirs].some((who) => name.toLowerCase().startsWith(bare(who).toLowerCase().slice(0, 6))));
  for (const file of candidates) {
    for (const pgn of gamesOf(file)) {
      const tag = (name: string) => pgn.match(new RegExp(`^\\[${name} "([^"]*)"`, "m"))?.[1] ?? "";
      if (!tag("White").startsWith(bare(champion.blancs)) || !tag("Black").startsWith(bare(champion.noirs)) || tag("Date").slice(0, 4) !== champion.annee) continue;
      const board = new Chess();
      try { board.loadPgn(pgn.slice(pgn.search(/\r?\n\r?\n1\./)).trim()); } catch { continue; }
      const moves = board.history({ verbose: true });
      const ply = moves.findIndex((m) => m.before.split(" ").slice(0, 2).join() === champion.fen.split(" ").slice(0, 2).join());
      if (ply < 0) continue;
      const evals: Line[] = [];
      for (const m of moves) evals.push(((await engine.analyse(m.before, 12, 1)) as Line[])[0]);
      const turning = moves.flatMap((m, i) => {
        if (i + 1 >= moves.length) return [];
        const before = cp(evals[i]), after = -cp(evals[i + 1]);
        const clamp = (v: number) => Math.max(-900, Math.min(900, v));
        const loss = clamp(before) - clamp(after);
        if (loss < 130 || evals[i].pv[0] === m.lan) return [];
        return [{ i, san: m.san, loss, best: play(m.before, evals[i].pv.slice(0, 5)).map((x: Move) => x.san), before, after }];
      });
      return { ...champion, resultat: tag("Result"), eco: tag("ECO"), moves: moves.map((m) => m.san), ply, turning, evals: evals.map((e) => (e.kind === "mate" ? `M${e.v}` : e.v)) };
    }
  }
  return null;
}

const result: Record<string, object> = {};
for (const [index, { id }] of PATTERNS.entries()) {
  if (index % Number(parts) !== Number(part)) continue;
  const { puzzles, champions } = PATTERN_CONTENT[id];
  const games = [];
  for (const champion of champions) games.push(await fullGame(champion));
  result[id] = {
    positions: varied(puzzles, 11).map(({ puzzle, setup, moves }) => ({ id: puzzle.id, elo: puzzle.elo, fen: moves[0].before, setup: setup.san, san: moves.map((m) => m.san) })),
    traps: await traps(id, puzzles),
    games: games.filter(Boolean),
  };
}
engine.quit();
writeFileSync(out, JSON.stringify(result));
console.log(part, Object.keys(result).length, Math.round(performance.now()));
