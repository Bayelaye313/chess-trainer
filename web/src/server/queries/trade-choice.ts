import "server-only";

/**
 * « Échanger ou garder ? » : des positions de vraies parties où le choix compte.
 * Chaque réponse est un `training_events` de type `trade` : `entityId` =
 * « partie:demi-coup », `score` selon `TRADE_SCORE`.
 */
import { and, asc, eq, inArray, isNotNull, ne } from "drizzle-orm";
import { TRADES_PER_DAY } from "@/core/training/day-session";
import type { LastAnswer } from "@/core/training/opportunities";
import { compareAround, type ProgressComparison, type Tally } from "@/core/training/pressure-progress";
import { findReturning } from "@/core/training/returning";
import { drawTradeSession, isTrade, listTrades, rightChoice, sanLine, TRADE_SCORE, tradeReason, type CheckedTrade, type TradeChoice, type TradeReason } from "@/core/training/trade-choice";
import { formatTimeControl } from "@/lib/time-control";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import { readTradeBank, type TradeBank } from "@/server/queries/trade-bank";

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

interface KnownTrade {
  id: string;
  gameId: string;
  ply: number;
  right: TradeChoice;
  checked: CheckedTrade;
}

/** Les positions au choix net, d'après la réserve. */
function listKnown({ positions }: TradeBank): KnownTrade[] {
  return Object.entries(positions).flatMap(([id, checked]) => {
    const right = rightChoice(checked);
    const gameId = id.slice(0, id.lastIndexOf(":"));
    return right ? [{ id, gameId, ply: Number(id.slice(gameId.length + 1)), right, checked }] : [];
  });
}

/** Dans l'ordre des réponses. */
async function listAnswers(userId: string): Promise<{ id: string; score: number; at: Date }[]> {
  const rows = await db
    .select({ id: trainingEvents.entityId, score: trainingEvents.score, at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "trade"), isNotNull(trainingEvents.score)))
    .orderBy(asc(trainingEvents.occurredAt));
  return rows.map(({ score, ...row }) => ({ ...row, score: score! }));
}

/** Une série équilibrée ; vide tant qu'aucune position n'est prête. */
export async function drawTrades(userId: string, size?: number): Promise<TradePosition[]> {
  const s = userScope(userId);
  const [bank, answers, owned] = await Promise.all([readTradeBank(userId), listAnswers(userId), db.select({ id: games.id }).from(games).where(s.owns(games))]);
  const existing = new Set(owned.map(({ id }) => id));
  const known = listKnown(bank).filter(({ gameId }) => existing.has(gameId));
  // Le dernier essai sur une position l'emporte.
  return loadPositions(userId, drawTradeSession(known, new Map(answers.map(({ id, score, at }): [string, LastAnswer] => [id, { score, at: at.getTime() }])), undefined, size));
}

/** Les choix ratés que la séance d'aujourd'hui fait refaire, même une fois refaits. */
export async function getReturningTrades(userId: string, now = new Date()): Promise<{ position: TradePosition; doneAt: Date | null }[]> {
  const returning = findReturning((await listAnswers(userId)).map(({ id, score, at }) => ({ id, isRight: score === TRADE_SCORE.right, at })), now);
  if (returning.length === 0) return [];
  const known = new Map(listKnown(await readTradeBank(userId)).map((trade) => [trade.id, trade]));
  const positions = await loadPositions(userId, returning.flatMap(({ id }) => known.get(id) ?? []));
  const loaded = new Map(positions.map((position) => [position.id, position]));
  // Une partie supprimée ne revient plus.
  return returning
    .flatMap(({ id, doneAt }) => {
      const position = loaded.get(id);
      return position ? [{ position, doneAt }] : [];
    })
    .slice(0, TRADES_PER_DAY);
}

/** Dans l'ordre reçu, sans celles dont la partie n'existe plus. */
async function loadPositions(userId: string, drawn: readonly KnownTrade[]): Promise<TradePosition[]> {
  if (drawn.length === 0) return [];
  const s = userScope(userId);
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

/** `missed` : bon échange laissé passer ; `hasty` : pièce échangée à tort. */
export type TradeMistake = "missed" | "hasty";

export interface TradeProgressReport extends ProgressComparison<TradeMistake> {
  /** Parties où aucun échange n'a encore été cherché. */
  unchecked: number;
  /** Positions ratées au moins une fois à l'exercice, et celles réussies au dernier essai. */
  practice: { failed: number; recovered: number };
}

const NO_CASE = { bad: 0, total: 0 };

/** Les choix nets du joueur dans ses parties, avant et depuis son premier essai à l'exercice. */
export async function getTradeProgress(userId: string): Promise<TradeProgressReport> {
  const s = userScope(userId);
  const bank = await readTradeBank(userId);
  const trades = listKnown(bank);
  const [answers, played, own] = await Promise.all([
    listAnswers(userId),
    db.select({ id: games.id, playedAt: games.playedAt, timeControl: games.timeControl }).from(games).where(s.where(games, ne(games.source, "local"))),
    db
      .select({ gameId: moves.gameId, ply: moves.ply, uci: moves.uci, fen: moves.fenBefore })
      .from(moves)
      .innerJoin(games, eq(moves.gameId, games.id))
      .where(and(s.owns(moves, games), ne(games.source, "local"), eq(moves.byPlayer, true), inArray(moves.gameId, [...new Set(trades.map(({ gameId }) => gameId))]))),
  ]);
  const known = new Map(trades.map(({ id, right }) => [id, right]));
  const tallies = new Map<string, Record<TradeMistake, Tally>>();
  for (const { gameId, ply, uci, fen } of own) {
    const right = known.get(`${gameId}:${ply}`);
    if (!right) continue;
    const game = tallies.get(gameId) ?? { missed: NO_CASE, hasty: NO_CASE };
    const mistake: TradeMistake = right === "trade" ? "missed" : "hasty";
    const isWrong = isTrade(fen, uci) !== (right === "trade");
    tallies.set(gameId, { ...game, [mistake]: { bad: game[mistake].bad + Number(isWrong), total: game[mistake].total + 1 } });
  }
  const failed = [...Map.groupBy(answers, ({ id }) => id).values()].filter((tries) => tries.some(({ score }) => score < TRADE_SCORE.right));
  const checked = new Set(bank.games);
  const measured = played.filter(({ id }) => checked.has(id));
  return {
    ...compareAround(
      measured.map(({ id, playedAt, timeControl }) => ({ playedAt, speed: formatTimeControl(timeControl).split(" ")[0], tallies: tallies.get(id) ?? { missed: NO_CASE, hasty: NO_CASE } })),
      answers[0]?.at ?? null,
      ["missed", "hasty"],
    ),
    unchecked: played.length - measured.length,
    practice: { failed: failed.length, recovered: failed.filter((tries) => tries.at(-1)?.score === TRADE_SCORE.right).length },
  };
}
