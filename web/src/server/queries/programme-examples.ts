import "server-only";

/**
 * Ce que les parties du joueur disent des concepts du Programme : positions où
 * une idée était là, où il a joué autre chose, et où cela lui a coûté des
 * chances de gain.
 */
import { and, count, eq, isNotNull, ne, or, sql } from "drizzle-orm";
import type { OwnGameExample } from "@/core/programme/dto";
import { conceptsPlayed, showsConcept, type ConceptLine } from "@/core/programme/concept-detectors";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";

export const MAX_EXAMPLES = 3;
/** Perte minimale de chances de gain, en points : en dessous, l'erreur ne se sent pas en partie. */
const MIN_LOSS = 10;
/** Le concept se lit au début de la suite ; rejouer toute la ligne du moteur serait lent. */
const LINE_PLIES = 6;

const positionId = (gameId: string, ply: number) => `${gameId}:${ply}`;

/** Les erreurs coûteuses des parties importées, avec le coup adverse qui précède. */
async function missedChances(userId: string) {
  const s = userScope(userId);
  const rows = await db
    .select({
      gameId: moves.gameId,
      ply: moves.ply,
      playerColor: games.playerColor,
      opponentName: games.opponentName,
      playedAt: games.playedAt,
      fen: moves.fenBefore,
      uci: moves.uci,
      san: moves.san,
      bestUci: moves.bestUci,
      bestPv: moves.bestPv,
      motifs: moves.motifs,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(s.owns(moves, games), eq(moves.byPlayer, true), ne(games.source, "local"), isNotNull(moves.bestUci), sql`${moves.bestUci} <> ${moves.uci}`));
  const missed = rows
    // Un coup qui met mat ou finit la partie n'a pas d'évaluation après lui : ce n'est pas une erreur.
    .filter(({ cpAfter, mateAfter }) => cpAfter !== null || mateAfter !== null)
    .map((row) => {
      const isWhite = row.playerColor === "w";
      const win = { before: winPercentFromWhitePov(row.cpBefore, row.mateBefore, isWhite), after: winPercentFromWhitePov(row.cpAfter, row.mateAfter, isWhite) };
      return { ...row, win, loss: win.before - win.after };
    })
    .filter(({ loss }) => loss >= MIN_LOSS);
  const previous = await previousMoves(userId, missed);
  return missed.map((row) => ({ ...row, opponent: previous.get(positionId(row.gameId, row.ply - 1)) ?? null }));
}

type MissedChance = Awaited<ReturnType<typeof missedChances>>[number];

function conceptLine({ fen, bestUci, bestPv, motifs, opponent, uci, win }: MissedChance): ConceptLine {
  return { fen, line: bestPv?.[0] === bestUci ? bestPv.slice(0, LINE_PLIES) : [bestUci!], motifs: motifs ?? [], previous: opponent ?? undefined, played: uci, win };
}

/** Une position par partie ; les plus coûteuses d'abord, celles déjà retrouvées en dernier. */
export async function findOwnGameExamples(userId: string, metaphorId: string): Promise<OwnGameExample[]> {
  const s = userScope(userId);
  const [missed, solved] = await Promise.all([
    missedChances(userId),
    db
      .selectDistinct({ id: trainingEvents.entityId })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "review"), eq(trainingEvents.score, 1))),
  ]);
  const found = new Set(solved.map(({ id }) => id));
  const isFound = ({ gameId, ply }: MissedChance) => Number(found.has(positionId(gameId, ply)));
  const candidates = missed.sort((a, b) => isFound(a) - isFound(b) || b.loss - a.loss || b.playedAt.getTime() - a.playedAt.getTime());

  const chosen: OwnGameExample[] = [];
  for (const row of candidates) {
    if (chosen.length === MAX_EXAMPLES) break;
    if (chosen.some(({ gameId }) => gameId === row.gameId)) continue;
    if (!showsConcept(metaphorId, conceptLine(row))) continue;
    chosen.push({
      gameId: row.gameId,
      ply: row.ply,
      playerColor: row.playerColor,
      opponentName: row.opponentName,
      playedAt: row.playedAt,
      opponent: row.opponent,
      fen: row.fen,
      bestUci: row.bestUci!,
      playedUci: row.uci,
      playedSan: row.san,
    });
  }
  return chosen;
}

export interface MissedConcept {
  id: string;
  /** Parties où le bon coup appliquait cette idée, et où le joueur a joué autre chose. */
  games: number;
}

/** Relire toutes les erreurs prend une seconde ou deux : gardé tant que les parties ne changent pas. */
const missedConceptsCache = new Map<string, { version: string; concepts: MissedConcept[] }>();
const MAX_CACHED_USERS = 50;

/** Idées manquées dans les parties du joueur, les plus fréquentes d'abord. */
export async function getMissedConcepts(userId: string): Promise<MissedConcept[]> {
  const s = userScope(userId);
  const [{ games: gameCount, last }] = await db
    .select({ games: count(), last: sql<number | null>`max(${games.analysedAt})` })
    .from(games)
    .where(s.where(games, isNotNull(games.analysedAt)));
  const version = `${gameCount}:${last}`;
  const cached = missedConceptsCache.get(userId);
  if (cached?.version === version) return cached.concepts;

  const gamesOf = new Map<string, Set<string>>();
  for (const row of await missedChances(userId)) {
    for (const id of conceptsPlayed(conceptLine(row))) gamesOf.set(id, (gamesOf.get(id) ?? new Set()).add(row.gameId));
  }
  const concepts = [...gamesOf].map(([id, ids]) => ({ id, games: ids.size })).sort((a, b) => b.games - a.games || a.id.localeCompare(b.id));
  if (missedConceptsCache.size >= MAX_CACHED_USERS) missedConceptsCache.clear();
  missedConceptsCache.set(userId, { version, concepts });
  return concepts;
}

/** SQLite limite la taille d'une condition : la recherche se fait par lots. */
const BATCH = 100;

async function previousMoves(userId: string, positions: readonly { gameId: string; ply: number }[]) {
  const byId = new Map<string, NonNullable<OwnGameExample["opponent"]>>();
  for (let start = 0; start < positions.length; start += BATCH) {
    const rows = await db
      .select({ gameId: moves.gameId, ply: moves.ply, fenBefore: moves.fenBefore, uci: moves.uci, san: moves.san })
      .from(moves)
      .where(userScope(userId).where(moves, or(...positions.slice(start, start + BATCH).map(({ gameId, ply }) => and(eq(moves.gameId, gameId), eq(moves.ply, ply - 1))))));
    for (const { gameId, ply, ...move } of rows) byId.set(positionId(gameId, ply), move);
  }
  return byId;
}
