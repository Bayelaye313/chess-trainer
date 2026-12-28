import "server-only";
import { and, eq, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { db } from "@/server/db";
import { moves, type UserScope } from "@/server/db/user-scope";
import type { PlayedMove } from "@/core/training/error-session";
import { classifyMiddlegameError } from "@/core/training/middlegame-error";

export type PlayerError = Omit<PlayedMove, "occurredAt"> & { moveId: number };

/**
 * Coups du joueur, avec la nature précise des erreurs de milieu de partie. La
 * réfutation est déjà en base : c'est la meilleure suite calculée pour le coup
 * adverse qui suit.
 */
export async function loadPlayerMoves(s: UserScope, condition: SQL | undefined): Promise<PlayerError[]> {
  const reply = alias(moves, "reply");
  const rows = await db
    .select({
      moveId: moves.id,
      gameId: moves.gameId,
      quality: moves.quality,
      phase: moves.phase,
      mateMissed: moves.mateMissed,
      motifs: moves.motifs,
      fenBefore: moves.fenBefore,
      uci: moves.uci,
      side: moves.side,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      mateAfter: moves.mateAfter,
      bestPv: moves.bestPv,
      replyPv: reply.bestPv,
    })
    .from(moves)
    .leftJoin(reply, and(eq(reply.userId, moves.userId), eq(reply.gameId, moves.gameId), eq(reply.ply, sql`${moves.ply} + 1`)))
    .where(s.where(moves, eq(moves.byPlayer, true), condition));

  return rows.map(({ moveId, gameId, quality, phase, mateMissed, motifs, replyPv, ...move }) => ({
    moveId,
    gameId,
    quality,
    phase,
    mateMissed,
    motifs,
    detail:
      phase === "middlegame" && !mateMissed && motifs.length === 0 ? classifyMiddlegameError({ ...move, replyPv: replyPv ?? [] }) : undefined,
  }));
}
