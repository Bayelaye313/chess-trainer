import { Chess } from "chess.js";
import { DAYS_PER_WEEK, PHASES, type PhaseDefinition } from "./phases";
import { dayKey, type ProgrammeDay, type ProgrammePuzzle } from "./types";

/** L'étape du parcours qui correspond au classement : la plus haute déjà atteinte. */
export function phaseForRating(rating: number): PhaseDefinition {
  return PHASES.findLast(({ eloDebut }) => eloDebut <= rating) ?? PHASES[0];
}

/** Étoiles d'une leçon : 1 = terminée, 2 = 60 % de réussite, 3 = 90 %. */
export function starsOf({ attempted, succeeded }: { attempted: number; succeeded: number }): 1 | 2 | 3 {
  const rate = attempted === 0 ? 0 : succeeded / attempted;
  return rate >= 0.9 ? 3 : rate >= 0.6 ? 2 : 1;
}

const DAY_MS = 86_400_000;
/** Jour du calendrier local, en nombre de jours. */
const dayNumber = (date: Date) => Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / DAY_MS);

/** Jours d'affilée avec une leçon terminée ; la série tient jusqu'à la fin du lendemain. */
export function dayStreak(completed: readonly Date[], now: Date): number {
  const days = new Set(completed.map(dayNumber));
  let day = dayNumber(now);
  if (!days.has(day)) day -= 1;
  let streak = 0;
  while (days.has(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

/** La leçon de ce concept la plus proche du niveau, les leçons déjà faites en dernier. */
export function lessonFor(days: readonly ProgrammeDay[], conceptId: string, elo: number, done: ReadonlySet<string>): ProgrammeDay | null {
  const isDone = (day: ProgrammeDay) => Number(done.has(dayKey(day.semaine, day.jour)));
  return (
    days
      .filter((day) => day.metaphore_id === conceptId && day.jour !== DAYS_PER_WEEK)
      .sort((a, b) => isDone(a) - isDone(b) || Math.abs(a.elo_cible - elo) - Math.abs(b.elo_cible - elo))[0] ?? null
  );
}

export interface PlayOut {
  fen: string;
  playerColor: "w" | "b";
}

/** Avantage (en pions) à partir duquel la position se gagne contre une bonne défense. */
const MIN_ADVANTAGE = 2;

/** Position gagnante, au bout d'une combinaison, que l'élève joue contre le coach. Le plus difficile des exercices d'abord. */
export function pickPlayOut(puzzles: readonly ProgrammePuzzle[]): PlayOut | null {
  for (const { fen, solution_uci, verification } of [...puzzles].sort((a, b) => b.rating_lichess - a.rating_lichess)) {
    const advantage = /^\+\d/.test(verification.eval_initiale) ? Number(verification.eval_initiale) : 0;
    if (advantage < MIN_ADVANTAGE) continue;
    const board = new Chess(fen);
    const playerColor = board.turn();
    for (const uci of solution_uci) board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined });
    if (!board.isGameOver()) return { fen: board.fen(), playerColor };
  }
  return null;
}
