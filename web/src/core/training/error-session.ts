/**
 * Séance du jour construite à partir des erreurs de l'utilisateur.
 *
 * Fonctions pures, deux questions distinctes :
 *  1. quels sont les points faibles ? Réponse tirée des COUPS des parties :
 *     toutes les erreurs comptent, même celles qui ne font pas un bon exercice ;
 *  2. quels exercices servir ? Réponse tirée des CARTES de révision contrôlées
 *     par Stockfish : les autres ont parfois plusieurs bonnes réponses.
 */
import type { DeckId } from "../chess/decks";
import type { GamePhase, Motif, MoveQuality } from "../chess/types";
import type { MiddlegameError } from "./middlegame-error";

export type WeaknessId = "missed_mate" | Motif | "opening" | "endgame" | MiddlegameError;

/** Un coup du joueur dans une de ses parties. */
export interface PlayedMove {
  gameId: string;
  quality: MoveQuality;
  phase: GamePhase;
  mateMissed: boolean;
  motifs: readonly Motif[];
  /** Nature d'une erreur de milieu de partie sans motif tactique. */
  detail?: MiddlegameError;
  occurredAt: Date;
}

export interface ErrorCard {
  id: string;
  gameId: string | null;
  deck: DeckId;
  quality: MoveQuality | null;
  phase: GamePhase | null;
  mateMissed: boolean;
  motifs: readonly Motif[];
  detail?: MiddlegameError;
  /** Contrôlée par l'audit Stockfish : vraie faute, et une seule bonne réponse. */
  audited: boolean;
  /** Date de la partie (à défaut, de la carte). */
  occurredAt: Date;
  /** État FSRS : 0 = jamais travaillée. */
  state: number;
  due: Date;
  lapses: number;
}

export interface Weakness {
  id: WeaknessId;
  /** Erreurs de ce type, et nombre de parties concernées. */
  errors: number;
  games: number;
  /** Exercices de ce type déjà travaillés au moins une fois. */
  practiced: number;
}

export const ERROR_SESSION_SIZE = 6;
export const MAX_WEAKNESSES = 3;
/** Au-delà, les révisions en retard étoufferaient les nouvelles erreurs. */
const MAX_REVIEWS = 4;
const MAX_PER_GAME = 2;
/** Une erreur pèse moitié moins après un mois : la séance suit le niveau actuel. */
const HALF_LIFE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Partage des nouvelles cartes entre les points faibles, du plus coûteux au moins coûteux. */
const WEAKNESS_TURNS = [0, 1, 0, 2, 0, 1];

type Judged = { deck?: DeckId; mateMissed: boolean; quality: MoveQuality | null; audited?: boolean };

export function weaknessOf(card: {
  deck?: DeckId;
  mateMissed: boolean;
  motifs: readonly Motif[];
  phase: GamePhase | null;
  detail?: MiddlegameError;
}): WeaknessId {
  if (card.mateMissed || card.deck === "missed_checkmates") return "missed_mate";
  if (card.motifs.length > 0) return card.motifs[0];
  if (card.phase === "opening") return "opening";
  if (card.phase === "endgame") return "endgame";
  return card.detail ?? "positional";
}

/** Gravité d'un coup ; 0 : ce n'était pas une erreur. */
export function severityOf(card: Judged): number {
  if (card.quality === "blunder") return 3;
  if (card.mateMissed || card.deck === "missed_checkmates") return 2;
  if (card.quality === "inaccuracy") return 1;
  // Bien noté sur le moment, mais l'audit y a confirmé une vraie occasion manquée.
  if (card.audited) return 0.5;
  return 0;
}

function weightOf(card: Judged & { occurredAt: Date }, now: Date): number {
  const age = Math.max(0, now.getTime() - card.occurredAt.getTime()) / DAY_MS;
  return severityOf(card) * 0.5 ** (age / HALF_LIFE_DAYS);
}

