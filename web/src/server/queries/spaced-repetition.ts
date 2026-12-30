import "server-only";

import { Chess } from "chess.js";
/**
 * Alimentation et interrogation des 7 decks de révision (voir
 * `core/chess/decks.ts` pour les decks et `isPuzzleWorthy`, le critère de
 * sélection). Deux familles de fonctions :
 *
 *  - `extractPuzzlesFromGame`/`extractPuzzlesFromAllGames` : transforment les
 *    coups déjà analysés (table `moves`) en puzzles (`puzzles` + carte FSRS
 *    neuve dans `reviews`) — le « moteur d'alimentation automatique ».
 *  - `submitPuzzleAnswer` : fait avancer la carte FSRS d'un puzzle après une
 *    réponse du joueur (voir `server/srs/fsrs.ts`).
 *
 * Ce fichier écrit en base, pas seulement ne la lit — une entorse assumée à
 * la convention `server/queries/*` (lectures pour Server Components, voir
 * `server/queries/games.ts`) : `server/actions/practice.ts` appelle ces
 * fonctions telles quelles côté client, et la synchro automatique
 * (`server/import/run-sync.ts`) appelle systématiquement
 * `extractPuzzlesFromGame` — une partie détectée en tâche de fond doit
 * alimenter les decks sans action supplémentaire de l'utilisateur.
 */
import { and, asc, desc, eq, gte, inArray, isNull, or } from "drizzle-orm";
import { db } from "@/server/db";
import type { MoveRow, NewPuzzle } from "@/server/db/schema";
import {
  dailySets,
  games,
  moves,
  puzzlePurges,
  puzzles,
  reviewLogs,
  reviews,
  trainingEvents,
  trainingRecommendations,
  userScope,
} from "@/server/db/user-scope";
import { categorizeDeck, isPuzzleWorthy } from "@/core/chess/decks";
import {
  composeErrorSession,
  ERROR_SESSION_SIZE,
  rankWeaknesses,
  type PlayedMove,
  type Weakness,
} from "@/core/training/error-session";
import { canTestIdea, pendingIdeas, retainedSince, type IdeaCard } from "@/core/training/idea-test";
import { loadPlayerMoves } from "@/server/queries/player-errors";
import type { PositionAnalyser } from "@/core/analysis/types";
import { IMPORT_ANALYSIS_DEPTH } from "@/server/import/constants";
import { GRADE_SCORE, initialReviewFields, scheduleReview, type ReviewGrade } from "@/server/srs/fsrs";

/**
 * Construit le puzzle (contenu immuable) pour un coup qui mérite d'être
 * révisé. `null` si le coup ne s'y prête pas — absence de coup de référence
 * (moteur en échec, cas limite) ou coup qui ne remplit aucun des critères de
 * `isPuzzleWorthy`.
 *
 * Les cartes personnelles sont enrichies en suites multi-plis lors de leur
 * extraction (voir `extendPuzzleSolution`) ; les cartes importées peuvent
 * rester mono-coup lorsqu'aucune continuation locale n'est disponible.
 */
export function puzzleFromMove(move: MoveRow, now: Date): NewPuzzle | null {
  if (!isPuzzleWorthy(move)) return null;
  if (!move.bestUci || !move.bestSan) return null;

  return {
    id: crypto.randomUUID(),
    deck: categorizeDeck({
      quality: move.quality,
      phase: move.phase,
      mateMissed: move.mateMissed,
      tactical: move.motifs.length > 0,
    }),
    gameId: move.gameId,
    moveId: move.id,
    fenBefore: move.fenBefore,
    solution: [move.bestUci],
    solutionSan: [move.bestSan],
    playedUci: move.uci,
    playedSan: move.san,
    quality: move.quality,
    phase: move.phase,
    cpLoss: move.cpLoss,
    mateMissed: move.mateMissed,
    motifs: move.motifs,
    rating: null,
    source: "local",
    createdAt: now,
  };
}

/**
 * Nombre de plis maximum d'un puzzle personnel (joueur + adversaire confondus)
 * — un enchaînement raisonnable (jusqu'à 3 coups du joueur) sans dériver vers
 * un puzzle-fleuve que plus personne ne mémorise.
 */
