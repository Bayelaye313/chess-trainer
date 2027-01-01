/**
 * Remplit des thèmes jusqu'à TARGET exercices à solution UNIQUE, en une étape
 * (remplace `waves.mjs select` + `check-uniqueness.mts` + `waves.mjs build`
 * quand beaucoup de thèmes sont presque vides) :
 *
 *  - garde les exercices déjà en base que l'audit juge `unique` ;
 *  - tire les candidats du mineur, Elo réparti, parties entre titrés d'abord,
 *    un puzzle par partie, jamais deux thèmes pour le même puzzle (les thèmes
 *    rares se servent en premier) ;
 *  - Stockfish 18, MultiPV 2, mêmes verdicts que `classify-uniqueness.mjs`, mais
 *    il s'arrête au premier coup refusé et dès que le thème est plein.
 *
 *   node --import tsx scripts/academy-mining/fill-themes.mts <dossier> <sortie.override.json>
 *
 * `<dossier>` contient les sorties du mineur (`*.json`, clé `out`) ; les verdicts
 * vont dans `<dossier>/verdicts/*.jsonl` (y mettre aussi l'audit des exercices
 * déjà en base) et sont repris si le script est relancé.
 *
 * Variables : THEMES=a,b (obligatoire), TARGET=15, TRIES=60 candidats au plus par
 * thème, WORKERS=6, DEPTH=16, MINUTES=9 (s'arrête proprement, relancer pour finir).
 */
import { appendFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import Database from "better-sqlite3";
import { Chess } from "chess.js";
import { sanitizeCastlingRights } from "../../src/core/curriculum/academy-parser";
import { StockfishProcess } from "../../src/server/engine/stockfish-process";
import { BRUTE_FORCE_THEME_IDS, classifyRow, readRows } from "./classify-uniqueness.mjs";

interface Candidate {
  id: string; rating: number; popularity: number; gameUrl: string; themes: string;
  startFen: string; solutionSan: string[];
  /** Position composée (`compose-endgames.mts`) : sa propre mention, à la place du lien Lichess. */
  source?: string; info?: { preferred?: boolean };
}
interface Entry { themeId: string; fen: string; moves: string[]; sourceRef: string; rating: number; sacrifice: boolean }

const [dir, outPath] = process.argv.slice(2);
const THEMES = process.env.THEMES?.split(",") ?? [];
if (!dir || !outPath || THEMES.length === 0) throw new Error("usage : THEMES=a,b fill-themes.mts <dossier> <sortie.override.json>");
const setting = (name: string, fallback: number) => Number(process.env[name] ?? fallback);
const TARGET = setting("TARGET", 15), TRIES = setting("TRIES", 60), WORKERS = setting("WORKERS", 6), DEPTH = setting("DEPTH", 16);
const deadline = Date.now() + setting("MINUTES", 9) * 60_000;

const verdictDir = join(dir, "verdicts");
mkdirSync(verdictDir, { recursive: true });
const verdicts = new Map<string, string>();
for (const row of readRows(verdictDir)) verdicts.set(row.id, classifyRow(row));

const pools = new Map<string, Candidate[]>(THEMES.map((theme) => [theme, []]));
for (const file of readdirSync(dir).filter((name) => name.endsWith(".json"))) {
  const { out } = JSON.parse(readFileSync(join(dir, file), "utf8")) as { out?: Record<string, Candidate[]> };
  for (const theme of THEMES) pools.get(theme)!.push(...(out?.[theme] ?? []));
}

const db = new Database(process.env.DATABASE_PATH ?? "data/chess-trainer.db", { readonly: true });
const position = (fen: string) => fen.split(" ").slice(0, 4).join(" ");
/** Puzzles servis ailleurs dans l'Académie : par numéro Lichess, et par position. */
const elsewhere = (db.prepare("select theme_id t, fen, source_ref ref from curriculum_puzzles").all() as { t: string; fen: string; ref: string | null }[]).filter((row) => !pools.has(row.t));
const usedIds = new Set(elsewhere.flatMap((row) => row.ref?.match(/Lichess #(\w+)/)?.[1] ?? []));
const usedPositions = new Set(elsewhere.map((row) => position(row.fen)));

/** Suite dont chaque préfixe couvre toute l'échelle d'Elo (nombre d'or). */
function spread<T>(sorted: T[]): T[] {
  const left = sorted.map((_, i) => i);
  const order: T[] = [];
  for (let x = 0.5; left.length > 0; x = (x + 0.618034) % 1) {
    const want = x * sorted.length;
    const at = left.reduce((best, value, i) => (Math.abs(value - want) < Math.abs(left[best] - want) ? i : best), 0);
    order.push(sorted[left.splice(at, 1)[0]]);
  }
  return order;
}

const taken = new Set<string>(), games = new Set<string>();
const themes = [...pools].sort((a, b) => a[1].length - b[1].length).map(([theme, pool]) => {
  const rows = db.prepare("select id, fen, solution_san san, source_ref ref from curriculum_puzzles where theme_id = ? order by order_index").all(theme) as { id: string; fen: string; san: string; ref: string | null }[];
  const kept = rows.filter((row) => JSON.parse(row.san).length >= 3 && ["unique", "toleree"].includes(verdicts.get(row.id) ?? "")).map((row): Entry => ({
    themeId: theme, fen: row.fen, moves: JSON.parse(row.san), sourceRef: row.ref ?? "", rating: Number(row.ref?.match(/Elo (\d+)|\((\d+) Elo/)?.slice(1).find(Boolean) ?? 1500), sacrifice: false,
  }));
  const seen = new Set(kept.map((entry) => position(entry.fen)));
  const usable = pool
    .filter((p) => !usedIds.has(p.id) && !usedPositions.has(position(p.startFen)))
    .sort((a, b) => b.popularity - a.popularity || a.id.localeCompare(b.id))
    .filter((p) => !seen.has(position(p.startFen)) && seen.add(position(p.startFen)));
  // Le quart le plus apprécié suffit quand il y a l'embarras du choix.
  const best = usable.slice(0, Math.max(TRIES * 4, Math.ceil(usable.length / 4))).sort((a, b) => a.rating - b.rating);
  const queue: Candidate[] = [];
  for (const group of [best.filter((p) => p.info?.preferred), best.filter((p) => !p.info?.preferred)]) {
    for (const p of spread(group.length > 600 ? group.filter((_, i) => i % Math.ceil(group.length / 600) === 0) : group)) {
      const game = p.gameUrl.match(/lichess\.org\/(?:game\/)?(\w{8})/)?.[1] ?? p.gameUrl;
      if (queue.length >= TRIES || taken.has(p.id) || games.has(game)) continue;
      taken.add(p.id); games.add(game); queue.push(p);
    }
  }
  return { theme, kept, queue, next: 0, busy: 0, unique: [] as Candidate[], limite: [] as Candidate[], pool: usable.length };
});
type Theme = (typeof themes)[number];

const isFull = (t: Theme) => t.kept.length + t.unique.length >= TARGET;
function record(t: Theme, p: Candidate, verdict: string) {
  if (verdict === "unique" || verdict === "toleree") t.unique.push(p);
  else if (verdict === "limite") t.limite.push(p);
}
/** Prochain exercice à contrôler, sans en lancer plus que le thème n'en a besoin. */
function nextJob(): { t: Theme; p: Candidate } | null {
  for (const t of themes) {
    while (t.next < t.queue.length && !isFull(t)) {
      const p = t.queue[t.next];
      const known = verdicts.get(`${t.theme}/${p.id}`);
      if (known) { t.next += 1; record(t, p, known); continue; }
      if (t.kept.length + t.unique.length + t.busy >= TARGET) break;
      t.next += 1; t.busy += 1;
      return { t, p };
    }
  }
  return null;
}

async function check(engine: StockfishProcess, theme: string, p: Candidate) {
  const board = new Chess(sanitizeCastlingRights(p.startFen));
  const row = { id: `${theme}/${p.id}`, theme, idx: 0, fen: p.startFen, sans: p.solutionSan, ref: `Lichess #${p.id}`, error: null as string | null, plies: [] as unknown[] };
  for (const [i, san] of p.solutionSan.entries()) {
    const fen = board.fen(), legal = board.moves().length, move = board.move(san);
    if (i % 2 === 1) continue;
    const uci = move.from + move.to + (move.promotion ?? "");
    if (board.isCheckmate()) { // tout mat est accepté au dernier coup : rien à calculer
      const mate = { kind: "mate", v: 1, move: uci };
      row.plies.push({ i, san, uci, legal, best: mate, second: null, sol: mate });
      continue;
    }
    const score = (line: { kind: string; v: number; pv: readonly string[] } | undefined) => (line ? { kind: line.kind, v: line.v, move: line.pv[0] } : null);
    const [best, second] = (await engine.analyse(fen, DEPTH, 2)).map((line) => score(line));
    const sol = best?.move === uci ? best : second?.move === uci ? second : score((await engine.analyse(fen, DEPTH, 1, uci))[0]);
    row.plies.push({ i, san, uci, legal, best: best ?? null, second: second ?? null, sol });
    if (["ambigue", "fausse", "erreur"].includes(classifyRow(row))) break;
  }
  return row;
}

let checked = 0;
await Promise.all(Array.from({ length: WORKERS }, async (_, worker) => {
  let engine = await StockfishProcess.start({ hashMb: 32 });
  const file = join(verdictDir, `fill-${process.pid}-${worker}.jsonl`);
  while (Date.now() < deadline) {
    const job = nextJob();
    if (!job) {
      if (themes.some((t) => t.busy > 0 && !isFull(t))) { await new Promise((done) => setTimeout(done, 200)); continue; }
      break;
    }
    let row;
    try {
      row = await check(engine, job.t.theme, job.p);
    } catch (cause) { // moteur muet (mise en veille de l'ordinateur) : on le relance et on refait l'exercice
      console.error(`${job.p.id} repris : ${(cause as Error).message}`);
      engine.quit();
      engine = await StockfishProcess.start({ hashMb: 32 });
      row = await check(engine, job.t.theme, job.p);
    }
    appendFileSync(file, `${JSON.stringify(row)}\n`);
    record(job.t, job.p, classifyRow(row));
    job.t.busy -= 1; checked += 1;
  }
  engine.quit();
}));

const entries: Entry[] = [], report = [];
for (const t of themes) {
  const toEntry = (p: Candidate): Entry => ({
    themeId: t.theme, fen: sanitizeCastlingRights(p.startFen), moves: p.solutionSan, rating: p.rating, sacrifice: /sacrifice/.test(p.themes),
    sourceRef: p.source ?? `Lichess #${p.id} · Elo ${p.rating}${p.info?.preferred ? " · partie entre joueurs titrés" : ""} · ${p.gameUrl}`,
  });
  const unique = [...t.kept, ...t.unique.map(toEntry)].slice(0, TARGET);
  const wave = [...unique, ...t.limite.map(toEntry).slice(0, TARGET - unique.length)].sort((a, b) => a.rating - b.rating);
  entries.push(...wave);
  report.push({ theme: t.theme, pool: t.pool, essais: t.next, uniques: unique.length, limites: wave.length - unique.length, total: wave.length, elo: wave.length ? `${wave[0].rating}-${wave.at(-1)!.rating}` : "-", force: BRUTE_FORCE_THEME_IDS.has(t.theme) });
}
writeFileSync(outPath, `${JSON.stringify(entries, null, 1)}\n`);
console.table(report.sort((a, b) => a.total - b.total));
console.log(`${checked} contrôlés, ${entries.length} exercices${nextJob() ? " — PAS FINI, relancer" : ""}`);
