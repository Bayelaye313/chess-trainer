import "server-only";

/**
 * « Décide vite » : longues réflexions d'ouverture tirées des parties du
 * joueur. Chaque réponse est un `training_events` de type `quick_decision` :
 * `entityId` = « partie:demi-coup », `score` selon `QUICK_SCORE`.
 */
import { and, asc, eq, isNotNull, lte, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import type { LastAnswer } from "@/core/training/opportunities";
import { drawQuickSession, isSlowDecision, QUICK_SECONDS, wasSound } from "@/core/training/quick-decision";

export interface QuickPosition {
  id: string;
  gameId: string;
  /** Demi-coup que le joueur doit jouer. */
  ply: number;
  playerColor: "w" | "b";
  opponentName: string | null;
  openingName: string | null;
  playedAt: Date;
  /** Position avant le coup adverse, puis ce coup. */
  fenStart: string;
  opponentUci: string;
  opponentSan: string;
  fen: string;
  bestUci: string;
  bestSan: string;
  /** Dans la partie : le coup, le temps pris, et s'il était correct. */
  playedSan: string;
  thinkSeconds: number;
  playedSound: boolean | null;
}

/** Dernier demi-coup utile : le 15e coup des Noirs. */
const LAST_PLY = 30;

async function loadSlowDecisions(userId: string): Promise<QuickPosition[]> {
  const rows = await db
    .select({ move: moves, playerColor: games.playerColor, timeControl: games.timeControl, opponentName: games.opponentName, openingName: games.openingName, playedAt: games.playedAt })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(userScope(userId).owns(moves, games), ne(games.source, "local"), lte(moves.ply, LAST_PLY)))
    .orderBy(moves.gameId, moves.ply);

  return rows.flatMap(({ move: reply, playerColor, timeControl, opponentName, openingName, playedAt }, index): QuickPosition[] => {
    const opponent = rows[index - 1]?.move;
    if (!reply.byPlayer || !reply.bestUci || !opponent || opponent.byPlayer || opponent.gameId !== reply.gameId || opponent.ply !== reply.ply - 1) return [];
    if (!isSlowDecision(opponent, reply, playerColor, timeControl)) return [];
    return [
      {
        id: `${reply.gameId}:${reply.ply}`,
        gameId: reply.gameId,
        ply: reply.ply,
        playerColor,
        opponentName,
        openingName,
        playedAt,
        fenStart: opponent.fenBefore,
        opponentUci: opponent.uci,
        opponentSan: opponent.san,
        fen: reply.fenBefore,
        bestUci: reply.bestUci,
        bestSan: reply.bestSan ?? reply.bestUci,
        playedSan: reply.san,
        thinkSeconds: reply.thinkSeconds!,
        playedSound: wasSound(reply, playerColor),
      },
    ];
  });
}

/** Une série ; vide si aucune longue réflexion n'est connue. */
export async function drawQuickDecisions(userId: string): Promise<QuickPosition[]> {
  const positions = await loadSlowDecisions(userId);
  const answers = await db
    .select({ id: trainingEvents.entityId, score: trainingEvents.score, at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "quick_decision"), isNotNull(trainingEvents.score)))
    .orderBy(asc(trainingEvents.occurredAt));
  // Le dernier essai sur une position l'emporte.
  return drawQuickSession(positions, new Map(answers.map(({ id, score, at }): [string, LastAnswer] => [id, { score: score!, at: at.getTime() }])));
}

export interface QuickAnswer {
  gameId: string;
  ply: number;
  sound: boolean;
  seconds: number;
}

/** Ignoré (renvoie `false`) si la position n'est pas à cet utilisateur ou si la réponse est invalide : tout vient du client. */
export async function recordQuickDecision(userId: string, { gameId, ply, sound, seconds }: QuickAnswer): Promise<boolean> {
  if (typeof sound !== "boolean" || !Number.isFinite(seconds)) return false;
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
      kind: "quick_decision" as const,
      entityId: `${gameId}:${ply}`,
      sourceGameId: gameId,
      score: Number(sound),
      seconds: Math.min(QUICK_SECONDS, Math.max(0, seconds)),
      occurredAt: new Date(),
    }),
  );
  return true;
}
