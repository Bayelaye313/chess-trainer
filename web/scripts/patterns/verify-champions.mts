/**
 * Vérifie au moteur les moments relevés par `read-games.mts` et garde les deux
 * meilleurs par pattern : le coup du champion est le seul qui gagne nettement.
 *
 *   node --import tsx scripts/patterns/verify-champions.mts <dossier des .jsonl>
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { Chess } from "chess.js";
import { PATTERNS } from "../../src/core/patterns/catalog";
import { CHECKED_PATTERNS, patternMoveIndex } from "../../src/core/patterns/detect";
import { conceptsPlayed } from "../../src/core/programme/concept-detectors";
import { StockfishProcess } from "../../src/server/engine/stockfish-process";

const [folder] = process.argv.slice(2);
const CONTENT = resolve(import.meta.dirname, "../../src/core/patterns/content");
const ENGINES = 4;
const DEPTH = 15;
const TRIES = 26;
const KEEP = 2;
const MIN_WIN = 200;
const MIN_GAP = 170;
const LEGENDS = /^(Morphy|Anderssen|Steinitz|Lasker, E|Capablanca|Alekhine|Botvinnik|Smyslov|Tal|Petrosian|Spassky|Fischer|Karpov|Kasparov|Kramnik|Anand|Carlsen|Polgar|Gukesh)/;
const MASTERS = /^(Zukertort|Pillsbury|Marshall|Blackburne|Rubinstein|Spielmann|Nimzowitsch|Reti|Keres|Bronstein|Larsen|Korchnoi|Shirov|Topalov|Ivanchuk|Caruana|Nakamura|Aronian|Short|Geller|Stein|Euwe|Tarrassch|Tarrasch|Bogoljubow|Najdorf|Timman|Ljubojevic|Hou|Firouzja|Praggnanandhaa|Nepomniachtchi)/;

interface Row { pattern: string; ply: number; fenBefore: string; setup: string; fen: string; line: string[]; blancs: string; noirs: string; lieu: string; site: string; annee: string; coups: number; winner: "w" | "b" }

const surname = (name: string) => name.split(",")[0].trim();
/** Deux joueurs du même nom : l'initiale les distingue. */
const label = (name: string, other: string) => (surname(name) === surname(other) ? `${name.split(",")[1]?.trim()[0] ?? "?"}. ${surname(name)}` : surname(name));
/** « Wijk aan Zee NED » → « Wijk aan Zee ». */
const place = (site: string) => site.replace(/ [A-Z]{3}$/, "");
const winnerOf = (row: Row) => (row.winner === "w" ? row.blancs : row.noirs);
const loserOf = (row: Row) => (row.winner === "w" ? row.noirs : row.blancs);
const prestige = (row: Row) =>
  (LEGENDS.test(winnerOf(row)) ? 4 : MASTERS.test(winnerOf(row)) ? 2 : 0) + (LEGENDS.test(loserOf(row)) ? 3 : MASTERS.test(loserOf(row)) ? 2 : 0) +
  (/World Championship|Candidates|Interzonal|olm|Olympiad/i.test(row.lieu) ? 1 : 0) + (row.line.length > 1 ? 1 : 0) - row.coups / 60;
const isMate = (id: string) => id.startsWith("mat-");

const rows = readdirSync(folder).filter((name) => name.endsWith(".jsonl")).flatMap((name) => readFileSync(join(folder, name), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line) as Row));
const pools = new Map<string, Row[]>(PATTERNS.map(({ id }) => [id, []]));
for (const row of rows) {
  if (row.pattern === "abandon") {
    // L'adversaire abandonne sur un coup calme, ou sur un échec à un roi ouvert.
    if (prestige(row) < 3) continue;
    const move = new Chess(row.fen).move({ from: row.line[0].slice(0, 2), to: row.line[0].slice(2, 4), promotion: row.line[0].slice(4) || undefined });
    if (!/[x+=O]/.test(move.san) && move.piece !== "k") pools.get("coup-tranquille")!.push(row);
    else if (/\+/.test(move.san) && conceptsPlayed(row).includes("donjon-eventre")) pools.get("roi-expose")!.push(row);
  } else {
    pools.get(row.pattern)!.push(row);
    if (row.pattern === "deviation" && row.line.length >= 3 && new Chess(row.fen).get(row.line[0].slice(2, 4) as "a1")) pools.get("eliminer-defenseur")!.push(row);
  }
}

const NEEDS_FOLLOW_UP = new Set(["deviation", "eliminer-defenseur", "interference", "degagement", "piece-piegee", "enfilade"]);
const score = (line: { kind: "cp" | "mate"; v: number } | undefined) => (!line ? -10_000 : line.kind === "mate" ? (line.v > 0 ? 10_000 - line.v : -10_000) : line.v);

