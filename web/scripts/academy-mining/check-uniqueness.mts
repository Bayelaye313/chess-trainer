/**
 * Contrôle d'UNICITÉ (voir README.md) : à chaque coup du solveur, la solution
 * doit être le meilleur coup ET le seul — Stockfish MultiPV 2, écart avec le 2e
 * coup lu ensuite par `classify-uniqueness.mjs` (probabilité de gain). Plus
 * exigeant que `verify-stockfish.mjs`, qui accepte un coup « aussi bon » que le
 * meilleur : un puzzle à plusieurs bonnes réponses refuse des coups corrects.
 *
 *   node --import tsx scripts/academy-mining/check-uniqueness.mts <out.jsonl> [depth=16]   (SHARD=i/n)
 *
 * Par défaut : les puzzles en base des catégories pédagogiques (CATS, ONLY=thèmes).
 * INPUT=<fichier.json> : à la place, une liste `[{ key, theme, fen, solutionSan }]`
 * (candidats pas encore importés, ex. sortie de `select-waves.mjs`).
 */
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { Chess } from "chess.js";

const require = createRequire(import.meta.url);
const Database = require("better-sqlite3");
// Stockfish 18 du projet par défaut ; STOCKFISH=<exécutable natif> va plus vite.
const BIN = process.env.STOCKFISH ?? "node_modules/stockfish/bin/stockfish-18-lite-single.js";
const [outPath, depthArg] = process.argv.slice(2);
const DEPTH = Number(depthArg ?? 16);
const CATS = (process.env.CATS ?? "positional_mastery,jesper_hall_course,middlegame,pawn_structures,pawn_weaknesses,endgame_mastery").split(",");
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;

const rows = process.env.INPUT
  ? JSON.parse(readFileSync(process.env.INPUT, "utf8")).map((c: any, i: number) => ({
      id: c.key, theme_id: c.theme, order_index: i, fen: c.fen, solution_san: JSON.stringify(c.solutionSan), source_ref: c.sourceRef ?? "",
    }))
  : new Database("data/chess-trainer.db", { readonly: true })
      .prepare(
        `select p.id, p.theme_id, p.order_index, p.fen, p.solution_san, p.source_ref from curriculum_puzzles p
         join curriculum_themes t on t.id = p.theme_id where t.category in (${CATS.map(() => "?").join(",")})
         order by t.category, t.order_index, p.order_index`,
      )
      .all(...CATS)
      .filter((r: any) => !ONLY || ONLY.has(r.theme_id));
const [shard, shards] = (process.env.SHARD ?? "0/1").split("/").map(Number);
// Reprise : les puzzles déjà écrits dans <out.jsonl> (run interrompu) sont sautés.
const already = new Set(
  existsSync(outPath) ? readFileSync(outPath, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).id) : [],
);
const mine = rows.filter((r: any, i: number) => i % shards === shard && !already.has(r.id));

const proc = spawn(BIN.endsWith(".js") ? process.execPath : BIN, BIN.endsWith(".js") ? [BIN] : [], { stdio: ["pipe", "pipe", "inherit"] });
const rl = createInterface({ input: proc.stdout });
let listener: ((l: string) => void) | null = null;
rl.on("line", (l) => listener?.(l));
const send = (c: string) => proc.stdin.write(c + "\n");
const until = (pred: (l: string) => boolean, on?: (l: string) => void) =>
  new Promise<void>((res) => {
    listener = (l) => {
      on?.(l);
      if (pred(l)) {
        listener = null;
        res();
      }
    };
  });
let w = until((l) => l === "uciok");
send("uci");
await w;
send("setoption name Threads value 1");
send("setoption name Hash value 64");
send("setoption name MultiPV value 2");
w = until((l) => l === "readyok");
send("isready");
await w;

type S = { kind: "cp" | "mate"; v: number; move: string } | null;
async function analyse(fen: string, searchmoves?: string): Promise<{ l1: S; l2: S }> {
  const lines = new Map<number, S>();
  const done = until(
    (l) => l.startsWith("bestmove"),
    (l) => {
      const m = l.match(/ multipv (\d+) .*?score (cp|mate) (-?\d+).* pv (\S+)/);
      if (m) lines.set(+m[1], { kind: m[2] as "cp" | "mate", v: +m[3], move: m[4] });
    },
  );
  send(`position fen ${fen}`);
  send(`go depth ${DEPTH} movetime 8000${searchmoves ? ` searchmoves ${searchmoves}` : ""}`);
  await done;
  return { l1: lines.get(1) ?? null, l2: lines.get(2) ?? null };
}

/** Retire les droits de roque impossibles (roi/tour hors case) : Stockfish plante dessus. */
function sanitizeCastling(fen: string): string {
  const f = fen.split(" ");
  const board = new Chess(`${f[0]} w - - 0 1`);
  const at = (sq: string, p: string) => {
    const x = board.get(sq as any);
    return !!x && (x.color === "w" ? x.type.toUpperCase() : x.type) === p;
  };
  const ok: Record<string, boolean> = {
    K: at("e1", "K") && at("h1", "R"), Q: at("e1", "K") && at("a1", "R"),
    k: at("e8", "k") && at("h8", "r"), q: at("e8", "k") && at("a8", "r"),
  };
  f[2] = [...(f[2] ?? "-")].filter((ch) => ok[ch]).join("") || "-";
  return f.join(" ");
}

for (const r of mine as any[]) {
  const sans: string[] = JSON.parse(r.solution_san);
  const c = new Chess(sanitizeCastling(r.fen));
  const plies: unknown[] = [];
  let error: string | null = null;
  for (let i = 0; i < sans.length; i++) {
    const fen = c.fen();
    let mv;
    try {
      mv = c.move(sans[i]);
    } catch {
      error = `illegal ${sans[i]} @${i}`;
      break;
    }
    if (i % 2 === 1) continue; // réponse adverse imposée
    const uci = mv.from + mv.to + (mv.promotion ?? "");
    const legal = new Chess(fen).moves().length;
    const { l1, l2 } = await analyse(fen);
    let sol: S = l1?.move === uci ? l1 : l2?.move === uci ? l2 : null;
    if (!sol) sol = (await analyse(fen, uci)).l1;
    plies.push({ i, san: sans[i], uci, legal, best: l1, second: l2, sol });
  }
  appendFileSync(outPath, JSON.stringify({ id: r.id, theme: r.theme_id, idx: r.order_index, fen: r.fen, sans, ref: (r.source_ref ?? "").slice(0, 90), error, plies }) + "\n");
}
send("quit");
console.log(`shard ${shard}/${shards}: ${mine.length} puzzles`);
