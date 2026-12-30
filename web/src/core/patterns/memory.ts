/**
 * La mémoire des patterns : quand revoir chacun. Rien n'est stocké à part les
 * résultats des exercices ; la force se recalcule en les relisant dans l'ordre.
 * Un rappel réussi espace le suivant, un rappel raté le ramène au lendemain.
 */
export interface PatternAttempt {
  patternId: string;
  puzzleId: string;
  /** 1 = réussi seul, 0,5 = avec un indice, 0 = raté. */
  score: number;
  at: Date;
}

export interface PatternMemory {
  /** 0 = pas encore appris ; ensuite le rang dans `INTERVALS`, à partir de 1. */
  stage: number;
  dueAt: Date | null;
}

/** Jours avant le prochain rappel, selon la force. */
export const INTERVALS = [1, 3, 7, 14, 30, 60] as const;
/** Exercices faits avant de considérer un pattern comme appris. */
export const LEARNED_AFTER = 5;
/** Exercices faits le même jour pour qu'un rappel compte. */
const MIN_RECALL = 2;
const PASS = 0.65;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** `attempts` : un seul pattern, du plus ancien au plus récent. */
export function patternMemory(attempts: readonly PatternAttempt[]): PatternMemory {
  let stage = 0;
  let dueAt: Date | null = null;
  let done = 0;
  for (const day of Map.groupBy(attempts, ({ at }) => startOfDay(at).getTime())) {
    const [time, list] = day;
    const date = new Date(time);
    if (stage === 0) {
      done += list.length;
      if (done < LEARNED_AFTER) continue;
      stage = 1;
    } else {
      // S'exercer en avance ne change pas le calendrier : la mémoire se mesure quand on a eu le temps d'oublier.
      if (date < dueAt! || list.length < MIN_RECALL) continue;
      const rate = list.reduce((sum, { score }) => sum + score, 0) / list.length;
      stage = rate >= PASS ? Math.min(stage + 1, INTERVALS.length) : 1;
    }
    dueAt = addDays(date, INTERVALS[stage - 1]);
  }
  return { stage, dueAt };
}

export const isDue = ({ dueAt }: PatternMemory, now: Date) => dueAt !== null && dueAt <= now;

export type PatternStrength = "nouveau" | "fragile" | "solide" | "ancre";
export const strengthOf = (stage: number): PatternStrength => (stage === 0 ? "nouveau" : stage <= 2 ? "fragile" : stage <= 4 ? "solide" : "ancre");
