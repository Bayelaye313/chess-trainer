import "server-only";
import { moveClock, type MoveClock } from "@/core/chess/move-times";

/**
 * Lectures pour l'onglet « Entraîner » : dénombrement des cartes dues/nouvelles
 * par deck (dashboard) et prochain puzzle à présenter (session en cours).
 *
 * Comme `server/queries/games.ts`/`progress.ts` — de simples fonctions async
 * pour des Server Components — mais aussi appelées depuis les Server Actions
 * de `server/actions/practice.ts` pour le rafraîchissement côté client
 * (sélection de deck, retour au tableau de bord).
 *
 * L'écriture (`submitPuzzleAnswer`, l'alimentation des decks) reste dans
 * `server/queries/spaced-repetition.ts` — ce fichier ne fait que lire.
 */
import { and, asc, eq, inArray, lte, type SQL } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, puzzles, reviews, userScope, type UserScope } from "@/server/db/user-scope";
import { DECKS, type DeckId } from "@/core/chess/decks";
import { getDailyProgress } from "@/server/queries/spaced-repetition";
import { getIdeaTest, type IdeaTest } from "@/server/queries/idea-test";
import { loadPlayerMoves } from "@/server/queries/player-errors";
import type { Motif, MoveQuality } from "@/core/chess/types";
import { weaknessOf, type WeaknessId } from "@/core/training/error-session";

export interface DeckOverview {
  id: DeckId;
  title: string;
  subtitle: string;
  /** Cartes déjà apprises (state != New) et dont l'échéance FSRS est passée. */
  dueCount: number;
  /** Cartes jamais présentées (state == New) — comptées à part, voir `submitPuzzleAnswer`. */
  newCount: number;
}

/**
 * Dénombre dûs/nouveaux par deck, pour les cartes du dashboard.
 *
 * Une carte neuve (`state === 0`, voir `initialReviewFields`) a un `due` déjà
 * passé dès sa création — sans le distinguo par `state`, elle compterait deux
 * fois comme « due » ET « nouvelle ». D'où la répartition en JS plutôt qu'un
 * simple `count()` SQL par deck.
 *
 * Le deck « daily » (`DECK_IDS[0]`) n'est jamais porté par `puzzles.deck` (voir
 * `ensureDailySet`) : son compte vient de la sélection figée du jour plutôt
 * que du `GROUP BY` ci-dessus, qui l'ignore totalement.
 */
export async function listDeckOverviews(userId: string, now: Date = new Date()): Promise<DeckOverview[]> {
  const s = userScope(userId);
  const [rows, daily] = await Promise.all([
    db
      .select({ deck: puzzles.deck, state: reviews.state })
      .from(reviews)
      .innerJoin(puzzles, eq(reviews.puzzleId, puzzles.id))
      .where(and(s.owns(reviews, puzzles), lte(reviews.due, now))),
    getDailyProgress(userId, now),
  ]);

  const counts = new Map<DeckId, { due: number; new: number }>();
  for (const row of rows) {
    const bucket = counts.get(row.deck) ?? { due: 0, new: 0 };
    if (row.state === 0) bucket.new += 1;
    else bucket.due += 1;
    counts.set(row.deck, bucket);
  }

  // Seulement ce qui RESTE à faire aujourd'hui (voir `getDailyProgress`).
  const dailyRows =
    daily.remainingIds.length > 0
      ? await db.select({ state: reviews.state }).from(reviews).where(s.where(reviews, inArray(reviews.puzzleId, daily.remainingIds)))
      : [];
  const dailyCounts = { due: 0, new: 0 };
  for (const row of dailyRows) {
    if (row.state === 0) dailyCounts.new += 1;
    else dailyCounts.due += 1;
  }
  counts.set("daily", dailyCounts);

  return DECKS.map((deck) => ({
    ...deck,
    dueCount: counts.get(deck.id)?.due ?? 0,
    newCount: counts.get(deck.id)?.new ?? 0,
  }));
}

export interface DeckPuzzle {
  id: string;
  deck: DeckId;
  fenBefore: string;
  /** Suite attendue en UCI, coups adverses inclus aux rangs impairs (voir `puzzles.ts`). */
  solution: string[];
  solutionSan: string[];
  /**
   * Coup adverse qui a mené à `fenBefore` dans la partie d'origine — `null`
   * pour un puzzle sans coup précédent (tout premier coup de la partie) ou
   * sans partie d'origine (import Lichess). Voir `SolvablePuzzle.setupMove`.
   */
  setupMove: { uci: string; san: string; fenBefore: string } | null;
  /** Motifs tactiques exploités par la solution — voir `SolvablePuzzle.motifs`. */
  motifs: Motif[];
  /**
   * Mats forcés équivalents acceptés, par pli — écrits par l'audit Stockfish
   * (`scripts/audit-game-puzzles.mts`), voir `SolvablePuzzle.alternatives`.
   */
  alternatives?: string[][];
  /**
   * Commentaire du coach sur l'erreur réelle de la partie (`[%txt]`, `[%csl]`,
   * `[%cal]`, voir `buildGameErrorComment`) — `null` tant que le puzzle n'a pas
   * été audité.
   */
  coachComment: string | null;
  /** D'où vient l'erreur, rappelé pendant la séance du jour. */
  origin: PuzzleOrigin | null;
  /** Séance du jour seulement : cette carte neuve vérifie une idée déjà retenue. */
  ideaTest: IdeaTest | null;
}

export interface PuzzleOrigin {
  weakness: WeaknessId;
  opponent: string | null;
  /** ISO : traverse la frontière client. */
  playedAt: string | null;
  playedSan: string | null;
  quality: MoveQuality | null;
  /** Temps restant et réflexion au moment de l'erreur ; `null` sans pendule. */
  clock: MoveClock | null;
}

