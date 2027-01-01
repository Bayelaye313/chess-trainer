import "server-only";
/** Les deux façons de garder un résultat en mémoire (`server/db/result-cache.ts`). Ne jamais modifier ce qu'elles renvoient. */
import { readDataVersion } from "@/server/db";
import { remember } from "@/server/db/result-cache";

const GAME_TABLES: ReadonlySet<string> = new Set(["games", "moves"]);

/** Refait dès que quoi que ce soit change dans le compte. */
export const rememberForAccount = <Result>(userId: string, compute: (userId: string) => Promise<Result>) => remember(readDataVersion(), userId, compute);

/** Refait seulement quand une partie change, pas après un exercice : `compute` ne doit lire QUE `games` et `moves`. */
export const rememberFromGames = <Result>(userId: string, compute: (userId: string) => Promise<Result>) => remember(readDataVersion(), userId, compute, { tables: GAME_TABLES });
