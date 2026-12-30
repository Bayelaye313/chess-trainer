import "server-only";

/**
 * Programme 1000 Heures — lecture et écriture de la progression.
 *
 * Le contenu vient du JSON vérifié (`server/programme/content.ts`), les choix
 * adaptatifs du domaine pur (`core/programme/adaptive.ts`, `session-plan.ts`).
 * Ici, seulement la persistance et l'assemblage.
 */
import { asc, desc, eq, isNotNull, ne } from "drizzle-orm";
import {
  advanceCursor,
  isFullSuccess,
  isPhaseFinalWeek,
  nextRatingOffset,
  PHASE_PASS,
  phaseReview,
  PROGRAMME_START,
  retentionPassed as retentionGate,
  rollingSuccessRate,
  type SessionSummary,
} from "@/core/programme/adaptive";
import {
  RETRY_KEY,
  type CoachDemo,
  type LessonNode,
  type NeededLesson,
  type ProgrammeOverview,
  type ProgrammeSessionOutcome,
  type ProgrammeSessionPayload,
  type RecordProgrammeResultInput,
  type SessionPuzzle,
} from "@/core/programme/dto";
import { dayStreak, lessonFor, phaseForRating, pickPlayOut, starsOf } from "@/core/programme/guidance";
import { getCoachBrief } from "@/core/programme/coach-briefs";
import { showsConcept } from "@/core/programme/concept-detectors";
import { getMetaphor } from "@/core/programme/metaphors";
import { DAYS_PER_WEEK, PHASES, phaseOfWeek } from "@/core/programme/phases";
import { planSession, RETRY_COUNT, toRetry, type PastAttempt } from "@/core/programme/session-plan";
import { dayKey, parseDayKey, type ProgrammeDay, type ProgrammePuzzle } from "@/core/programme/types";
import { db } from "@/server/db";
import { games, programmePuzzleResults, programmeSessions, programmeState, userScope } from "@/server/db/user-scope";
import { ALL_DAYS, findDay } from "@/server/programme/content";
import { findOwnGameExamples, getMissedConcepts } from "./programme-examples";

const isReviewDay = (jour: number) => jour === DAYS_PER_WEEK;
const titleOf = (day: ProgrammeDay) => (isReviewDay(day.jour) ? "Révision" : getCoachBrief(day.metaphore_id).titre);
const RETRY_BRIEF = {
  titre: "À refaire",
  idee: "Un exercice raté qu'on reprend plus tard vaut plus que dix exercices neufs.",
  question: "Qu'est-ce qui m'avait échappé la première fois ?",
  reflexe: "Ce que tu as raté hier est ce que tu dois revoir aujourd'hui.",
};
/** Leçons conseillées affichées, et nombre de parties à partir duquel une idée manquée n'est plus un hasard. */
const MAX_NEEDS = 3;
const MIN_MISSED_GAMES = 3;
const LEVEL_GAMES = 50;

async function ensureState(userId: string) {
  const s = userScope(userId);
  const [row] = await db.select().from(programmeState).where(s.owns(programmeState)).limit(1);
  if (row) return row;
  const now = new Date();
  const fresh = { semaine: PROGRAMME_START.semaine, jour: PROGRAMME_START.jour, repetition: 0, ratingOffset: 0, startedAt: now, updatedAt: now };
  await db.insert(programmeState).values(s.own(fresh));
  return s.own(fresh);
}

async function completedSummaries(userId: string): Promise<SessionSummary[]> {
  const rows = await db
    .select({ dayKey: programmeSessions.dayKey, attempted: programmeSessions.attempted, succeeded: programmeSessions.succeeded })
    .from(programmeSessions)
    // Refaire ses exercices ratés ne règle pas la difficulté des nouveaux.
    .where(userScope(userId).where(programmeSessions, eq(programmeSessions.status, "completed"), ne(programmeSessions.dayKey, RETRY_KEY)))
    .orderBy(asc(programmeSessions.completedAt));
  return rows;
}

async function pastAttempts(userId: string): Promise<PastAttempt[]> {
  const rows = await db
    .select({ puzzleId: programmePuzzleResults.puzzleId, sourceDayKey: programmePuzzleResults.sourceDayKey, skeletonOk: programmePuzzleResults.skeletonOk, solved: programmePuzzleResults.solved })
    .from(programmePuzzleResults)
    .where(userScope(userId).owns(programmePuzzleResults))
    .orderBy(asc(programmePuzzleResults.occurredAt));
  return rows.map((r) => ({ puzzleId: r.puzzleId, sourceDayKey: r.sourceDayKey, success: isFullSuccess(r) }));
}

