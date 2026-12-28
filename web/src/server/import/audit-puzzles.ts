import "server-only";

/**
 * Contrôle automatique des nouvelles cartes : après chaque synchronisation,
 * Stockfish vérifie en tâche de fond celles qui ne l'ont jamais été. Une carte
 * dont la réponse n'est pas unique, ou qui accuse à tort, est retirée.
 * Interrompu (arrêt du serveur, panne du moteur), il reprend à la synchro suivante.
 */
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/server/db";
import {
  dailySets,
  puzzlePurges,
  puzzles,
  reviewLogs,
  reviews,
  trainingRecommendations,
  userScope,
} from "@/server/db/user-scope";
import { analyseGamePuzzle, decideGamePuzzle, type AuditEngine, type PuzzleVerdict } from "@/core/puzzle/game-puzzle-verdict";
import { StockfishProcess } from "@/server/engine/stockfish-process";

export interface PuzzleAuditSummary {
  kept: number;
  purged: number;
  failed: number;
}

type ClosableEngine = AuditEngine & { quit(): void };

/** Au-delà, le moteur est en panne : inutile d'insister avant la prochaine synchro. */
const MAX_CONSECUTIVE_FAILURES = 3;

function applyVerdict(userId: string, puzzle: typeof puzzles.$inferSelect, verdict: PuzzleVerdict, now: Date): void {
  const s = userScope(userId);
  if (verdict.action === "keep") {
    const { deck, solution, solutionSan, alternatives, coachComment } = verdict;
    db.update(puzzles)
      .set({ deck, solution, solutionSan, alternatives, coachComment, auditedAt: now })
      .where(s.where(puzzles, eq(puzzles.id, puzzle.id)))
      .run();
    return;
  }
  db.transaction((tx) => {
    // Pierre tombale : la même partie ne recrée jamais cette carte.
    if (puzzle.moveId !== null) {
      tx.insert(puzzlePurges)
        .values(s.own({ moveId: puzzle.moveId, gameId: puzzle.gameId, fenBefore: puzzle.fenBefore, reason: verdict.reason, purgedAt: now }))
        .onConflictDoNothing()
        .run();
    }
    tx.delete(reviewLogs).where(s.where(reviewLogs, eq(reviewLogs.puzzleId, puzzle.id))).run();
    tx.delete(reviews).where(s.where(reviews, eq(reviews.puzzleId, puzzle.id))).run();
    tx.delete(trainingRecommendations)
      .where(
        s.where(
          trainingRecommendations,
          eq(trainingRecommendations.entityType, "puzzle"),
          eq(trainingRecommendations.entityId, puzzle.id),
          isNull(trainingRecommendations.completedAt),
        ),
      )
      .run();
    tx.delete(puzzles).where(s.where(puzzles, eq(puzzles.id, puzzle.id))).run();
    for (const set of tx.select().from(dailySets).where(s.owns(dailySets)).all()) {
      if (!set.puzzleIds.includes(puzzle.id)) continue;
      tx.update(dailySets)
        .set({ puzzleIds: set.puzzleIds.filter((id) => id !== puzzle.id) })
        .where(s.where(dailySets, eq(dailySets.day, set.day)))
        .run();
    }
  });
}

/** Contrôle toutes les cartes en attente de cet utilisateur, les plus récentes d'abord. */
export async function auditNewPuzzles(
  userId: string,
  startEngine: () => Promise<ClosableEngine> = () => StockfishProcess.start(),
): Promise<PuzzleAuditSummary> {
  const s = userScope(userId);
  const summary: PuzzleAuditSummary = { kept: 0, purged: 0, failed: 0 };
  const pending = await db
    .select()
    .from(puzzles)
    .where(s.where(puzzles, and(eq(puzzles.source, "local"), isNull(puzzles.auditedAt))))
    .orderBy(desc(puzzles.createdAt));

  let engine: ClosableEngine | null = null;
  let failuresInARow = 0;
  try {
    for (const puzzle of pending) {
      try {
        engine ??= await startEngine();
        const verdict = decideGamePuzzle(puzzle, await analyseGamePuzzle(engine, puzzle));
        applyVerdict(userId, puzzle, verdict, new Date());
        if (verdict.action === "keep") summary.kept += 1;
        else summary.purged += 1;
        failuresInARow = 0;
      } catch (cause) {
        // La carte reste « non contrôlée » : elle sera reprise, et n'entre pas dans la séance.
        console.error("[audit-puzzles]", cause);
        summary.failed += 1;
        failuresInARow += 1;
        engine?.quit();
        engine = null;
        if (failuresInARow >= MAX_CONSECUTIVE_FAILURES) break;
      }
    }
  } finally {
    engine?.quit();
  }
  return summary;
}

/** Un seul contrôle à la fois pour toute l'instance ; survit au rechargement à chaud. */
const globalForAudit = globalThis as unknown as { __chessTrainerAuditRunning?: boolean };

/** Lance le contrôle sans attendre : la synchronisation répond tout de suite. */
export function startPuzzleAudit(userId: string): void {
  if (globalForAudit.__chessTrainerAuditRunning) return;
  globalForAudit.__chessTrainerAuditRunning = true;
  auditNewPuzzles(userId)
    .catch((cause) => console.error("[audit-puzzles]", cause))
    .finally(() => {
      globalForAudit.__chessTrainerAuditRunning = false;
    });
}
