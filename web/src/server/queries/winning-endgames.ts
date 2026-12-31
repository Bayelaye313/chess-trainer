import "server-only";

/**
 * « Gagne ta finale » : les finales gagnantes que le joueur n'a pas gagnées.
 * Chaque essai est un `training_events` de type `endgame` : `entityId` =
 * « partie:demi-coup », suivi de « :pendule » s'il est chronométré ; `score` = 1
 * si la finale est gagnée d'une traite, 0 dès que le gain s'échappe.
 */
import { and, desc, eq, inArray, isNotNull, ne, or } from "drizzle-orm";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { parseTimeControl } from "@/core/chess/move-times";
import { countGestures, endgameKind, missedGesture, SERIOUS_LOSS, type EndgameKind, type GestureCount } from "@/core/training/endgame-method";
import { compareAround, type ProgressComparison } from "@/core/training/pressure-progress";
import { findReturning } from "@/core/training/returning";
import { findWinningEndgame, sortEndgames, type EndgameProgress } from "@/core/training/winning-endgame";
import { formatTimeControl } from "@/lib/time-control";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";

export interface EndgamePosition extends EndgameProgress {
  id: string;
  gameId: string;
  /** Demi-coup à rejouer en premier. */
  ply: number;
  fen: string;
  kind: EndgameKind;
  /** Le coup adverse qui vient d'être joué. */
  previousUci: string | null;
  playerColor: "w" | "b";
  opponentName: string | null;
  playedAt: Date;
  /** Comment la partie a fini. */
  ending: "draw" | "loss" | "timeout";
  /** Le coup de la partie qui a laissé échapper le gain ; `null` s'il a fui autrement. */
  escapeSan: string | null;
  clockMs: number | null;
  incrementMs: number;
  attempts: number;
}

const entityIdOf = (gameId: string, ply: number, isTimed: boolean) => `${gameId}:${ply}${isTimed ? ":pendule" : ""}`;

const hasWon = ({ playerColor, result }: { playerColor: "w" | "b"; result: string | null }) => result === (playerColor === "w" ? "1-0" : "0-1");

/** À gagner d'abord, de la plus récente à la plus ancienne. `onlyGames` évite de relire toutes les parties. */
export async function listWinningEndgames(userId: string, onlyGames?: readonly string[]): Promise<EndgamePosition[]> {
  const s = userScope(userId);
  const [rows, answers] = await Promise.all([
    db
      .select({
        gameId: games.id,
        playerColor: games.playerColor,
        opponentName: games.opponentName,
        timeControl: games.timeControl,
        playedAt: games.playedAt,
        result: games.result,
        termination: games.termination,
        ply: moves.ply,
        byPlayer: moves.byPlayer,
        phase: moves.phase,
        san: moves.san,
        uci: moves.uci,
        fenBefore: moves.fenBefore,
        cpBefore: moves.cpBefore,
        mateBefore: moves.mateBefore,
        cpAfter: moves.cpAfter,
        mateAfter: moves.mateAfter,
        clockMs: moves.clockMs,
        thinkSeconds: moves.thinkSeconds,
      })
      .from(moves)
      .innerJoin(games, eq(moves.gameId, games.id))
      .where(
        and(
          s.owns(moves, games),
          ne(games.source, "local"),
          onlyGames && inArray(games.id, [...onlyGames]),
          // Sans résultat connu, la comparaison vaut NULL : la partie est écartée.
          or(and(eq(games.playerColor, "w"), ne(games.result, "1-0")), and(eq(games.playerColor, "b"), ne(games.result, "0-1"))),
        ),
      )
      .orderBy(desc(games.playedAt), games.id, moves.ply),
    db
      .select({ id: trainingEvents.entityId, score: trainingEvents.score })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "endgame"), isNotNull(trainingEvents.score))),
  ]);
  const scores = Map.groupBy(answers, ({ id }) => id);
  const isWon = (id: string) => scores.get(id)?.some(({ score }) => score === 1) ?? false;

  const positions = [...Map.groupBy(rows, ({ gameId }) => gameId).values()].flatMap((plies): EndgamePosition[] => {
    const { gameId, playerColor, opponentName, timeControl, playedAt, result, termination } = plies[0];
    const found = findWinningEndgame(plies, playerColor, timeControl);
    if (!found) return [];
    const { start, last, isDecisive, clockMs } = found;
    const isDraw = result === "1/2-1/2";
    const id = entityIdOf(gameId, start.ply, false);
    const timedId = entityIdOf(gameId, start.ply, true);
    return [
      {
        id,
        gameId,
        ply: start.ply,
        fen: start.fenBefore,
        kind: endgameKind(start.fenBefore),
        previousUci: plies.find(({ ply }) => ply === start.ply - 1)?.uci ?? null,
        playerColor,
        opponentName,
        playedAt,
        ending: isDraw ? "draw" : /\btime\b/i.test(termination ?? "") ? "timeout" : "loss",
        // Un pat finit la partie : aucune évaluation après lui.
        escapeSan: isDecisive || (isDraw && last.ply === plies[plies.length - 1].ply) ? last.san : null,
        clockMs,
        incrementMs: (parseTimeControl(timeControl)?.incrementSeconds ?? 0) * 1000,
        attempts: (scores.get(id)?.length ?? 0) + (scores.get(timedId)?.length ?? 0),
        isWon: isWon(id),
        isWonOnTime: isWon(timedId),
      },
    ];
  });
  return sortEndgames(positions);
}

