import "server-only";

/** Les patterns que le joueur a laissés passer dans ses parties. */
import { setImmediate } from "node:timers/promises";
import { PATTERNS } from "@/core/patterns/catalog";
import { CHECKED_PATTERNS, patternsAtFirstMove } from "@/core/patterns/detect";
import { conceptsPlayed, PLAYED_CONCEPTS } from "@/core/programme/concept-detectors";
import type { OwnGameExample } from "@/core/programme/dto";
import { analysedVersion, conceptLine, foundPositions, MAX_EXAMPLES, missedChances, sortExamples, toExample, type MissedChance } from "./programme-examples";

interface MissedPattern {
  /** Parties où le bon coup jouait ce pattern, et où le joueur a joué autre chose. */
  games: number;
  examples: OwnGameExample[];
}

/** Un coup calme se rencontre partout : pour lui, comme pour les idées sans géométrie simple, le Programme est plus sûr. */
const PLAYED: readonly string[] = PLAYED_CONCEPTS;
const BY_CONCEPT = PATTERNS.filter(({ id, concept }) => concept && PLAYED.includes(concept) && (!CHECKED_PATTERNS.has(id) || id === "coup-tranquille"));

const CONCEPTS = [...new Set(BY_CONCEPT.map(({ concept }) => concept!))];

/** Un coup d'une partie ne change plus : seules les nouvelles erreurs sont relues. */
const known = new Map<string, string[]>();
const MAX_KNOWN = 20_000;

function patternsOf(row: MissedChance): string[] {
  const line = conceptLine(row);
  const key = JSON.stringify(line);
  let patterns = known.get(key);
  if (!patterns) {
    if (known.size >= MAX_KNOWN) known.clear();
    known.set(key, (patterns = readPatterns(line)));
  }
  return patterns;
}

function readPatterns(line: ReturnType<typeof conceptLine>): string[] {
  const concepts = conceptsPlayed(line, CONCEPTS);
  return [...patternsAtFirstMove(line).filter((id) => id !== "coup-tranquille"), ...BY_CONCEPT.filter(({ concept }) => concepts.includes(concept!)).map(({ id }) => id)];
}

const cache = new Map<string, { version: string; rows: Promise<Map<string, MissedChance[]>> }>();
const MAX_CACHED_USERS = 50;

/** Relire toutes les erreurs prend une seconde ou deux : gardé tant que les parties ne changent pas. */
async function missedRows(userId: string): Promise<Map<string, MissedChance[]>> {
  const version = await analysedVersion(userId);
  const cached = cache.get(userId);
  if (cached?.version === version) return cached.rows;
  if (cache.size >= MAX_CACHED_USERS) cache.clear();
  // La promesse est gardée, pas le résultat : deux pages ouvertes ensemble ne calculent qu'une fois.
  const rows = readMissed(userId);
  cache.set(userId, { version, rows });
  rows.catch(() => cache.delete(userId));
  return rows;
}

/** Le premier calcul dure des secondes : il laisse passer les autres requêtes. */
const MAX_BLOCK_MS = 50;

async function readMissed(userId: string) {
  const rows = new Map<string, MissedChance[]>();
  let pause = Date.now() + MAX_BLOCK_MS;
  for (const row of await missedChances(userId)) {
    for (const id of patternsOf(row)) rows.set(id, [...(rows.get(id) ?? []), row]);
    if (Date.now() < pause) continue;
    await setImmediate();
    pause = Date.now() + MAX_BLOCK_MS;
  }
  return rows;
}

export async function getMissedPatterns(userId: string): Promise<Map<string, MissedPattern>> {
  const [byPattern, found] = await Promise.all([missedRows(userId), foundPositions(userId)]);
  return new Map(
    [...byPattern].map(([id, rows]) => {
      const seen = new Set<string>();
      const onePerGame = sortExamples(rows, found).filter(({ gameId }) => !seen.has(gameId) && seen.add(gameId));
      return [id, { games: onePerGame.length, examples: onePerGame.slice(0, MAX_EXAMPLES).map(toExample) }];
    }),
  );
}
