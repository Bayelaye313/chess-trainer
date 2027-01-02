import { NextResponse } from "next/server";
import { isSyncRunning, runSync } from "@/server/import/run-sync";
import { listPendingGames } from "@/server/import/pending-games";
import { sessionUser } from "@/server/auth/session";
import { createRateLimiter } from "@/core/rate-limit";
import { getFreshDebrief } from "@/server/queries/debrief";
import { getObjectiveState } from "@/server/queries/objective";

/** Au plus 20 synchros par minute et par utilisateur : le client en demande 6 (`CHECK_EVERY_MS`), plus une à chaque retour sur l'onglet, et plusieurs onglets peuvent être ouverts. */
const globalForLimiter = globalThis as unknown as { __chessTrainerSyncLimiter?: ReturnType<typeof createRateLimiter> };
const limiter = (globalForLimiter.__chessTrainerSyncLimiter ??= createRateLimiter({ windowMs: 60_000, max: 20 }));

/** Où en est la synchro : les parties trouvées, en attente d'analyse. Ne lance rien. */
export async function GET() {
  const user = await sessionUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  return NextResponse.json({ running: isSyncRunning(user.id), ...listPendingGames(user.id) });
}

/**
 * Déclenche la synchronisation des plateformes liées DE L'UTILISATEUR CONNECTÉ
 * (`platform_links`, filtrées par `user_id`) : nouvelles parties → `analyseImportedGame` →
 * `persistImportedGame` → `extractPuzzlesFromGame`.
 *
 * POST plutôt que GET : la requête a un effet de bord (écritures en base,
 * appels sortants). Appelée par `useSyncNotifier` (sondage périodique côté
 * client) — voir `client/features/sync/use-sync-notifier.ts`.
 *
 * Pas de file d'attente/CRON séparée : l'appli tourne en process Node
 * persistant (`next dev`/`next start`), pas sur une plateforme serverless —
 * seule hypothèse qui permette une tâche de fond fire-and-forget comme celle-ci.
 */
export async function POST() {
  const user = await sessionUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });

  const allowed = limiter.hit(user.id);
  if (!allowed.ok) {
    return NextResponse.json(
      { error: "Trop de synchronisations rapprochées." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(allowed.retryAfterMs / 1000)) } },
    );
  }

  const summary = await runSync(user.id);

  // `null` = une synchro tournait déjà (autre onglet de ce compte, ou import
  // d'un autre compte sur le moteur partagé) : pas une erreur, rien à rapporter.
  if (!summary) {
    return NextResponse.json({ skipped: true, results: [], totalGamesImported: 0, totalPuzzlesCreated: 0 });
  }

  // Les parties sont déjà enregistrées : sans débrief, la notification reste simple.
  const debrief = summary.gameIds.length > 0 ? await getObjectiveState(user.id).then(({ id }) => getFreshDebrief(user.id, id, summary.gameIds)).catch(() => null) : null;
  return NextResponse.json({ skipped: false, ...summary, debrief });
}
