"use server";

/**
 * Pont client/serveur pour l'onglet « Ouvertures » — même rôle que
 * `server/actions/curriculum.ts` : aucune logique propre ici, juste une
 * redirection vers `server/queries/openings.ts` (l'arbre des variantes) et
 * `server/import/openings.ts` (la vérification théorique d'une position
 * unique). Les deux servent `OpeningExplorer` : la base ECO reste
 * `server-only` (~3 Mo, voir `next.config.ts`), ces actions sont son seul
 * accès depuis le bac à sable côté client.
 */
import type { OpeningBook } from "@/core/engine/opening-replies";
import type { OpponentHabits } from "@/core/engine/opponent-habits";
import { requireUser } from "@/server/auth/session";
import { getOpeningBook } from "@/server/queries/opening-book";
import { getOpponentHabits } from "@/server/queries/opponent-habits";
import type { PopularMove } from "@/server/import/lichess-explorer";
import { findBookMove, type OpeningMatch } from "@/server/import/openings";
import {
  getOpeningNodeBriefing,
  listBookContinuations,
  listPopularContinuations,
  type BookContinuation,
  type OpeningNodeBriefing,
} from "@/server/queries/openings";

export async function getBookContinuations(fen: string): Promise<BookContinuation[]> {
  return listBookContinuations(fen);
}

/** Briefing théorique temps réel (philosophie/objectif/suggestion moteur) du nœud atteint par `fen` — voir `use-opening-coaching-briefing.ts`. */
export async function getOpeningCoachingBriefing(openingId: string, fen: string): Promise<OpeningNodeBriefing | null> {
  return getOpeningNodeBriefing(openingId, fen);
}

/** Les coups d'un bot fidèle à cette ouverture ; `null` : ouverture ou variante inconnue. */
export async function loadOpeningBook(openingId: string, variationKey: string | null): Promise<OpeningBook | null> {
  return getOpeningBook(openingId, variationKey);
}

/** La même ouverture, avec ce que les vrais adversaires du joueur y ont répondu quand il avait cette couleur. */
export async function loadRealOpening(openingId: string, variationKey: string | null, playerColor: "w" | "b"): Promise<{ book: OpeningBook; habits: OpponentHabits } | null> {
  const { id: userId } = await requireUser();
  const book = getOpeningBook(openingId, variationKey);
  const habits = book && (await getOpponentHabits(userId, openingId, playerColor));
  return habits && { book, habits };
}

/** Fréquence humaine des coups depuis `fen` (Lichess Opening Explorer) — voir `use-move-popularity.ts`. */
export async function getMovePopularity(fen: string): Promise<PopularMove[]> {
  return listPopularContinuations(fen);
}

/**
 * La position atteinte après un coup d'exploration libre est-elle elle-même
 * cataloguée ? Permet à `applyBookOverride` de reconnaître une transposition
 * vers la théorie même en dehors de la ligne de référence choisie.
 */
export async function checkBookMove(fen: string): Promise<OpeningMatch | null> {
  return findBookMove(fen);
}
