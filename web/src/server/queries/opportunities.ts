import "server-only";

/**
 * « Y a-t-il quelque chose ? » : positions tirées des parties du joueur, juste
 * après un coup adverse. Chaque réponse est un `training_events` de type
 * `opportunity` : `entityId` = « partie:demi-coup », `score` selon
 * `OUTCOME_SCORE`, `seconds` = temps de réponse.
 */
import { and, asc, eq, isNotNull, ne, or } from "drizzle-orm";
import { Chess } from "chess.js";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import { moveInputFromUci } from "@/core/analysis/evaluate-move";
import { ANSWER_SECONDS, classifyReply, drawSession, OUTCOME_SCORE, winSwing, type LastAnswer, type OpportunityKind } from "@/core/training/opportunities";
import { computeOpportunityReport, replyType, type OpportunityReport, type ReportCandidate } from "@/core/training/opportunity-report";
import { findAlarmSignal, type AlarmSignal } from "@/core/training/alarm-signal";
import { compareAround, type ProgressComparison } from "@/core/training/pressure-progress";
import { formatTimeControl } from "@/lib/time-control";

export interface OpportunityPosition {
  id: string;
  gameId: string;
  /** Demi-coup que le joueur doit jouer. */
  ply: number;
  kind: OpportunityKind;
  playerColor: "w" | "b";
  opponentName: string | null;
  playedAt: Date;
  /** Position avant le coup adverse, puis ce coup. */
  fenStart: string;
  opponentUci: string;
  opponentSan: string;
  fen: string;
  bestUci: string;
  bestSan: string;
  /** Suite du moteur, meilleur coup compris. */
  line: string[];
  /** Ce qui devait sauter aux yeux ; `null` si la position est calme ou si l'occasion se calcule. */
  signal: AlarmSignal | null;
  /** Ce que le joueur avait répondu dans sa partie. */
  playedSan: string;
  missed: boolean;
  /** Chances de gain du joueur, en %, avant et après le coup adverse. */
  winBefore: number;
  winAfter: number;
}

const LINE_PLIES = 5;
const positionId = (gameId: string, ply: number) => `${gameId}:${ply}`;

export function toSanLine(fen: string, uciLine: readonly string[]): string[] {
  const chess = new Chess(fen);
  const line: string[] = [];
  try {
    for (const uci of uciLine.slice(0, LINE_PLIES)) line.push(chess.move(moveInputFromUci(uci)).san);
  } catch {
    // Suite illisible : on garde les coups déjà traduits.
  }
  return line;
}

async function loadCandidates(userId: string): Promise<ReportCandidate[]> {
  const s = userScope(userId);
  const rows = await db
    .select({
      gameId: moves.gameId,
      playerColor: games.playerColor,
      ply: moves.ply,
      byPlayer: moves.byPlayer,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
      quality: moves.quality,
      phase: moves.phase,
      motifs: moves.motifs,
      uci: moves.uci,
      bestUci: moves.bestUci,
      bestSan: moves.bestSan,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(s.owns(moves, games), ne(games.source, "local")))
    .orderBy(moves.gameId, moves.ply);

  return rows.flatMap((reply, index): ReportCandidate[] => {
    const previous = rows[index - 1];
    if (!reply.byPlayer || !reply.bestUci || !previous || previous.byPlayer || previous.gameId !== reply.gameId || previous.ply !== reply.ply - 1) return [];
    const { gameId, ply, playerColor, phase, mateBefore, bestUci, bestSan } = reply;
    const classified = classifyReply(previous, reply, playerColor);
    // Le meilleur coup joué punit toujours, même si l'évaluation suivante bouge un peu.
    return classified ? [{ ...classified, missed: classified.missed && reply.uci !== bestUci, id: positionId(gameId, ply), gameId, phase, replyType: replyType(previous.uci, { mateBefore, bestUci, bestSan }, playerColor) }] : [];
  });
}

/** Du plus ancien au plus récent. */
async function loadAnswers(userId: string) {
  const rows = await db
    .select({ id: trainingEvents.entityId, score: trainingEvents.score, seconds: trainingEvents.seconds, at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "opportunity"), isNotNull(trainingEvents.score)))
    .orderBy(asc(trainingEvents.occurredAt));
  return rows.map((row) => ({ ...row, score: row.score! }));
}

export async function loadOpportunityReport(userId: string): Promise<OpportunityReport> {
  const [candidates, answers] = await Promise.all([loadCandidates(userId), loadAnswers(userId)]);
  return computeOpportunityReport(candidates, answers);
}

export interface OpportunityProgressReport extends ProgressComparison<"missed_opportunity"> {
  /** Positions différentes travaillées à l'exercice. */
  answered: number;
}

