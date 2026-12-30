import "server-only";

/**
 * « Limite la casse » : les positions juste après une faute du joueur. Chaque
 * essai est un `training_events` de type `limit_damage` : `entityId` =
 * « partie:demi-coup à rejouer », `score` = part des trois coups tenus.
 */
import { and, asc, eq, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import { drawHoldSession, findHoldStarts, HOLD_MOVES, type HoldCandidate } from "@/core/training/limit-damage";
import type { LastAnswer } from "@/core/training/opportunities";

export interface HoldPosition extends HoldCandidate {
  /** Demi-coup à rejouer. */
  ply: number;
  playerColor: "w" | "b";
  opponentName: string | null;
  playedAt: Date;
  /** La faute, et ce qu'elle a coûté en points de chances de gain. */
  mistakeSan: string;
  mistakeUci: string;
  cost: number;
  /** Position après la faute, puis la réponse adverse. */
  fenStart: string;
  replySan: string;
  replyUci: string;
  fen: string;
  /** Coup joué ensuite dans la partie. */
  playedSan: string;
}

/** Une série ; vide sans faute connue. */
export async function drawHoldPositions(userId: string, size?: number): Promise<HoldPosition[]> {
  const s = userScope(userId);
  const [rows, answers] = await Promise.all([
    db
      .select({
        gameId: moves.gameId,
        ply: moves.ply,
        side: moves.side,
        byPlayer: moves.byPlayer,
        san: moves.san,
        uci: moves.uci,
        fenBefore: moves.fenBefore,
        cpBefore: moves.cpBefore,
        mateBefore: moves.mateBefore,
        cpAfter: moves.cpAfter,
        mateAfter: moves.mateAfter,
        playerColor: games.playerColor,
        opponentName: games.opponentName,
        playedAt: games.playedAt,
      })
      .from(moves)
      .innerJoin(games, eq(moves.gameId, games.id))
      .where(and(s.owns(moves, games), ne(games.source, "local"), isNotNull(games.result)))
      .orderBy(moves.gameId, moves.ply),
    db
      .select({ id: trainingEvents.entityId, score: trainingEvents.score, at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "limit_damage"), isNotNull(trainingEvents.score)))
      .orderBy(asc(trainingEvents.occurredAt)),
  ]);

  const candidates = [...Map.groupBy(rows, ({ gameId }) => gameId).values()].flatMap((plies) =>
    findHoldStarts(plies).map(({ mistake, reply, next, cost, isChained }): HoldPosition => ({
      id: `${next.gameId}:${next.ply}`,
      gameId: next.gameId,
      ply: next.ply,
      isChained,
      playerColor: next.playerColor,
      opponentName: next.opponentName,
      playedAt: next.playedAt,
      mistakeSan: mistake.san,
      mistakeUci: mistake.uci,
      cost: Math.round(cost),
      fenStart: reply.fenBefore,
      replySan: reply.san,
      replyUci: reply.uci,
      fen: next.fenBefore,
      playedSan: next.san,
    })),
  );
  // Le dernier essai sur une position l'emporte.
  return drawHoldSession(candidates, new Map(answers.map(({ id, score, at }): [string, LastAnswer] => [id, { score: score!, at: at.getTime() }])), undefined, size);
}

export interface HoldAnswer {
  gameId: string;
  ply: number;
  /** Coups tenus sans faute, de 0 à `HOLD_MOVES`. */
  held: number;
  /** Temps de réflexion du joueur, sans celui du moteur. */
  seconds: number;
}

const MAX_SECONDS = 600;

/** Ignoré (renvoie `false`) si la position n'est pas à cet utilisateur ou si la réponse est invalide : tout vient du client. */
export async function recordHoldAnswer(userId: string, { gameId, ply, held, seconds }: HoldAnswer): Promise<boolean> {
  if (!Number.isInteger(held) || held < 0 || held > HOLD_MOVES || !Number.isFinite(seconds)) return false;
  const s = userScope(userId);
  const [position] = await db
    .select({ id: moves.id })
    .from(moves)
    .where(s.where(moves, eq(moves.gameId, gameId), eq(moves.ply, ply), eq(moves.byPlayer, true)))
    .limit(1);
  if (!position) return false;
  await db.insert(trainingEvents).values(
    s.own({
      id: crypto.randomUUID(),
      kind: "limit_damage" as const,
      entityId: `${gameId}:${ply}`,
      sourceGameId: gameId,
      score: held / HOLD_MOVES,
      seconds: Math.min(MAX_SECONDS, Math.max(0, seconds)),
      occurredAt: new Date(),
    }),
  );
  return true;
}
