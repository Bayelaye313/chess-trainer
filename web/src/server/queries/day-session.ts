import "server-only";
import { and, count, eq, gte, isNotNull } from "drizzle-orm";
import { estimateDayMinutes, planDaySession, type DayStep } from "@/core/training/day-session";
import type { ObjectiveId } from "@/core/training/objective";
import { startOfUtcDay } from "@/core/training/priority";
import { db } from "@/server/db";
import { trainingEvents, userScope } from "@/server/db/user-scope";
import { countDebriefDay, getDebrief, getDueRecalls } from "@/server/queries/debrief";
import { EXERCISE_EVENT, getObjective } from "@/server/queries/objective";
import { getErrorSessionOverview } from "@/server/queries/spaced-repetition";

async function countExercises(userId: string, id: ObjectiveId, now: Date): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, and(eq(trainingEvents.kind, EXERCISE_EVENT[id]), gte(trainingEvents.occurredAt, startOfUtcDay(now)), isNotNull(trainingEvents.sourceGameId))));
  return row.total;
}

export interface DaySession {
  steps: DayStep[];
  /** Durée estimée de ce qui reste. */
  minutesLeft: number;
  objective: Awaited<ReturnType<typeof getObjective>>;
  debrief: Awaited<ReturnType<typeof getDebrief>>;
  recalls: Awaited<ReturnType<typeof getDueRecalls>>;
  cards: Awaited<ReturnType<typeof getErrorSessionOverview>>;
}

/** Tout ce que contient la séance d'aujourd'hui, et où elle en est. Rien n'est mémorisé : chaque exercice laisse déjà sa trace. */
export async function getDaySession(userId: string, now = new Date()): Promise<DaySession> {
  const objective = await getObjective(userId, now);
  const id = objective.current?.id ?? null;
  const [cards, debrief, recalls, answered, exercises] = await Promise.all([
    getErrorSessionOverview(userId, now),
    getDebrief(userId, id, now),
    getDueRecalls(userId, now),
    countDebriefDay(userId, now),
    id ? countExercises(userId, id, now) : 0,
  ]);
  const steps = planDaySession({
    debrief: { done: answered.moments, left: debrief?.moments.filter(({ outcome }) => outcome === null).length ?? 0 },
    recalls: { done: answered.recalls, due: recalls.length },
    objective: id && { id, done: exercises },
    cards,
  });
  return { steps, minutesLeft: estimateDayMinutes(steps, id), objective, debrief, recalls, cards };
}