/** Erreurs adverses non punies dans les parties terminées contre des humains, avant et depuis le premier exercice. */
export async function getOpportunityProgress(userId: string): Promise<OpportunityProgressReport> {
  const s = userScope(userId);
  const [candidates, answers, played] = await Promise.all([
    loadCandidates(userId),
    loadAnswers(userId),
    db
      .selectDistinct({ id: games.id, playedAt: games.playedAt, timeControl: games.timeControl })
      .from(games)
      .innerJoin(moves, eq(moves.gameId, games.id))
      .where(and(s.owns(moves, games), eq(moves.byPlayer, true), ne(games.source, "local"), isNotNull(games.result))),
  ]);
  const byGame = Map.groupBy(candidates.filter(({ kind }) => kind === "opportunity"), ({ gameId }) => gameId);
  const measured = played.map(({ id, playedAt, timeControl }) => {
    const mistakes = byGame.get(id) ?? [];
    return {
      playedAt,
      speed: formatTimeControl(timeControl).split(" ")[0],
      tallies: { missed_opportunity: { bad: mistakes.filter(({ missed }) => missed).length, total: mistakes.length } },
    };
  });
  return {
    ...compareAround(measured, answers[0]?.at ?? null, ["missed_opportunity"]),
    answered: new Set(answers.map(({ id }) => id)).size,
  };
}

/** Une série ; vide si aucune erreur adverse n'est connue. */
export async function drawOpportunities(userId: string, size?: number): Promise<OpportunityPosition[]> {
  const s = userScope(userId);
  const [candidates, answers] = await Promise.all([loadCandidates(userId), loadAnswers(userId)]);
  // Le dernier essai sur une position l'emporte.
  const lastAnswers = new Map(answers.map(({ id, score, at }): [string, LastAnswer] => [id, { score, at: at.getTime() }]));
  const session = drawSession(candidates, lastAnswers, size);
  if (session.length === 0) return [];

  const keys = session.map(({ id, gameId }) => ({ gameId, ply: Number(id.slice(gameId.length + 1)) }));
  const rows = await db
    .select({ move: moves, playerColor: games.playerColor, opponentName: games.opponentName, playedAt: games.playedAt })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(s.owns(moves, games), or(...keys.map(({ gameId, ply }) => and(eq(moves.gameId, gameId), or(eq(moves.ply, ply), eq(moves.ply, ply - 1)))))));
  const byId = new Map(rows.map((row) => [positionId(row.move.gameId, row.move.ply), row]));

  return session.map(({ id, gameId, kind, missed }, index): OpportunityPosition => {
    const { ply } = keys[index];
    const { move: reply, playerColor, opponentName, playedAt } = byId.get(id)!;
    const opponent = byId.get(positionId(gameId, ply - 1))!.move;
    const swing = winSwing(opponent, reply, playerColor === "w");
    const uciLine = (reply.bestPv.length > 0 ? reply.bestPv : [reply.bestUci!]).slice(0, LINE_PLIES);
    const line = toSanLine(reply.fenBefore, uciLine);
    return {
      id,
      gameId,
      ply,
      kind,
      playerColor,
      opponentName,
      playedAt,
      fenStart: opponent.fenBefore,
      opponentUci: opponent.uci,
      opponentSan: opponent.san,
      fen: reply.fenBefore,
      bestUci: reply.bestUci!,
      bestSan: reply.bestSan ?? line[0] ?? reply.bestUci!,
      line,
      signal: kind === "opportunity" ? findAlarmSignal({ fenStart: opponent.fenBefore, opponentUci: opponent.uci, fen: reply.fenBefore, line: uciLine }) : null,
      playedSan: reply.san,
      missed,
      winBefore: Math.round(swing.before),
      winAfter: Math.round(swing.after),
    };
  });
}

export interface OpportunityAnswer {
  gameId: string;
  ply: number;
  score: number;
  seconds: number;
}

const VALID_SCORES: ReadonlySet<number | null> = new Set(Object.values(OUTCOME_SCORE).filter((score) => score !== null));

/** Ignoré (renvoie `false`) si la position n'est pas à cet utilisateur ou si la réponse est invalide : tout vient du client. */
export async function recordOpportunityAnswer(userId: string, { gameId, ply, score, seconds }: OpportunityAnswer): Promise<boolean> {
  if (!VALID_SCORES.has(score) || !Number.isFinite(seconds)) return false;
  const s = userScope(userId);
  const [position] = await db
    .select({ id: moves.id })
    .from(moves)
    .where(s.where(moves, eq(moves.gameId, gameId), eq(moves.ply, ply), eq(moves.byPlayer, true)))
    .limit(1);
  if (!position) return false;
  await db.insert(trainingEvents).values(
    s.own({
      id: crypto.randomUUID(),
      kind: "opportunity" as const,
      entityId: positionId(gameId, ply),
      sourceGameId: gameId,
      score,
      seconds: Math.min(ANSWER_SECONDS, Math.max(0, seconds)),
      occurredAt: new Date(),
    }),
  );
  return true;
}