async function isOnlyMove(engine: StockfishProcess, fen: string, uci: string): Promise<boolean> {
  const [first, second] = await engine.analyse(fen, DEPTH, 2);
  if (first.pv[0] !== uci || score(first) < MIN_WIN) return false;
  return score(first) - score(second) >= MIN_GAP && score(second) < 600;
}

/** Suite jouée dont chaque coup du champion est le seul bon, ou `null`. */
async function verify(engine: StockfishProcess, row: Row): Promise<Row | null> {
  const board = new Chess(row.fen);
  const line: string[] = [];
  for (let index = 0; index < row.line.length; index += 2) {
    const uci = row.line[index];
    const fen = board.fen();
    const move = board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4) || undefined });
    const mates = board.isCheckmate();
    if (!mates && !(await isOnlyMove(engine, fen, uci))) break;
    line.push(...(index > 0 ? [row.line[index - 1]] : []), move.lan);
    if (mates || index + 1 >= row.line.length) break;
    const reply = row.line[index + 1];
    board.move({ from: reply.slice(0, 2), to: reply.slice(2, 4), promotion: reply.slice(4) || undefined });
  }
  if (isMate(row.pattern)) {
    if (line.length === row.line.length) return { ...row, line };
    if (row.line.length === 1) return null;
    // Le début se jouait autrement : on ne garde que les deux derniers coups, puis le mat seul.
    const next = new Chess(row.fen);
    const [first, second] = row.line;
    next.move(first);
    const fenBefore = next.fen();
    next.move(second);
    return verify(engine, { ...row, fenBefore, setup: second, fen: next.fen(), line: row.line.slice(2) });
  }
  if (line.length === 0 || (NEEDS_FOLLOW_UP.has(row.pattern) && line.length < 3)) return null;
  if (CHECKED_PATTERNS.has(row.pattern) && patternMoveIndex(row.pattern, { fen: row.fen, line }) !== 0) return null;
  return { ...row, line };
}

const found = new Map<string, Row[]>();
const queue = PATTERNS.map(({ id }) => id).sort((a, b) => pools.get(b)!.length - pools.get(a)!.length);
await Promise.all(Array.from({ length: ENGINES }, async () => {
  const engine = await StockfishProcess.start({ hashMb: 32 });
  for (let id = queue.shift(); id; id = queue.shift()) {
    const good: Row[] = [];
    const games = new Set<string>();
    for (const row of pools.get(id)!.sort((a, b) => prestige(b) - prestige(a))) {
      if (games.size >= TRIES || good.length >= 5) break;
      const game = `${row.blancs}${row.noirs}${row.annee}${row.coups}`;
      if (games.has(game)) continue;
      games.add(game);
      const checked = await verify(engine, row);
      if (checked) good.push(checked);
    }
    found.set(id, good);
  }
  engine.quit();
}));

const uses = new Map<string, number>();
for (const { id } of [...PATTERNS].sort((a, b) => found.get(a.id)!.length - found.get(b.id)!.length)) {
  const good = found.get(id)!;
  const chosen: Row[] = [];
  while (chosen.length < KEEP && good.length > 0) {
    // Des champions variés d'un pattern à l'autre.
    good.sort((a, b) => prestige(b) - 1.2 * (uses.get(winnerOf(b)) ?? 0) - (prestige(a) - 1.2 * (uses.get(winnerOf(a)) ?? 0)));
    const next = good.shift()!;
    if (chosen.some((other) => winnerOf(other) === winnerOf(next)) && good.length > 0) continue;
    chosen.push(next);
    uses.set(winnerOf(next), (uses.get(winnerOf(next)) ?? 0) + 1);
  }
  const champions = chosen.map((row) => ({
    blancs: label(row.blancs, row.noirs), noirs: label(row.noirs, row.blancs), lieu: /[a-z]/.test(row.site) ? place(row.site) : row.lieu, annee: row.annee,
    fen: row.fenBefore, uci: [row.setup, ...row.line].join(" "), fini: row.ply + row.line.length >= row.coups,
  }));
  const file = resolve(CONTENT, `${id}.json`);
  const [, ...rest] = readFileSync(file, "utf8").split("\n");
  writeFileSync(file, [`{"champions":${JSON.stringify(champions)},`, ...rest].join("\n"));
  console.log(id.padEnd(22), pools.get(id)!.length, champions.map((c) => `${c.blancs}-${c.noirs} ${c.lieu} ${c.annee} (${c.uci.split(" ").length - 1})`).join(" ; ") || "—");
}
