import "server-only";
import { eq } from "drizzle-orm";
import type { WeaknessId } from "@/core/training/error-session";
import { canTestIdea, pendingIdeas, readIdeaProgress, type IdeaProgress } from "@/core/training/idea-test";
import { db } from "@/server/db";
import { games, userScope } from "@/server/db/user-scope";
import { loadErrorData } from "@/server/queries/spaced-repetition";

/** La carte servie vérifie une idée : l'écran ne la nomme qu'à la fin. */
export interface IdeaTest {
  idea: WeaknessId;
  /** La partie de la carte retenue. */
  opponent: string | null;
  playedAt: string | null;
}

/** Où en est chaque idée, pour la page Progrès. */
export async function getIdeaProgress(userId: string, now = new Date()): Promise<IdeaProgress[]> {
  return readIdeaProgress((await loadErrorData(userId, now)).cards);
}

export async function getIdeaTest(userId: string, puzzleId: string, now: Date): Promise<IdeaTest | null> {
  const { cards } = await loadErrorData(userId, now);
  const card = cards.find(({ id }) => id === puzzleId);
  const pending = card && pendingIdeas(cards, now).find((idea) => canTestIdea(card, idea));
  if (!pending) return null;
  const { gameId } = pending.source;
  const [game] = gameId
    ? await db.select({ opponent: games.opponentName, playedAt: games.playedAt }).from(games).where(userScope(userId).where(games, eq(games.id, gameId))).limit(1)
    : [];
  return { idea: pending.id, opponent: game?.opponent ?? null, playedAt: game?.playedAt?.toISOString() ?? null };
}
