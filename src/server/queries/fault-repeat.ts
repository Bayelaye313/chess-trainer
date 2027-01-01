import "server-only";
import { and, asc, desc, eq, inArray, isNotNull, ne } from "drizzle-orm";
import { db } from "@/server/db";
import { games, moves, userScope } from "@/server/db/user-scope";
import { CHAIN_FAULT } from "@/core/training/error-chains";
import { familyOf, reasonOf, REPEAT_GAMES, type FaultFamily, type FaultRepeat } from "@/core/training/fault-repeat";
import { costlyMoves } from "@/core/training/point-costs";
import { toPosition, type MoveRow } from "@/server/queries/debrief";

type Game = Pick<typeof games.$inferSelect, "id" | "opponentName" | "playerColor">;

type Families = ReadonlyMap<number, FaultFamily>;

/**
 * Rejouer les suites du moteur prend du temps, et une partie déjà analysée ne
 * change plus : ses familles sont gardées en mémoire, jusqu'à une nouvelle analyse.
 */
const MAX_KEPT = 500;
const globalForFamilies = globalThis as unknown as { __chessTrainerFaultFamilies?: Map<string, { analysis: string; families: Families }> };
const kept = (globalForFamilies.__chessTrainerFaultFamilies ??= new Map());

function familiesOf(game: Game, played: readonly MoveRow[]): Families {
  const analysis = played.map(({ id, cpAfter, mateAfter, bestUci }) => `${id}:${cpAfter}:${mateAfter}:${bestUci}`).join();
  const known = kept.get(game.id);
  const families = known?.analysis === analysis ? known.families : readFamilies(game, played);
  // La dernière lue passe en fin de file.
  kept.delete(game.id);
  kept.set(game.id, { analysis, families });
  if (kept.size > MAX_KEPT) kept.delete(kept.keys().next().value!);
  return families;
}

/** La famille de chaque vraie faute du joueur, par demi-coup. */
function readFamilies({ id: gameId, opponentName, playerColor }: Game, played: readonly MoveRow[]): Families {
  const families = new Map<number, FaultFamily>();
  for (const { move, before, loss } of costlyMoves(played, true)) {
    if (loss < CHAIN_FAULT) continue;
    const position = toPosition({ gameId, opponentName, ply: move.ply, before, after: before - loss }, playerColor, played);
    const family = position && familyOf(reasonOf(position));
    if (family) families.set(move.ply, family);
  }
  return families;
}

const COLUMNS = { id: games.id, opponentName: games.opponentName, playerColor: games.playerColor };

async function loadFamilies(userId: string, list: readonly Game[]): Promise<Families[]> {
  const rows = await db.select().from(moves).where(userScope(userId).where(moves, inArray(moves.gameId, list.map(({ id }) => id)))).orderBy(asc(moves.ply));
  const byGame = Map.groupBy(rows, (move) => move.gameId);
  const all: Families[] = [];
  for (const game of list) {
    all.push(familiesOf(game, byGame.get(game.id) ?? []));
    // Le premier calcul dure : les autres pages passent entre deux parties.
    await new Promise((resolve) => setImmediate(resolve));
  }
  return all;
}

/** Les dernières parties analysées contre des humains, sans `gameId`. */
async function loadOthers(userId: string, gameId?: string): Promise<Families[]> {
  const s = userScope(userId);
  const others = await db
    .select(COLUMNS)
    .from(games)
    .where(
      s.where(
        games,
        and(
          ne(games.source, "local"),
          gameId ? ne(games.id, gameId) : undefined,
          isNotNull(games.result),
          // Seulement les parties analysées.
          inArray(games.id, db.select({ id: moves.gameId }).from(moves).where(s.where(moves))),
        ),
      ),
    )
    .orderBy(desc(games.playedAt))
    .limit(REPEAT_GAMES);
  return loadFamilies(userId, others);
}

/** Prépare la comparaison pendant que le joueur cherche son coup. */
export async function prepareFaultRepeat(userId: string): Promise<void> {
  await loadOthers(userId);
}

/** La faute jouée à ce coup, cherchée dans les autres parties récentes contre des humains ; `null` si elle ne se compare pas. */
export async function getFaultRepeat(userId: string, gameId: string, ply: number): Promise<FaultRepeat | null> {
  const game = await db.select(COLUMNS).from(games).where(userScope(userId).where(games, eq(games.id, gameId))).limit(1);
  const family = (await loadFamilies(userId, game))[0]?.get(ply);
  if (!family) return null;
  const others = await loadOthers(userId, gameId);
  return { family, games: others.filter((families) => [...families.values()].includes(family)).length, compared: others.length };
}