const MAX_PUZZLE_SOLUTION_PLIES = 5;

/**
 * Étend un puzzle personnel avec la suite que le MOTEUR recommandait déjà
 * depuis la position fautive (`move.bestPv`, capturée à l'analyse — voir
 * `EvaluatedMove.bestPv`, `evaluate-move.ts`) : premier coup = correction,
 * plis suivants = la continuation la plus probable selon le moteur (réponse
 * adverse puis meilleure suite du joueur, en alternance).
 *
 * Bug utilisateur corrigé ici (« puzzle à réviser limité à un seul coup ») :
 * la version précédente enchaînait les coups RÉELLEMENT joués ensuite dans la
 * partie — mais dès que le premier coup est corrigé, la position DIVERGE de
 * la partie réelle, et le coup suivant réellement joué n'a plus aucune raison
 * d'être légal sur ce nouvel échiquier (il répondait à l'erreur, pas à la
 * correction) : la suite s'arrêtait donc presque toujours dès le premier
 * coup. La PV du moteur, elle, reste par construction une ligne jouable
 * depuis `fenBefore`, quelle qu'ait été la suite réelle de la partie.
 *
 * Chaque coup est rejoué sur un clone chess.js : une PV tronquée ou
 * incompatible (mat déjà annoncé, coup de fin de recherche non résolu)
 * s'arrête proprement au lieu de fabriquer un puzzle illégal — voir
 * `move.bestPv` absente ou trop courte (parties analysées avant ce
 * correctif) : repli sur le seul coup connu, `backfillPersonalPuzzleLines`
 * est le seul moyen de les enrichir rétroactivement.
 */
export function extendPuzzleSolution(move: MoveRow): { solution: string[]; solutionSan: string[] } {
  if (!move.bestUci || !move.bestSan) return { solution: [], solutionSan: [] };

  const board = new Chess(move.fenBefore);
  const solution: string[] = [];
  const solutionSan: string[] = [];
  const pv = move.bestPv.length > 0 ? move.bestPv : [move.bestUci];

  for (const uci of pv) {
    if (solution.length >= MAX_PUZZLE_SOLUTION_PLIES) break;
    try {
      const played = board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined });
      solution.push(uci);
      solutionSan.push(played.san);
    } catch {
      break;
    }
  }

  return solution.length > 0 ? { solution, solutionSan } : { solution: [move.bestUci], solutionSan: [move.bestSan] };
}

/** Format "AAAA-MM-JJ" — clé du deck "Puzzles du jour" (`dailySets.day`). */
function isoDay(now: Date): string {
  return now.toISOString().slice(0, 10);
}

