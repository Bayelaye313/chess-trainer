/**
 * Audit Stockfish 19 des puzzles tirés des parties de l'utilisateur (onglet
 * Entraîner) — le pilote des verdicts PURS de `core/puzzle/game-puzzle-audit.ts`.
 *
 * Deux étapes, séparées pour que la décision (rapide, rejouable) ne relance
 * jamais le moteur (lent) :
 *
 *   1. ANALYSE — chaque puzzle est rejoué pli par pli avec chess.js ; à chaque
 *      pli, Stockfish (profondeur 16, MultiPV 5 aux plis du solveur, 3 aux
 *      plis adverses, `searchmoves` pour le coup attendu s'il n'est pas dans
 *      la MultiPV) ; plus la position APRÈS le coup réellement joué dans la
 *      partie, pour vérifier l'accusation. Sortie JSONL, reprise possible.
 *
 *        SHARD=0/3 node --import tsx scripts/audit-game-puzzles.mts analyse <lignes.jsonl>
 *
 *   2. DÉCISION — verdicts, rapport JSON ; `--apply` écrit dans la base dans
 *      UNE transaction, après une sauvegarde `<base>.bak-<date>-pre-audit` :
 *        - PURGE physique (puzzle, carte FSRS, journal, recommandation ouverte,
 *          sélection du jour) + pierre tombale `puzzle_purges` pour que
 *          l'extraction ne recrée jamais le puzzle ;
 *        - pour les puzzles gardés : deck recalibré, suite tronquée au dernier
 *          pli forcé, coups équivalents (mats), commentaire `[%txt]` du coach,
 *          `audited_at`. Les cartes FSRS ne sont pas touchées : compteurs dûs
 *          et nouveaux suivent le deck, la progression reste intacte.
 *
 *        node --import tsx scripts/audit-game-puzzles.mts decide <lignes.jsonl> <rapport.json> [--apply]
 *
 * Règles (voir `game-puzzle-audit.ts`) — un puzzle est PURGÉ si :
 *   - la position ou la suite ne se rejoue pas avec chess.js (`illegal`) ;
 *   - le 1er coup attendu n'est pas LE coup unique le plus fort (`not-best`,
 *     `ambiguous`, `no-line`), seule tolérance : plusieurs mats forcés ;
 *   - le moteur réfute la faute : le coup joué ne perd pas au moins
 *     `ACCUSATION_MIN_DROP` points de probabilité de gain (`accusation-refuted`),
 *     ou c'était justement le coup attendu, ou il n'est pas connu.
 * Un pli ULTÉRIEUR qui n'est pas forcé (réponse adverse non tenace, coup du
 * solveur non unique) tronque la suite au dernier coup du solveur validé.
 *
 * Base : `DATABASE_PATH` (défaut `data/chess-trainer.db`). L'application exige
 * la migration 0015 (`puzzle_purges`, `puzzles.coach_comment`…) : sur une base
 * antérieure au 2026-11-04, lancer d'abord `node scripts/db-align.mjs`.
 * Moteur : `SF_BIN` (défaut : Stockfish 19 de ~/.local/stockfish-dl s'il existe,
 * sinon la build WASM du paquet npm `stockfish`), `SF_HASH`.
 * `ONLY_UNAUDITED=1` : ne reprend que les puzzles jamais audités (nouvelles parties).
 */
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { resolve } from "node:path";
import {
  analyseGamePuzzle,
  decideGamePuzzle,
  type AnalysisRecord,
  type AuditedPuzzle,
  type PuzzleVerdict,
} from "../src/core/puzzle/game-puzzle-verdict";
import { StockfishProcess } from "../src/server/engine/stockfish-process";

const require = createRequire(import.meta.url);
const Database = require("better-sqlite3");

const DB_PATH = resolve(process.cwd(), process.env.DATABASE_PATH ?? "data/chess-trainer.db");
const NATIVE_SF = `${homedir()}/.local/stockfish-dl/stockfish/stockfish-linux-x86-64-universal`;
/** Sans Stockfish natif : la build WASM du projet (choix par défaut de `StockfishProcess`). */
const SF_BIN = process.env.SF_BIN ?? (existsSync(NATIVE_SF) ? NATIVE_SF : undefined);

interface PuzzleRow {
  id: string;
  deck: string;
  game_id: string | null;
  move_id: number | null;
  fen_before: string;
  solution: string;
  solution_san: string;
  played_uci: string | null;
  audited_at: number | null;
  /** Propriétaire (bases multi-utilisateurs) — `null` sur une base mono-utilisateur. */
  user_id: string | null;
}

// ---------------------------------------------------------------- étape 1

