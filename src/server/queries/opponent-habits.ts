import "server-only";
import { and, asc, eq, lte, ne } from "drizzle-orm";
import { Chess } from "chess.js";
import { readOpponentHabits, type OpponentHabits } from "@/core/engine/opponent-habits";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { getOpeningBook } from "./opening-book";

/** Au-delà, une position ne revient presque jamais d'une partie à l'autre. */
const LAST_PLY = 30;

/** Ce que les adversaires en ligne du joueur ont répondu dans cette ouverture, quand il avait cette couleur ; `null` : ouverture inconnue. */
export async function getOpponentHabits(userId: string, openingId: string, playerColor: "w" | "b"): Promise<OpponentHabits | null> {
  const book = getOpeningBook(openingId, null);
  if (!book) return null;
  const rows = await db
    .select({ gameId: moves.gameId, uci: moves.uci, fenBefore: moves.fenBefore, byPlayer: moves.byPlayer })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(userScope(userId).owns(moves, games), ne(games.source, "local"), eq(games.playerColor, playerColor), lte(moves.ply, LAST_PLY)))
    .orderBy(asc(moves.gameId), asc(moves.ply));
  const board = new Chess();
  for (const uci of book.line) board.move(uci);
  return readOpponentHabits(book, board.fen(), [...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((list) => ({ moves: list })));
}
