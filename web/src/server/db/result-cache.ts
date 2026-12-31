import "server-only";
/**
 * Résultats longs à calculer, gardés en mémoire tant que les données du compte
 * n'ont pas changé. Rien à vider à la main : `writeWatcher` voit passer chaque
 * requête de la base, et une écriture porte toujours l'identifiant de son
 * compte (`user-scope.enforcement.test.ts`). Une écriture venue d'un autre
 * programme (scripts) se voit au numéro de version de SQLite.
 *
 * Un résultat est partagé entre les visites : ne jamais le modifier.
 */
import type { Logger } from "drizzle-orm";
import { startOfUtcDay } from "@/core/training/priority";

type Compute<Result> = (userId: string) => Promise<Result>;

interface Kept {
  day: number;
  result: Promise<unknown>;
}

interface ResultCache {
  version: unknown;
  /** Par compte, puis par calcul ; le compte vu le plus récemment en dernier. */
  accounts: Map<string, Map<unknown, Kept>>;
}

const MAX_ACCOUNTS = 100;
/** Écrites à chaque visite. Un calcul gardé ne doit donc jamais les lire. */
const UNRELATED = new Set(["sessions", "user_presence", "user_daily_activity", "admin_audit", "training_recommendations"]);

/** Un seul exemplaire pour toute l'instance, quel que soit le module qui écrit. */
const globalForCache = globalThis as unknown as { __chessTrainerResults?: ResultCache };
const cache = (globalForCache.__chessTrainerResults ??= { version: null, accounts: new Map() });

/** À brancher sur la connexion : oublie les résultats qu'une écriture périme. */
export const writeWatcher: Logger = {
  logQuery(query, params) {
    if (cache.accounts.size === 0) return;
    const table = /\b(?:insert\s+(?:or\s+\w+\s+)?into|update|delete\s+from)\s+["`]?(\w+)/i.exec(query)?.[1];
    if (!table || UNRELATED.has(table)) return;
    // Contenu partagé entre les comptes.
    if (!query.includes("user_id")) return cache.accounts.clear();
    for (const userId of cache.accounts.keys()) if (params.includes(userId)) cache.accounts.delete(userId);
  },
};

/**
 * `compute(userId)`, ou son dernier résultat s'il vaut encore : mêmes données, même jour.
 * `version` : numéro de version de la base. `compute` doit être une fonction de module, qui sert de clé.
 */
export function remember<Result>(version: unknown, userId: string, compute: Compute<Result>, now = new Date()): Promise<Result> {
  if (version !== cache.version) {
    cache.accounts.clear();
    cache.version = version;
  }
  const day = startOfUtcDay(now).getTime();
  const account = cache.accounts.get(userId) ?? new Map<unknown, Kept>();
  cache.accounts.delete(userId);
  cache.accounts.set(userId, account);
  if (cache.accounts.size > MAX_ACCOUNTS) cache.accounts.delete(cache.accounts.keys().next().value!);

  const kept = account.get(compute);
  if (kept?.day === day) return kept.result as Promise<Result>;
  const result = compute(userId);
  const entry = { day, result };
  account.set(compute, entry);
  // Un échec n'est pas gardé.
  result.catch(() => {
    if (account.get(compute) === entry) account.delete(compute);
  });
  return result;
}
