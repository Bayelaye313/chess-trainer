/**
 * Remplace la base par une sauvegarde. ARRÊTER l'application avant.
 *
 *   node scripts/restore-db.mjs backups/auto-2027-01-15T030000Z.db
 *
 * La base remplacée est gardée à côté, sous le nom `*.avant-restauration-<date>`.
 */
import Database from "better-sqlite3";
import { copyFile, rename, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const DB_PATH = resolve(process.cwd(), process.env.DATABASE_PATH ?? "data/chess-trainer.db");
const source = process.argv[2] && resolve(process.cwd(), process.argv[2]);

if (!source || !existsSync(source)) {
  console.error("Usage : node scripts/restore-db.mjs <sauvegarde.db>");
  process.exit(1);
}

const incoming = `${DB_PATH}.entrante`;
await copyFile(source, incoming);
/** Copie intacte, et bien une base de Chess Trainer ? */
function isValid(path) {
  const copy = new Database(path);
  try {
    if (copy.pragma("integrity_check", { simple: true }) !== "ok") return false;
    copy.pragma("journal_mode = DELETE");
    return copy.prepare("SELECT count(*) FROM sqlite_master WHERE name = 'users'").pluck().get() === 1;
  } catch {
    return false;
  } finally {
    copy.close();
  }
}
if (!isValid(incoming)) {
  await rm(incoming);
  console.error("Ce fichier n'est pas une sauvegarde valide : rien n'a été changé.");
  process.exit(1);
}

if (existsSync(DB_PATH)) {
  const current = new Database(DB_PATH);
  // Vide le journal dans le fichier principal. Échoue si l'application tourne encore.
  const mode = (() => {
    try {
      return current.pragma("journal_mode = DELETE", { simple: true });
    } catch {
      return "occupée";
    } finally {
      current.close();
    }
  })();
  if (mode !== "delete") {
    await rm(incoming);
    console.error("La base est utilisée : arrête l'application, puis relance. Rien n'a été changé.");
    process.exit(1);
  }
  const kept = `${DB_PATH}.avant-restauration-${new Date().toISOString().slice(0, 19).replace(/:/g, "")}`;
  await rename(DB_PATH, kept);
  console.log(`Ancienne base gardée : ${kept}`);
}
await rename(incoming, DB_PATH);
console.log(`Base restaurée depuis ${source}`);