/** Dernier classement dans la cadence la plus jouée récemment. */
async function playerRating(userId: string): Promise<number | null> {
  const rows = await db
    .select({ source: games.source, timeControl: games.timeControl, rating: games.playerRating })
    .from(games)
    .where(userScope(userId).where(games, ne(games.source, "local"), isNotNull(games.playerRating)))
    .orderBy(desc(games.playedAt))
    .limit(LEVEL_GAMES);
  const groups = [...Map.groupBy(rows, ({ source, timeControl }) => `${source}:${timeControl}`).values()].sort((a, b) => b.length - a.length);
  return groups[0]?.[0].rating ?? null;
}

const planOf = (puzzles: readonly SessionPuzzle[]) => {
  const plan: Record<string, string[]> = {};
  for (const p of puzzles) (plan[p.role] ??= []).push(`${p.puzzle.puzzle_id}@${p.sourceDayKey}`);
  return plan;
};

function puzzlesOf(plan: Record<string, string[]>): SessionPuzzle[] {
  const index = puzzleIndex();
  return Object.entries(plan).flatMap(([role, entries]) =>
    entries.flatMap((entry) => {
      const [puzzleId, sourceDayKey] = entry.split("@");
      const puzzle = index.get(puzzleId);
      return puzzle ? [{ role: role as SessionPuzzle["role"], sourceDayKey, puzzle }] : [];
    }),
  );
}

export async function getProgrammeOverview(userId: string): Promise<ProgrammeOverview> {
  const state = await ensureState(userId);
  const phase = phaseOfWeek(state.semaine);
  const today = findDay(state.semaine, state.jour);
  const [summaries, sessions, attempts, rating, missed] = await Promise.all([
    completedSummaries(userId),
    db.select().from(programmeSessions).where(userScope(userId).owns(programmeSessions)).orderBy(asc(programmeSessions.startedAt)),
    pastAttempts(userId),
    playerRating(userId),
    getMissedConcepts(userId),
  ]);
  const completed = sessions.filter((s) => s.status === "completed");
  const stars = new Map<string, LessonNode["stars"]>();
  for (const s of completed) stars.set(s.dayKey, Math.max(stars.get(s.dayKey) ?? 0, starsOf(s)) as LessonNode["stars"]);
  const nodeOf = (day: ProgrammeDay): LessonNode => {
    const key = dayKey(day.semaine, day.jour);
    return { key, semaine: day.semaine, jour: day.jour, titre: titleOf(day), isReview: isReviewDay(day.jour), stars: stars.get(key) ?? 0 };
  };
  const level = rating === null ? null : { rating, phaseIndex: phaseForRating(rating).index };

  const doneKeys = new Set(sessions.filter((s) => s.status === "completed" && s.repetition === state.repetition).map((s) => s.dayKey));
  const inProgress = sessions.findLast((s) => s.status === "in_progress" && s.dayKey === dayKey(state.semaine, state.jour) && s.repetition === state.repetition);

  const learned = new Set<string>();
  for (const s of completed.filter((x) => !isReviewDay(x.jour))) {
    const day = findDay(s.semaine, s.jour);
    if (day) learned.add(day.metaphore_id);
  }

  const needs = missed.flatMap(({ id, games: count }): NeededLesson[] => {
    if (count < MIN_MISSED_GAMES || learned.has(id)) return [];
    const day = lessonFor(ALL_DAYS, id, rating ?? phase.eloDebut, new Set(stars.keys()));
    return day ? [{ ...nodeOf(day), brief: getCoachBrief(id), games: count }] : [];
  });
  const planned = !today ? [] : inProgress ? puzzlesOf(inProgress.plan) : planSession(ALL_DAYS, today, state.ratingOffset, attempts);
  const demo = today ? pickDemo(today, planned)?.puzzle : null;

  return {
    semaine: state.semaine,
    jour: state.jour,
    repetition: state.repetition,
    phaseTitre: phase.titre,
    phaseId: phase.id,
    contentMissing: today === null,
    today: today ? { isReview: isReviewDay(today.jour), brief: getCoachBrief(today.metaphore_id) } : null,
    stats: {
      rollingSuccess: rollingSuccessRate(summaries),
      completedSessions: summaries.length,
      streak: dayStreak(completed.flatMap((s) => (s.completedAt ? [s.completedAt] : [])), new Date()),
    },
    preview: demo ? { fen: demo.fen, line: demo.solution_uci } : null,
    level,
    needs: needs.slice(0, MAX_NEEDS),
    retryCount: retryPuzzles(attempts).length,
    week: ALL_DAYS.filter((d) => d.semaine === state.semaine).map((d) => ({ ...nodeOf(d), done: doneKeys.has(dayKey(d.semaine, d.jour)) })),
    library: [...learned].map((id) => ({ id, brief: getCoachBrief(id) })),
    inProgressSessionId: inProgress?.id ?? null,
    openKeys: [...new Set(sessions.filter((s) => s.status === "in_progress").map((s) => s.dayKey))],
    phases: PHASES.map((p) => ({
      index: p.index,
      titre: p.titre,
      eloDebut: p.eloDebut,
      eloFin: p.eloFin,
      semaineDebut: p.semaineDebut,
      semaineFin: p.semaineFin,
      joursGeneres: ALL_DAYS.filter((d) => d.semaine >= p.semaineDebut && d.semaine <= p.semaineFin).length,
      status: p.index < phase.index ? "derriere" : p.index === phase.index ? "en_cours" : "plus_loin",
      lessons: ALL_DAYS.filter((d) => d.semaine >= p.semaineDebut && d.semaine <= p.semaineFin).map(nodeOf),
    })),
  };
}

