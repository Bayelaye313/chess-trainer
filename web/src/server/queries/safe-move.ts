import "server-only";

/**
 * « Ce coup est-il sûr ? » : coups joués par le joueur, sûrs ou punissables.
 * Chaque réponse est un `training_events` de type `safe_move` : `entityId` =
 * « partie:demi-coup », `score` selon `SAFE_SCORE`.
 */
import { and, asc, eq, gte, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import type { LastAnswer } from "@/core/training/opportunities";
import { drawSafeSession, findRefutation, FIRST_SAFE_PLY, judgeMove, SAFE_SCORE, SAFE_SECONDS, type SafeCandidate } from "@/core/training/safe-move";
import { rememberFromGames } from "@/server/queries/memory";

export interface SafePosition extends SafeCandidate {
  ply: number;
  playerColor: "w" | "b";
  opponentName: string | null;
  openingName: string | null;
  /** Coup adverse précédent, pour le surligner. */
  previousUci: string | null;
  fen: string;
  /** Coup proposé : celui de la partie. */
  uci: string;
  bestSan: string;
  /** Meilleure réponse adverse. */
  replyUci: string | null;
}

/** Tous les coups à juger. */
async function computeCandidates(userId: string): Promise<SafePosition[]> {
  const rows = await db
    .select({
      gameId: moves.gameId,
      ply: moves.ply,
      byPlayer: moves.byPlayer,
      phase: moves.phase,
      fenBefore: moves.fenBefore,
      uci: moves.uci,
      san: moves.san,
      bestUci: moves.bestUci,
      bestSan: moves.bestSan,
      bestPv: moves.bestPv,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
      playerColor: games.playerColor,
      opponentName: games.opponentName,
      openingName: games.openingName,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(userScope(userId).owns(moves, games), ne(games.source, "local"), gte(moves.ply, FIRST_SAFE_PLY - 1)))
    .orderBy(moves.gameId, moves.ply);

  return rows.flatMap((move, index): SafePosition[] => {
    if (!move.byPlayer) return [];
    const { gameId, ply, playerColor, phase, opponentName, openingName, fenBefore: fen, uci, san, mateAfter } = move;
    const verdict = judgeMove(move, playerColor);
    if (!verdict) return [];
    const previous = rows[index - 1];
    const base = {
      id: `${gameId}:${ply}`, gameId, ply, playerColor, phase, opponentName, openingName, fen, uci, san,
      previousUci: previous?.gameId === gameId ? previous.uci : null,
      bestSan: move.bestSan ?? move.bestUci ?? san,
    };
    if (verdict === "safe") return [{ ...base, refutation: null, replyUci: null }];

    const reply = rows[index + 1];
    if (reply?.gameId !== gameId || reply.ply !== ply + 1 || !reply.bestUci) return [];
    const isMated = mateAfter !== null && mateAfter > 0 === (playerColor === "b");
    const refutation = findRefutation(fen, uci, reply.bestPv.length > 0 ? reply.bestPv : [reply.bestUci], isMated);
    return refutation ? [{ ...base, refutation, replyUci: reply.bestUci }] : [];
  });
}

/** Une série ; vide si aucun piège ou aucun coup sûr n'est connu. */
export async function drawSafeMoves(userId: string, size?: number): Promise<SafePosition[]> {
  const [candidates, answers] = await Promise.all([
    rememberFromGames(userId, computeCandidates),
    db
      .select({ id: trainingEvents.entityId, score: trainingEvents.score, at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "safe_move"), isNotNull(trainingEvents.score)))
      .orderBy(asc(trainingEvents.occurredAt)),
  ]);
  // Le dernier essai sur une position l'emporte.
  return drawSafeSession(candidates, new Map(answers.map(({ id, score, at }): [string, LastAnswer] => [id, { score: score!, at: at.getTime() }])), undefined, size);
}

export interface SafeAnswer {
  gameId: string;
  ply: number;
  score: number;
  /** Temps pris pour juger le coup, sans la réponse adverse. */
  seconds: number;
}

const VALID_SCORES: ReadonlySet<number> = new Set(Object.values(SAFE_SCORE));

/** Ignoré (renvoie `false`) si la position n'est pas à cet utilisateur ou si la réponse est invalide : tout vient du client. */
export async function recordSafeAnswer(userId: string, { gameId, ply, score, seconds }: SafeAnswer): Promise<boolean> {
  if (!VALID_SCORES.has(score) || !Number.isFinite(seconds)) return false;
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
      kind: "safe_move" as const,
      entityId: `${gameId}:${ply}`,
      sourceGameId: gameId,
      score,
      seconds: Math.min(SAFE_SECONDS, Math.max(0, seconds)),
      occurredAt: new Date(),
    }),
  );
  return true;
}
