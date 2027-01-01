import "server-only";
/**
 * Le débrief de la dernière session, et ce qui reste à rejouer des précédentes. Chaque moment rejoué est un
 * `training_events` de type `debrief` : `entityId` = « partie:demi-coup »,
 * `score` selon `DEBRIEF_SCORE`. Après le premier essai, seuls comptent ceux
 * d'un rappel arrivé à échéance (`nextRecall`).
 */
import { and, asc, desc, eq, gte, inArray, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, puzzles, reviews, trainingEvents, userScope } from "@/server/db/user-scope";
import { REASON_PLIES, replayLine, type ExchangeLead } from "@/core/analysis/fault-reason";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { computeDebrief, computeRetention, DEBRIEF_MOMENTS, DEBRIEF_SCORE, nextRecall, type Debrief, type DebriefAttempt, type DebriefMoment, type DebriefOutcome, type Retention } from "@/core/training/debrief";
import type { ObjectiveId } from "@/core/training/objective";
import { startOfUtcDay } from "@/core/training/priority";
import { toSeries } from "@/core/training/warm-up-effect";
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
  /** À rejouer aussi : des moments de sessions précédentes, encore frais. */
  earlier: PlayedMoment[];
}

const momentId = ({ gameId, ply }: { gameId: string; ply: number }) => `${gameId}:${ply}`;
const outcomeOf = (score: number | null) => (Object.keys(DEBRIEF_SCORE) as DebriefOutcome[]).find((outcome) => DEBRIEF_SCORE[outcome] === score) ?? null;

/** Les sessions encore fraîches contre des humains et leurs coups, la dernière d'abord. */
async function loadSessions(userId: string, now: Date) {
  const s = userScope(userId);
  const since = new Date(now.getTime() - FRESH_MS);
  const recent = await db
    .select({ id: games.id, playedAt: games.playedAt, opponentName: games.opponentName, playerColor: games.playerColor, result: games.result, termination: games.termination, timeControl: games.timeControl })
    .from(games)
    // Une journée de plus : une session commencée avant la limite reste entière.
    .where(s.where(games, and(ne(games.source, "local"), isNotNull(games.result), gte(games.playedAt, new Date(since.getTime() - DAY_MS)))))
    .orderBy(desc(games.playedAt));
  const sessions = toSeries(recent).filter((session) => session[session.length - 1].playedAt >= since).toReversed();
  if (sessions.length === 0) return [];

  const rows = await db
    .select()
    .from(moves)
    .where(s.where(moves, inArray(moves.gameId, sessions.flat().map(({ id }) => id))))
    .orderBy(asc(moves.ply));
  const byGame = Map.groupBy(rows, ({ gameId }) => gameId);
  const withMoves = (game: (typeof recent)[number]) => {
    const lost = (color: "w" | "b") => isLostOnTime({ result: game.result, termination: game.termination, playerColor: color });
    return {
      ...game,
      points: game.result === "1/2-1/2" ? 0.5 : Number(game.result === (game.playerColor === "w" ? "1-0" : "0-1")),
      lostOnTime: { player: lost(game.playerColor), opponent: lost(game.playerColor === "w" ? "b" : "w") },
      moves: byGame.get(game.id) ?? [],
    };
  };
  return sessions.map((session) => ({ playedAt: session[session.length - 1].playedAt, games: session.map(withMoves) }));
}

type Session = Awaited<ReturnType<typeof loadSessions>>[number];

async function debriefOf(userId: string, played: Session["games"], objective: ObjectiveId | null): Promise<Omit<Debrief, "moments"> & { moments: (PlayedMoment & { playedOn: Date | null })[] }> {
  const debrief = computeDebrief(played, objective);
  const answers = await db
    .select({ id: trainingEvents.entityId, score: trainingEvents.score, at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "debrief"), inArray(trainingEvents.entityId, debrief.moments.map(momentId))));
  const byId = new Map(answers.map((answer) => [answer.id, answer]));
  return {
    ...debrief,
    moments: debrief.moments.map((moment) => {
      const answer = byId.get(momentId(moment));
      return { ...moment, outcome: outcomeOf(answer?.score ?? null), playedOn: answer?.at ?? null };
    }),
  };
}