/** Continuer le parcours à une étape choisie : première leçon pas encore faite. */
export async function chooseProgrammePhase(userId: string, phaseIndex: number): Promise<void> {
  const phase = PHASES.find((p) => p.index === phaseIndex);
  if (!phase) throw new Error("Étape inconnue");
  await ensureState(userId);
  const s = userScope(userId);
  const done = new Set((await completedSummaries(userId)).map((session) => session.dayKey));
  const days = ALL_DAYS.filter((d) => d.semaine >= phase.semaineDebut && d.semaine <= phase.semaineFin);
  const { semaine, jour } = days.find((d) => !done.has(dayKey(d.semaine, d.jour))) ?? days[0];
  // La difficulté réglée sur une autre étape ne vaut plus rien ici.
  await db.update(programmeState).set({ semaine, jour, repetition: 0, ratingOffset: 0, updatedAt: new Date() }).where(s.owns(programmeState));
}

let indexCache: Map<string, ProgrammePuzzle> | null = null;
function puzzleIndex(): Map<string, ProgrammePuzzle> {
  if (indexCache) return indexCache;
  const index = new Map<string, ProgrammePuzzle>();
  for (const d of ALL_DAYS) for (const p of [...d.puzzles, ...(d.reserve ?? [])]) index.set(p.puzzle_id, p);
  return (indexCache = index);
}

/** Les exercices ratés encore disponibles dans le contenu. */
function retryPuzzles(attempts: readonly PastAttempt[]): SessionPuzzle[] {
  const index = puzzleIndex();
  return toRetry(attempts).flatMap(({ puzzleId, sourceDayKey }) => {
    const puzzle = index.get(puzzleId);
    return puzzle ? [{ role: "entrelace" as const, sourceDayKey, puzzle }] : [];
  });
}

const conceptLine = ({ fen, solution_uci, coup_installation }: ProgrammePuzzle) => ({
  fen,
  line: solution_uci,
  previous: coup_installation && { fenBefore: coup_installation.fen_avant, uci: coup_installation.uci },
});

/** La plus facile des positions du jour qui montre le concept, hors exercices de la séance ; à défaut, la plus facile. */
function pickDemo(day: ProgrammeDay, served: readonly SessionPuzzle[]): CoachDemo | null {
  const taken = new Set([...served.map(({ puzzle }) => puzzle.puzzle_id), day.exercice_blindfold?.puzzle_id]);
  const pool = [...(day.reserve ?? []), ...day.puzzles].filter(({ puzzle_id }) => !taken.has(puzzle_id)).sort((a, b) => a.rating_lichess - b.rating_lichess);
  const match = pool.find((puzzle) => showsConcept(day.metaphore_id, conceptLine(puzzle)));
  const puzzle = match ?? pool[0];
  return puzzle ? { puzzle, onTopic: match !== undefined } : null;
}

