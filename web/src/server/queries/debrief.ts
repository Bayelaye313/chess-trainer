import "server-only";
/**
 * Le débrief de la dernière session. Chaque moment rejoué est un
 * `training_events` de type `debrief` : `entityId` = « partie:demi-coup »,
 * `score` selon `DEBRIEF_SCORE`. Seul le premier essai compte.
 */
import { and, asc, desc, eq, gte, inArray, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, puzzles, trainingEvents, userScope } from "@/server/db/user-scope";
import { computeDebrief, DEBRIEF_SCORE, type Debrief, type DebriefMoment, type DebriefOutcome } from "@/core/training/debrief";
import type { ObjectiveId } from "@/core/training/objective";
import { toSeries } from "@/core/training/warm-up-effect";
import { toSanLine } from "@/server/queries/opportunities";
import { submitPuzzleAnswer } from "@/server/queries/spaced-repetition";
import { isLostOnTime } from "@/server/queries/time-pressure";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Ensuite, les coups sont oubliés : la séance du jour prend le relais. */
const FRESH_MS = 2 * DAY_MS;

export interface PlayedMoment extends DebriefMoment {
  /** `null` : pas encore rejoué. */
  outcome: DebriefOutcome | null;
}

export interface SessionDebrief extends Debrief {
  /** Dernière partie de la session. */
  playedAt: Date;
  moments: PlayedMoment[];
}

const momentId = ({ gameId, ply }: { gameId: string; ply: number }) => `${gameId}:${ply}`;
const outcomeOf = (score: number | null) => (Object.keys(DEBRIEF_SCORE) as DebriefOutcome[]).find((outcome) => DEBRIEF_SCORE[outcome] === score) ?? null;

/** Les parties de la dernière session contre des humains et leurs coups ; `null` si elle est trop ancienne. */
async function loadSession(userId: string, now: Date) {
  const s = userScope(userId);
  const since = new Date(now.getTime() - FRESH_MS);
  const recent = await db
    .select({ id: games.id, playedAt: games.playedAt, opponentName: games.opponentName, playerColor: games.playerColor, result: games.result, termination: games.termination, timeControl: games.timeControl })
    .from(games)
    // Une journée de plus : une session commencée avant la limite reste entière.
    .where(s.where(games, and(ne(games.source, "local"), isNotNull(games.result), gte(games.playedAt, new Date(since.getTime() - DAY_MS)))))
    .orderBy(desc(games.playedAt));
  const session = toSeries(recent).at(-1);
  const last = session?.at(-1);
  if (!session || !last || last.playedAt < since) return null;

  const rows = await db
    .select()
    .from(moves)
    .where(s.where(moves, inArray(moves.gameId, session.map(({ id }) => id))))
    .orderBy(asc(moves.ply));
  const byGame = Map.groupBy(rows, ({ gameId }) => gameId);
  const played = session.map((game) => {
    const lost = (color: "w" | "b") => isLostOnTime({ result: game.result, termination: game.termination, playerColor: color });
    return {
      ...game,
      points: game.result === "1/2-1/2" ? 0.5 : Number(game.result === (game.playerColor === "w" ? "1-0" : "0-1")),
      lostOnTime: { player: lost(game.playerColor), opponent: lost(game.playerColor === "w" ? "b" : "w") },
      moves: byGame.get(game.id) ?? [],
    };
  });
  return { playedAt: last.playedAt, games: played };
}

type Session = NonNullable<Awaited<ReturnType<typeof loadSession>>>;

async function debriefOf(userId: string, { playedAt, games: played }: Session, objective: ObjectiveId | null): Promise<SessionDebrief> {
  const debrief = computeDebrief(played, objective);
  const answers = await db
    .select({ id: trainingEvents.entityId, score: trainingEvents.score })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "debrief"), inArray(trainingEvents.entityId, debrief.moments.map(momentId))));
  const scores = new Map(answers.map(({ id, score }) => [id, score]));
  return { playedAt, ...debrief, moments: debrief.moments.map((moment) => ({ ...moment, outcome: outcomeOf(scores.get(momentId(moment)) ?? null) })) };
}