/**
 * Ce qui reste des sessions d'avant la dernière, la plus récente d'abord : une
 * partie de plus ne doit pas effacer les moments pas encore rejoués. Ils
 * complètent le débrief sans dépasser `DEBRIEF_MOMENTS`. Ceux rejoués
 * aujourd'hui gardent leur place : sinon un autre prendrait leur suite, et
 * l'étape de la séance ne finirait jamais.
 */
async function earlierMoments(userId: string, sessions: readonly Session[], objective: ObjectiveId | null, room: number, now: Date): Promise<PlayedMoment[]> {
  const all = (await Promise.all(sessions.map(({ games: played }) => debriefOf(userId, played, objective)))).flatMap(({ moments }) => moments);
  const today = startOfUtcDay(now);
  const doneToday = all.filter(({ playedOn }) => playedOn && playedOn >= today).length;
  return all.filter(({ outcome }) => outcome === null).slice(0, Math.max(0, room - doneToday));
}

async function sessionDebrief(userId: string, [last, ...before]: readonly Session[], objective: ObjectiveId | null, now: Date): Promise<SessionDebrief> {
  const debrief = await debriefOf(userId, last.games, objective);
  return { playedAt: last.playedAt, ...debrief, earlier: await earlierMoments(userId, before, objective, DEBRIEF_MOMENTS - debrief.moments.length, now) };
}

/** La dernière session, et ce qui reste des précédentes ; `null` si elle est trop ancienne. */
export async function getDebrief(userId: string, objective: ObjectiveId | null, now = new Date()): Promise<SessionDebrief | null> {
  const sessions = await loadSessions(userId, now);
  return sessions.length > 0 ? sessionDebrief(userId, sessions, objective, now) : null;
}

export interface DebriefPosition extends Pick<DebriefMoment, "gameId" | "opponentName" | "ply" | "san" | "before" | "after"> {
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
  /** Suites du moteur, en UCI : le meilleur coup compris, puis ce qui suit le coup de la partie (vide s'il a fini la partie). */
  bestLine: string[];
  refutation: string[];
  /** Les prises qui viennent de se jouer, s'il y en a. */
  lead: ExchangeLead | null;
}

export type MoveRow = typeof moves.$inferSelect;

const lineOf = (move: MoveRow | undefined) => (!move ? [] : move.bestPv.length > 0 ? move.bestPv : move.bestUci ? [move.bestUci] : []).slice(0, REASON_PLIES);

/** `null` : la correction n'est pas lisible. `played` : tous les coups de la partie. */
export function toPosition({ gameId, opponentName, ply, before, after }: Pick<DebriefMoment, "gameId" | "opponentName" | "ply" | "before" | "after">, playerColor: "w" | "b", played: readonly MoveRow[]): DebriefPosition | null {
  const at = (wanted: number) => played.find((move) => move.ply === wanted);
  const move = at(ply);
  if (!move?.bestUci) return null;
  const previous = at(ply - 1);
  const bestLine = lineOf(move);
  const [first] = replayLine(move.fenBefore, bestLine);
  if (!first) return null;
  const captures: MoveRow[] = [];
  for (let before = previous; before?.san.includes("x"); before = at(before.ply - 1)) captures.unshift(before);
  return {
    gameId,
    opponentName,
    ply,
    before,
    after,
    id: momentId({ gameId, ply }),
    playerColor,
    fenStart: previous?.fenBefore ?? move.fenBefore,
    previousUci: previous?.uci ?? null,
    previousSan: previous?.san ?? null,
    fen: move.fenBefore,
    uci: move.uci,
    san: move.san,
    replySan: at(ply + 1)?.bestSan ?? null,
    bestUci: move.bestUci,
    bestSan: move.bestSan ?? first.san,
    bestLine,
    refutation: lineOf(at(ply + 1)),
    lead: captures.length > 0 ? { fen: captures[0].fenBefore, moves: captures.map(({ uci }) => uci) } : null,
  };
}

