/**
 * Installe la base ET le contenu en une commande : `npm run setup`.
 *
 *   1. moteur Stockfish et migrations ;
 *   2. exercices de base versionnés dans le dépôt (`populate:puzzles`) ;
 *   3. lignes d'ouverture lichess-org/chess-openings (CC0) ;
 *   4. puzzles Lichess (CC0, ~310 Mo à télécharger), sauf avec `--sans-puzzles` ;
 *   5. exercices choisis et vérifiés, versionnés dans `scripts/academy-content/`.
 *
 * Relançable sans risque : une étape déjà faite est sautée, un téléchargement
 * interrompu reprend. `populate:puzzles` remet à zéro la progression de TOUS les
 * comptes : il n'est donc lancé que sur une Académie jamais remplie et sans progression.
 *
 * Seules des sources sous licence libre sont téléchargées. Les pièges et cours
 * de tiers (Bill Wall, etc.) ne sont volontairement pas récupérés ici.
 *
 * Options : --sans-puzzles, --forcer (réimporte ouvertures et puzzles).
 */
import Database from "better-sqlite3";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, createWriteStream, existsSync } from "node:fs";
import { copyFile, mkdir, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import zlib from "node:zlib";

const ROOT = resolve(import.meta.dirname, "..");
process.chdir(ROOT);

const DB_PATH = resolve(ROOT, process.env.DATABASE_PATH ?? "data/chess-trainer.db");
const DOWNLOADS = join(ROOT, "data/import/telechargements");
const OPENINGS_DIR = join(ROOT, "data/import/openings");
const ACADEMY_DIR = join(ROOT, "data/import/academy");
/** Choisis par `scripts/academy-mining/`, chacun à solution unique (Stockfish) : trop long à recalculer ici. */
const VERIFIED_DIR = join(ROOT, "scripts/academy-content");

/** Version figée : les tests du catalogue dépendent du contenu exact. */
const OPENINGS_COMMIT = "880ed9f0f1df9b8a8fbde384476bfc7d4bc20f86";
const OPENINGS_URL = `https://raw.githubusercontent.com/lichess-org/chess-openings/${OPENINGS_COMMIT}`;
const PUZZLES_FILE = "lichess_db_puzzle.csv.zst";
const PUZZLES_URL = `https://database.lichess.org/${PUZZLES_FILE}`;
const PUZZLES_SUMS_URL = "https://database.lichess.org/sha256sums.txt";

const args = process.argv.slice(2);
const unknown = args.filter((arg) => !["--sans-puzzles", "--forcer"].includes(arg));
if (unknown.length > 0) {
  console.error(`Option inconnue : ${unknown.join(", ")}. Options : --sans-puzzles, --forcer.`);
  process.exit(1);
}
const withPuzzles = !args.includes("--sans-puzzles");
const force = args.includes("--forcer");

function run(label, nodeArgs) {
  console.log(`\n▶ ${label}`);
  const { status, error } = spawnSync(process.execPath, nodeArgs, { stdio: "inherit", cwd: ROOT });
  if (error) throw error;
  if (status !== 0) throw new Error(`« ${label} » a échoué (code ${status}).`);
}
const runTs = (label, script, ...rest) => run(label, ["--conditions=react-server", "--import", "tsx", script, ...rest]);

function count(sql) {
  const sqlite = new Database(DB_PATH, { readonly: true, fileMustExist: true });
  try {
    return sqlite.prepare(sql).pluck().get();
  } finally {
    sqlite.close();
  }
}

async function get(url, headers = {}) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`Téléchargement impossible (${response.status}) : ${url}`);
  return response;
}

async function sha256(path) {
  const hash = createHash("sha256");
  await pipeline(createReadStream(path), hash);
  return hash.digest("hex");
}

async function downloadOpenings() {
  const dir = join(DOWNLOADS, "chess-openings");
  await mkdir(dir, { recursive: true });
  await Promise.all(
    ["a", "b", "c", "d", "e"].map(async (letter) => {
      await writeFile(join(dir, `${letter}.tsv`), await (await get(`${OPENINGS_URL}/${letter}.tsv`)).text());
    }),
  );
  return dir;
}

async function downloadPuzzles() {
  await mkdir(DOWNLOADS, { recursive: true });
  const target = join(DOWNLOADS, PUZZLES_FILE);
  const sums = await (await get(PUZZLES_SUMS_URL)).text();
  const expected = sums.split("\n").find((line) => line.trim().endsWith(PUZZLES_FILE))?.trim().split(/\s+/)[0];
  if (!expected) throw new Error("Empreinte SHA-256 des puzzles introuvable chez Lichess.");

  if (existsSync(target) && (await sha256(target)) === expected) return target;

  // Le nom porte l'empreinte : une reprise ne mélange jamais deux éditions mensuelles.
  const partial = `${target}.${expected.slice(0, 12)}.partiel`;
  const size = Number((await fetch(PUZZLES_URL, { method: "HEAD" })).headers.get("content-length"));
  const already = existsSync(partial) ? (await stat(partial)).size : 0;
  if (already < size) {
    const response = await get(PUZZLES_URL, already > 0 ? { Range: `bytes=${already}-` } : {});
    const resumed = response.status === 206;
    console.log(`  Téléchargement : ${Math.round((size - (resumed ? already : 0)) / 1e6)} Mo…`);
    await pipeline(Readable.fromWeb(response.body), createWriteStream(partial, { flags: resumed ? "a" : "w" }));
  }
  if ((await sha256(partial)) !== expected) {
    await rm(partial);
    throw new Error("Fichier de puzzles corrompu (empreinte SHA-256 différente). Relance la commande.");
  }
  await rename(partial, target);
  return target;
}

