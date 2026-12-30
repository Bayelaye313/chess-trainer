/** Choix des exercices d'un pattern, et des réponses de « Quel pattern ? ». */
import { PATTERNS } from "./catalog";
import type { StoredPuzzle } from "./types";

export const SERIES_LENGTH = 10;
export const RECALL_PER_PATTERN = 3;
export const RECALL_PATTERNS = 4;
const DEFAULT_RATING = 1000;
const MIN_TARGET = 700;

/**
 * Niveaux visés, du plus simple au plus dur : bien en dessous du joueur pour
 * graver l'image, puis jusqu'à son niveau. La série monte avec la mémoire.
 */
export function seriesTargets(rating: number | null, stage: number, count = SERIES_LENGTH): number[] {
  const base = (rating ?? DEFAULT_RATING) + stage * 40;
  const from = Math.max(MIN_TARGET, base - 600);
  const to = Math.max(from + 300, base + 200);
  return Array.from({ length: count }, (_, index) => Math.round(from + ((to - from) * index) / Math.max(1, count - 1)));
}

export const recallTargets = (rating: number | null, stage: number) => seriesTargets((rating ?? DEFAULT_RATING) - 50, stage, RECALL_PER_PATTERN + 1).slice(1);

/** `last` : dernier score par exercice déjà vu. Les ratés reviennent d'abord, puis du neuf, puis le plus ancien. */
export function pickPuzzles(puzzles: readonly StoredPuzzle[], targets: readonly number[], last: ReadonlyMap<string, number>, retries = 2): StoredPuzzle[] {
  const cost = (puzzle: StoredPuzzle, target: number) => Math.abs(puzzle.elo - target) + (last.has(puzzle.id) ? 1000 : 0);
  const missed = puzzles.filter(({ id }) => (last.get(id) ?? 1) < 1).slice(0, retries);
  const chosen = [...missed];
  // Les niveaux des exercices à refaire sont déjà couverts.
  const open = [...targets];
  for (const { elo } of missed) open.splice(open.indexOf(open.reduce((best, target) => (Math.abs(target - elo) < Math.abs(best - elo) ? target : best))), 1);
  for (const target of open) {
    const next = puzzles.filter((puzzle) => !chosen.includes(puzzle)).sort((a, b) => cost(a, target) - cost(b, target))[0];
    if (next) chosen.push(next);
  }
  return chosen.sort((a, b) => a.elo - b.elo);
}

/** Mélange les patterns sans jamais en montrer deux fois le même d'affilée tant que c'est possible. */
export function interleave<T>(groups: readonly (readonly T[])[]): T[] {
  const longest = Math.max(0, ...groups.map(({ length }) => length));
  return Array.from({ length: longest }, (_, round) => {
    const row = groups.flatMap((group) => group.slice(round, round + 1));
    return round % 2 === 0 ? row : [...row.slice(1), ...row.slice(0, 1)];
  }).flat();
}

const CHOICES = 4;

/** Le bon pattern et trois autres, de la même famille d'abord ; jamais un pattern lui aussi présent dans la position. */
export function patternChoices(patternId: string, puzzle: Pick<StoredPuzzle, "id" | "aussi">): string[] {
  const answer = PATTERNS.find(({ id }) => id === patternId)!;
  const seed = [...puzzle.id].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) >>> 0;
  const rank = (id: string) => [...(id + puzzle.id)].reduce((sum, letter) => (sum * 33 + letter.charCodeAt(0)) >>> 0, seed);
  const others = PATTERNS.filter(({ id }) => id !== patternId && !puzzle.aussi.includes(id))
    .sort((a, b) => Number(b.famille === answer.famille) - Number(a.famille === answer.famille) || rank(a.id) - rank(b.id))
    .slice(0, CHOICES - 1)
    .map(({ id }) => id);
  return [...others, patternId].sort((a, b) => rank(a) - rank(b));
}