function toPuzzle(row: PuzzleRow): AuditedPuzzle {
  return {
    id: row.id,
    fenBefore: row.fen_before,
    solution: JSON.parse(row.solution),
    solutionSan: JSON.parse(row.solution_san),
    playedUci: row.played_uci,
  };
}

async function runAnalyse(outPath: string) {
  const db = new Database(DB_PATH, { readonly: true, fileMustExist: true });
  const rows: PuzzleRow[] = db.prepare(`SELECT ${puzzleColumns(db)} FROM puzzles WHERE source = 'local' ORDER BY created_at, id`).all();
  db.close();

  const [shard, shards] = (process.env.SHARD ?? "0/1").split("/").map(Number);
  const already = new Set(
    existsSync(outPath) ? readFileSync(outPath, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).id) : [],
  );
  const mine = rows.filter(
    (row, index) => index % shards === shard && !already.has(row.id) && !(process.env.ONLY_UNAUDITED && row.audited_at !== null),
  );

  const engine = await StockfishProcess.start({ binary: SF_BIN, hashMb: Number(process.env.SF_HASH ?? 64) });
  const started = Date.now();
  for (const [index, row] of mine.entries()) {
    appendFileSync(outPath, JSON.stringify(await analyseGamePuzzle(engine, toPuzzle(row))) + "\n");
    if ((index + 1) % 25 === 0) {
      const perPuzzle = (Date.now() - started) / (index + 1) / 1000;
      console.log(`shard ${shard}/${shards} : ${index + 1}/${mine.length} (${perPuzzle.toFixed(1)} s/puzzle)`);
    }
  }
  engine.quit();
  console.log(`shard ${shard}/${shards} terminé : ${mine.length} puzzles analysés.`);
}

// ---------------------------------------------------------------- étape 2

type Purge = { id: string; action: "purge"; reason: string; deck: string; moveId: number | null; gameId: string | null; fenBefore: string; userId: string | null };
type Decision = Purge | ({ id: string; deckBefore: string } & Extract<PuzzleVerdict, { action: "keep" }>);

function decide(row: PuzzleRow, record: AnalysisRecord): Decision {
  const verdict = decideGamePuzzle(toPuzzle(row), record);
  return verdict.action === "keep"
    ? { id: row.id, deckBefore: row.deck, ...verdict }
    : { id: row.id, ...verdict, deck: row.deck, moveId: row.move_id, gameId: row.game_id, fenBefore: row.fen_before, userId: row.user_id };
}

function hasColumn(db: { prepare(sql: string): { all(): unknown[] } }, table: string, column: string): boolean {
  return (db.prepare(`PRAGMA table_info("${table}")`).all() as { name: string }[]).some((c) => c.name === column);
}

function puzzleColumns(db: { prepare(sql: string): { all(): unknown[] } }): string {
  return [
    "id, deck, game_id, move_id, fen_before, solution, solution_san, played_uci",
    hasColumn(db, "puzzles", "audited_at") ? "audited_at" : "NULL AS audited_at",
    hasColumn(db, "puzzles", "user_id") ? "user_id" : "NULL AS user_id",
  ].join(", ");
}

function hasTable(db: { prepare(sql: string): { get(...args: unknown[]): unknown } }, name: string): boolean {
  return db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name) != null;
}

