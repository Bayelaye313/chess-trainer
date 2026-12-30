import type { CoachBrief } from "./coach-briefs";
import type { PlayOut } from "./guidance";
import type { Metaphor } from "./metaphors";
import type { PlannedRole } from "./session-plan";
import type { BlindfoldExercise, CoachPosition, ProgrammePuzzle } from "./types";

/**
 * Formes échangées entre le serveur (`server/queries/programme.ts`) et l'écran
 * `/programme`. Le client ne reçoit jamais la réserve complète d'un jour, seulement
 * les puzzles de SA séance.
 */

export interface ProgrammeStats {
  /** Taux de réussite (squelette + solution) des 10 dernières séances, `null` sans donnée. */
  rollingSuccess: number | null;
  completedSessions: number;
  /** Jours d'affilée avec une leçon terminée. */
  streak: number;
}

export interface LessonNode {
  /** Clé du jour (`S3J5`), à passer à `startProgrammeSession`. */
  key: string;
  semaine: number;
  jour: number;
  titre: string;
  isReview: boolean;
  /** 0 = pas encore faite. */
  stars: 0 | 1 | 2 | 3;
}

/** Une leçon conseillée parce que l'idée a manqué dans les parties du joueur. */
export interface NeededLesson extends LessonNode {
  brief: CoachBrief;
  /** Parties où le bon coup appliquait cette idée, et où le joueur a joué autre chose. */
  games: number;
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
  /** Position que le coach joue en boucle sur l'accueil ; jamais un exercice de la séance. */
  preview: { fen: string; line: string[] } | null;
  /** Classement le plus joué récemment, et l'étape du parcours qui lui correspond ; `null` sans partie classée. */
  level: { rating: number; phaseIndex: number } | null;
  needs: NeededLesson[];
  /** Exercices dont le dernier essai a échoué. */
  retryCount: number;
  /** Les 7 jours de la semaine courante, pour la frise. */
  week: (LessonNode & { done: boolean })[];
  /** Leçons terminées, dans l'ordre. */
  library: { id: string; brief: CoachBrief }[];
  /** Séance ouverte sur la leçon du jour. */
  inProgressSessionId: string | null;
  /** Toutes les séances ouvertes : clés de jour, ou `RETRY_KEY`. */
  openKeys: string[];
  /** Les 5 étapes, toutes accessibles : derrière le curseur, en cours, ou plus loin. */
  phases: {
    index: number;
    titre: string;
    eloDebut: number;
    eloFin: number;
    semaineDebut: number;
    semaineFin: number;
    /** Jours dont le contenu est généré (sur `(semaineFin − semaineDebut + 1) × 7`). */
    joursGeneres: number;
    status: "derriere" | "en_cours" | "plus_loin";
    lessons: LessonNode[];
  }[];
}

/** Séance « à refaire » : elle ne correspond à aucun jour du parcours. */
export const RETRY_KEY = "REPRISE";

export interface SessionPuzzle {
  role: PlannedRole;
  sourceDayKey: string;
  puzzle: ProgrammePuzzle;
}

export interface CoachDemo {
  puzzle: CoachPosition;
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
  /** `retry` : les exercices ratés, sans leçon. */
  kind: "lesson" | "review" | "retry";
  sessionId: string;
  dayKey: string;
  semaine: number;
  jour: number;
  repetition: number;
  phaseId: string;
  brief: CoachBrief;
  /** Le cours complet et son image, pour qui veut aller plus loin. */
  cours: { metaphor: Metaphor; texte: string } | null;
  /** Position que le coach joue devant l'élève ; `null` au jour 7. */
  demo: CoachDemo | null;
  /** Le concept du jour dans les parties de l'élève, vide s'il ne s'y est pas présenté. */
  ownGames: OwnGameExample[];
  /** Jour 7 : les leçons de la semaine à retrouver de mémoire. */
  recall: { id: string; brief: CoachBrief }[];
  puzzles: SessionPuzzle[];
  /** Position gagnante à jouer contre le coach. */
  playOut: PlayOut | null;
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
  /** La leçon du jour, une fois la séance enregistrée. */
  next: { semaine: number; jour: number; repetition: number; finished: boolean; titre: string };
}
