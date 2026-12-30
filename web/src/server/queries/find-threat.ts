import "server-only";

/**
 * « Que menace-t-il ? » : les coups calmes des adversaires du joueur, avec ou
 * sans menace. Chaque réponse est un `training_events` de type `threat` :
 * `entityId` = « partie:demi-coup à jouer », `score` selon `threatScore`.
 */
import { and, asc, eq, gte, isNotNull, ne } from "drizzle-orm";
import { isQuiet } from "@/core/analysis/fault-reason";
import { quietThreats } from "@/core/chess/quiet-threat";
import { CHAIN_FAULT } from "@/core/training/error-chains";
import { drawThreatSeries, FIRST_THREAT_PLY, isContested, THREAT_SCORES, type ThreatCandidate, type ThreatSeries } from "@/core/training/find-threat";
import type { LastAnswer } from "@/core/training/opportunities";
import { winLoss } from "@/core/training/quick-decision";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";

interface ThreatSource extends ThreatCandidate {
  /** Demi-coup à jouer. */
  ply: number;
  playerColor: "w" | "b";
  opponentName: string | null;
  /** Position avant le coup calme, puis ce coup. */
  fenStart: string;
  quietUci: string;
  quietSan: string;
  fen: string;
  /** Coup joué ensuite dans la partie. */
  playedSan: string;
}

export type ThreatPosition = ThreatSeries<ThreatSource>["positions"][number];

/** Une série ; vide sans menace connue. */
export async function drawThreats(userId: string): Promise<ThreatSeries<ThreatSource>> {
  const s = userScope(userId);
  const [rows, answers] = await Promise.all([
    db
      .select({
        gameId: moves.gameId,
        ply: moves.ply,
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
      })
      .from(moves)
      .innerJoin(games, eq(moves.gameId, games.id))
      .where(and(s.owns(moves, games), ne(games.source, "local"), gte(moves.ply, FIRST_THREAT_PLY - 1)))
      .orderBy(moves.gameId, moves.ply),
    db
      .select({ id: trainingEvents.entityId, score: trainingEvents.score, at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "threat"), isNotNull(trainingEvents.score)))
      .orderBy(asc(trainingEvents.occurredAt)),
  ]);

  const candidates = rows.flatMap((reply, index): ThreatSource[] => {
    const quiet = rows[index - 1];
    if (!reply.byPlayer || quiet?.gameId !== reply.gameId || quiet.ply !== reply.ply - 1 || !isQuiet(quiet.san) || !isContested(reply, reply.playerColor)) return [];
    const { gameId, ply, playerColor, opponentName, fenBefore: fen, san: playedSan } = reply;
    return [{ id: `${gameId}:${ply}`, gameId, ply, playerColor, opponentName, fenStart: quiet.fenBefore, quietUci: quiet.uci, quietSan: quiet.san, fen, playedSan, missed: (winLoss(reply, playerColor) ?? 0) >= CHAIN_FAULT }];
  });
  // Le dernier essai sur une position l'emporte.
  return drawThreatSeries(candidates, ({ fenStart, fen }) => quietThreats(fenStart, fen), new Map(answers.map(({ id, score, at }): [string, LastAnswer] => [id, { score: score!, at: at.getTime() }])));
}

export interface ThreatAnswer {
  gameId: string;
  ply: number;
  score: number;
  /** Temps de réflexion du joueur, sans celui du moteur. */
  seconds: number;
}

const MAX_SECONDS = 600;

/** Ignoré (renvoie `false`) si la position n'est pas à cet utilisateur ou si la réponse est invalide : tout vient du client. */
export async function recordThreatAnswer(userId: string, { gameId, ply, score, seconds }: ThreatAnswer): Promise<boolean> {
  if (!THREAT_SCORES.includes(score) || !Number.isFinite(seconds)) return false;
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
      kind: "threat" as const,
      entityId: `${gameId}:${ply}`,
      sourceGameId: gameId,
      score,
      seconds: Math.min(MAX_SECONDS, Math.max(0, seconds)),
      occurredAt: new Date(),
    }),
  );
  return true;
}
