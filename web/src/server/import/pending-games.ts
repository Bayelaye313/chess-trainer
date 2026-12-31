import "server-only";
/**
 * Parties trouvées sur une plateforme, pas encore analysées. Gardées en mémoire
 * et jamais en base : aucune statistique ne peut les compter trop tôt. Après un
 * redémarrage du serveur, la synchronisation suivante les retrouve.
 */
import { MAX_SHOWN } from "@/core/sync/check-timing";
import type { ImportedGameInfo } from "./analyse-game";

export interface PendingGame extends Pick<ImportedGameInfo, "opponentName" | "opponentRating" | "playerColor" | "result"> {
  id: string;
  source: "chesscom" | "lichess";
  playedAt: Date;
  /** Part des coups déjà analysés, de 0 à 1 ; `null` tant que son tour n'est pas venu. */
  progress: number | null;
}

/** Survit au rechargement à chaud. */
const globalForPending = globalThis as unknown as { __chessTrainerPendingGames?: Map<string, PendingGame[]> };
const pending: Map<string, PendingGame[]> = (globalForPending.__chessTrainerPendingGames ??= new Map());

export function addPendingGames(userId: string, games: readonly PendingGame[]): void {
  if (games.length > 0) pending.set(userId, [...(pending.get(userId) ?? []), ...games]);
}

export function setPendingProgress(userId: string, id: string, progress: number): void {
  const game = pending.get(userId)?.find((candidate) => candidate.id === id);
  if (game) game.progress = progress;
}

export function removePendingGame(userId: string, id: string): void {
  const left = (pending.get(userId) ?? []).filter((game) => game.id !== id);
  if (left.length > 0) pending.set(userId, left);
  else pending.delete(userId);
}

export function clearPendingGames(userId: string): void {
  pending.delete(userId);
}

export interface PendingGames {
  waiting: number;
  /** Les premières à passer, les plus récentes d'abord. */
  games: PendingGame[];
}

export function listPendingGames(userId: string): PendingGames {
  const games = pending.get(userId) ?? [];
  return { waiting: games.length, games: games.slice(0, MAX_SHOWN) };
}
