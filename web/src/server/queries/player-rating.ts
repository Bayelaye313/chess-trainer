import "server-only";

import { desc, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, userScope } from "@/server/db/user-scope";

const LEVEL_GAMES = 50;

/** Dernier classement dans la cadence la plus jouée récemment. */
export async function playerRating(userId: string): Promise<number | null> {
  const rows = await db
    .select({ source: games.source, timeControl: games.timeControl, rating: games.playerRating })
    .from(games)
    .where(userScope(userId).where(games, ne(games.source, "local"), isNotNull(games.playerRating)))
    .orderBy(desc(games.playedAt))
    .limit(LEVEL_GAMES);
  const groups = [...Map.groupBy(rows, ({ source, timeControl }) => `${source}:${timeControl}`).values()].sort((a, b) => b.length - a.length);
  return groups[0]?.[0].rating ?? null;
}