async function main() {
  if (withPuzzles && typeof zlib.createZstdDecompress !== "function") {
    throw new Error(`Node ${process.version} est trop ancien pour lire les puzzles : il faut 22.15 ou plus.`);
  }

  run("Moteur Stockfish", ["scripts/setup-engine.mjs"]);
  run("Dossier de la base", ["scripts/ensure-data-dir.mjs"]);
  run("Migrations", ["src/server/db/migrate/run.mjs"]);

  const masters = count("SELECT count(*) FROM curriculum_puzzles WHERE id LIKE '%::master:%'");
  const imported = count("SELECT count(*) FROM curriculum_puzzles WHERE source_file IS NOT NULL");
  const progress = count("SELECT count(*) FROM user_theme_progress WHERE completed_count > 0");
  if (masters === 0 && imported === 0 && progress === 0) {
    runTs("Exercices de base de l'Académie", "src/server/curriculum/populate-puzzles.ts");
  } else {
    console.log("\n✓ Académie déjà remplie ou commencée : exercices de base laissés tels quels.");
  }

  if (force || count("SELECT count(DISTINCT source_file) FROM imported_opening_lines WHERE source_file LIKE 'lichess-%'") < 5) {
    console.log("\n▶ Ouvertures Lichess (CC0)");
    const input = await downloadOpenings();
    runTs("Conversion des ouvertures", "scripts/convert-lichess-openings-tsv.ts", `--input=${input}`, `--output=${OPENINGS_DIR}`);
    for (const letter of ["a", "b", "c", "d", "e"]) {
      runTs(`Import des ouvertures ${letter.toUpperCase()}`, "scripts/seed-from-pgn.ts", `--only=lichess-${letter}.pgn`);
    }
  } else {
    console.log("\n✓ Ouvertures déjà importées.");
  }

  // Copiés AVANT l'import Lichess : un `.override.json` y prime sur les autres sources.
  const verified = (await readdir(VERIFIED_DIR)).filter((name) => name.endsWith(".json"));
  await mkdir(ACADEMY_DIR, { recursive: true });
  for (const name of verified) await copyFile(join(VERIFIED_DIR, name), join(ACADEMY_DIR, name));

  if (!withPuzzles) {
    console.log("\n– Puzzles Lichess ignorés (--sans-puzzles).");
  } else if (force || count("SELECT count(*) FROM curriculum_puzzles WHERE source_file LIKE '%-lichess.json'") === 0) {
    console.log("\n▶ Puzzles Lichess (CC0)");
    const input = await downloadPuzzles();
    runTs("Sélection des puzzles (quelques minutes)", "scripts/convert-lichess-puzzles-csv.ts", `--input=${input}`, `--output=${ACADEMY_DIR}`);
    for (const file of (await readdir(ACADEMY_DIR)).filter((name) => name.endsWith("-lichess.json"))) console.log(`  ${file}`);
    try {
      runTs("Import des puzzles", "scripts/seed-academy.ts", "--no-stockfish");
    } catch (cause) {
      // Des puzzles sont peut-être déjà en base : sans --forcer, la relance sauterait l'étape.
      throw new Error(`${cause.message} Relance avec : npm run setup -- --forcer`);
    }
  } else {
    console.log("\n✓ Puzzles déjà importés.");
  }

  for (const name of verified) {
    // Le nom porte le numéro de lot : un contenu modifié change de fichier.
    if (count(`SELECT count(*) FROM curriculum_puzzles WHERE source_file = '${name}'`) > 0) console.log(`\n✓ ${name} déjà importé.`);
    else runTs(`Exercices vérifiés (${name})`, "scripts/seed-academy.ts", `--only=${name}`, "--no-stockfish");
  }

  console.log(
    `\nContenu installé : ${count("SELECT count(*) FROM curriculum_puzzles")} exercices sur ` +
      `${count("SELECT count(DISTINCT theme_id) FROM curriculum_puzzles")} thèmes, ` +
      `${count("SELECT count(*) FROM imported_opening_lines")} lignes d'ouverture.` +
      "\nSi l'application tourne déjà, redémarre-la pour qu'elle relise le catalogue.",
  );
}

main().catch((cause) => {
  console.error(`\n✗ ${cause instanceof Error ? cause.message : cause}`);
  process.exit(1);
});
