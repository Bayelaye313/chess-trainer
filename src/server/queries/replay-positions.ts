import "server-only";

/**
 * « Termine ta partie » : les parties où le joueur a eu un net avantage sans
 * gagner, et ce qu'ont donné ses reprises contre le bot.
 *
 * Une reprise est une partie locale ordinaire, reliée à la partie d'origine
 * par un `training_events` : `entityId` = la reprise, `sourceGameId` =
 * l'origine, `score` = 1, 0,5 ou 0, et `null` tant qu'elle n'est pas finie.
 */
import { and, desc, eq, isNotNull, ne, or } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";
import type { BotProfileId } from "@/core/chess/bot-profiles";
import { botLikeOpponent } from "@/core/chess/suggested-bot";
import { findReplayStart, type ReplayPly, type ReplayStart } from "@/core/training/replay-position";

export interface ReplayPosition extends ReplayStart {
  gameId: string;
  playerColor: "w" | "b";
  opponentName: string | null;
  /** Le bot du niveau de l'adversaire d'origine. */
  opponentBot: BotProfileId;
  timeControl: string | null;
  playedAt: Date;
  /** Comment la partie d'origine a fini. */
  ending: "draw" | "loss" | "timeout";
  /** Reprises terminées. */
  attempts: number;
  /** Gagnée au moins une fois en reprise. */
  converted: boolean;
}

/** Reprises de ce compte, finies ou non. */
async function listReplays(userId: string) {
  return db
    .select({ gameId: trainingEvents.entityId, sourceGameId: trainingEvents.sourceGameId, score: trainingEvents.score })
    .from(trainingEvents)
    .where(userScope(userId).where(trainingEvents, eq(trainingEvents.kind, "game"), isNotNull(trainingEvents.sourceGameId)));
}

/** Une reprise démarre en position gagnante : elle ne se compare pas à une partie entière. */
export async function listReplayGameIds(userId: string): Promise<Set<string>> {
  return new Set((await listReplays(userId)).map((replay) => replay.gameId));
}

/** À gagner d'abord, puis de la plus récente à la plus ancienne. */
export async function listReplayPositions(userId: string): Promise<ReplayPosition[]> {
  const s = userScope(userId);
  const [rows, replays] = await Promise.all([
    db
      .select({
        gameId: games.id,
        source: games.source,
        playerColor: games.playerColor,
        opponentName: games.opponentName,
        opponentRating: games.opponentRating,
        timeControl: games.timeControl,
        playedAt: games.playedAt,
        result: games.result,
        termination: games.termination,
        ply: moves.ply,
        byPlayer: moves.byPlayer,
        san: moves.san,
        cpBefore: moves.cpBefore,
        mateBefore: moves.mateBefore,
        clockMs: moves.clockMs,
        thinkSeconds: moves.thinkSeconds,
      })
      .from(moves)
      .innerJoin(games, eq(moves.gameId, games.id))
      .where(
        and(
          s.owns(moves, games),
          ne(games.source, "local"),
          // Sans résultat connu, la comparaison vaut NULL : la partie est écartée.
          or(and(eq(games.playerColor, "w"), ne(games.result, "1-0")), and(eq(games.playerColor, "b"), ne(games.result, "0-1"))),
        ),
      )
      .orderBy(desc(games.playedAt), games.id, moves.ply),
    listReplays(userId),
  ]);

  const byGame = new Map<string, typeof rows>();
  for (const row of rows) {
    const list = byGame.get(row.gameId);
    if (list) list.push(row);
    else byGame.set(row.gameId, [row]);
  }

  const positions = [...byGame.values()].flatMap((plies): ReplayPosition[] => {
    const { gameId, source, playerColor, opponentName, opponentRating, timeControl, playedAt, result, termination } = plies[0];
    const start = findReplayStart(plies satisfies ReplayPly[], playerColor, timeControl);
    if (!start) return [];
    const scores = replays.filter((replay) => replay.sourceGameId === gameId && replay.score !== null).map((replay) => replay.score);
    return [
      {
        ...start,
        gameId,
        playerColor,
        opponentName,
        opponentBot: botLikeOpponent({ source, timeControl, opponentRating }),
        timeControl,
        playedAt,
        ending: result === "1/2-1/2" ? "draw" : /\btime\b/i.test(termination ?? "") ? "timeout" : "loss",
        attempts: scores.length,
        converted: scores.includes(1),
      },
    ];
  });
  return positions.sort((a, b) => Number(a.converted) - Number(b.converted));
}
