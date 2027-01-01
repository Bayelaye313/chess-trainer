import "server-only";
import { and, eq, gte, isNotNull } from "drizzle-orm";
import { planDaySession, SESSION_LENGTHS, type DayPlan, type SessionLength } from "@/core/training/day-session";
import type { ObjectiveId } from "@/core/training/objective";
import { startOfUtcDay } from "@/core/training/priority";
import { db } from "@/server/db";
import { SETTING_KEYS } from "@/server/db/settings-keys";
import { settings, trainingEvents, userScope } from "@/server/db/user-scope";
import { listDebriefDay, getDebrief, getDueRecalls } from "@/server/queries/debrief";
import { EXERCISE_EVENT, getObjective } from "@/server/queries/objective";
import { getErrorSessionOverview } from "@/server/queries/spaced-repetition";
import { getSessionSprints } from "@/server/queries/sprint";
import { getReturningTrades } from "@/server/queries/trade-choice";
import { getReturningEndgame } from "@/server/queries/winning-endgames";

async function listExercises(userId: string, id: ObjectiveId, now: Date): Promise<Date[]> {
  const rows = await db
    .select({ at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, and(eq(trainingEvents.kind, EXERCISE_EVENT[id]), gte(trainingEvents.occurredAt, startOfUtcDay(now)), isNotNull(trainingEvents.sourceGameId))));
  return rows.map(({ at }) => at);
}

/** La dernière durée choisie, et depuis quand elle compte : elle repart à neuf chaque jour. */
async function readLength(userId: string, now: Date): Promise<{ minutes: SessionLength; since: Date }> {
  const [row] = await db.select({ value: settings.value }).from(settings).where(userScope(userId).where(settings, eq(settings.key, SETTING_KEYS.sessionLength))).limit(1);
  const value = row?.value as { minutes?: unknown; at?: unknown } | null | undefined;
  const today = startOfUtcDay(now);
  const at = new Date(String(value?.at));
  return { minutes: SESSION_LENGTHS.find((minutes) => minutes === value?.minutes) ?? null, since: at > today ? at : today };
}

/** Ignoré (renvoie `false`) si la durée n'existe pas : elle vient du client. */
export async function chooseSessionLength(userId: string, minutes: SessionLength, now = new Date()): Promise<boolean> {
  if (minutes !== null && !SESSION_LENGTHS.includes(minutes)) return false;
  // Les réponses sont datées à la seconde.
  const value = { minutes, at: new Date(Math.floor(now.getTime() / 1000) * 1000).toISOString() };
  await db
    .insert(settings)
    .values(userScope(userId).own({ key: SETTING_KEYS.sessionLength, value, updatedAt: now }))
    .onConflictDoUpdate({ target: [settings.userId, settings.key], set: { value, updatedAt: now } });
  return true;
}

export interface DaySession extends DayPlan {
  objective: Awaited<ReturnType<typeof getObjective>>;
  debrief: Awaited<ReturnType<typeof getDebrief>>;
  recalls: Awaited<ReturnType<typeof getDueRecalls>>;
  trades: Awaited<ReturnType<typeof getReturningTrades>>;
  endgame: Awaited<ReturnType<typeof getReturningEndgame>>;
  cards: Awaited<ReturnType<typeof getErrorSessionOverview>>;
}

/** Tout ce que contient la séance d'aujourd'hui, et où elle en est. Seule la durée choisie est mémorisée : chaque exercice laisse déjà sa trace. */
export async function getDaySession(userId: string, now = new Date()): Promise<DaySession> {
  const objective = await getObjective(userId, now);
  const id = objective.current?.id ?? null;
  const [cards, debrief, recalls, answered, exercises, sprints, trades, endgame, { minutes, since }] = await Promise.all([
    getErrorSessionOverview(userId, now),
    getDebrief(userId, id, now),
    getDueRecalls(userId, now),
    listDebriefDay(userId, now),
    id ? listExercises(userId, id, now) : [],
    getSessionSprints(userId, now),
    getReturningTrades(userId, now),
    getReturningEndgame(userId, now),
    readLength(userId, now),
  ]);
  const count = (dates: readonly Date[]) => ({ done: dates.length, recent: dates.filter((date) => date >= since).length });
  const plan = planDaySession(
    {
      debrief: { ...count(answered.moments), left: debrief ? [...debrief.moments, ...debrief.earlier].filter(({ outcome }) => outcome === null).length : 0 },
      recalls: { ...count(answered.recalls), due: recalls.length },
      objective: id && { id, ...count(exercises) },
      sprints: { ...count(sprints.doneAt), left: sprints.left },
      trades: { ...count(trades.flatMap(({ doneAt }) => doneAt ?? [])), left: trades.filter(({ doneAt }) => !doneAt).length },
      endgame: { ...count(endgame?.doneAt ? [endgame.doneAt] : []), left: endgame && !endgame.doneAt ? 1 : 0 },
      cards: { ...count(cards.doneAt), total: cards.total },
    },
    minutes,
  );
  return { ...plan, objective, debrief, recalls, trades, endgame, cards };
}
