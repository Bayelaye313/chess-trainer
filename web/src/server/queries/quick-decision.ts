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
import { computeOpeningTime, computeQuickExercise, openingLag, OPENING_PLIES, type OpeningTime, type QuickExercise } from "@/core/training/opening-time";
import { computeOpeningTimeProgress, type OpeningTimeProgress } from "@/core/training/opening-time-progress";
import { drawQuickSession, isSlowDecision, QUICK_SECONDS, wasSound, winLoss } from "@/core/training/quick-decision";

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

/** Les 15 premiers coups de chaque partie humaine, dans l'ordre. */
function loadOpenings(userId: string) {
  return db
    .select({ move: moves, playerColor: games.playerColor, timeControl: games.timeControl, opponentName: games.opponentName, openingName: games.openingName, playedAt: games.playedAt })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(userScope(userId).owns(moves, games), ne(games.source, "local"), lte(moves.ply, OPENING_PLIES)))
    .orderBy(moves.gameId, moves.ply);
}

type OpeningRow = Awaited<ReturnType<typeof loadOpenings>>[number];

function slowDecisions(rows: readonly OpeningRow[]): QuickPosition[] {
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

/** Du plus ancien au plus récent. */
async function loadAnswers(userId: string) {
  const rows = await db
    .select({ id: trainingEvents.entityId, score: trainingEvents.score, seconds: trainingEvents.seconds, at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "quick_decision"), isNotNull(trainingEvents.score)))
    .orderBy(asc(trainingEvents.occurredAt));
  return rows.map((row) => ({ ...row, score: row.score! }));
}

/** Une série ; vide si aucune longue réflexion n'est connue. */
export async function drawQuickDecisions(userId: string): Promise<QuickPosition[]> {
  const [rows, answers] = await Promise.all([loadOpenings(userId), loadAnswers(userId)]);
  // Le dernier essai sur une position l'emporte.
  return drawQuickSession(slowDecisions(rows), new Map(answers.map(({ id, score, at }): [string, LastAnswer] => [id, { score, at: at.getTime() }])));
}

export interface QuickReport {
  /** `null` : aucune réponse enregistrée. */
  exercise: QuickExercise | null;
  /** `null` : trop peu de parties avec une pendule. */
  time: OpeningTime | null;
}

export async function loadQuickReport(userId: string): Promise<QuickReport> {
  const [rows, answers] = await Promise.all([loadOpenings(userId), loadAnswers(userId)]);
  const played = [...Map.groupBy(rows, ({ move }) => move.gameId).values()].map((plies) => {
    const [{ timeControl, openingName, playerColor }] = plies;
    return { timeControl, openingName, playerColor, moves: plies.map(({ move }) => move) };
  });
  return {
    exercise: computeQuickExercise(answers, new Map(slowDecisions(rows).map(({ id, playedSound }) => [id, playedSound]))),
    time: computeOpeningTime(played),
  };
}

export interface OpeningTimeProgressReport {
  /** `null` : aucune partie avec une pendule. */
  progress: OpeningTimeProgress | null;
  /** Positions différentes travaillées à l'exercice. */
  answered: number;
}

/** Retard d'ouverture et valeur des coups, avant et depuis le premier exercice. */
export async function getOpeningTimeProgress(userId: string): Promise<OpeningTimeProgressReport> {
  const [rows, answers] = await Promise.all([loadOpenings(userId), loadAnswers(userId)]);
  const played = [...Map.groupBy(rows, ({ move }) => move.gameId).values()].flatMap((plies) => {
    const [{ playedAt, timeControl, playerColor }] = plies;
    const lag = openingLag({ moves: plies.map(({ move }) => move) });
    if (lag === null || timeControl === null) return [];
    const losses = plies.filter(({ move }) => move.byPlayer).map(({ move }) => winLoss(move, playerColor)).filter((loss) => loss !== null);
    return [{ playedAt, timeControl, lag, loss: losses.length > 0 ? losses.reduce((sum, loss) => sum + loss, 0) / losses.length : null }];
  });
  return { progress: computeOpeningTimeProgress(played, answers[0]?.at ?? null), answered: new Set(answers.map(({ id }) => id)).size };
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
