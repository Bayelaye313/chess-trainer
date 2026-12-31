import "server-only";
/** « Avec ou sans les dames » (page Progrès), et l'échange de dames qu'une partie ne demandait pas. */
import { and, asc, eq, gte, inArray, isNotNull, ne } from "drizzle-orm";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { computeQueenEffect, wasFreeQueenTrade, type QueenEffect, type QueenGame } from "@/core/training/queen-effect";
import { sanLine } from "@/core/training/trade-choice";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { readTradeBank } from "@/server/queries/trade-bank";

/** Coup 20, aux Blancs de jouer. */
const LATER_PLY = 39;

/** Les deux dames, ou aucune ; `null` quand un seul camp a la sienne. */
function queensOf(fen: string): boolean | null {
  const board = fen.split(" ")[0];
  const white = board.includes("Q");
  return white === board.includes("q") ? white : null;
}

export async function getQueenEffect(userId: string): Promise<QueenEffect | null> {
  const s = userScope(userId);
  const rows = await db
    .select({
      gameId: moves.gameId,
      playerColor: games.playerColor,
      result: games.result,
      ply: moves.ply,
      byPlayer: moves.byPlayer,
      side: moves.side,
      phase: moves.phase,
      fen: moves.fenBefore,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(s.owns(moves, games), ne(games.source, "local"), isNotNull(games.result), gte(moves.ply, 11)));
  const played = [...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((plies): QueenGame => {
    const { result, playerColor } = plies[0];
    const later = plies.find(({ ply }) => ply === LATER_PLY);
    return {
      points: result === "1/2-1/2" ? 0.5 : Number(result === (playerColor === "w" ? "1-0" : "0-1")),
      hasQueensLater: later ? queensOf(later.fen) : null,
      moves: plies.flatMap(({ phase, byPlayer: isOwn, side, fen, cpBefore, mateBefore, cpAfter, mateAfter }) => {
        const hasQueens = queensOf(fen);
        if (phase === "opening" || hasQueens === null || (cpBefore === null && mateBefore === null) || (cpAfter === null && mateAfter === null)) return [];
        return [{ isOwn, hasQueens, before: winPercentFromWhitePov(cpBefore, mateBefore, side === "w"), after: winPercentFromWhitePov(cpAfter, mateAfter, side === "w") }];
      }),
    };
  });
  return computeQueenEffect(played);
}

export interface FreeQueenTrade {
  gameId: string;
  ply: number;
  san: string;
  opponentName: string | null;
  playedAt: Date;
  /** Chances de gain en échangeant, et en gardant les dames avec `keepSan`. */
  chances: { trade: number; keep: number };
  keepSan: string;
}

/** Échanges de dames lancés par le joueur que rien n'imposait, du plus récent au plus ancien. */
export async function listFreeQueenTrades(userId: string, onlyGame?: string): Promise<FreeQueenTrade[]> {
  const s = userScope(userId);
  const { queens } = await readTradeBank(userId);
  const free = new Map(Object.entries(queens).filter(([id, checked]) => wasFreeQueenTrade(checked) && (!onlyGame || id.startsWith(`${onlyGame}:`))));
  if (free.size === 0) return [];
  const rows = await db
    .select({ gameId: moves.gameId, ply: moves.ply, san: moves.san, fen: moves.fenBefore, opponentName: games.opponentName, playedAt: games.playedAt })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(s.owns(moves, games), eq(moves.byPlayer, true), inArray(moves.gameId, [...new Set([...free.keys()].map((id) => id.slice(0, id.lastIndexOf(":"))))])))
    .orderBy(asc(moves.ply));
  return rows
    .flatMap(({ fen, ...move }): FreeQueenTrade[] => {
      const checked = free.get(`${move.gameId}:${move.ply}`);
      return checked ? [{ ...move, chances: { trade: checked.trade.chances, keep: checked.keep.chances }, keepSan: sanLine(fen, checked.keep.line)[0] }] : [];
    })
    .toSorted((a, b) => b.playedAt.getTime() - a.playedAt.getTime());
}

export interface QueenNote {
  trade: FreeQueenTrade;
  effect: QueenEffect;
}

/** L'échange de dames à signaler dans cette partie ; `null` s'il s'imposait, ou si le joueur ne joue pas mieux avec les dames. */
export async function getQueenNote(userId: string, gameId: string): Promise<QueenNote | null> {
  const [trade] = await listFreeQueenTrades(userId, gameId);
  if (!trade) return null;
  const effect = await getQueenEffect(userId);
  return effect?.verdict === "with" ? { trade, effect } : null;
}
