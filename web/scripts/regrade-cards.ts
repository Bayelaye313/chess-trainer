import "server-only";

/**
 * Reprise ponctuelle des cartes notées à la main (voir `server/srs/regrade.ts`).
 * Montre ce qui changerait ; n'écrit qu'avec `--appliquer`. Sauvegarder la base
 * d'abord (`node scripts/backup-db.mjs`).
 *
 *   npx tsx --conditions=react-server scripts/regrade-cards.ts --avant=2026-12-31T00:00:00Z
 *   npx tsx --conditions=react-server scripts/regrade-cards.ts --avant=2026-12-31T00:00:00Z --appliquer
 *
 * `--avant` : le moment où l'appli s'est mise à noter elle-même.
 */
import { db } from "@/server/db";
import { users } from "@/server/db/schema";
import { regradeCards } from "@/server/srs/regrade";

const before = new Date(process.argv.find((arg) => arg.startsWith("--avant="))?.slice("--avant=".length) ?? "");
const apply = process.argv.includes("--appliquer");

async function main(): Promise<void> {
  if (Number.isNaN(before.getTime())) throw new Error("--avant attend une date, par exemple --avant=2026-12-31T00:00:00Z.");
  for (const [index, { id }] of (await db.select({ id: users.id }).from(users)).entries()) {
    const cards = await regradeCards(id, { before, apply });
    console.log(`Compte ${index + 1} : ${cards.length} carte(s) à corriger.`);
    for (const { puzzleId, from, to, dueBefore, dueAfter, isReplayable } of cards) {
      console.log(
        `  ${puzzleId.slice(0, 8)}  ${from.join(", ")} → ${to.join(", ")}  |  ${isReplayable ? `retour ${dueBefore.toISOString().slice(0, 16)} → ${dueAfter.toISOString().slice(0, 16)}` : "laissée telle quelle : historique incomplet"}`,
      );
    }
  }
  console.log(apply ? "Corrections enregistrées." : "Aperçu seulement : ajouter --appliquer pour enregistrer.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
