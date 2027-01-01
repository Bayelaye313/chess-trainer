import "server-only";

/**
 * « Le sprint » : les fins de partie du joueur, à tenir dix coups en trente
 * secondes. Chaque essai est un `training_events` de type `sprint` :
 * `entityId` = « partie:demi-coup de départ », `score` = 1 si l'avantage est
 * toujours là, 0 sinon.
 */
import { asc, eq, gte, isNotNull } from "drizzle-orm";
import { db } from "@/server/db";
import { moves, trainingEvents, userScope } from "@/server/db/user-scope";
import type { BotProfileId } from "@/core/chess/bot-profiles";
import { botLikeOpponent } from "@/core/chess/suggested-bot";
import { SPRINTS_PER_DAY } from "@/core/training/day-session";
import type { LastAnswer } from "@/core/training/opportunities";
import { startOfUtcDay } from "@/core/training/priority";
import { drawSprintSession, findSprintStart, SPRINT_MS, type SprintCandidate } from "@/core/training/sprint";
import { losesLatePoints } from "@/server/queries/late-points";
import { rememberFromGames } from "@/server/queries/memory";
import { loadFinishedMoves } from "@/server/queries/online-moves";

export interface SprintPosition extends SprintCandidate {
  /** Demi-coup à jouer en premier. */
  ply: number;
  playerColor: "w" | "b";
  opponentName: string | null;
  /** Le bot du niveau de l'adversaire d'origine. */
  opponentBot: BotProfileId;
  playedAt: Date;
  /** Position avant le dernier coup adverse, puis ce coup. */
  fenStart: string;
  previousSan: string;
  previousUci: string;
  fen: string;
  /** Le coup de la partie qui a laissé filer l'avantage, et le nombre de coups du joueur avant lui. */
  slip: { san: string; after: number } | null;
}

async function computeCandidates(userId: string): Promise<SprintPosition[]> {
  return [...Map.groupBy(await loadFinishedMoves(userId), ({ gameId }) => gameId).values()].flatMap((plies): SprintPosition[] => {
    const found = findSprintStart(plies);
    if (!found) return [];
    const { start, slip } = found;
    const previous = plies.find(({ ply }) => ply === start.ply - 1);
    if (!previous) return [];
    return [
      {
        id: `${start.gameId}:${start.ply}`,
        gameId: start.gameId,
        ply: start.ply,
        hasSlipped: slip !== null,
        playerColor: start.playerColor,
        opponentName: start.opponentName,
        opponentBot: botLikeOpponent(start),
        playedAt: start.playedAt,
        fenStart: previous.fenBefore,
        previousSan: previous.san,
        previousUci: previous.uci,
        fen: start.fenBefore,
        slip: slip && { san: slip.san, after: (slip.ply - start.ply) / 2 },
      },
    ];
  });
}

/** Une série ; vide sans fin de partie à tenir. */
export async function drawSprintPositions(userId: string, size?: number): Promise<SprintPosition[]> {
  const [candidates, answers] = await Promise.all([
    rememberFromGames(userId, computeCandidates),
    db
      .select({ id: trainingEvents.entityId, score: trainingEvents.score, at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "sprint"), isNotNull(trainingEvents.score)))
      .orderBy(asc(trainingEvents.occurredAt)),
  ]);
  // Le dernier essai sur une position l'emporte.
  return drawSprintSession(candidates, new Map(answers.map(({ id, score, at }): [string, LastAnswer] => [id, { score: score!, at: at.getTime() }])), undefined, size);
}

/** Les sprints de la séance d'aujourd'hui ; aucun si ses fins de partie ne lui coûtent pas de points. */
export async function getSessionSprints(userId: string, now = new Date()): Promise<{ doneAt: Date[]; left: number }> {
  if (!(await losesLatePoints(userId))) return { doneAt: [], left: 0 };
  const [candidates, done] = await Promise.all([
    rememberFromGames(userId, computeCandidates),
    db
      .select({ at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "sprint"), isNotNull(trainingEvents.score), gte(trainingEvents.occurredAt, startOfUtcDay(now)))),
  ]);
  return { doneAt: done.map(({ at }) => at), left: Math.max(0, Math.min(SPRINTS_PER_DAY, candidates.length) - done.length) };
}

export interface SprintAnswer {
  gameId: string;
  ply: number;
  isKept: boolean;
  /** Temps pris sur la pendule. */
  seconds: number;
}

/** Ignoré (renvoie `false`) si la position n'est pas à cet utilisateur ou si la réponse est invalide : tout vient du client. */
export async function recordSprintAnswer(userId: string, { gameId, ply, isKept, seconds }: SprintAnswer): Promise<boolean> {
  if (!Number.isInteger(ply) || typeof isKept !== "boolean" || !Number.isFinite(seconds)) return false;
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
      kind: "sprint" as const,
      entityId: `${gameId}:${ply}`,
      sourceGameId: gameId,
      score: isKept ? 1 : 0,
      seconds: Math.min(SPRINT_MS / 1000, Math.max(0, seconds)),
      occurredAt: new Date(),
    }),
  );
  return true;
}