/** Points faibles du moment, du plus coûteux au moins coûteux. */
export function rankWeaknesses(
  played: readonly PlayedMove[],
  cards: readonly ErrorCard[],
  now: Date,
  limit = MAX_WEAKNESSES,
): Weakness[] {
  const buckets = new Map<WeaknessId, { errors: PlayedMove[]; weight: number }>();
  for (const move of played) {
    if (severityOf(move) === 0) continue;
    const id = weaknessOf(move);
    const bucket = buckets.get(id) ?? { errors: [], weight: 0 };
    bucket.errors.push(move);
    bucket.weight += weightOf(move, now);
    buckets.set(id, bucket);
  }
  const ranked = [...buckets].sort(([a, left], [b, right]) => right.weight - left.weight || a.localeCompare(b));
  // Une erreur isolée n'est pas une faiblesse, sauf s'il n'y a rien d'autre à montrer.
  const repeated = ranked.filter(([, bucket]) => bucket.errors.length > 1);
  return (repeated.length > 0 ? repeated : ranked).slice(0, limit).map(([id, bucket]) => ({
    id,
    errors: bucket.errors.length,
    games: new Set(bucket.errors.map((move) => move.gameId)).size,
    practiced: cards.filter((card) => card.state !== 0 && weaknessOf(card) === id).length,
  }));
}

/**
 * Exercices du jour : d'abord les cartes déjà travaillées à revoir avant
 * `dayEnd`, puis une idée à vérifier (`idea-test.ts`), puis de nouvelles
 * erreurs réparties entre les points faibles. Une
 * carte pas encore contrôlée attend son tour : l'audit suit chaque import.
 */
export function composeErrorSession<Idea>(
  cards: readonly ErrorCard[],
  weaknesses: readonly Weakness[],
  now: Date,
  dayEnd: Date,
  ideas: readonly Idea[] = [],
  canTestIdea: (card: ErrorCard, idea: Idea) => boolean = () => false,
  size = ERROR_SESSION_SIZE,
): string[] {
  const picked: ErrorCard[] = [];
  const pickedIds = new Set<string>();
  const perGame = new Map<string, number>();
  const take = (card: ErrorCard) => {
    picked.push(card);
    pickedIds.add(card.id);
    if (card.gameId) perGame.set(card.gameId, (perGame.get(card.gameId) ?? 0) + 1);
  };
  const crowded = (card: ErrorCard) => card.gameId !== null && (perGame.get(card.gameId) ?? 0) >= MAX_PER_GAME;

  const reviews = cards
    .filter((card) => card.state !== 0 && card.due < dayEnd)
    .sort((a, b) => a.due.getTime() - b.due.getTime() || b.lapses - a.lapses || a.id.localeCompare(b.id));
  reviews.slice(0, Math.min(MAX_REVIEWS, size)).forEach(take);

  const fresh = cards
    .filter((card) => card.state === 0 && card.audited)
    .map((card) => ({ card, weight: weightOf(card, now) }))
    .sort((a, b) => b.weight - a.weight || b.card.occurredAt.getTime() - a.card.occurredAt.getTime() || a.card.id.localeCompare(b.card.id))
    .map(({ card }) => card);
  const nextFresh = (accept: (card: ErrorCard) => boolean) =>
    fresh.find((card) => !pickedIds.has(card.id) && !crowded(card) && accept(card));

  const fill = (next: () => ErrorCard | undefined) => {
    while (picked.length < size) {
      const card = next();
      if (!card) return;
      take(card);
    }
  };
  // Une seule par séance : la place reste aux erreurs jamais travaillées.
  const ideaCard = ideas.map((idea) => nextFresh((card) => canTestIdea(card, idea))).find((card) => card !== undefined);
  if (ideaCard && picked.length < size) take(ideaCard);
  for (const turn of WEAKNESS_TURNS) {
    if (picked.length >= size) break;
    const weakness = weaknesses[turn];
    const card = weakness && nextFresh((item) => weaknessOf(item) === weakness.id);
    if (card) take(card);
  }
  fill(() => nextFresh(() => true));
  fill(() => reviews.find((item) => !pickedIds.has(item.id)));
  return picked.map((card) => card.id);
}