/** Les essais sans pendule, seuls à décider si une finale est acquise. */
async function listAttempts(userId: string) {
  const rows = await db
    .select({ id: trainingEvents.entityId, gameId: trainingEvents.sourceGameId, score: trainingEvents.score, at: trainingEvents.occurredAt })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "endgame"), isNotNull(trainingEvents.score)));
  return rows.filter(({ id }) => !id.endsWith(":pendule")).map(({ score, ...row }) => ({ ...row, isWon: score === 1 }));
}

/** La finale ratée que la séance d'aujourd'hui fait refaire, même une fois refaite ; `null` s'il n'y en a pas. */
export async function getReturningEndgame(userId: string, now = new Date()): Promise<{ position: EndgamePosition; doneAt: Date | null } | null> {
  const attempts = await listAttempts(userId);
  const returning = findReturning(attempts.map(({ isWon, ...attempt }) => ({ ...attempt, isRight: isWon })), now);
  if (returning.length === 0) return null;
  const ids = new Set(returning.map(({ id }) => id));
  const gameIds = new Set(attempts.flatMap(({ id, gameId }) => (gameId && ids.has(id) ? [gameId] : [])));
  const positions = await listWinningEndgames(userId, [...gameIds]);
  // Une partie supprimée, ou réanalysée autrement, ne revient plus.
  for (const { id, doneAt } of returning) {
    const position = positions.find((one) => one.id === id);
    if (position) return { position, doneAt };
  }
  return null;
}

export interface EndgameProgressReport extends ProgressComparison<"escaped"> {
  /** Finales à reprendre, et celles gagnées d'une traite sans pendule. */
  practice: { available: number; won: number };
}

