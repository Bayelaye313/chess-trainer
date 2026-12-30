import "server-only";
import { and, asc, eq, gte, isNotNull } from "drizzle-orm";
import { db } from "@/server/db";
import { SETTING_KEYS } from "@/server/db/settings-keys";
import { settings, trainingEvents, userScope } from "@/server/db/user-scope";
import type { TrainingEventKind } from "@/server/db/schema/training";
import { chooseObjective, measureObjective, OBJECTIVES, type ObjectiveId, type ObjectiveProgress } from "@/core/training/objective";
import { gameCosts } from "@/core/training/point-costs";
import { startOfUtcDay } from "@/core/training/priority";
import { loadCostedGames } from "@/server/queries/point-costs";

/** Trace laissée par l'exercice de chaque objectif. */
const EXERCISE_EVENT: Record<ObjectiveId, TrainingEventKind> = { big_error: "safe_move", missed_chance: "opportunity", chained: "limit_damage", flag: "game" };

export interface Objective extends ObjectiveProgress {
  workedToday: boolean;
}

interface Held {
  id: ObjectiveId;
  /** Premier affichage : les exercices faits avant ne comptent pas. */
  since: Date;
}

async function readHeld(userId: string): Promise<Held | null> {
  const [row] = await db.select({ value: settings.value }).from(settings).where(userScope(userId).where(settings, eq(settings.key, SETTING_KEYS.objective))).limit(1);
  const value = row?.value as { id?: unknown; since?: unknown } | null | undefined;
  const id = OBJECTIVES.find((one) => one === value?.id);
  const since = new Date(String(value?.since));
  return id && !Number.isNaN(since.getTime()) ? { id, since } : null;
}

async function hold(userId: string, id: ObjectiveId, now: Date): Promise<Held> {
  // Les dates des exercices sont à la seconde.
  const since = new Date(Math.floor(now.getTime() / 1000) * 1000);
  const value = { id, since: since.toISOString() };
  await db
    .insert(settings)
    .values(userScope(userId).own({ key: SETTING_KEYS.objective, value, updatedAt: now }))
    .onConflictDoUpdate({ target: [settings.userId, settings.key], set: { value, updatedAt: now } });
  return { id, since };
}

/** `game` : seule une reprise garde sa partie d'origine. */
async function listExercises(userId: string, { id, since }: Held): Promise<Date[]> {
  const rows = await db
    .select({ at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, and(eq(trainingEvents.kind, EXERCISE_EVENT[id]), gte(trainingEvents.occurredAt, since), isNotNull(trainingEvents.sourceGameId), isNotNull(trainingEvents.score))))
    .orderBy(asc(trainingEvents.occurredAt));
  return rows.map(({ at }) => at);
}

/** L'objectif affiché sur « Aujourd'hui » ; `null` s'il n'y en a pas encore eu. */
export async function getObjectiveId(userId: string): Promise<ObjectiveId | null> {
  return (await readHeld(userId))?.id ?? null;
}

/**
 * Le seul défaut à travailler. Il est mémorisé dès qu'il est affiché, et ne
 * bouge plus une fois l'exercice commencé.
 */
export async function getObjective(userId: string, now = new Date()): Promise<Objective | null> {
  const [held, games] = await Promise.all([readHeld(userId), loadCostedGames(userId)]);
  const costed = games.map((game) => ({ playedAt: game.playedAt, player: gameCosts(game, true), opponent: gameCosts(game, false) }));
  let current = held;
  let exercises = held ? await listExercises(userId, held) : [];
  if (exercises.length === 0) {
    const id = chooseObjective(costed, held?.id);
    if (!id) return null;
    if (id !== held?.id) {
      current = await hold(userId, id, now);
      exercises = [];
    }
  }
  if (!current) return null;
  return { ...measureObjective(current.id, costed, exercises), workedToday: exercises.some((date) => date >= startOfUtcDay(now)) };
}
