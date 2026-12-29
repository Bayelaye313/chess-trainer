import "server-only";
import { and, asc, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { diagnose, measureGame, type Diagnosis } from "@/core/training/diagnosis";
import { openingLag } from "@/core/training/opening-time";
import { isLostOnTime } from "@/server/queries/time-pressure";

/** Le joueur contre ses adversaires humains, sur toutes ses parties terminées et analysées. */
export async function getDiagnosis(userId: string): Promise<Diagnosis> {
  const rows = await db
    .select({
      gameId: moves.gameId,
      timeControl: games.timeControl,
      playerColor: games.playerColor,
      result: games.result,
      termination: games.termination,
      ply: moves.ply,
      side: moves.side,
      byPlayer: moves.byPlayer,
      phase: moves.phase,
      quality: moves.quality,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
      motifs: moves.motifs,
      clockMs: moves.clockMs,
      thinkSeconds: moves.thinkSeconds,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(userScope(userId).owns(moves, games), ne(games.source, "local"), isNotNull(games.result)))
    .orderBy(asc(games.playedAt), asc(moves.gameId), asc(moves.ply));

  const played = [...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((plies) => {
    const [{ timeControl, playerColor, result, termination }] = plies;
    const opponentColor = playerColor === "w" ? ("b" as const) : ("w" as const);
    return {
      timeControl,
      playerColor,
      result,
      lostOnTime: { player: isLostOnTime({ result, termination, playerColor }), opponent: isLostOnTime({ result, termination, playerColor: opponentColor }) },
      moves: plies,
    };
  });
  const timed = Map.groupBy(played.filter((game) => openingLag(game) !== null), ({ timeControl }) => timeControl);
  const [main] = [...timed].toSorted(([, a], [, b]) => b.length - a.length);
  return diagnose(played.map((game) => measureGame(game, game.timeControl === main?.[0])));
}