/**
 * Démarre une séance, ou reprend celle déjà ouverte (mêmes puzzles) : la leçon
 * du jour par défaut, n'importe quelle leçon par sa clé, ou `RETRY_KEY`.
 */
export async function startOrResumeSession(userId: string, requested?: string): Promise<ProgrammeSessionPayload | null> {
  const s = userScope(userId);
  const state = await ensureState(userId);
  const key = requested ?? dayKey(state.semaine, state.jour);
  const isRetry = key === RETRY_KEY;
  const target = parseDayKey(key);
  const day = target && findDay(target.semaine, target.jour);
  if (!day && !isRetry) return null;
  const repetition = target?.semaine === state.semaine ? state.repetition : 0;

  const [open] = await db
    .select()
    .from(programmeSessions)
    .where(s.where(programmeSessions, eq(programmeSessions.dayKey, key), eq(programmeSessions.repetition, repetition), eq(programmeSessions.status, "in_progress")))
    .orderBy(desc(programmeSessions.startedAt))
    .limit(1);

  let sessionId: string;
  let puzzles: SessionPuzzle[];
  if (open) {
    sessionId = open.id;
    puzzles = puzzlesOf(open.plan);
  } else {
    const attempts = await pastAttempts(userId);
    puzzles = day ? planSession(ALL_DAYS, day, state.ratingOffset, attempts) : retryPuzzles(attempts).slice(0, RETRY_COUNT);
    if (puzzles.length === 0) return null;
    sessionId = crypto.randomUUID();
    await db.insert(programmeSessions).values(s.own({
      id: sessionId,
      dayKey: key,
      semaine: day?.semaine ?? 0,
      jour: day?.jour ?? 0,
      repetition,
      ratingOffset: state.ratingOffset,
      plan: planOf(puzzles),
      status: "in_progress" as const,
      startedAt: new Date(),
    }));
  }

  const done = await db
    .select({ puzzleId: programmePuzzleResults.puzzleId, role: programmePuzzleResults.role, skeletonOk: programmePuzzleResults.skeletonOk, solved: programmePuzzleResults.solved })
    .from(programmePuzzleResults)
    .where(s.where(programmePuzzleResults, eq(programmePuzzleResults.sessionId, sessionId)));

  if (!day) {
    return {
      kind: "retry", sessionId, dayKey: key, semaine: state.semaine, jour: state.jour, repetition, phaseId: phaseOfWeek(state.semaine).id,
      brief: RETRY_BRIEF, cours: null, demo: null, ownGames: [], recall: [], puzzles, playOut: null, blindfold: null, done,
    };
  }
  const isReview = isReviewDay(day.jour);
  return {
    kind: isReview ? "review" : "lesson",
    sessionId,
    dayKey: key,
    semaine: day.semaine,
    jour: day.jour,
    repetition,
    phaseId: day.phase,
    brief: getCoachBrief(day.metaphore_id),
    cours: { metaphor: getMetaphor(day.metaphore_id), texte: day.cours_palais_memoire.texte },
    demo: isReview ? null : pickDemo(day, puzzles),
    ownGames: isReview ? [] : await findOwnGameExamples(userId, day.metaphore_id),
    recall: isReview ? (day.cours_palais_memoire.rappels ?? []).map((id) => ({ id, brief: getCoachBrief(id) })) : [],
    puzzles,
    playOut: isReview ? null : pickPlayOut(puzzles.filter(({ role }) => role === "puzzle").map(({ puzzle }) => puzzle)),
    blindfold: day.exercice_blindfold,
    done,
  };
}

async function ownedSession(sessionId: string, userId: string) {
  const s = userScope(userId);
  const [session] = await db
    .select()
    .from(programmeSessions)
    .where(s.where(programmeSessions, eq(programmeSessions.id, sessionId)))
    .limit(1);
  if (!session) throw new Error("Séance introuvable");
  return session;
}

