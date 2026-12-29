import "server-only";
import { and, eq, exists, isNull, like } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { readMoveTimes } from "@/core/chess/move-times";

/**
 * Remplit le temps des coups des parties importées avant que l'appli ne le
 * lise : il est déjà dans leur PGN. Sans effet une fois fait.
 */
export async function fillMissingMoveTimes(userId: string): Promise<number> {
  const s = userScope(userId);
  const pending = await db
    .select({ id: games.id, pgn: games.pgn, timeControl: games.timeControl })
    .from(games)
    .where(
      s.where(
        games,
        like(games.pgn, "%[%clk%"),
        // Le premier coup suffit à reconnaître une partie jamais traitée.
        exists(db.select({ id: moves.id }).from(moves).where(s.where(moves, eq(moves.gameId, games.id), eq(moves.ply, 1), isNull(moves.clockMs)))),
      ),
    );

  let filled = 0;
  for (const game of pending) {
    const times = readMoveTimes(game.pgn ?? "", game.timeControl);
    if (times.length === 0) continue;
    db.transaction((tx) => {
      times.forEach((time, index) => {
        if (time) tx.update(moves).set(time).where(s.where(moves, and(eq(moves.gameId, game.id), eq(moves.ply, index + 1)))).run();
      });
    });
    filled += 1;
    // Laisse passer les autres requêtes entre deux parties.
    await new Promise((resolve) => setImmediate(resolve));
  }
  return filled;
}
