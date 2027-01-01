import "server-only";

import { desc, isNotNull, ne } from "drizzle-orm";
import type { PlatformRating } from "@/core/chess/suggested-bot";
import { db } from "@/server/db";
import { games, userScope } from "@/server/db/user-scope";

const LEVEL_GAMES = 50;

/** Dernier classement dans la cadence la plus jouée récemment, et d'où il vient : chaque site a son échelle. */
export async function playerLevel(userId: string): Promise<PlatformRating | null> {
  const rows = await db
    .select({ source: games.source, timeControl: games.timeControl, rating: games.playerRating })
    .from(games)
    .where(userScope(userId).where(games, ne(games.source, "local"), isNotNull(games.playerRating)))
    .orderBy(desc(games.playedAt))
    .limit(LEVEL_GAMES);
  const groups = [...Map.groupBy(rows, ({ source, timeControl }) => `${source}:${timeControl}`).values()].sort((a, b) => b.length - a.length);
  const latest = groups[0]?.[0];
  if (!latest || latest.source === "local" || latest.rating === null) return null;
  return { source: latest.source, timeControl: latest.timeControl, rating: latest.rating };
}

export async function playerRating(userId: string): Promise<number | null> {
  return (await playerLevel(userId))?.rating ?? null;
}
