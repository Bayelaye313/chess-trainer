import "server-only";

/**
 * Prépare « Échanger ou garder ? » : après chaque synchronisation, Stockfish
 * compare en tâche de fond le meilleur échange et le meilleur autre coup, dans
 * les parties pas encore vues. Seules les positions au choix net sont gardées,
 * et tous les échanges de dames lancés par le joueur.
 * Interrompu, il reprend à la partie où il s'était arrêté.
 */
import { and, asc, desc, eq, ne } from "drizzle-orm";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import type { AuditEngine } from "@/core/puzzle/game-puzzle-verdict";
import { isFreeChoice, listTrades, rightChoice, type CheckedTrade, type TradeOption } from "@/core/training/trade-choice";
import { Chess, type Square } from "chess.js";
import { uciOf } from "@/core/analysis/evaluate-move";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { StockfishProcess } from "@/server/engine/stockfish-process";
import { readTradeBank, writeTradeBank } from "@/server/queries/trade-bank";

type ClosableEngine = AuditEngine & { quit(): void };

const DEPTH = 15;
/** Demi-coups gardés pour expliquer. */
const LINE_PLIES = 7;

/** Le meilleur coup parmi `options`. */
async function searchAmong(engine: AuditEngine, fen: string, options: readonly string[]): Promise<TradeOption | null> {
  const [best] = await engine.analyse(fen, DEPTH, 1, options.join(" "));
  if (!best) return null;
  const chances = best.kind === "cp" ? winPercentFromWhitePov(best.v, null, true) : winPercentFromWhitePov(null, best.v, true);
  return { chances: Math.round(chances * 10) / 10, line: best.pv.slice(0, LINE_PLIES) };
}

async function comparePosition(engine: AuditEngine, fen: string, trades: readonly string[]): Promise<CheckedTrade | null> {
  const all = listTrades(fen);
  const others = new Chess(fen).moves({ verbose: true }).map(uciOf).filter((uci) => !all.includes(uci));
  if (others.length === 0) return null;
  const trade = await searchAmong(engine, fen, trades);
  const keep = trade && (await searchAmong(engine, fen, others));
  return trade && keep ? { trade, keep } : null;
}

const isQueenTake = (fen: string, uci: string) => new Chess(fen).get(uci.slice(0, 2) as Square)?.type === "q";

/** Parties en ligne analysées, pas encore passées au crible ; les plus récentes d'abord. */
export async function listUncheckedGames(userId: string): Promise<string[]> {
  const s = userScope(userId);
  const [rows, bank] = await Promise.all([
    db
      .selectDistinct({ id: games.id, playedAt: games.playedAt })
      .from(games)
      .innerJoin(moves, eq(moves.gameId, games.id))
      .where(and(s.owns(games, moves), ne(games.source, "local")))
      .orderBy(desc(games.playedAt)),
    readTradeBank(userId),
  ]);
  const done = new Set(bank.games);
  return rows.map(({ id }) => id).filter((id) => !done.has(id));
}

export async function checkNewTrades(userId: string, startEngine: () => Promise<ClosableEngine> = () => StockfishProcess.start()): Promise<number> {
  const s = userScope(userId);
  const pending = await listUncheckedGames(userId);
  if (pending.length === 0) return 0;
  let found = 0;
  const engine = await startEngine();
  try {
    for (const gameId of pending) {
      const plies = await db
        .select({ ply: moves.ply, san: moves.san, uci: moves.uci, byPlayer: moves.byPlayer, fen: moves.fenBefore })
        .from(moves)
        .where(s.where(moves, eq(moves.gameId, gameId)))
        .orderBy(asc(moves.ply));
      const kept: Record<string, CheckedTrade> = {};
      const queens: Record<string, CheckedTrade> = {};
      for (const [index, { ply, fen, uci, byPlayer }] of plies.entries()) {
        const previous = plies.at(index - 1);
        if (!isFreeChoice(ply, index > 0 && previous?.ply === ply - 1 ? previous.san : null)) continue;
        const trades = listTrades(fen);
        if (trades.length === 0) continue;
        const id = `${gameId}:${ply}`;
        const checked = await comparePosition(engine, fen, trades);
        if (checked && rightChoice(checked)) kept[id] = checked;
        if (!byPlayer || !trades.includes(uci) || !isQueenTake(fen, uci)) continue;
        const played = trades.length === 1 ? checked : await comparePosition(engine, fen, [uci]);
        if (played) queens[id] = played;
      }
      found += Object.keys(kept).length;
      // Relue à chaque partie : une partie finie n'est jamais à refaire.
      const bank = await readTradeBank(userId);
      await writeTradeBank(userId, { games: [...bank.games, gameId], positions: { ...bank.positions, ...kept }, queens: { ...bank.queens, ...queens } });
    }
  } finally {
    engine.quit();
  }
  return found;
}

/** Une seule préparation à la fois pour toute l'instance ; survit au rechargement à chaud. */
const globalForTrades = globalThis as unknown as { __chessTrainerTradesRunning?: boolean };

/** Lance la préparation sans attendre. */
export function startTradeCheck(userId: string): void {
  if (globalForTrades.__chessTrainerTradesRunning) return;
  globalForTrades.__chessTrainerTradesRunning = true;
  checkNewTrades(userId)
    .catch((cause) => console.error("[check-trades]", cause))
    .finally(() => {
      globalForTrades.__chessTrainerTradesRunning = false;
    });
}
