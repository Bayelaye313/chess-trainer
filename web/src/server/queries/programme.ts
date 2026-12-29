import "server-only";

/**
 * Programme 1000 Heures — lecture et écriture de la progression.
 *
 * Le contenu vient du JSON vérifié (`server/programme/content.ts`), les choix
 * adaptatifs du domaine pur (`core/programme/adaptive.ts`, `session-plan.ts`).
 * Ici, seulement la persistance et l'assemblage.
 */
import { asc, desc, eq } from "drizzle-orm";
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
import type {
  CoachDemo,
  ProgrammeOverview,
  ProgrammeSessionOutcome,
  ProgrammeSessionPayload,
  RecordProgrammeResultInput,
  SessionPuzzle,
} from "@/core/programme/dto";
import { getCoachBrief } from "@/core/programme/coach-briefs";
import { showsConcept } from "@/core/programme/concept-detectors";
import { getMetaphor } from "@/core/programme/metaphors";
import { DAYS_PER_WEEK, PHASES, phaseOfWeek } from "@/core/programme/phases";
import { planSession, type PastAttempt } from "@/core/programme/session-plan";
import { dayKey, type ProgrammeDay, type ProgrammePuzzle } from "@/core/programme/types";
import { db } from "@/server/db";
import { programmePuzzleResults, programmeSessions, programmeState, userScope } from "@/server/db/user-scope";
import { ALL_DAYS, findDay } from "@/server/programme/content";
import { findOwnGameExamples } from "./programme-examples";

const isReviewDay = (jour: number) => jour === DAYS_PER_WEEK;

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
    .where(userScope(userId).where(programmeSessions, eq(programmeSessions.status, "completed")))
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

export async function getProgrammeOverview(userId: string): Promise<ProgrammeOverview> {
  const state = await ensureState(userId);
  const phase = phaseOfWeek(state.semaine);
  const today = findDay(state.semaine, state.jour);
  const summaries = await completedSummaries(userId);
  const sessions = await db
    .select({ id: programmeSessions.id, dayKey: programmeSessions.dayKey, semaine: programmeSessions.semaine, jour: programmeSessions.jour, status: programmeSessions.status, repetition: programmeSessions.repetition })
    .from(programmeSessions)
    .where(userScope(userId).owns(programmeSessions))
    .orderBy(asc(programmeSessions.startedAt));

  const doneKeys = new Set(sessions.filter((s) => s.status === "completed" && s.repetition === state.repetition).map((s) => s.dayKey));
  const inProgress = sessions.findLast((s) => s.status === "in_progress" && s.dayKey === dayKey(state.semaine, state.jour) && s.repetition === state.repetition);

  const learned = new Set<string>();
  for (const s of sessions.filter((x) => x.status === "completed" && !isReviewDay(x.jour))) {
    const day = findDay(s.semaine, s.jour);
    if (day) learned.add(day.metaphore_id);
  }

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
    },
    week: Array.from({ length: DAYS_PER_WEEK }, (_, i) => {
      const d = findDay(state.semaine, i + 1);
      return { jour: i + 1, titre: isReviewDay(i + 1) ? "Révision" : d ? getCoachBrief(d.metaphore_id).titre : "À venir", done: doneKeys.has(dayKey(state.semaine, i + 1)) };
    }),
    library: [...learned].map((id) => ({ id, brief: getCoachBrief(id) })),
    inProgressSessionId: inProgress?.id ?? null,
    phases: PHASES.map((p) => ({
      index: p.index,
      titre: p.titre,
      eloDebut: p.eloDebut,
      eloFin: p.eloFin,
      semaineDebut: p.semaineDebut,
      semaineFin: p.semaineFin,
      joursGeneres: ALL_DAYS.filter((d) => d.semaine >= p.semaineDebut && d.semaine <= p.semaineFin).length,
      status: p.index < phase.index ? "validee" : p.index === phase.index ? "en_cours" : "verrouillee",
    })),
  };
}

