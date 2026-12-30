import "server-only";

/**
 * « Échanger ou garder ? » : des positions de vraies parties où le choix compte.
 * Chaque réponse est un `training_events` de type `trade` : `entityId` =
 * « partie:demi-coup », `score` selon `TRADE_SCORE`.
 */
import { and, asc, eq, inArray, isNotNull } from "drizzle-orm";
import type { LastAnswer } from "@/core/training/opportunities";
import { drawTradeSession, listTrades, rightChoice, sanLine, TRADE_SCORE, tradeReason, type TradeChoice, type TradeReason } from "@/core/training/trade-choice";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import { readTradeBank } from "@/server/queries/trade-bank";

export interface TradePosition {
  id: string;
  gameId: string;
  ply: number;
  fen: string;
  /** Le coup qui vient d'être joué. */
  previousUci: string | null;
  /** Camp au trait. */
  color: "w" | "b";
  /** La position était celle du joueur, ou celle de son adversaire. */
  isOwn: boolean;
  opponentName: string | null;
  openingName: string | null;
  /** Coup de la partie. */
  playedSan: string;
  right: TradeChoice;
  /** Les échanges possibles. */
  trades: string[];
  /** Le meilleur coup de chaque choix, ses chances de gain et sa suite. */
  options: Record<TradeChoice, { uci: string; chances: number; line: string[] }>;
  reason: TradeReason | null;
}

/** Une série équilibrée ; vide tant qu'aucune position n'est prête. */
export async function drawTrades(userId: string, size?: number): Promise<TradePosition[]> {
  const s = userScope(userId);
  const [bank, answers] = await Promise.all([
    readTradeBank(userId),
    db
      .select({ id: trainingEvents.entityId, score: trainingEvents.score, at: trainingEvents.occurredAt })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "trade"), isNotNull(trainingEvents.score)))
      .orderBy(asc(trainingEvents.occurredAt)),
  ]);
  const existing = new Set((await db.select({ id: games.id }).from(games).where(s.owns(games))).map(({ id }) => id));
  const known = Object.entries(bank.positions).flatMap(([id, checked]) => {
    const right = rightChoice(checked);
    const gameId = id.slice(0, id.lastIndexOf(":"));
    return right && existing.has(gameId) ? [{ id, gameId, ply: Number(id.slice(gameId.length + 1)), right, checked }] : [];
  });
  // Le dernier essai sur une position l'emporte.
  const drawn = drawTradeSession(known, new Map(answers.map(({ id, score, at }): [string, LastAnswer] => [id, { score: score!, at: at.getTime() }])), undefined, size);
  if (drawn.length === 0) return [];

  const rows = await db
    .select({
      gameId: moves.gameId,
      ply: moves.ply,
      side: moves.side,
      byPlayer: moves.byPlayer,
      san: moves.san,
      uci: moves.uci,
      fen: moves.fenBefore,
      opponentName: games.opponentName,
      openingName: games.openingName,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(s.owns(moves, games), inArray(moves.gameId, drawn.map(({ gameId }) => gameId)), inArray(moves.ply, drawn.flatMap(({ ply }) => [ply - 1, ply]))));
  const at = new Map(rows.map((row) => [`${row.gameId}:${row.ply}`, row]));

  return drawn.flatMap(({ id, gameId, ply, right, checked }): TradePosition[] => {
    const move = at.get(id);
    if (!move) return [];
    const { fen } = move;
    const option = (choice: TradeChoice) => ({ uci: checked[choice].line[0], chances: checked[choice].chances, line: sanLine(fen, checked[choice].line) });
    return [
      {
        id,
        gameId,
        ply,
        fen,
        previousUci: at.get(`${gameId}:${ply - 1}`)?.uci ?? null,
        color: move.side,
        isOwn: move.byPlayer,
        opponentName: move.opponentName,
        openingName: move.openingName,
        playedSan: move.san,
        right,
        trades: listTrades(fen),
        options: { trade: option("trade"), keep: option("keep") },
        reason: tradeReason(fen, checked, right),
      },
    ];
  });
}

export interface TradeAnswer {
  gameId: string;
  ply: number;
  score: number;
  /** Temps pris pour choisir, sans le coup montré ensuite. */
  seconds: number;
}

const VALID_SCORES: ReadonlySet<number> = new Set(Object.values(TRADE_SCORE));
const MAX_SECONDS = 600;

/** Ignoré (renvoie `false`) si la position n'est pas à cet utilisateur ou si la réponse est invalide : tout vient du client. */
export async function recordTradeAnswer(userId: string, { gameId, ply, score, seconds }: TradeAnswer): Promise<boolean> {
  if (!VALID_SCORES.has(score) || !Number.isInteger(ply) || !Number.isFinite(seconds)) return false;
  const id = `${gameId}:${ply}`;
  const s = userScope(userId);
  const [[position], { positions }] = await Promise.all([
    db
      .select({ id: moves.id })
      .from(moves)
      .where(s.where(moves, eq(moves.gameId, gameId), eq(moves.ply, ply)))
      .limit(1),
    readTradeBank(userId),
  ]);
  if (!position || !Object.hasOwn(positions, id)) return false;
  await db.insert(trainingEvents).values(
    s.own({
      id: crypto.randomUUID(),
      kind: "trade" as const,
      entityId: id,
      sourceGameId: gameId,
      score,
      seconds: Math.min(MAX_SECONDS, Math.max(0, seconds)),
      occurredAt: new Date(),
    }),
  );
  return true;
}