async function runDecide(inPath: string, reportPath: string, apply: boolean) {
  const records = new Map<string, AnalysisRecord>(
    readFileSync(inPath, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const record = JSON.parse(line) as AnalysisRecord;
        return [record.id, record];
      }),
  );

  const db = new Database(DB_PATH, { fileMustExist: true });
  if (apply && (!hasTable(db, "puzzle_purges") || !hasColumn(db, "puzzles", "coach_comment"))) {
    console.error("Migration 0015 absente (puzzle_purges, puzzles.coach_comment) : lancer d'abord `node scripts/db-align.mjs` (après sauvegarde).");
    process.exit(1);
  }
  const rows: PuzzleRow[] = db.prepare(`SELECT ${puzzleColumns(db)} FROM puzzles WHERE source = 'local'`).all();

  const decisions: Decision[] = [];
  let missing = 0;
  for (const row of rows) {
    const record = records.get(row.id);
    if (!record) {
      missing += 1;
      continue;
    }
    decisions.push(decide(row, record));
  }

  const purges = decisions.filter((d): d is Extract<Decision, { action: "purge" }> => d.action === "purge");
  const keeps = decisions.filter((d): d is Extract<Decision, { action: "keep" }> => d.action === "keep");
  const count = <T,>(items: T[], key: (item: T) => string) =>
    Object.fromEntries([...items.reduce((map, item) => map.set(key(item), (map.get(key(item)) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]));

  const summary = {
    database: DB_PATH,
    audited: decisions.length,
    notAnalysed: missing,
    purged: purges.length,
    purgeReasons: count(purges, (d) => d.reason.replace(/:.*/, "")),
    purgedByDeck: count(purges, (d) => d.deck),
    kept: keeps.length,
    keptByDeck: count(keeps, (d) => d.deck),
    deckChanges: count(keeps.filter((d) => d.deck !== d.deckBefore), (d) => `${d.deckBefore} → ${d.deck}`),
    truncated: keeps.filter((d) => d.truncatedFrom !== null).length,
    withMateAlternatives: keeps.filter((d) => d.alternatives !== null).length,
    withCoachComment: keeps.filter((d) => d.coachComment !== null).length,
  };
  writeFileSync(reportPath, JSON.stringify({ summary, decisions }, null, 1));
  console.log(JSON.stringify(summary, null, 2));

  if (!apply) {
    console.log(`\nSimulation : rien n'est écrit. Rapport détaillé : ${reportPath}. Relancer avec --apply pour appliquer.`);
    db.close();
    return;
  }

  const backup = `${DB_PATH}.bak-${new Date().toISOString().slice(0, 10)}-pre-audit`;
  await db.backup(backup);
  console.log(`Sauvegarde : ${backup}`);

  const now = Math.floor(Date.now() / 1000);
  const purgedIds = new Set(purges.map((d) => d.id));
  // Base multi-utilisateurs : la pierre tombale appartient au propriétaire du puzzle.
  const scoped = hasColumn(db, "puzzle_purges", "user_id");
  const tombstone = db.prepare(
    scoped
      ? "INSERT OR IGNORE INTO puzzle_purges (move_id, game_id, fen_before, reason, purged_at, user_id) VALUES (?, ?, ?, ?, ?, ?)"
      : "INSERT OR IGNORE INTO puzzle_purges (move_id, game_id, fen_before, reason, purged_at) VALUES (?, ?, ?, ?, ?)",
  );
  const deleteLogs = db.prepare("DELETE FROM review_logs WHERE puzzle_id = ?");
  const deleteReview = db.prepare("DELETE FROM reviews WHERE puzzle_id = ?");
  const deleteRecommendation = db.prepare(
    "DELETE FROM training_recommendations WHERE entity_type = 'puzzle' AND entity_id = ? AND completed_at IS NULL",
  );
  const deletePuzzle = db.prepare("DELETE FROM puzzles WHERE id = ?");
  const update = db.prepare(
    `UPDATE puzzles SET deck = ?, solution = ?, solution_san = ?, alternatives = ?, coach_comment = ?, audited_at = ? WHERE id = ?`,
  );
  const dailySets = db.prepare("SELECT day, puzzle_ids FROM daily_sets").all() as { day: string; puzzle_ids: string }[];
  const updateDaily = db.prepare("UPDATE daily_sets SET puzzle_ids = ? WHERE day = ?");

  db.transaction(() => {
    for (const d of purges) {
      if (d.moveId !== null) tombstone.run(d.moveId, d.gameId, d.fenBefore, d.reason, now, ...(scoped ? [d.userId] : []));
      deleteLogs.run(d.id);
      deleteReview.run(d.id);
      deleteRecommendation.run(d.id);
      deletePuzzle.run(d.id);
    }
    for (const d of keeps) {
      update.run(
        d.deck,
        JSON.stringify(d.solution),
        JSON.stringify(d.solutionSan),
        d.alternatives ? JSON.stringify(d.alternatives) : null,
        d.coachComment,
        now,
        d.id,
      );
    }
    for (const set of dailySets) {
      const ids: string[] = JSON.parse(set.puzzle_ids);
      const kept = ids.filter((id) => !purgedIds.has(id));
      if (kept.length !== ids.length) updateDaily.run(JSON.stringify(kept), set.day);
    }
  })();
  const left = db.prepare("SELECT count(*) AS n FROM puzzles WHERE source = 'local'").get() as { n: number };
  console.log(`Appliqué : ${purges.length} puzzles purgés, ${keeps.length} mis à jour, ${left.n} puzzles de parties restants.`);
  db.close();
}

// ---------------------------------------------------------------- entrée

const [command, ...args] = process.argv.slice(2);
if (command === "analyse" && args[0]) await runAnalyse(args[0]);
else if (command === "decide" && args[0] && args[1]) await runDecide(args[0], args[1], args.includes("--apply"));
else {
  console.error(
    "Usage :\n  SHARD=i/n node --import tsx scripts/audit-game-puzzles.mts analyse <lignes.jsonl>\n  node --import tsx scripts/audit-game-puzzles.mts decide <lignes.jsonl> <rapport.json> [--apply]",
  );
  process.exit(1);
}