/** Finales gagnantes que le joueur n'a pas gagnées, avant et depuis son premier essai. */
export async function getEndgameProgress(userId: string): Promise<EndgameProgressReport> {
  const s = userScope(userId);
  const [rows, attempts] = await Promise.all([
    db
      .select({
        gameId: games.id,
        playedAt: games.playedAt,
        timeControl: games.timeControl,
        playerColor: games.playerColor,
        result: games.result,
        ply: moves.ply,
        byPlayer: moves.byPlayer,
        phase: moves.phase,
        cpBefore: moves.cpBefore,
        mateBefore: moves.mateBefore,
        cpAfter: moves.cpAfter,
        mateAfter: moves.mateAfter,
        clockMs: moves.clockMs,
        thinkSeconds: moves.thinkSeconds,
      })
      .from(moves)
      .innerJoin(games, eq(moves.gameId, games.id))
      .where(and(s.owns(moves, games), ne(games.source, "local"), isNotNull(games.result)))
      .orderBy(games.id, moves.ply),
    listAttempts(userId),
  ]);
  const played = [...Map.groupBy(rows, ({ gameId }) => gameId).values()].map((plies) => {
    const [game] = plies;
    const isWinning = findWinningEndgame(plies, game.playerColor, game.timeControl) !== null;
    return {
      playedAt: game.playedAt,
      speed: formatTimeControl(game.timeControl).split(" ")[0],
      tallies: { escaped: { bad: Number(isWinning && !hasWon(game)), total: Number(isWinning) } },
    };
  });
  const since = attempts.length > 0 ? new Date(Math.min(...attempts.map(({ at }) => at.getTime()))) : null;
  return {
    ...compareAround(played, since, ["escaped"]),
    practice: { available: played.filter(({ tallies }) => tallies.escaped.bad > 0).length, won: new Set(attempts.filter(({ isWon }) => isWon).map(({ id }) => id)).size },
  };
}

export interface EndgameLessons {
  /** Parties arrivées en finale et analysées. */
  games: number;
  gestures: GestureCount[];
}

/** Les gestes manqués sur les grosses fautes de finale du joueur, toutes parties en ligne confondues. */
export async function getEndgameLessons(userId: string): Promise<EndgameLessons> {
  const s = userScope(userId);
  const rows = await db
    .select({
      gameId: moves.gameId,
      playerColor: games.playerColor,
      ply: moves.ply,
      byPlayer: moves.byPlayer,
      uci: moves.uci,
      bestUci: moves.bestUci,
      fen: moves.fenBefore,
      cpBefore: moves.cpBefore,
      mateBefore: moves.mateBefore,
      cpAfter: moves.cpAfter,
      mateAfter: moves.mateAfter,
    })
    .from(moves)
    .innerJoin(games, eq(moves.gameId, games.id))
    .where(and(s.owns(moves, games), ne(games.source, "local"), eq(moves.phase, "endgame"), or(isNotNull(moves.cpBefore), isNotNull(moves.mateBefore)), or(isNotNull(moves.cpAfter), isNotNull(moves.mateAfter))))
    .orderBy(moves.gameId, moves.ply);

  const mistakes = rows.flatMap((move, index) => {
    if (!move.byPlayer) return [];
    const { gameId, fen, uci, bestUci, ply } = move;
    const isWhite = move.playerColor === "w";
    const loss = winPercentFromWhitePov(move.cpBefore, move.mateBefore, isWhite) - winPercentFromWhitePov(move.cpAfter, move.mateAfter, isWhite);
    if (loss < SERIOUS_LOSS) return [];
    const next = rows.at(index + 1);
    const replyUci = next?.gameId === gameId && next.ply === ply + 1 ? next.bestUci : null;
    return [{ gameId, gesture: missedGesture({ fen, playedUci: uci, bestUci, replyUci }) }];
  });
  return { games: new Set(rows.map(({ gameId }) => gameId)).size, gestures: countGestures(mistakes) };
}

export interface EndgameAnswer {
  gameId: string;
  ply: number;
  isTimed: boolean;
  isWon: boolean;
  /** Temps de réflexion du joueur, sans celui du moteur. */
  seconds: number;
}

const MAX_SECONDS = 1800;

/** Ignoré (renvoie `false`) si la position n'est pas à cet utilisateur ou si la réponse est invalide : tout vient du client. */
export async function recordEndgameAnswer(userId: string, { gameId, ply, isTimed, isWon, seconds }: EndgameAnswer): Promise<boolean> {
  if (!Number.isInteger(ply) || !Number.isFinite(seconds) || typeof isWon !== "boolean") return false;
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
      kind: "endgame" as const,
      entityId: entityIdOf(gameId, ply, isTimed),
      sourceGameId: gameId,
      score: isWon ? 1 : 0,
      seconds: Math.min(MAX_SECONDS, Math.max(0, seconds)),
      occurredAt: new Date(),
    }),
  );
  return true;
}
