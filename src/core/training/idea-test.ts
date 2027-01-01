/**
 * Se souvenir d'une position n'est pas comprendre l'idée. Une fois une carte
 * retenue, la séance glisse sans prévenir une autre erreur du même type, tirée
 * d'une autre partie et jamais travaillée. L'idée ratée revient à la séance
 * suivante, sur une autre position, jusqu'à ce qu'elle soit acquise.
 */
import { startOfUtcDay } from "./priority";
import { weaknessOf, type ErrorCard, type WeaknessId } from "./error-session";

/** Une carte retenue : FSRS l'a sortie de l'apprentissage. */
const RETAINED_STATE = 2;
/** Vérifications réussies d'affilée, sur des positions différentes : une seule peut être un coup de chance. */
export const ACQUIRED_STREAK = 2;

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
  /** Quand elle a servi à vérifier une idée, à son premier passage ; `null` si elle n'a pas servi à ça. */
  test: { at: Date; isFound: boolean } | null;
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

/** Les vérifications d'une idée, de la plus récente à la plus ancienne. */
const testsOf = (group: readonly IdeaCard[]) => group.flatMap(({ test }) => test ?? []).sort((a, b) => b.at.getTime() - a.at.getTime());

const isAcquired = (tests: readonly { isFound: boolean }[]) => tests.length >= ACQUIRED_STREAK && tests.slice(0, ACQUIRED_STREAK).every(({ isFound }) => isFound);

const retainedCards = (group: readonly IdeaCard[]) => group.filter(({ retainedAt }) => retainedAt).sort((a, b) => b.retainedAt!.getTime() - a.retainedAt!.getTime());

function groupByIdea(cards: readonly IdeaCard[]): [WeaknessId, IdeaCard[]][] {
  return [...Map.groupBy(cards, weaknessOf)].filter(([id]) => IDEAS.has(id));
}

/**
 * Les idées à vérifier, celle qui attend depuis le plus longtemps d'abord.
 * Pas encore acquise : une vérification par jour. Acquise : seulement quand une
 * nouvelle carte du même type est retenue.
 */
export function pendingIdeas(cards: readonly IdeaCard[], now: Date): PendingIdea[] {
  const today = startOfUtcDay(now);
  return groupByIdea(cards)
    .flatMap(([id, group]) => {
      const retained = retainedCards(group);
      const source = retained[0];
      if (!source) return [];
      const tests = testsOf(group);
      const last = tests[0]?.at;
      if (last && (last >= today || (isAcquired(tests) && last >= source.retainedAt!))) return [];
      return [{ idea: { id, source, knownGames: new Set(retained.map(({ gameId }) => gameId)) }, since: last && !isAcquired(tests) ? last : source.retainedAt! }];
    })
    .sort((a, b) => a.since.getTime() - b.since.getTime())
    .map(({ idea }) => idea);
}

/** Cette carte jamais travaillée peut-elle vérifier cette idée ? */
export const canTestIdea = (card: ErrorCard, idea: Pick<PendingIdea, "id" | "knownGames">): boolean =>
  card.state === 0 && card.audited && weaknessOf(card) === idea.id && !idea.knownGames.has(card.gameId);

/**
 * `learning` : aucune position retenue. `position` : une position est retenue,
 * l'idée n'est pas encore prouvée. `missed` : la dernière vérification est ratée.
 * `acquired` : retrouvée `ACQUIRED_STREAK` fois de suite sur des positions neuves.
 */
export type IdeaStatus = "acquired" | "position" | "missed" | "learning";

export interface IdeaProgress {
  id: WeaknessId;
  status: IdeaStatus;
  /** Positions retenues, sur celles travaillées. */
  positions: { retained: number; worked: number };
  tests: { found: number; total: number };
  /** Une position jamais travaillée peut servir à la prochaine vérification. */
  hasFreshCard: boolean;
}

const STATUS_ORDER: readonly IdeaStatus[] = ["acquired", "missed", "position", "learning"];

/** Où en est chaque idée déjà travaillée. */
export function readIdeaProgress(cards: readonly IdeaCard[]): IdeaProgress[] {
  return groupByIdea(cards)
    .flatMap(([id, group]) => {
      const worked = group.filter(({ state }) => state !== 0).length;
      if (worked === 0) return [];
      const retained = retainedCards(group);
      const tests = testsOf(group);
      const status: IdeaStatus = isAcquired(tests) ? "acquired" : tests[0]?.isFound === false ? "missed" : retained.length > 0 || tests.length > 0 ? "position" : "learning";
      const idea = { id, knownGames: new Set(retained.map(({ gameId }) => gameId)) };
      return [{
        id,
        status,
        positions: { retained: retained.length, worked },
        tests: { found: tests.filter(({ isFound }) => isFound).length, total: tests.length },
        hasFreshCard: group.some((card) => canTestIdea(card, idea)),
      }];
    })
    .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || b.positions.worked - a.positions.worked);
}
