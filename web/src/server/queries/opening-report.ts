import "server-only";
import { and, asc, desc, eq, isNotNull, ne } from "drizzle-orm";
import { Chess } from "chess.js";
import { uciOf } from "@/core/analysis/evaluate-move";
import { buildOpeningReport, followOpening, type OpeningReport } from "@/core/training/opening-report";
import { db } from "@/server/db";
import { games, moves, sparringSessions, userScope } from "@/server/db/user-scope";
import { getOpeningBook } from "./opening-book";
import { getOpponentHabits } from "./opponent-habits";

/** L'ouverture choisie pour une partie contre un bot. */
export interface ChosenOpening {
  openingId: string;
  variationKey: string | null;
  /** « Comme tes vrais adversaires ». */
  isReal: boolean;
}

/** Une séance de sparring de même identifiant que la partie : c'est ce qui les relie. */
export async function recordOpeningGame(userId: string, gameId: string, { openingId, variationKey, isReal }: ChosenOpening, targetElo: number): Promise<void> {
  await db.insert(sparringSessions).values(userScope(userId).own({ id: gameId, openingId, variationKey, policy: isReal ? ("human" as const) : ("book" as const), targetElo, startedAt: new Date() }));
}

/** Les parties précédentes prises en compte. */
const MAX_PREVIOUS = 20;

export interface OpeningGameReport extends OpeningReport {
  openingId: string;
  /** Coups théoriques des parties précédentes dans cette ouverture, avec cette couleur ; la plus récente d'abord. */
  previous: number[];
  /** Ses parties en ligne dans cette ouverture, et celles où il est sorti le premier. */
  online: { games: number; exits: number };
}

function readMoves(pgn: string): string[] {
  const board = new Chess();
  board.loadPgn(pgn);
  return board.history({ verbose: true }).map(uciOf);
}

/**
 * Clôt l'ouverture d'une partie terminée et en dresse le bilan ; `null` si la
 * partie n'en avait pas, ou si le joueur n'a rien joué. `firstExitPly` : coups
 * joués avant son premier écart, même repris.
 */
export async function finishOpeningGame(userId: string, gameId: string, firstExitPly: number | null): Promise<OpeningGameReport | null> {
  const s = userScope(userId);
  const [game] = await db
    .select({ openingId: sparringSessions.openingId, variationKey: sparringSessions.variationKey, playerColor: games.playerColor, pgn: games.pgn, result: games.result })
    .from(sparringSessions)
    .innerJoin(games, eq(games.id, sparringSessions.id))
    .where(and(s.owns(sparringSessions, games), eq(sparringSessions.id, gameId)))
    .limit(1);
  if (!game?.openingId || !game.pgn || !game.result) return null;
  const book = getOpeningBook(game.openingId, game.variationKey);
  const played = readMoves(game.pgn);
  if (!book || played.length < (game.playerColor === "w" ? 1 : 2)) return null;

  const evaluated = await db
    .select({ ply: moves.ply, san: moves.san, bestSan: moves.bestSan, cpBefore: moves.cpBefore, mateBefore: moves.mateBefore, cpAfter: moves.cpAfter, mateAfter: moves.mateAfter })
    .from(moves)
    .where(s.where(moves, eq(moves.gameId, gameId), eq(moves.byPlayer, true)))
    .orderBy(asc(moves.ply));
  const report = buildOpeningReport(book, played, game.playerColor, firstExitPly, evaluated);
  const outcome = game.result === "1/2-1/2" ? "draw" : (game.result === "1-0") === (game.playerColor === "w") ? "win" : "loss";
  await db
    .update(sparringSessions)
    .set({ finishedAt: new Date(), result: outcome, theoryExitPly: firstExitPly ?? (report.endedBy === "player" ? report.ply : null) })
    .where(s.where(sparringSessions, eq(sparringSessions.id, gameId)));

  const [previous, habits] = await Promise.all([listPrevious(userId, gameId, game.openingId, game.playerColor), getOpponentHabits(userId, game.openingId, game.playerColor)]);
  return { ...report, openingId: game.openingId, previous, online: { games: habits?.gameCount ?? 0, exits: habits?.playerExits ?? 0 } };
}

async function listPrevious(userId: string, gameId: string, openingId: string, playerColor: "w" | "b"): Promise<number[]> {
  const rows = await db
    .select({ variationKey: sparringSessions.variationKey, pgn: games.pgn, exitPly: sparringSessions.theoryExitPly })
    .from(sparringSessions)
    .innerJoin(games, eq(games.id, sparringSessions.id))
    .where(and(userScope(userId).owns(sparringSessions, games), eq(sparringSessions.openingId, openingId), ne(sparringSessions.id, gameId), eq(games.playerColor, playerColor), isNotNull(sparringSessions.finishedAt)))
    .orderBy(desc(sparringSessions.startedAt))
    .limit(MAX_PREVIOUS);
  return rows.flatMap(({ variationKey, pgn, exitPly }) => {
    const book = getOpeningBook(openingId, variationKey);
    return book && pgn ? [followOpening(book, readMoves(pgn), playerColor, exitPly).knownMoves] : [];
  });
}
