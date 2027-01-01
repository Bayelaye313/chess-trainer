/** Ce qui est raté à l'entraînement revient dans la séance du jour : finales gagnantes et choix d'échange. */
import { startOfUtcDay } from "./priority";

/** Jours avant le retour : le lendemain, puis de moins en moins vite tant que la position résiste. */
const RETURN_DAYS = [1, 3, 7];
const DAY_MS = 24 * 60 * 60 * 1000;

export interface Attempt {
  id: string;
  isRight: boolean;
  at: Date;
}

export interface Returning {
  id: string;
  /** Première réponse d'aujourd'hui ; `null` tant qu'elle reste à refaire. */
  doneAt: Date | null;
}

/** Ce qui est à refaire aujourd'hui : le déjà refait en tête, puis ce qui attend depuis le plus longtemps. */
export function findReturning(attempts: readonly Attempt[], now: Date): Returning[] {
  const today = startOfUtcDay(now);
  const due = [...Map.groupBy(attempts, ({ id }) => id)].flatMap(([id, all]) => {
    const sorted = all.toSorted((a, b) => a.at.getTime() - b.at.getTime());
    const earlier = sorted.filter(({ at }) => at < today);
    const last = earlier.at(-1);
    if (!last || last.isRight) return [];
    const failedSince = earlier.slice(earlier.findLastIndex(({ isRight }) => isRight) + 1);
    const failedDays = new Set(failedSince.map(({ at }) => startOfUtcDay(at).getTime())).size;
    const dueAt = startOfUtcDay(last.at).getTime() + RETURN_DAYS[Math.min(failedDays, RETURN_DAYS.length) - 1] * DAY_MS;
    return dueAt <= today.getTime() ? [{ id, doneAt: sorted.find(({ at }) => at >= today)?.at ?? null, dueAt }] : [];
  });
  return due.toSorted((a, b) => Number(b.doneAt !== null) - Number(a.doneAt !== null) || a.dueAt - b.dueAt).map(({ id, doneAt }) => ({ id, doneAt }));
}
