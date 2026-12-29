import "server-only";
import { and, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, trainingEvents, userScope } from "@/server/db/user-scope";
import { computeWarmUpEffect, type WarmUpEffect } from "@/core/training/warm-up-effect";

/** Débuts de série contre des humains, avec et sans échauffement. */
export async function getWarmUpEffect(userId: string): Promise<WarmUpEffect> {
  const s = userScope(userId);
  const [played, exercises] = await Promise.all([
    db
      .select({ playedAt: games.playedAt, playerColor: games.playerColor, result: games.result })
      .from(games)
      .where(s.where(games, and(ne(games.source, "local"), isNotNull(games.result)))),
    db
      .select({ at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "opportunity"))),
  ]);
  return computeWarmUpEffect(
    played.map(({ playedAt, playerColor, result }) => ({ playedAt, points: result === "1/2-1/2" ? 0.5 : Number(result === (playerColor === "w" ? "1-0" : "0-1")) })),
    exercises.map(({ at }) => at),
  );
}
