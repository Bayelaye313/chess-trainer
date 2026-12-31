import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import type { PlatformLink } from "@/server/db/schema";
import { platformLinks, userScope } from "@/server/db/user-scope";
import { getNodeStockfishAnalyser, type NodeStockfishAnalyser } from "@/server/engine/node-stockfish-analyser";
import { startPuzzleAudit } from "./audit-puzzles";
import { startTradeCheck } from "./check-trades";
import { analyseImportedGame, readImportedGame } from "./analyse-game";
import { IMPORT_ANALYSIS_DEPTH } from "./constants";
import { fillMissingMoveTimes } from "./move-times";
import { addPendingGames, clearPendingGames, removePendingGame, setPendingProgress, type PendingGame } from "./pending-games";
import { gameAlreadyImported, persistImportedGame } from "./persist";
import { extractPuzzlesFromGame } from "@/server/queries/spaced-repetition";
import { fetchNewGamesSince, INITIAL_SYNC_MAX_GAMES, SYNC_MAX_GAMES } from "./sync-platforms";
import type { FetchedGame } from "./types";

export interface PlatformSyncResult {
  source: PlatformLink["source"];
  username: string;
  gamesImported: number;
  puzzlesCreated: number;
  /** Message si cette plateforme a échoué — les autres plateformes liées continuent malgré tout. */
  error?: string;
}

export interface SyncSummary {
  results: PlatformSyncResult[];
  totalGamesImported: number;
  totalPuzzlesCreated: number;
}

/**
 * Verrous anti-chevauchement en mémoire (serveur Node persistant) :
 *
 * - par utilisateur : jamais deux imports concurrents pour le même compte
 *   (plusieurs onglets sondent tous `/api/sync`) ;
 * - global : le moteur Stockfish serveur est une instance unique partagée,
 *   donc un seul import à la fois pour toute l'instance. Les autres
 *   utilisateurs réessaient au sondage suivant.
 *
 * Ils survivent au rechargement à chaud de Next en dev via `globalThis`, comme
 * `db/index.ts`.
 */
const globalForSync = globalThis as unknown as { __chessTrainerSyncingUsers?: Set<string>; __chessTrainerEngineBusy?: boolean; __chessTrainerTimesFilled?: Set<string> };
const syncingUsers = (globalForSync.__chessTrainerSyncingUsers ??= new Set<string>());
/** Comptes dont les vieilles parties ont déjà reçu leurs temps : une fois par démarrage suffit. */
const timesFilled = (globalForSync.__chessTrainerTimesFilled ??= new Set<string>());

export function isSyncRunning(userId?: string): boolean {
  return userId === undefined ? globalForSync.__chessTrainerEngineBusy === true : syncingUsers.has(userId);
}