/** La dernière session ; `null` si elle est trop ancienne. */
export async function getDebrief(userId: string, objective: ObjectiveId | null, now = new Date()): Promise<SessionDebrief | null> {
  const session = await loadSession(userId, now);
  return session && debriefOf(userId, session, objective);
}

export interface DebriefPosition extends PlayedMoment {
  id: string;
  playerColor: "w" | "b";
  /** Position avant le coup adverse, puis ce coup ; identique à `fen` au premier coup de la partie. */
  fenStart: string;
  previousUci: string | null;
  previousSan: string | null;
  fen: string;
  /** Le coup de la partie, et ce qui le punissait. */
  uci: string;
  replySan: string | null;
  bestUci: string;
  bestSan: string;
  /** Suite du moteur, meilleur coup compris. */
  line: string[];
}

/** Les moments à rejouer : ceux qui restent, ou tous s'ils sont déjà faits. */
export async function getDebriefPositions(userId: string, objective: ObjectiveId | null, now = new Date()): Promise<DebriefPosition[]> {
  const session = await loadSession(userId, now);
  if (!session) return [];
  const { moments } = await debriefOf(userId, session, objective);
  const left = moments.filter(({ outcome }) => outcome === null);
  return (left.length > 0 ? left : moments).flatMap((moment): DebriefPosition[] => {
    const game = session.games.find(({ id }) => id === moment.gameId)!;
    const at = (ply: number) => game.moves.find((move) => move.ply === ply);
    const move = at(moment.ply)!;
    const previous = at(moment.ply - 1);
    const line = toSanLine(move.fenBefore, move.bestPv.length > 0 ? move.bestPv : [move.bestUci!]);
    if (line.length === 0) return [];
    return [
      {
        ...moment,
        id: momentId(moment),
        playerColor: game.playerColor,
        fenStart: previous?.fenBefore ?? move.fenBefore,
        previousUci: previous?.uci ?? null,
        previousSan: previous?.san ?? null,
        fen: move.fenBefore,
        uci: move.uci,
        replySan: at(moment.ply + 1)?.bestSan ?? null,
        bestUci: move.bestUci!,
        bestSan: move.bestSan ?? line[0],
        line,
      },
    ];
  });
}

export interface DebriefAnswer {
  gameId: string;
  ply: number;
  outcome: DebriefOutcome;
  /** Coup du premier essai. */
  playedUci: string;
  /** Temps de réflexion, sans celui du moteur. */
  seconds: number;
}

const MAX_SECONDS = 600;
const GRADE = { found: "good", second: "hard", missed: "again" } as const;

/** Ignoré (renvoie `false`) si la position n'est pas à cet utilisateur, si elle a déjà été rejouée, ou si la réponse est invalide : tout vient du client. */
export async function recordDebriefAnswer(userId: string, { gameId, ply, outcome, playedUci, seconds }: DebriefAnswer, now = new Date()): Promise<boolean> {
  if (!Object.hasOwn(DEBRIEF_SCORE, outcome) || !Number.isFinite(seconds) || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(playedUci)) return false;
  const s = userScope(userId);
  const entityId = momentId({ gameId, ply });
  const [[position], [answered]] = await Promise.all([
    db
      .select({ id: moves.id })
      .from(moves)
      .where(s.where(moves, eq(moves.gameId, gameId), eq(moves.ply, ply), eq(moves.byPlayer, true)))
      .limit(1),
    db
      .select({ id: trainingEvents.id })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "debrief"), eq(trainingEvents.entityId, entityId)))
      .limit(1),
  ]);
  if (!position || answered) return false;

  const spent = Math.min(MAX_SECONDS, Math.max(0, seconds));
  await db.insert(trainingEvents).values(s.own({ id: crypto.randomUUID(), kind: "debrief" as const, entityId, sourceGameId: gameId, score: DEBRIEF_SCORE[outcome], seconds: spent, occurredAt: now }));
  // La même position en carte de révision : elle est faite pour aujourd'hui, et reviendra selon la réponse.
  const [card] = await db.select({ id: puzzles.id }).from(puzzles).where(s.where(puzzles, eq(puzzles.moveId, position.id))).limit(1);
  if (card) await submitPuzzleAnswer(userId, { puzzleId: card.id, grade: GRADE[outcome], playedUci, solvedMs: Math.round(spent * 1000) }, now);
  return true;
}
