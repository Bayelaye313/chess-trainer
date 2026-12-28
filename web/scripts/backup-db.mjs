/**
 * Sauvegarde la base pendant que l'application tourne.
 *
 * Copier le fichier .db à la main perdrait les écritures encore dans le journal
 * WAL : on passe par l'API de sauvegarde de SQLite, puis on contrôle la copie.
 *
 *   node scripts/backup-db.mjs                      une sauvegarde
 *   node scripts/backup-db.mjs --toutes-les=24      une maintenant, puis toutes les 24 h
 *   node scripts/backup-db.mjs --garder=14          nombre de copies conservées (14 par défaut)
 *
 * Variables : DATABASE_PATH, BACKUP_DIR (défaut : backups).
 * Les copies contiennent des données personnelles : à garder privées.
 */
import Database from "better-sqlite3";
import { chmod, mkdir, readdir, rename, rm, stat } from "node:fs/promises";
import { join, resolve } from "node:path";

const DB_PATH = resolve(process.cwd(), process.env.DATABASE_PATH ?? "data/chess-trainer.db");
const DIR = resolve(process.cwd(), process.env.BACKUP_DIR ?? "backups");
const NAME = /^auto-\d{4}-\d{2}-\d{2}T\d{6}Z\.db$/;

function option(name, fallback) {
  const raw = process.argv.slice(2).find((arg) => arg.startsWith(`--${name}=`))?.split("=")[1];
  if (raw === undefined) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) throw new Error(`--${name} attend un entier positif.`);
  return value;
}

async function backup(keep) {
  await mkdir(DIR, { recursive: true });
  const stamp = new Date().toISOString().slice(0, 19).replace(/:/g, "");
  const target = join(DIR, `auto-${stamp}Z.db`);
  const partial = `${target}.partiel`;
  try {
    const source = new Database(DB_PATH, { readonly: true, fileMustExist: true });
    try {
      await source.backup(partial);
    } finally {
      source.close();
    }
    const copy = new Database(partial);
    try {
      // Un seul fichier autonome, sans -wal ni -shm à côté.
      copy.pragma("journal_mode = DELETE");
      const check = copy.pragma("integrity_check", { simple: true });
      if (check !== "ok") throw new Error(`copie corrompue : ${check}`);
    } finally {
      copy.close();
    }
    await chmod(partial, 0o600);
    await rename(partial, target);
  } catch (cause) {
    await rm(partial, { force: true });
    throw cause;
  }

  // Seules les copies créées par ce script sont supprimées, et seulement après une réussite.
  const old = (await readdir(DIR)).filter((name) => NAME.test(name)).sort().slice(0, -keep);
  for (const name of old) await rm(join(DIR, name));
  console.log(`[sauvegarde] ${target} (${((await stat(target)).size / 1e6).toFixed(1)} Mo), ${old.length} ancienne(s) supprimée(s)`);
}

const keep = option("garder", 14);
const everyHours = option("toutes-les", null);

if (everyHours === null) {
  await backup(keep);
} else {
  for (;;) {
    // Un échec ne doit pas arrêter les sauvegardes suivantes : nouvel essai dans 10 minutes.
    const ok = await backup(keep).then(
      () => true,
      (cause) => console.error(`[sauvegarde] ÉCHEC : ${cause.message}`),
    );
    await new Promise((done) => setTimeout(done, ok ? everyHours * 3_600_000 : 600_000));
  }
}
