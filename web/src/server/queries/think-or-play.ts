import "server-only";

/**
 * « Réfléchir ou jouer ? » : positions tirées des parties du joueur, juste
 * après un coup adverse. Chaque réponse est un `training_events` de type
 * `think_or_play` : `entityId` = « partie:demi-coup », `score` 1 ou 0.
 */
import { and, asc, eq, gte, isNotNull, lte, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import type { LastAnswer } from "@/core/training/opportunities";
import { bestChoice, drawThinkSession, FIRST_THINK_PLY, LAST_THINK_PLY, THINK_SECONDS, type ThinkCandidate } from "@/core/training/think-or-play";

export interface ThinkPosition extends ThinkCandidate {
  /** Demi-coup que le joueur doit jouer. */
  ply: number;
  playerColor: "w" | "b";
  opponentName: string | null;
  openingName: string | null;
  /** Position avant le coup adverse, puis ce coup. */
  fenStart: string;
  opponentUci: string;
  opponentSan: string;
  fen: string;
  bestUci: string;
  bestSan: string;
  /** Dans la partie. */
  playedSan: string;
}

/** Une série ; vide tant qu'il manque des positions calmes ou tendues. */
export async function drawThinkPositions(userId: string): Promise<ThinkPosition[]> {
  const s = userScope(userId);
  const [rows, answers] = await Promise.all([
    db
      .select({ move: moves, playerColor: games.playerColor, timeControl: games.timeControl, opponentName: games.opponentName, openingName: games.openingName })
      .from(moves)
      .innerJoin(games, eq(moves.gameId, games.id))
      .where(and(s.owns(moves, games), ne(games.source, "local"), gte(moves.ply, FIRST_THINK_PLY - 1), lte(moves.ply, LAST_THINK_PLY)))
      .orderBy(moves.gameId, moves.ply),
    db
      .select({ id: trainingEvents.entityId, score: trainingEvents.score, at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "think_or_play"), isNotNull(trainingEvents.score)))
      .orderBy(asc(trainingEvents.occurredAt)),
  ]);

  const positions = rows.flatMap(({ move: reply, playerColor, timeControl, opponentName, openingName }, index): ThinkPosition[] => {
    const opponent = rows[index - 1]?.move;
    if (!reply.byPlayer || !reply.bestUci || !opponent || opponent.byPlayer || opponent.gameId !== reply.gameId || opponent.ply !== reply.ply - 1) return [];
    const choice = bestChoice(opponent, reply, playerColor);
    if (!choice) return [];
    return [
      {
        id: `${reply.gameId}:${reply.ply}`,
        gameId: reply.gameId,
        ply: reply.ply,
        choice,
        playerColor,
        timeControl,
        opponentName,
        openingName,
        fenStart: opponent.fenBefore,
        opponentUci: opponent.uci,
        opponentSan: opponent.san,
        fen: reply.fenBefore,
        bestUci: reply.bestUci,
        bestSan: reply.bestSan ?? reply.bestUci,
        playedSan: reply.san,
        thinkSeconds: reply.thinkSeconds,
      },
    ];
  });
  // Le dernier essai sur une position l'emporte.
  return drawThinkSession(positions, new Map(answers.map(({ id, score, at }): [string, LastAnswer] => [id, { score: score!, at: at.getTime() }])));
}

export interface ThinkAnswer {
  gameId: string;
  ply: number;
  correct: boolean;
  seconds: number;
}

/** Ignoré (renvoie `false`) si la position n'est pas à cet utilisateur ou si la réponse est invalide : tout vient du client. */
export async function recordThinkAnswer(userId: string, { gameId, ply, correct, seconds }: ThinkAnswer): Promise<boolean> {
  if (typeof correct !== "boolean" || !Number.isFinite(seconds)) return false;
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
      kind: "think_or_play" as const,
      entityId: `${gameId}:${ply}`,
      sourceGameId: gameId,
      score: Number(correct),
      seconds: Math.min(THINK_SECONDS, Math.max(0, seconds)),
      occurredAt: new Date(),
    }),
  );
  return true;
}