function puzzleIndex(): Map<string, ProgrammePuzzle> {
  const index = new Map<string, ProgrammePuzzle>();
  for (const d of ALL_DAYS) for (const p of [...d.puzzles, ...(d.reserve ?? [])]) index.set(p.puzzle_id, p);
  return index;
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

/** Démarre la séance du jour courant, ou reprend celle déjà ouverte (mêmes puzzles). */
export async function startOrResumeSession(userId: string): Promise<ProgrammeSessionPayload | null> {
  const s = userScope(userId);
  const state = await ensureState(userId);
  const day = findDay(state.semaine, state.jour);
  if (!day) return null;
  const key = dayKey(state.semaine, state.jour);

  const [open] = await db
    .select()
    .from(programmeSessions)
    .where(s.where(programmeSessions, eq(programmeSessions.dayKey, key), eq(programmeSessions.repetition, state.repetition), eq(programmeSessions.status, "in_progress")))
    .orderBy(desc(programmeSessions.startedAt))
    .limit(1);

  let sessionId: string;
  let puzzles: SessionPuzzle[];
  let offset: number;
  if (open) {
    sessionId = open.id;
    offset = open.ratingOffset;
    const index = puzzleIndex();
    puzzles = Object.entries(open.plan).flatMap(([role, entries]) =>
      entries.flatMap((entry) => {
        const [puzzleId, sourceDayKey] = entry.split("@");
        const puzzle = index.get(puzzleId);
        return puzzle ? [{ role: role as SessionPuzzle["role"], sourceDayKey, puzzle }] : [];
      }),
    );
  } else {
    offset = state.ratingOffset;
    puzzles = planSession(ALL_DAYS, day, offset, await pastAttempts(userId));
    const plan: Record<string, string[]> = {};
    for (const p of puzzles) (plan[p.role] ??= []).push(`${p.puzzle.puzzle_id}@${p.sourceDayKey}`);
    sessionId = crypto.randomUUID();
    await db.insert(programmeSessions).values(s.own({
      id: sessionId,
      dayKey: key,
      semaine: state.semaine,
      jour: state.jour,
      repetition: state.repetition,
      ratingOffset: offset,
      plan,
      status: "in_progress" as const,
      startedAt: new Date(),
    }));
  }

  const done = await db
    .select({ puzzleId: programmePuzzleResults.puzzleId, role: programmePuzzleResults.role, skeletonOk: programmePuzzleResults.skeletonOk, solved: programmePuzzleResults.solved })
    .from(programmePuzzleResults)
    .where(s.where(programmePuzzleResults, eq(programmePuzzleResults.sessionId, sessionId)));

  const isReview = isReviewDay(day.jour);
  return {
    sessionId,
    dayKey: key,
    semaine: day.semaine,
    jour: day.jour,
    repetition: state.repetition,
    phaseId: day.phase,
    brief: getCoachBrief(day.metaphore_id),
    cours: { metaphor: getMetaphor(day.metaphore_id), texte: day.cours_palais_memoire.texte },
    demo: isReview ? null : pickDemo(day, puzzles),
    ownGames: isReview ? [] : await findOwnGameExamples(userId, day.metaphore_id),
    recall: isReview ? (day.cours_palais_memoire.rappels ?? []).map((id) => ({ id, brief: getCoachBrief(id) })) : [],
    puzzles,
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

  const history = [...(await completedSummaries(userId)), { dayKey: session.dayKey, attempted, succeeded }];
  const newOffset = nextRatingOffset(state.ratingOffset, history);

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
  const next = advanceCursor({ semaine: state.semaine, jour: state.jour, repetition: state.repetition }, gate);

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
    // On n'avance que si la séance terminée est bien celle du jour courant.
    const isCurrent = session.semaine === state.semaine && session.jour === state.jour && session.repetition === state.repetition;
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
    retentionPassed: retention,
    phaseReview: review,
    next,
  };
}
