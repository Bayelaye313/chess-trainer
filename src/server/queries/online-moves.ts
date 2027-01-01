import "server-only";
import { cache } from "react";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";

/**
 * Tous les coups analysés des parties contre des humains, partie par partie et
 * dans l'ordre. Lus UNE fois par page affichée, puis oubliés : chaque calcul y
 * prend ce qui le concerne, sans rien modifier.
 */
export const loadOnlineMoves = cache(async (userId: string) =>
  db
    .select({
      gameId: moves.gameId,
      source: games.source,
      playedAt: games.playedAt,
      timeControl: games.timeControl,
      playerColor: games.playerColor,
      opponentName: games.opponentName,
      opponentRating: games.opponentRating,
      openingName: games.openingName,
      result: games.result,
      termination: games.termination,
      ply: moves.ply,
      side: moves.side,
      byPlayer: moves.byPlayer,
      uci: moves.uci,
      san: moves.san,
      fenBefore: moves.fenBefore,
      bestUci: moves.bestUci,
      bestSan: moves.bestSan,
      quality: moves.quality,
      phase: moves.phase,
      motifs: moves.motifs,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
      clockMs: moves.clockMs,
      thinkSeconds: moves.thinkSeconds,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(userScope(userId).owns(moves, games), ne(games.source, "local")))
    .orderBy(moves.gameId, moves.ply),
);

export type OnlineMove = Awaited<ReturnType<typeof loadOnlineMoves>>[number];

/** Ceux des parties dont le résultat est connu. */
export const loadFinishedMoves = async (userId: string): Promise<OnlineMove[]> => (await loadOnlineMoves(userId)).filter(({ result }) => result !== null);