export interface FreshDebrief {
  /** Le moment à rejouer en premier ; `null` : aucune vraie faute dans ces parties. */
  moment: Pick<DebriefMoment, "gameId" | "opponentName" | "ply" | "before" | "after"> | null;
}

/** Ce que les parties qui viennent d'être analysées donnent à rejouer ; `null` si l'une d'elles est trop ancienne ou pas analysée. */
export async function getFreshDebrief(userId: string, objective: ObjectiveId | null, gameIds: readonly string[], now = new Date()): Promise<FreshDebrief | null> {
  const fresh = (await loadSessions(userId, now)).flatMap(({ games: played }) => played).filter(({ id, moves: played }) => gameIds.includes(id) && played.length > 0);
  if (fresh.length === 0) return null;
  const moment = (await debriefOf(userId, fresh, objective)).moments.find(({ outcome }) => outcome === null);
  if (moment) return { moment: { gameId: moment.gameId, opponentName: moment.opponentName, ply: moment.ply, before: moment.before, after: moment.after } };
  return fresh.length === gameIds.length ? { moment: null } : null;
}

/** Les moments à rejouer : ceux qui restent, ou tous ceux de la dernière session s'ils sont déjà faits. Celui de `firstGameId` passe devant. */
export async function getDebriefPositions(userId: string, objective: ObjectiveId | null, now = new Date(), firstGameId?: string): Promise<DebriefPosition[]> {
  const sessions = await loadSessions(userId, now);
  if (sessions.length === 0) return [];
  const recent = sessions.flatMap(({ games: played }) => played);
  const { moments, earlier } = await sessionDebrief(userId, sessions, objective, now);
  // Calculé à part : une longue session ne garde que ses moments les plus coûteux.
  const first = firstGameId ? (await debriefOf(userId, recent.filter(({ id }) => id === firstGameId), objective)).moments.filter(({ outcome }) => outcome === null) : [];
  const left = [...first, ...[...moments, ...earlier].filter(({ gameId, outcome }) => outcome === null && gameId !== first[0]?.gameId)];
  return (left.length > 0 ? left : moments).flatMap((moment) => {
    const game = recent.find(({ id }) => id === moment.gameId)!;
    return toPosition(moment, game.playerColor, game.moves) ?? [];
  });
}

/** Tous les essais comptés, position par position, du plus ancien au plus récent. */
export async function loadDebriefAttempts(userId: string, entityId?: string): Promise<Map<string, DebriefAttempt[]>> {
  const rows = await db
    .select({ id: trainingEvents.entityId, score: trainingEvents.score, at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "debrief"), entityId ? eq(trainingEvents.entityId, entityId) : undefined))
    .orderBy(asc(trainingEvents.occurredAt));
  return new Map([...Map.groupBy(rows, ({ id }) => id)].map(([id, list]) => [id, list.map(({ score, at }) => ({ score: score ?? 0, at }))]));
}

/**
 * Les positions dont le rappel est arrivé, la plus en retard d'abord. Celles
 * qui ont une carte de révision déjà travaillée reviennent dans la séance du
 * jour : les poser ici aussi serait les demander deux fois.
 */