async function syncOnePlatform(
  userId: string,
  link: PlatformLink,
  analyser: NodeStockfishAnalyser,
): Promise<PlatformSyncResult> {
  const s = userScope(userId);
  const result: PlatformSyncResult = {
    source: link.source,
    username: link.username,
    gamesImported: 0,
    puzzlesCreated: 0,
  };

  try {
    // Un compte tout juste lié (`lastSyncedAt` encore null) part avec un
    // historique plus généreux qu'un sondage régulier — voir la docstring de
    // `INITIAL_SYNC_MAX_GAMES`.
    const fetched = await fetchNewGamesSince(
      link.source,
      link.username,
      link.lastImportedPlayedAt,
      link.lastSyncedAt === null ? INITIAL_SYNC_MAX_GAMES : SYNC_MAX_GAMES,
    );

    let latestPlayedAt = link.lastImportedPlayedAt;

    // Filet de sécurité : `since` borne déjà le résultat aux parties neuves,
    // mais une partie déjà remontée par un sondage précédent ne doit pas être
    // ré-analysée pour autant — dédoublonnage exact par `externalId`.
    const fresh: FetchedGame[] = [];
    const waiting: PendingGame[] = [];
    for (const fetchedGame of fetched) {
      if (await gameAlreadyImported(userId, link.source, fetchedGame.externalId)) continue;
      const info = readImportedGame(fetchedGame.pgn, link.username)?.info;
      if (!info) continue;
      const { opponentName, opponentRating, playerColor, result, playedAt } = info;
      fresh.push(fetchedGame);
      waiting.push({ id: fetchedGame.externalId, source: link.source, opponentName, opponentRating, playerColor, result, playedAt, progress: null });
    }
    // Montrées tout de suite, avant l'analyse.
    addPendingGames(userId, waiting);
    if (fresh.length > 0) await analyser.newGame();

    for (const fetchedGame of fresh) {
      const analysed = await analyseImportedGame(
        analyser,
        fetchedGame.pgn,
        fetchedGame.externalId,
        link.username,
        IMPORT_ANALYSIS_DEPTH,
        (share) => setPendingProgress(userId, fetchedGame.externalId, share),
      );
      if (!analysed) continue;

      const persisted = await persistImportedGame(userId, link.source, analysed);
      result.gamesImported += 1;
      if (!latestPlayedAt || analysed.playedAt > latestPlayedAt) {
        latestPlayedAt = analysed.playedAt;
      }

      // Une partie détectée en tâche de fond doit alimenter les decks sans
      // action supplémentaire de l'utilisateur.
      const extraction = await extractPuzzlesFromGame(userId, persisted.gameId);
      result.puzzlesCreated += extraction.created;
      removePendingGame(userId, fetchedGame.externalId);

      // Vide les tables de hachage entre deux parties : chacune repart neuve.
      await analyser.newGame();
    }

    await db
      .update(platformLinks)
      .set({ lastSyncedAt: new Date(), lastImportedPlayedAt: latestPlayedAt })
      .where(s.where(platformLinks, eq(platformLinks.source, link.source)));
  } catch (cause) {
    result.error = cause instanceof Error ? cause.message : String(cause);
    // La date de dernière tentative avance quand même : une plateforme en
    // panne ne doit pas être re-sondée en boucle serrée par le client.
    await db
      .update(platformLinks)
      .set({ lastSyncedAt: new Date() })
      .where(s.where(platformLinks, eq(platformLinks.source, link.source)));
  }

  return result;
}

/**
 * Synchronise les plateformes liées DE CET UTILISATEUR : nouvelles parties →
 * analyse → persistance → puzzles, pour chacune. `null` si une synchro tourne
 * déjà pour lui ou pour l'instance (voir `isSyncRunning`). Le prochain sondage
 * réessaiera.
 */
export async function runSync(userId: string): Promise<SyncSummary | null> {
  const s = userScope(userId);
  if (syncingUsers.has(userId) || globalForSync.__chessTrainerEngineBusy) return null;
  syncingUsers.add(userId);
  globalForSync.__chessTrainerEngineBusy = true;

  try {
    const links = await db.select().from(platformLinks).where(s.owns(platformLinks));
    if (links.length === 0) {
      return { results: [], totalGamesImported: 0, totalPuzzlesCreated: 0 };
    }

    if (!timesFilled.has(userId)) {
      await fillMissingMoveTimes(userId);
      timesFilled.add(userId);
    }

    // Instance partagée, jamais recréée — voir node-stockfish-analyser.ts.
    const analyser = getNodeStockfishAnalyser();

    const results: PlatformSyncResult[] = [];
    for (const link of links) {
      results.push(await syncOnePlatform(userId, link, analyser));
    }
    // À chaque synchro, même sans partie nouvelle : reprend un contrôle interrompu.
    startPuzzleAudit(userId);
    startTradeCheck(userId);

    return {
      results,
      totalGamesImported: results.reduce((sum, r) => sum + r.gamesImported, 0),
      totalPuzzlesCreated: results.reduce((sum, r) => sum + r.puzzlesCreated, 0),
    };
  } finally {
    clearPendingGames(userId);
    syncingUsers.delete(userId);
    globalForSync.__chessTrainerEngineBusy = false;
  }
}
