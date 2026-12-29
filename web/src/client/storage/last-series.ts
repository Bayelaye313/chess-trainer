import { scopedGet, scopedSet } from "./user-storage";

/**
 * Bilan de la dernière série d'un exercice, gardé le temps de l'onglet du
 * navigateur : ouvrir une partie depuis le bilan puis revenir le retrouve.
 */
const key = (exercise: string) => `chess-trainer:last-series:${exercise}`;

export function saveSeries<T>(exercise: string, results: readonly T[]): void {
  try {
    scopedSet("session", key(exercise), JSON.stringify(results));
  } catch {
    // Stockage indisponible : le bilan reste lisible, seul le retour le perd.
  }
}

export function loadSeries<T>(exercise: string): T[] | null {
  try {
    const parsed: unknown = JSON.parse(scopedGet("session", key(exercise)) ?? "null");
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as T[]) : null;
  } catch {
    return null;
  }
}
