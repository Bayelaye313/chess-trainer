/**
 * La séance du jour, étape par étape : ce qui est frais d'abord, puis ce qu'il
 * faut retenir, l'objectif, et enfin les cartes d'erreurs.
 */
import { DEBRIEF_MOMENTS } from "./debrief";
import type { ObjectiveId } from "./objective";

/** Dans l'ordre de la séance ; aussi le nom de l'étape dans l'adresse (`/seance?etape=`). */
export const DAY_STEPS = ["debrief", "rappels", "objectif", "erreurs"] as const;
export type DayStepId = (typeof DAY_STEPS)[number];

/** Une série courte de l'exercice de l'objectif. `flag` se travaille en jouant une partie, hors séance. */
export const OBJECTIVE_SERIES: Record<Exclude<ObjectiveId, "flag">, number> = { big_error: 6, missed_chance: 5, chained: 3 };

export interface DayStep {
  id: DayStepId;
  /** Positions faites aujourd'hui, et celles qui restent. */
  done: number;
  left: number;
}

/** Ordre de grandeur, réflexion et correction comprises. */
const MINUTES: Record<Exclude<DayStepId, "objectif">, number> = { debrief: 1.5, rappels: 1, erreurs: 1.5 };
const OBJECTIVE_MINUTES: Record<ObjectiveId, number> = { big_error: 0.75, missed_chance: 0.75, chained: 2, flag: 0 };

export interface DayWork {
  /** Moments du débrief pas encore rejoués, et ceux rejoués aujourd'hui. */
  debrief: { done: number; left: number };
  /** Tous les rappels arrivés à échéance, et ceux faits aujourd'hui. */
  recalls: { done: number; due: number };
  /** L'objectif en cours, et les réponses données aujourd'hui à son exercice. */
  objective: { id: ObjectiveId; done: number } | null;
  cards: { done: number; total: number };
}

/** Seulement les étapes qui ont, ou ont eu aujourd'hui, quelque chose à faire. */
export function planDaySession({ debrief, recalls, objective, cards }: DayWork): DayStep[] {
  const series = objective && objective.id !== "flag" ? OBJECTIVE_SERIES[objective.id] : 0;
  const answered = Math.min(series, objective?.done ?? 0);
  // Une réponse hors temps ou non vérifiée n'est pas comptée : pour une seule, la série ne rouvre pas.
  const unanswered = series - answered;
  const steps: DayStep[] = [
    { id: "debrief", ...debrief },
    // Au plus une série par jour : les autres attendent demain.
    { id: "rappels", done: recalls.done, left: Math.min(recalls.due, Math.max(0, DEBRIEF_MOMENTS - recalls.done)) },
    { id: "objectif", done: answered, left: unanswered === 1 ? 0 : unanswered },
    { id: "erreurs", done: cards.done, left: Math.max(0, cards.total - cards.done) },
  ];
  return steps.filter(({ done, left }) => done + left > 0);
}

/** L'étape à faire après `current` ; une étape passée revient à la fin. `null` : tout le reste est fait. */
export function nextDayStep(steps: readonly DayStep[], current?: DayStepId): DayStep | null {
  const from = current === undefined ? -1 : DAY_STEPS.indexOf(current);
  const todo = steps.filter(({ id, left }) => left > 0 && id !== current);
  return todo.find(({ id }) => DAY_STEPS.indexOf(id) > from) ?? todo[0] ?? null;
}

export function estimateDayMinutes(steps: readonly DayStep[], objective: ObjectiveId | null): number {
  return Math.ceil(steps.reduce((sum, { id, left }) => sum + left * (id === "objectif" ? (objective ? OBJECTIVE_MINUTES[objective] : 0) : MINUTES[id]), 0));
}