/**
 * Le coup adverse immédiatement avant `moveId` dans la même partie — le
 * « setup move » du puzzle (voir `DeckPuzzle.setupMove`). `null` sans
 * `moveId`/`gameId` (puzzle sans partie d'origine), ou si `moveId` est le
 * tout premier coup de la partie.
 */
async function findSetupMove(
  s: UserScope,
  moveId: number | null,
  gameId: string | null,
): Promise<{ uci: string; san: string; fenBefore: string } | null> {
  if (moveId === null || gameId === null) return null;

  const [current] = await db.select({ ply: moves.ply }).from(moves).where(s.where(moves, eq(moves.id, moveId))).limit(1);
  if (!current || current.ply <= 1) return null;

  const [previous] = await db
    .select({ uci: moves.uci, san: moves.san, fenBefore: moves.fenBefore })
    .from(moves)
    .where(s.where(moves, eq(moves.gameId, gameId), eq(moves.ply, current.ply - 1)))
    .limit(1);

  return previous ?? null;
}

/**
 * Prochain puzzle à présenter : le plus en retard d'abord (cartes dues avant
 * cartes neuves — même ordre que `listDeckOverviews` laisserait deviner), à
 * `now` près. Restreint à `deckId` pour une séance de deck (`PuzzleSession`,
 * onglet Entraîner) ou pour la Séance du jour de l'accueil (`"daily"`) ;
 * `deckId` omis : tous decks confondus.
 *
 * `deckId === "daily"` est un cas à part : ce deck n'existe jamais dans
 * `puzzles.deck` (voir `ensureDailySet`) — la restriction se fait donc par
 * `puzzleId IN (sélection du jour pas encore notée aujourd'hui)` (voir
 * `getDailyProgress`) plutôt que par égalité de deck, et
 * SANS le filtre `due <= now` : la sélection du jour fait elle-même office de
 * « à faire aujourd'hui », qu'une carte choisie pour son échec récent ait ou
 * non déjà un `due` strictement passé.
 */
function puzzleRows(s: UserScope, where: SQL) {
  return db
    .select({
      id: puzzles.id,
      deck: puzzles.deck,
      fenBefore: puzzles.fenBefore,
      solution: puzzles.solution,
      solutionSan: puzzles.solutionSan,
      motifs: puzzles.motifs,
      moveId: puzzles.moveId,
      gameId: puzzles.gameId,
      alternatives: puzzles.alternatives,
      coachComment: puzzles.coachComment,
      playedSan: puzzles.playedSan,
      quality: puzzles.quality,
      phase: puzzles.phase,
      mateMissed: puzzles.mateMissed,
    })
    .from(reviews)
    .innerJoin(puzzles, eq(reviews.puzzleId, puzzles.id))
    .where(and(s.owns(reviews, puzzles), where))
    .orderBy(asc(reviews.due));
}

type PuzzleRow = Awaited<ReturnType<typeof puzzleRows>>[number];

async function toDeckPuzzle(s: UserScope, row: PuzzleRow): Promise<DeckPuzzle> {
  const { moveId, gameId, alternatives, playedSan, quality, phase, mateMissed, ...puzzle } = row;
  const [setupMove, [game], [played], [time]] = await Promise.all([
    findSetupMove(s, moveId, gameId),
    gameId === null
      ? []
      : db.select({ opponent: games.opponentName, playedAt: games.playedAt, timeControl: games.timeControl }).from(games).where(s.where(games, eq(games.id, gameId))).limit(1),
    moveId === null ? [] : loadPlayerMoves(s, eq(moves.id, moveId)),
    moveId === null
      ? []
      : db.select({ clockMs: moves.clockMs, thinkSeconds: moves.thinkSeconds }).from(moves).where(s.where(moves, eq(moves.id, moveId))).limit(1),
  ]);
  return {
    ...puzzle,
    ideaTest: null,
    alternatives: alternatives ?? undefined,
    setupMove,
    origin: game
      ? {
          weakness: weaknessOf({ deck: row.deck, mateMissed, motifs: row.motifs, phase, detail: played?.detail }),
          opponent: game.opponent,
          playedAt: game.playedAt?.toISOString() ?? null,
          playedSan,
          quality,
          clock: time ? moveClock(time, game.timeControl) : null,
        }
      : null,
  };
}

/** Un puzzle précis, ou `null` s'il n'appartient pas à ce compte. */
export async function getPuzzleById(userId: string, puzzleId: string): Promise<DeckPuzzle | null> {
  const s = userScope(userId);
  const [row] = await puzzleRows(s, eq(puzzles.id, puzzleId)).limit(1);
  return row ? toDeckPuzzle(s, row) : null;
}

export async function getNextDuePuzzle(userId: string, deckId?: DeckId, now: Date = new Date()): Promise<DeckPuzzle | null> {
  const s = userScope(userId);
  let row;
  if (deckId === "daily") {
    const { remainingIds } = await getDailyProgress(userId, now);
    // L'ordre de la séance, pas celui des échéances.
    const rows = remainingIds.length === 0 ? [] : await puzzleRows(s, inArray(puzzles.id, remainingIds));
    row = rows.sort((a, b) => remainingIds.indexOf(a.id) - remainingIds.indexOf(b.id))[0];
    return row ? { ...(await toDeckPuzzle(s, row)), ideaTest: await getIdeaTest(userId, row.id, now) } : null;
  } else {
    [row] = await puzzleRows(s, deckId ? and(eq(puzzles.deck, deckId), lte(reviews.due, now))! : lte(reviews.due, now)).limit(1);
  }
  return row ? toDeckPuzzle(s, row) : null;
}
