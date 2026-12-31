import "server-only";
import { and, asc, eq, gte, isNotNull } from "drizzle-orm";
import { db } from "@/server/db";
import { SETTING_KEYS } from "@/server/db/settings-keys";
import { settings, trainingEvents, userScope } from "@/server/db/user-scope";
import type { TrainingEventKind } from "@/server/db/schema/training";
import { chooseObjective, followObjective, nextObjectives, OBJECTIVES, type GameCosts, type ObjectiveId, type ObjectiveProgress, type Verdict } from "@/core/training/objective";
import { gameCosts } from "@/core/training/point-costs";
import { startOfUtcDay } from "@/core/training/priority";
import { formatTimeControl } from "@/lib/time-control";
import { rememberFromGames } from "@/server/queries/memory";
import { loadCostedGames } from "@/server/queries/point-costs";

/** Trace laissée par l'exercice de chaque objectif. */
export const EXERCISE_EVENT: Record<ObjectiveId, TrainingEventKind> = { big_error: "safe_move", missed_chance: "opportunity", chained: "limit_damage", flag: "game" };

export interface Objective extends ObjectiveProgress {
  workedToday: boolean;
}

/** Un verdict rendu. Dates ISO : il vit en JSON dans les réglages. */
export interface PastObjective extends Verdict {
  /** Premier exercice. */
  start: string;
  /** Jour où l'appli l'a annoncé. */
  at: string;
}

export interface ObjectiveState {
  /** `null` : trop peu de parties, ou rien à corriger. */
  id: ObjectiveId | null;
  /** Du plus récent au plus ancien. */
  past: PastObjective[];
}

/** Un verdict reste une nouvelle tant que le suivant n'est pas commencé, au plus ce nombre de jours. */
const NEWS_MS = 14 * 24 * 60 * 60 * 1000;

interface Held extends ObjectiveState {
  /** Premier affichage : les exercices faits avant ne comptent pas. */
  since: Date;
}

const isObjective = (id: unknown): id is ObjectiveId => OBJECTIVES.some((one) => one === id);

async function readHeld(userId: string): Promise<Held> {
  const [row] = await db.select({ value: settings.value }).from(settings).where(userScope(userId).where(settings, eq(settings.key, SETTING_KEYS.objective))).limit(1);
  const value = row?.value as { id?: unknown; since?: unknown; past?: unknown } | null | undefined;
  const since = new Date(String(value?.since));
  const isValid = isObjective(value?.id) && !Number.isNaN(since.getTime());
  return {
    id: isValid ? (value!.id as ObjectiveId) : null,
    since: isValid ? since : new Date(0),
    past: Array.isArray(value?.past) ? (value.past as PastObjective[]).filter((verdict) => isObjective(verdict?.id)) : [],
  };
}

async function save(userId: string, { id, since, past }: Held, now: Date): Promise<void> {
  const value = { id, since: since.toISOString(), past };
  await db
    .insert(settings)
    .values(userScope(userId).own({ key: SETTING_KEYS.objective, value, updatedAt: now }))
    .onConflictDoUpdate({ target: [settings.userId, settings.key], set: { value, updatedAt: now } });
}

/** `game` : seule une reprise garde sa partie d'origine. */
async function listExercises(userId: string, id: ObjectiveId, since: Date): Promise<Date[]> {
  const rows = await db
    .select({ at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, and(eq(trainingEvents.kind, EXERCISE_EVENT[id]), gte(trainingEvents.occurredAt, since), isNotNull(trainingEvents.sourceGameId), isNotNull(trainingEvents.score))))
    .orderBy(asc(trainingEvents.occurredAt));
  return rows.map(({ at }) => at);
}

async function computeGameCosts(userId: string): Promise<GameCosts[]> {
  return (await loadCostedGames(userId))
    .map((game) => ({ playedAt: game.playedAt, speed: formatTimeControl(game.timeControl).split(" ")[0], player: gameCosts(game, true), opponent: gameCosts(game, false) }))
    .sort((a, b) => a.playedAt.getTime() - b.playedAt.getTime());
}

/** Les points perdus dans chaque partie, de la plus ancienne à la plus récente. */
export const loadGameCosts = (userId: string) => rememberFromGames(userId, computeGameCosts);

/** L'objectif en cours et les précédents, sans rien recalculer. */
export async function getObjectiveState(userId: string): Promise<ObjectiveState> {
  const { id, past } = await readHeld(userId);
  return { id, past };
}

/**
 * Le seul défaut à travailler, et le verdict qui vient de tomber. L'objectif est
 * mémorisé dès qu'il est affiché, ne bouge plus une fois l'exercice commencé, et
 * laisse la place au suivant dès que les parties ont répondu.
 */
export async function getObjective(userId: string, now = new Date()): Promise<{ current: Objective | null; news: PastObjective | null }> {
  const [held, games] = await Promise.all([readHeld(userId), loadGameCosts(userId)]);

  let { past } = held;
  if (held.id) {
    const exercises = await listExercises(userId, held.id, held.since);
    if (exercises.length > 0) {
      const followed = followObjective(held.id, games, exercises);
      if (!("outcome" in followed)) return { current: { ...followed, workedToday: exercises.some((date) => date >= startOfUtcDay(now)) }, news: null };
      past = [{ ...followed, start: exercises[0].toISOString(), at: now.toISOString() }, ...past];
    }
  }

  // Après un verdict, le suivant se choisit sur le niveau actuel.
  const recent = past[0] ? games.filter(({ playedAt }) => playedAt > new Date(past[0].start)) : games;
  const id = chooseObjective(recent, past === held.past ? held.id : null, nextObjectives(past));
  if (id !== held.id || past !== held.past) {
    // Les dates des exercices sont à la seconde.
    await save(userId, { id, since: new Date(Math.floor(now.getTime() / 1000) * 1000), past }, now);
  }
  const news = past[0] && now.getTime() - new Date(past[0].at).getTime() < NEWS_MS ? past[0] : null;
  return { current: id && { ...(followObjective(id, recent, []) as ObjectiveProgress), workedToday: false }, news };
}
