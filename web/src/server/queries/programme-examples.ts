import "server-only";

/**
 * Le concept du jour dans les parties du joueur : positions où il était là, où
 * le joueur a joué autre chose, et où cela lui a coûté des chances de gain.
 */
import { and, eq, isNotNull, ne, or, sql } from "drizzle-orm";
import type { OwnGameExample } from "@/core/programme/dto";
import { showsConcept } from "@/core/programme/concept-detectors";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { db } from "@/server/db";
import { games, moves, trainingEvents, userScope } from "@/server/db/user-scope";

export const MAX_EXAMPLES = 3;
/** Perte minimale de chances de gain, en points : en dessous, l'erreur ne se sent pas en partie. */
const MIN_LOSS = 10;
/** Le concept se lit au début de la suite ; rejouer toute la ligne du moteur serait lent. */
const LINE_PLIES = 6;

const positionId = (gameId: string, ply: number) => `${gameId}:${ply}`;

/** Une position par partie ; les plus coûteuses d'abord, celles déjà retrouvées en dernier. */
export async function findOwnGameExamples(userId: string, metaphorId: string): Promise<OwnGameExample[]> {
  const s = userScope(userId);
  const [rows, solved] = await Promise.all([
    db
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
      .where(and(s.owns(moves, games), eq(moves.byPlayer, true), ne(games.source, "local"), isNotNull(moves.bestUci), sql`${moves.bestUci} <> ${moves.uci}`)),
    db
      .selectDistinct({ id: trainingEvents.entityId })
      .from(trainingEvents)
      .where(s.where(trainingEvents, eq(trainingEvents.kind, "review"), eq(trainingEvents.score, 1))),
  ]);
  const found = new Set(solved.map(({ id }) => id));
  const candidates = rows
    // Un coup qui met mat ou finit la partie n'a pas d'évaluation après lui : ce n'est pas une erreur.
    .filter(({ cpAfter, mateAfter }) => cpAfter !== null || mateAfter !== null)
    .map((row) => {
      const isWhite = row.playerColor === "w";
      const win = { before: winPercentFromWhitePov(row.cpBefore, row.mateBefore, isWhite), after: winPercentFromWhitePov(row.cpAfter, row.mateAfter, isWhite) };
      return { ...row, win, loss: win.before - win.after, isFound: found.has(positionId(row.gameId, row.ply)) };
    })
    .filter(({ loss }) => loss >= MIN_LOSS)
    .sort((a, b) => Number(a.isFound) - Number(b.isFound) || b.loss - a.loss || b.playedAt.getTime() - a.playedAt.getTime());

  const previous = await previousMoves(userId, candidates);
  const chosen: OwnGameExample[] = [];
  for (const row of candidates) {
    if (chosen.length === MAX_EXAMPLES) break;
    if (chosen.some(({ gameId }) => gameId === row.gameId)) continue;
    const opponent = previous.get(positionId(row.gameId, row.ply - 1)) ?? null;
    const line = row.bestPv?.[0] === row.bestUci ? row.bestPv.slice(0, LINE_PLIES) : [row.bestUci!];
    if (!showsConcept(metaphorId, { fen: row.fen, line, motifs: row.motifs ?? [], previous: opponent ?? undefined, played: row.uci, win: row.win })) continue;
    chosen.push({
      gameId: row.gameId,
      ply: row.ply,
      playerColor: row.playerColor,
      opponentName: row.opponentName,
      playedAt: row.playedAt,
      opponent,
      fen: row.fen,
      bestUci: row.bestUci!,
      playedUci: row.uci,
      playedSan: row.san,
    });
  }
  return chosen;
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