/** Bornes du jour UTC de `isoDay` — début inclus, lendemain exclu. */
function utcDayBounds(now: Date): { start: Date; end: Date } {
  const start = new Date(`${isoDay(now)}T00:00:00.000Z`);
  return { start, end: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
}

interface ErrorData {
  cards: IdeaCard[];
  /** Erreurs du joueur, toutes parties confondues. */
  errors: PlayedMove[];
  weaknesses: Weakness[];
}

/** Les cartes de révision, et les points faibles tirés des coups des parties. */
export async function loadErrorData(userId: string, now: Date): Promise<ErrorData> {
  const s = userScope(userId);
  const [rows, playedAt, played, logs, tests] = await Promise.all([
    db
      .select({
        id: puzzles.id,
        gameId: puzzles.gameId,
        moveId: puzzles.moveId,
        deck: puzzles.deck,
        quality: puzzles.quality,
        phase: puzzles.phase,
        mateMissed: puzzles.mateMissed,
        motifs: puzzles.motifs,
        auditedAt: puzzles.auditedAt,
        createdAt: puzzles.createdAt,
        state: reviews.state,
        due: reviews.due,
        lapses: reviews.lapses,
      })
      .from(reviews)
      .innerJoin(puzzles, eq(reviews.puzzleId, puzzles.id))
      .where(s.owns(reviews, puzzles)),
    db.select({ id: games.id, playedAt: games.playedAt }).from(games).where(s.where(games)),
    loadPlayerMoves(s, or(inArray(moves.quality, ["blunder", "inaccuracy"]), eq(moves.mateMissed, true))),
    db.select({ puzzleId: reviewLogs.puzzleId, state: reviewLogs.state, at: reviewLogs.reviewedAt }).from(reviewLogs).where(s.where(reviewLogs)).orderBy(asc(reviewLogs.reviewedAt), asc(reviewLogs.id)),
    db.select({ puzzleId: trainingEvents.entityId, at: trainingEvents.occurredAt, score: trainingEvents.score }).from(trainingEvents).where(s.where(trainingEvents, eq(trainingEvents.kind, "idea"))),
  ]);
  const history = Map.groupBy(logs, ({ puzzleId }) => puzzleId);
  const testOf = new Map(tests.map(({ puzzleId, at, score }) => [puzzleId, { at, isFound: score === 1 }]));
  const dates = new Map(playedAt.map((game) => [game.id, game.playedAt]));
  const details = new Map(played.map((move) => [move.moveId, move.detail]));
  const cards: IdeaCard[] = rows.map(({ auditedAt, createdAt, moveId, ...row }) => ({
    ...row,
    detail: moveId === null ? undefined : details.get(moveId),
    audited: auditedAt !== null,
    retainedAt: retainedSince(row.state, history.get(row.id) ?? []),
    test: testOf.get(row.id) ?? null,
    occurredAt: (row.gameId ? dates.get(row.gameId) : null) ?? createdAt,
  }));
  const errors = played.map((move) => ({ ...move, occurredAt: dates.get(move.gameId) ?? now }));
  return { cards, errors, weaknesses: rankWeaknesses(errors, cards, now) };
}

/**
 * Compose (ou relit) la séance du jour : le deck « Puzzles du jour » est une
 * VUE figée sur les autres decks, jamais une valeur de `puzzles.deck`. Le choix
 * des exercices vit dans `core/training/error-session.ts` ; ici, on le fige
 * dans `daily_sets` pour que rouvrir la page ne tire pas une autre séance.
 * Une séance incomplète et pas commencée se remplit au fil des contrôles.
 */
export async function ensureDailySet(userId: string, now: Date = new Date(), data?: ErrorData): Promise<string[]> {
  const s = userScope(userId);
  const day = isoDay(now);
  const [existing] = await db.select().from(dailySets).where(s.where(dailySets, eq(dailySets.day, day))).limit(1);
  const previous = existing?.puzzleIds ?? [];
  if (previous.length >= ERROR_SESSION_SIZE) return previous;

  const { start, end } = utcDayBounds(now);
  if (previous.length > 0) {
    const [started] = await db
      .select({ puzzleId: reviewLogs.puzzleId })
      .from(reviewLogs)
      .where(s.where(reviewLogs, inArray(reviewLogs.puzzleId, previous), gte(reviewLogs.reviewedAt, start)))
      .limit(1);
    if (started) return previous;
  }

  const { cards, weaknesses } = data ?? (await loadErrorData(userId, now));
  const added = composeErrorSession(cards, weaknesses, now, end, pendingIdeas(cards, now), canTestIdea).filter((id) => !previous.includes(id));
  const puzzleIds = [...previous, ...added].slice(0, ERROR_SESSION_SIZE);
  if (added.length > 0) {
    await db
      .insert(dailySets)
      .values(s.own({ day, puzzleIds, createdAt: now }))
      .onConflictDoUpdate({ target: [dailySets.userId, dailySets.day], set: { puzzleIds } });
  }
  return puzzleIds;
}

export interface ErrorSessionOverview {
  /** Exercices de la séance du jour ; 0 : aucune carte à travailler. */
  total: number;
  done: number;
  /** Quand ceux déjà faits l'ont été. */
  doneAt: Date[];
  weaknesses: Weakness[];
}

/** Les cartes d'erreurs de la séance du jour. */
export async function getErrorSessionOverview(userId: string, now: Date = new Date()): Promise<ErrorSessionOverview> {
  const data = await loadErrorData(userId, now);
  const progress = await getDailyProgress(userId, now, data);
  return {
    total: progress.puzzleIds.length,
    done: progress.doneIds.length,
    doneAt: progress.doneAt,
    weaknesses: data.weaknesses,
  };
}

export interface DailyProgress {
  /** Sélection figée du jour, dans son ordre. */
  puzzleIds: string[];
  /** Puzzles de la sélection déjà notés aujourd'hui (au moins un `review_logs`). */
  doneIds: string[];
  /** Première note du jour de chacun. */
  doneAt: Date[];
  /** Ceux qui restent à faire — ce que sert le deck « Puzzles du jour ». */
  remainingIds: string[];
}

/**
 * Avancement du deck « Puzzles du jour » : un puzzle de la sélection noté
 * aujourd'hui (quelle que soit la note) est FAIT et ne se représente plus
 * avant demain — sans ce filtre, la file tournait en boucle sur les mêmes
 * puzzles et son compteur ne baissait jamais.
 */
export async function getDailyProgress(userId: string, now: Date = new Date(), data?: ErrorData): Promise<DailyProgress> {
  const s = userScope(userId);
  const puzzleIds = await ensureDailySet(userId, now, data);
  if (puzzleIds.length === 0) return { puzzleIds, doneIds: [], doneAt: [], remainingIds: [] };
  const { start } = utcDayBounds(now);
  const logged = await db
    .select({ puzzleId: reviewLogs.puzzleId, at: reviewLogs.reviewedAt })
    .from(reviewLogs)
    .where(s.where(reviewLogs, inArray(reviewLogs.puzzleId, puzzleIds), gte(reviewLogs.reviewedAt, start)))
    .orderBy(desc(reviewLogs.reviewedAt));
  // Du plus récent au plus ancien : la première note du jour l'emporte.
  const done = new Map(logged.map((row) => [row.puzzleId, row.at]));
  return {
    puzzleIds,
    doneIds: puzzleIds.filter((id) => done.has(id)),
    doneAt: [...done.values()],
    remainingIds: puzzleIds.filter((id) => !done.has(id)),
  };
}

export interface ExtractionResult {
  /** Coups du joueur passés en revue (candidats, qu'ils aient produit un puzzle ou non). */
  scanned: number;
  /** Nouveaux puzzles effectivement créés. */
  created: number;
}

/**
 * Filtre les coups qui ont déjà un puzzle (voir l'index unique
 * `puzzles_move_idx`, `schema/puzzles.ts`), puis crée puzzle + carte FSRS
 * neuve pour chacun des autres qui le mérite. Un seul point d'extraction pour
 * `extractPuzzlesFromGame` et `extractPuzzlesFromAllGames` ci-dessous : c'est
 * ce qui rend les deux idempotentes de la même façon, qu'on les relance une
 * fois ou dix.
 */
async function extractPuzzlesFromMoves(userId: string, candidateMoves: readonly MoveRow[], now: Date): Promise<ExtractionResult> {
  if (candidateMoves.length === 0) return { scanned: 0, created: 0 };
  const s = userScope(userId);

  const alreadyPuzzled = new Set(
    (
      await db
        .select({ moveId: puzzles.moveId })
        .from(puzzles)
        .where(s.where(puzzles, inArray(puzzles.moveId, candidateMoves.map((m) => m.id))))
    ).map((row) => row.moveId),
  );
  // Pierres tombales de l'audit Stockfish (`scripts/audit-game-puzzles.mts`) :
  // un puzzle purgé ne renaît jamais à l'extraction suivante.
  const purged = new Set(
    (
      await db
        .select({ moveId: puzzlePurges.moveId })
        .from(puzzlePurges)
        .where(s.where(puzzlePurges, inArray(puzzlePurges.moveId, candidateMoves.map((m) => m.id))))
    ).map((row) => row.moveId),
  );

  let created = 0;
  for (const move of candidateMoves) {
    if (alreadyPuzzled.has(move.id) || purged.has(move.id)) continue;
    const puzzle = puzzleFromMove(move, now);
    if (!puzzle) continue;
    const line = extendPuzzleSolution(move);
    puzzle.solution = line.solution;
    puzzle.solutionSan = line.solutionSan;

    await db.insert(puzzles).values(s.own(puzzle));
    await db.insert(reviews).values(s.own({ puzzleId: puzzle.id, ...initialReviewFields(now) }));
    created += 1;
  }

  return { scanned: candidateMoves.length, created };
}

/**
 * Alimente les decks à partir des coups déjà analysés d'UNE partie — pensé
 * pour être appelé juste après son import ou son analyse.
 */
export async function extractPuzzlesFromGame(
  userId: string,
  gameId: string,
  now: Date = new Date(),
): Promise<ExtractionResult> {
  const s = userScope(userId);
  const candidateMoves = await db
    .select()
    .from(moves)
    .where(s.where(moves, eq(moves.gameId, gameId), eq(moves.byPlayer, true)));

  return extractPuzzlesFromMoves(userId, candidateMoves, now);
}

/**
 * Scan global : rattrape les coups déjà en base qui mériteraient un puzzle
 * mais n'en ont pas encore (parties importées avant l'existence de ce
 * service, par exemple). Coûte un aller-retour complet sur `moves` — pensé
 * pour tourner ponctuellement (script, tâche de fond), pas à chaque
 * chargement de page.
 */
export async function extractPuzzlesFromAllGames(userId: string, now: Date = new Date()): Promise<ExtractionResult> {
  const s = userScope(userId);
  const candidateMoves = await db.select().from(moves).where(s.where(moves, eq(moves.byPlayer, true)));
  return extractPuzzlesFromMoves(userId, candidateMoves, now);
}

/**
 * Recalcule `bestPv` pour les coups déjà en base qui ont produit un puzzle
 * personnel mais n'ont jamais eu leur PV moteur capturée (parties analysées
 * avant l'ajout de `EvaluatedMove.bestPv` — voir son docstring). Un seul appel
 * moteur par coup concerné (`analyser.analyse(fenBefore)`), jamais une
 * ré-analyse complète des parties : seuls les coups qui ont déjà mérité un
 * puzzle sont concernés, un ensemble borné même sur un historique conséquent.
 *
 * À exécuter une fois (`npm run backfill:puzzle-lines`), puis
 * `backfillPersonalPuzzleLines` pour propager la PV désormais disponible aux
 * puzzles déjà créés.
 */
export async function backfillMoveBestPv(analyser: PositionAnalyser): Promise<{ scanned: number; updated: number }> {
  // user-scope: maintenance — script d'exploitation sur toute la base, sans chemin HTTP.
  const personalPuzzles = await db.select({ moveId: puzzles.moveId }).from(puzzles).where(eq(puzzles.source, "local"));
  const moveIds = [...new Set(personalPuzzles.map((puzzle) => puzzle.moveId).filter((id): id is number => id !== null))];
  if (moveIds.length === 0) return { scanned: 0, updated: 0 };

  const candidateMoves = (await db.select().from(moves).where(inArray(moves.id, moveIds))).filter(
    (move) => move.bestUci !== null && move.bestPv.length === 0,
  );

  let updated = 0;
  for (const move of candidateMoves) {
    const evaluation = await analyser.analyse(move.fenBefore, { depth: IMPORT_ANALYSIS_DEPTH });
    if (evaluation.pv.length === 0) continue;
    await db.update(moves).set({ bestPv: evaluation.pv }).where(eq(moves.id, move.id));
    updated += 1;
  }
  return { scanned: candidateMoves.length, updated };
}

/**
 * Étend les cartes personnelles déjà créées (source `local`, jamais les
 * puzzles importés externes) avec la PV moteur désormais disponible
 * (`move.bestPv`) — rattrape les puzzles créés AVANT ce correctif, dont le
 * coup n'avait alors persisté que `bestUci` (voir `extendPuzzleSolution`) ;
 * n'écrit que si la nouvelle ligne est effectivement plus longue. Appeler
 * `backfillMoveBestPv` d'abord sur le même historique, sans quoi `bestPv`
 * reste vide et cette fonction n'a rien de neuf à propager.
 */
export async function backfillPersonalPuzzleLines(): Promise<{ scanned: number; extended: number }> {
  // user-scope: maintenance — script d'exploitation sur toute la base, sans chemin HTTP.
  const personalPuzzles = await db.select().from(puzzles).where(eq(puzzles.source, "local"));
  if (personalPuzzles.length === 0) return { scanned: 0, extended: 0 };

  const moveIds = personalPuzzles.map((puzzle) => puzzle.moveId).filter((id): id is number => id !== null);
  const moveRows = moveIds.length === 0 ? [] : await db.select().from(moves).where(inArray(moves.id, moveIds));
  const moveById = new Map(moveRows.map((row) => [row.id, row]));

  let extended = 0;
  for (const puzzle of personalPuzzles) {
    if (puzzle.moveId === null) continue;
    const move = moveById.get(puzzle.moveId);
    if (!move) continue;
    const line = extendPuzzleSolution(move);
    if (line.solution.length <= puzzle.solution.length) continue;
    await db.update(puzzles).set({ solution: line.solution, solutionSan: line.solutionSan }).where(eq(puzzles.id, puzzle.id));
    extended += 1;
  }
  return { scanned: personalPuzzles.length, extended };
}

export interface SubmitPuzzleAnswerInput {
  puzzleId: string;
  grade: ReviewGrade;
  /** Coup effectivement joué sur cette tentative, pour rejouer la séance plus tard. */
  playedUci?: string | null;
  solvedMs?: number | null;
  /** La carte vérifiait une idée (`DeckPuzzle.ideaTest`). */
  isIdeaTest?: boolean;
}

/**
 * Fait avancer la carte FSRS d'un puzzle après la réponse du joueur et
 * journalise la tentative. Renvoie `false` sans rien écrire si le puzzle n'a
 * pas de carte de révision — ne devrait arriver que si `puzzles`/`reviews`
 * ont divergé (insertion de puzzle contournant ce service).
 */
export async function submitPuzzleAnswer(
  userId: string,
  input: SubmitPuzzleAnswerInput,
  now: Date = new Date(),
): Promise<boolean> {
  const s = userScope(userId);
  const [current] = await db.select().from(reviews).where(s.where(reviews, eq(reviews.puzzleId, input.puzzleId))).limit(1);
  if (!current) return false;

  const { card, log } = scheduleReview(current, input.grade, now);

  await db.update(reviews).set(card).where(s.where(reviews, eq(reviews.puzzleId, input.puzzleId)));
  await db.insert(reviewLogs).values(
    s.own({
      ...log,
      puzzleId: input.puzzleId,
      playedUci: input.playedUci ?? null,
      solvedMs: input.solvedMs ?? null,
    }),
  );
  await db.insert(trainingEvents).values(
    s.own({
      id: crypto.randomUUID(),
      kind: "puzzle" as const,
      entityId: input.puzzleId,
      score: GRADE_SCORE[input.grade],
      seconds: input.solvedMs == null ? undefined : input.solvedMs / 1000,
      occurredAt: now,
    }),
  );
  // Une carte déjà travaillée ne vérifie plus rien, quoi que dise le client.
  if (input.isIdeaTest && current.state === 0) {
    await db.insert(trainingEvents).values(s.own({ id: crypto.randomUUID(), kind: "idea" as const, entityId: input.puzzleId, score: input.grade === "again" ? 0 : 1, occurredAt: now }));
  }
  await completePuzzleRecommendation(userId, input.puzzleId, now);

  return true;
}

/**
 * Ferme UNE carte puzzle de la « Séance du jour » : celle de ce puzzle s'il en
 * a une, sinon la plus prioritaire encore ouverte (la séance de l'accueil
 * enchaîne les puzzles dus, pas forcément celui de la carte cliquée). Jamais
 * toutes d'un coup : chaque puzzle résolu fait avancer la séance d'une carte.
 */
async function completePuzzleRecommendation(userId: string, puzzleId: string, completedAt: Date): Promise<void> {
  const s = userScope(userId);
  const open = and(eq(trainingRecommendations.entityType, "puzzle"), isNull(trainingRecommendations.completedAt));
  const [exact] = await db
    .select({ id: trainingRecommendations.id })
    .from(trainingRecommendations)
    .where(s.where(trainingRecommendations, open, eq(trainingRecommendations.entityId, puzzleId)))
    .limit(1);
  const [target] = exact
    ? [exact]
    : await db
        .select({ id: trainingRecommendations.id })
        .from(trainingRecommendations)
        .where(s.where(trainingRecommendations, open))
        .orderBy(desc(trainingRecommendations.priority))
        .limit(1);
  if (!target) return;
  await db
    .update(trainingRecommendations)
    .set({ completedAt })
    .where(s.where(trainingRecommendations, eq(trainingRecommendations.id, target.id)));
}