export async function getDueRecalls(userId: string, now = new Date()): Promise<DebriefPosition[]> {
  const due = new Map([...(await loadDebriefAttempts(userId))].flatMap(([id, attempts]) => {
    const at = nextRecall(attempts);
    return at && at <= now ? [[id, at] as const] : [];
  }));
  if (due.size === 0) return [];

  const s = userScope(userId);
  const gameIds = [...new Set([...due.keys()].map((id) => id.slice(0, id.lastIndexOf(":"))))];
  const [played, rows, cards] = await Promise.all([
    db.select({ id: games.id, opponentName: games.opponentName, playerColor: games.playerColor }).from(games).where(s.where(games, inArray(games.id, gameIds))),
    db.select().from(moves).where(s.where(moves, inArray(moves.gameId, gameIds))),
    db
      .select({ moveId: puzzles.moveId })
      .from(reviews)
      .innerJoin(puzzles, eq(reviews.puzzleId, puzzles.id))
      .where(and(s.owns(reviews, puzzles), inArray(puzzles.gameId, gameIds), ne(reviews.state, 0))),
  ]);
  const carded = new Set(cards.map(({ moveId }) => moveId));
  const byGame = Map.groupBy(rows, ({ gameId }) => gameId);
  return played
    .flatMap(({ id: gameId, opponentName, playerColor }) => {
      const all = byGame.get(gameId) ?? [];
      return all
        .filter((move) => move.byPlayer && due.has(momentId(move)) && !carded.has(move.id))
        .flatMap((move) => {
          const chances = (cp: number | null, mate: number | null) => winPercentFromWhitePov(cp, mate, playerColor === "w");
          return toPosition({ gameId, opponentName, ply: move.ply, before: chances(move.cpBefore, move.mateBefore), after: chances(move.cpAfter, move.mateAfter) }, playerColor, all) ?? [];
        });
    })
    .toSorted((a, b) => due.get(a.id)!.getTime() - due.get(b.id)!.getTime());
}

/** Quand des positions ont été rejouées aujourd'hui : au débrief (premier essai), ou à un rappel. */
export async function listDebriefDay(userId: string, now = new Date()): Promise<{ moments: Date[]; recalls: Date[] }> {
  const today = startOfUtcDay(now);
  const day: { moments: Date[]; recalls: Date[] } = { moments: [], recalls: [] };
  for (const attempts of (await loadDebriefAttempts(userId)).values()) {
    attempts.forEach(({ at }, index) => {
      if (at >= today && at <= now) day[index === 0 ? "moments" : "recalls"].push(at);
    });
  }
  return day;
}

/** Ce que deviennent, aux rappels, les positions ratées au débrief. */
export async function getRetention(userId: string): Promise<Retention> {
  return computeRetention([...(await loadDebriefAttempts(userId)).values()]);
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
/** Comme pour une carte (`core/puzzle/auto-grade.ts`) : seul le premier coup compte. */
const GRADE = { found: "good", second: "again", missed: "again" } as const;

/** Ignoré (renvoie `false`) si la position n'est pas à cet utilisateur, si elle a déjà été rejouée sans que son rappel soit arrivé, ou si la réponse est invalide : tout vient du client. */
export async function recordDebriefAnswer(userId: string, { gameId, ply, outcome, playedUci, seconds }: DebriefAnswer, now = new Date()): Promise<boolean> {
  if (!Object.hasOwn(DEBRIEF_SCORE, outcome) || !Number.isFinite(seconds) || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(playedUci)) return false;
  const s = userScope(userId);
  const entityId = momentId({ gameId, ply });
  const [[position], attempts] = await Promise.all([
    db
      .select({ id: moves.id })
      .from(moves)
      .where(s.where(moves, eq(moves.gameId, gameId), eq(moves.ply, ply), eq(moves.byPlayer, true)))
      .limit(1),
    loadDebriefAttempts(userId, entityId).then((all) => all.get(entityId) ?? []),
  ]);
  if (!position) return false;
  const due = nextRecall(attempts);
  if (attempts.length > 0 && (!due || due > now)) return false;

  const spent = Math.min(MAX_SECONDS, Math.max(0, seconds));
  await db.insert(trainingEvents).values(s.own({ id: crypto.randomUUID(), kind: "debrief" as const, entityId, sourceGameId: gameId, score: DEBRIEF_SCORE[outcome], seconds: spent, occurredAt: now }));
  // La même position en carte de révision : elle est faite pour aujourd'hui, et reviendra selon la réponse.
  const [card] = await db.select({ id: puzzles.id }).from(puzzles).where(s.where(puzzles, eq(puzzles.moveId, position.id))).limit(1);
  if (card) await submitPuzzleAnswer(userId, { puzzleId: card.id, grade: GRADE[outcome], playedUci, solvedMs: Math.round(spent * 1000) }, now);
  return true;
}