export async function recordProgrammeResult(userId: string, input: RecordProgrammeResultInput): Promise<void> {
  const s = userScope(userId);
  const session = await ownedSession(input.sessionId, userId);
  if (session.status !== "in_progress") throw new Error("Séance déjà terminée");
  // Un puzzle = un résultat par séance : un double envoi (double clic) ne compte pas deux fois.
  const [existing] = await db
    .select({ id: programmePuzzleResults.id })
    .from(programmePuzzleResults)
    .where(s.where(programmePuzzleResults, eq(programmePuzzleResults.sessionId, input.sessionId), eq(programmePuzzleResults.puzzleId, input.puzzleId), eq(programmePuzzleResults.role, input.role)))
    .limit(1);
  if (existing) return;
  await db.insert(programmePuzzleResults).values(s.own({
    id: crypto.randomUUID(),
    sessionId: input.sessionId,
    puzzleId: input.puzzleId,
    sourceDayKey: input.sourceDayKey,
    role: input.role,
    skeletonOk: input.skeletonOk,
    solved: input.solved,
    markedSquares: input.markedSquares ?? null,
    seconds: input.seconds ?? null,
    occurredAt: new Date(),
  }));
}

export async function completeProgrammeSession(userId: string, sessionId: string): Promise<ProgrammeSessionOutcome> {
  const s = userScope(userId);
  const session = await ownedSession(sessionId, userId);
  if (session.status !== "in_progress") throw new Error("Séance déjà terminée");
  const state = await ensureState(userId);

  const results = await db.select().from(programmePuzzleResults).where(s.where(programmePuzzleResults, eq(programmePuzzleResults.sessionId, session.id)));
  const attempted = results.length;
  const succeeded = results.filter(isFullSuccess).length;
  const retention = session.jour === 7 ? retentionGate(results.filter((r) => r.role === "retention")) : null;

  const isRetry = session.dayKey === RETRY_KEY;
  const history = [...(await completedSummaries(userId)), ...(isRetry ? [] : [{ dayKey: session.dayKey, attempted, succeeded }])];
  const newOffset = isRetry ? state.ratingOffset : nextRatingOffset(state.ratingOffset, history);
  // On n'avance que si la séance terminée est bien celle du jour courant : une leçon choisie librement ne déplace pas le parcours.
  const isCurrent = session.semaine === state.semaine && session.jour === state.jour && session.repetition === state.repetition;

  // Jour 7 de la dernière semaine d'une phase : bilan de fin de phase (rétention + réussite de la semaine).
  let review: ProgrammeSessionOutcome["phaseReview"] = null;
  let gate = retention ?? undefined;
  if (session.jour === 7 && isPhaseFinalWeek(session.semaine)) {
    const weekRows = await db
      .select({ dayKey: programmeSessions.dayKey, jour: programmeSessions.jour, attempted: programmeSessions.attempted, succeeded: programmeSessions.succeeded })
      .from(programmeSessions)
      .where(
        s.where(
          programmeSessions,
          eq(programmeSessions.semaine, session.semaine),
          eq(programmeSessions.repetition, session.repetition),
          eq(programmeSessions.status, "completed"),
        ),
      );
    const result = phaseReview(weekRows.filter((r) => r.jour < 7), retention === true);
    const nextPhase = PHASES.find((p) => p.semaineDebut === session.semaine + 1);
    review = { weekSuccess: result.weekSuccess, threshold: PHASE_PASS, passed: result.passed, nextPhaseTitre: nextPhase ? `Phase ${nextPhase.index} · ${nextPhase.titre}` : null };
    gate = result.passed;
  }
  const cursor = { semaine: state.semaine, jour: state.jour, repetition: state.repetition };
  const next = isCurrent ? advanceCursor(cursor, gate) : { ...cursor, finished: false };
  const nextDay = findDay(next.semaine, next.jour);

  // better-sqlite3 : transaction synchrone, chaque requête terminée par `.run()`.
  db.transaction((tx) => {
    tx
      .update(programmeSessions)
      .set({
        status: "completed",
        attempted,
        succeeded,
        retentionPassed: retention,
        completedAt: new Date(),
      })
      .where(s.where(programmeSessions, eq(programmeSessions.id, session.id)))
      .run();
    tx
      .update(programmeState)
      .set({
        ratingOffset: newOffset,
        ...(isCurrent && !next.finished ? { semaine: next.semaine, jour: next.jour, repetition: next.repetition } : {}),
        updatedAt: new Date(),
      })
      .where(s.owns(programmeState))
      .run();
  });

  return {
    attempted,
    succeeded,
    rollingSuccess: rollingSuccessRate(history),
    previousOffset: state.ratingOffset,
    newOffset,
    retentionPassed: isCurrent ? retention : null,
    phaseReview: isCurrent ? review : null,
    next: { ...next, titre: nextDay ? titleOf(nextDay) : "" },
  };
}
