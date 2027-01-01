import type { CourseTree } from "../curriculum/course-tree";
import type { CoachBrief } from "../programme/coach-briefs";
import type { OwnGameExample } from "../programme/dto";
import type { CoachPosition } from "../programme/types";
import type { PatternFamily } from "./catalog";

/** Un puzzle Lichess tel qu'il est gardé dans `content/`. */
export interface StoredPuzzle {
  id: string;
  /** Position avant le dernier coup adverse. */
  fen: string;
  /** Coups en UCI séparés par des espaces, celui de l'adversaire d'abord. */
  uci: string;
  elo: number;
  /** Rang du coup du joueur qui réalise le pattern (0 = le premier). */
  cle: number;
  /** Autres patterns présents dans cette position. */
  aussi: string[];
}

export interface StoredChampion {
  blancs: string;
  noirs: string;
  lieu: string;
  annee: string;
  fen: string;
  uci: string;
  /** La partie s'est arrêtée sur cette suite. */
  fini: boolean;
}

export interface PatternContent {
  champions: StoredChampion[];
  puzzles: StoredPuzzle[];
}

export interface PatternCard {
  id: string;
  titre: string;
  famille: PatternFamily;
  signal: string;
  stage: number;
  isDue: boolean;
}

export interface ChampionMoment {
  position: CoachPosition;
  titre: string;
  detail: string;
  vainqueur: string;
  isMate: boolean;
  fini: boolean;
}

export interface PatternOverview {
  cards: PatternCard[];
  dueCount: number;
  next: { id: string; titre: string; signal: string; missedGames: number; isStarted: boolean; fen: string; line: string[] } | null;
}

export interface PatternLessonPayload {
  id: string;
  brief: CoachBrief;
  /** Déjà appris avant ce cours. */
  isKnown: boolean;
  /** Le cours complet, chapitre par chapitre. */
  course: CourseTree;
  champions: ChampionMoment[];
  ownGames: OwnGameExample[];
  series: CoachPosition[];
}

export interface RecallItem {
  patternId: string;
  position: CoachPosition;
  choices: { id: string; titre: string }[];
}

export interface PatternResultInput {
  patternId: string;
  puzzleId: string;
  solved: boolean;
  hinted: boolean;
  seconds: number;
}
