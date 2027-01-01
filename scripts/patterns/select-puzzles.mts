/**
 * Choisit les puzzles de chaque pattern dans la base Lichess (CC0) : dix par
 * tranche de 200 points Elo, vérifiés par `core/patterns/detect.ts`.
 *
 *   node --import tsx scripts/patterns/select-puzzles.mts <lichess_db_puzzle.csv.zst>
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Chess } from "chess.js";
import { PATTERNS } from "../../src/core/patterns/catalog";
import { patternMoveIndex } from "../../src/core/patterns/detect";
import { LICHESS_TAG } from "../../src/core/patterns/lichess-tags";
import { readPuzzles } from "./lichess-csv.mjs";

const [archive] = process.argv.slice(2);
if (!archive) throw new Error("Indique le chemin de lichess_db_puzzle.csv.zst");
const CONTENT = resolve(import.meta.dirname, "../../src/core/patterns/content");

const BAND = 200;
const FIRST_BAND = 600;
const BANDS = 10;
const PER_BAND = 10;
/** Candidats gardés par tranche avant vérification : assez pour en écarter beaucoup. */
const SHORTLIST = 150;

interface Candidate { id: string; fen: string; uci: string[]; elo: number; tags: string[]; score: number }

const tagsOf = new Map<string, string[]>();
for (const [pattern, tag] of Object.entries(LICHESS_TAG)) tagsOf.set(tag, [...(tagsOf.get(tag) ?? []), pattern]);
const isMotif = (tag: string) => tagsOf.has(tag);

const pools = new Map<string, Candidate[][]>(PATTERNS.map(({ id }) => [id, Array.from({ length: BANDS }, () => [])]));
readPuzzles(archive, ([id, fen, moves, rating, deviation, popularity, plays, themes]: string[]) => {
  const elo = Number(rating);
  const band = Math.floor((elo - FIRST_BAND) / BAND);
  if (band < 0 || band >= BANDS || Number(deviation) > 90 || Number(popularity) < 85 || Number(plays) < 300) return;
  const tags = themes.split(" ");
  const motifs = tags.filter(isMotif);
  if (motifs.length === 0) return;
  const uci = moves.split(" ");
  // Un pattern s'apprend sur une position où il est seul et où la suite est courte.
  const score = Number(popularity) - 12 * (motifs.length - 1) - 3 * Math.max(0, uci.length - 4 - band) + Math.min(5, Number(plays) / 4000);
  for (const tag of motifs) {
    for (const pattern of tagsOf.get(tag)!) {
      if (pattern === "sacrifice-grec" && !/h[27]$/.test(uci[1])) continue;
      const pool = pools.get(pattern)![band];
      if (pool.length >= SHORTLIST * 4 && score <= pool[SHORTLIST].score) continue;
      pool.push({ id, fen, uci, elo, tags, score });
      if (pool.length >= SHORTLIST * 8) {
        pool.sort((a, b) => b.score - a.score);
        pool.length = SHORTLIST * 4;
      }
    }
  }
});

const used = new Set<string>();
for (const { id } of PATTERNS) {
  let checked = 0;
  let kept = 0;
  const puzzles = pools.get(id)!.flatMap((pool) => {
    const chosen: (Candidate & { key: number })[] = [];
    for (const candidate of pool.sort((a, b) => b.score - a.score)) {
      if (chosen.length === PER_BAND) break;
      if (used.has(candidate.id)) continue;
      const board = new Chess(candidate.fen);
      const [setup, ...line] = candidate.uci;
      board.move({ from: setup.slice(0, 2), to: setup.slice(2, 4), promotion: setup.slice(4, 5) || undefined });
      const key = patternMoveIndex(id, { fen: board.fen(), line }) ?? 0;
      checked += 1;
      if (key < 0) continue;
      kept += 1;
      used.add(candidate.id);
      chosen.push({ ...candidate, key });
    }
    return chosen.sort((a, b) => a.elo - b.elo);
  });
  const file = resolve(CONTENT, `${id}.json`);
  const masters = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).champions : [];
  const rows = puzzles.map(({ id: puzzle, fen, uci, elo, key, tags }) => {
    const others = [...new Set(tags.flatMap((tag) => tagsOf.get(tag) ?? []))].filter((other) => other !== id);
    return JSON.stringify({ id: puzzle, fen, uci: uci.join(" "), elo, cle: key, aussi: others });
  });
  writeFileSync(file, `{"champions":${JSON.stringify(masters)},\n"puzzles":[\n${rows.join(",\n")}\n]}\n`);
  console.log(`${id.padEnd(22)} ${String(puzzles.length).padStart(3)} puzzles, ${puzzles[0]?.elo}-${puzzles.at(-1)?.elo}, premier coup ${puzzles.filter(({ key }) => key === 0).length}, vérifiés ${kept}/${checked}`);
}
