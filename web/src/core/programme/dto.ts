import type { CoachBrief } from "./coach-briefs";
import type { Metaphor } from "./metaphors";
import type { PlannedRole } from "./session-plan";
import type { BlindfoldExercise, ProgrammePuzzle } from "./types";

/**
 * Formes échangées entre le serveur (`server/queries/programme.ts`) et l'écran
 * `/programme`. Le client ne reçoit jamais la réserve complète d'un jour, seulement
 * les puzzles de SA séance.
 */

export interface ProgrammeStats {
  /** Taux de réussite (squelette + solution) des 10 dernières séances, `null` sans donnée. */
  rollingSuccess: number | null;
  completedSessions: number;
}

export interface ProgrammeOverview {
  semaine: number;
  jour: number;
  repetition: number;
  phaseTitre: string;
  phaseId: string;
  /** Le jour courant n'est pas encore généré (phase suivante à produire avec le pipeline). */
  contentMissing: boolean;
  /** Ce que le coach enseigne aujourd'hui ; au jour 7 (`isReview`), la révision de la semaine. */
  today: { isReview: boolean; brief: CoachBrief } | null;
  stats: ProgrammeStats;
  /** Les 7 jours de la semaine courante, pour la frise. */
  week: { jour: number; titre: string; done: boolean }[];
  /** Leçons terminées, dans l'ordre. */
  library: { id: string; brief: CoachBrief }[];
  inProgressSessionId: string | null;
  /** Les 5 phases : validée (derrière le curseur), en cours, ou verrouillée jusqu'au bilan de la précédente. */
  phases: {
    index: number;
    titre: string;
    eloDebut: number;
    eloFin: number;
    semaineDebut: number;
    semaineFin: number;
    /** Jours dont le contenu est généré (sur `(semaineFin − semaineDebut + 1) × 7`). */
    joursGeneres: number;
    status: "validee" | "en_cours" | "verrouillee";
  }[];
}

export interface SessionPuzzle {
  role: PlannedRole;
  sourceDayKey: string;
  puzzle: ProgrammePuzzle;
}

export interface CoachDemo {
  puzzle: ProgrammePuzzle;
  /** La position illustre vraiment le concept (`showsConcept`) ; sinon c'est un exercice facile du jour. */
  onTopic: boolean;
}

/** Une position d'une partie de l'élève où le concept du jour lui a échappé. */
export interface OwnGameExample {
  gameId: string;
  /** Demi-coup que l'élève devait jouer. */
  ply: number;
  playerColor: "w" | "b";
  opponentName: string | null;
  playedAt: Date;
  /** Position avant le coup adverse et ce coup ; `null` si l'élève jouait en premier. */
  opponent: { fenBefore: string; uci: string; san: string } | null;
  fen: string;
  bestUci: string;
  playedUci: string;
  playedSan: string;
}

export interface ProgrammeSessionPayload {
  sessionId: string;
  dayKey: string;
  semaine: number;
  jour: number;
  repetition: number;
  phaseId: string;
  brief: CoachBrief;
  /** Le cours complet et son image, pour qui veut aller plus loin. */
  cours: { metaphor: Metaphor; texte: string };
  /** Position que le coach joue devant l'élève ; `null` au jour 7. */
  demo: CoachDemo | null;
  /** Le concept du jour dans les parties de l'élève, vide s'il ne s'y est pas présenté. */
  ownGames: OwnGameExample[];
  /** Jour 7 : les leçons de la semaine à retrouver de mémoire. */
  recall: { id: string; brief: CoachBrief }[];
  puzzles: SessionPuzzle[];
  blindfold: BlindfoldExercise | null;
  /** Résultats déjà enregistrés dans cette séance (reprise après rechargement). */
  done: { puzzleId: string; role: string; skeletonOk: boolean; solved: boolean }[];
}

export interface RecordProgrammeResultInput {
  sessionId: string;
  puzzleId: string;
  sourceDayKey: string;
  role: PlannedRole | "blindfold";
  skeletonOk: boolean;
  solved: boolean;
  markedSquares?: string[];
  seconds?: number;
}

export interface ProgrammeSessionOutcome {
  attempted: number;
  succeeded: number;
  rollingSuccess: number | null;
  previousOffset: number;
  newOffset: number;
  retentionPassed: boolean | null;
  /** Jour 7 de la dernière semaine d'une phase : bilan de passage à la phase suivante. */
  phaseReview: { weekSuccess: number | null; threshold: number; passed: boolean; nextPhaseTitre: string | null } | null;
  next: { semaine: number; jour: number; repetition: number; finished: boolean };
}
