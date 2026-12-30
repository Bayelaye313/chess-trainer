/**
 * Se souvenir d'une position n'est pas comprendre l'idée. Une fois une carte
 * retenue, la séance glisse sans prévenir une autre erreur du même type, tirée
 * d'une autre partie et jamais travaillée.
 */
import { weaknessOf, type ErrorCard, type WeaknessId } from "./error-session";

/** Une carte retenue : FSRS l'a sortie de l'apprentissage. */
const RETAINED_STATE = 2;

/**
 * Les erreurs qui partagent une vraie idée. « Ouverture », « finale »,
 * « position » et « avantage gaspillé » disent où l'erreur arrive, pas ce qu'il
 * fallait voir : en réussir une ne prouve rien sur la suivante.
 */
const IDEAS: ReadonlySet<WeaknessId> = new Set<WeaknessId>([
  "missed_mate", "back_rank_mate", "allowed_mate", "fork", "pin", "skewer", "discovered_attack", "hanging_piece", "lost_material", "missed_material",
]);

export interface IdeaCard extends ErrorCard {
  /** Depuis quand la carte est retenue ; `null` si elle ne l'est pas. */
  retainedAt: Date | null;
  /** La dernière fois qu'elle a servi à vérifier une idée. */
  testedAt: Date | null;
}

export interface PendingIdea {
  id: WeaknessId;
  /** La carte retenue la plus récente : celle qui déclenche la vérification. */
  source: IdeaCard;
  /** Parties déjà connues par une carte retenue : la vérification vient d'ailleurs. */
  knownGames: ReadonlySet<string | null>;
}

/** Début de la période retenue en cours. `logs` : dans l'ordre, avec l'état d'AVANT chaque réponse. */
export function retainedSince(state: number, logs: readonly { state: number; at: Date }[]): Date | null {
  if (state !== RETAINED_STATE) return null;
  let first = logs.length - 1;
  while (first > 0 && logs[first].state === RETAINED_STATE) first -= 1;
  return logs[first]?.at ?? null;
}

/** Les idées à vérifier, de la plus ancienne à la plus récente : une vérification par carte nouvellement retenue. */
export function pendingIdeas(cards: readonly IdeaCard[]): PendingIdea[] {
  const pending: PendingIdea[] = [];
  for (const [id, group] of Map.groupBy(cards, weaknessOf)) {
    if (!IDEAS.has(id)) continue;
    const retained = group.filter((card) => card.retainedAt).sort((a, b) => b.retainedAt!.getTime() - a.retainedAt!.getTime());
    const source = retained[0];
    if (!source || group.some(({ testedAt }) => testedAt && testedAt >= source.retainedAt!)) continue;
    pending.push({ id, source, knownGames: new Set(retained.map(({ gameId }) => gameId)) });
  }
  return pending.sort((a, b) => a.source.retainedAt!.getTime() - b.source.retainedAt!.getTime());
}

/** Cette carte jamais travaillée peut-elle vérifier cette idée ? */
export const canTestIdea = (card: ErrorCard, idea: PendingIdea): boolean =>
  card.state === 0 && card.audited && weaknessOf(card) === idea.id && !idea.knownGames.has(card.gameId);
