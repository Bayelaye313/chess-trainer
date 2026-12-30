/**
 * « Ton objectif » : un seul défaut à la fois, parmi ceux qu'un exercice
 * travaille, choisi par ce qu'il coûte (`point-costs.ts`).
 *
 * Des coûts proches ne se départagent pas : entre eux, on prend le défaut où le
 * joueur perd le plus par rapport à ses adversaires, là où il y a le plus à gagner.
 */
import { COSTS_MIN_GAMES, type CostId } from "./point-costs";

/** Sans « autres fautes » : c'est un mélange, et la séance du jour les travaille déjà. */
export const OBJECTIVES = ["big_error", "missed_chance", "chained", "flag"] as const satisfies readonly CostId[];
export type ObjectiveId = (typeof OBJECTIVES)[number];

/** Avant, même une erreur divisée par deux passe souvent inaperçue. */
export const OBJECTIVE_GAMES = 150;
/** Au-delà (95 %), un défaut coûte nettement moins que le plus cher. */
const CHEAPER_Z = 1.96;

/** Points perdus par chaque camp dans une partie. */
export interface GameCosts {
  playedAt: Date;
  player: Record<ObjectiveId, number>;
  opponent: Record<ObjectiveId, number>;
}

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

function isCheaper(id: ObjectiveId, top: ObjectiveId, games: readonly GameCosts[]): boolean {
  const gaps = games.map(({ player }) => player[top] - player[id]);
  const gap = mean(gaps);
  const spread = Math.sqrt(gaps.reduce((sum, value) => sum + (value - gap) ** 2, 0) / (gaps.length - 1) / gaps.length);
  return gap > CHEAPER_Z * spread;
}

/** `held` : l'objectif déjà affiché, gardé tant qu'il fait partie des plus chers. `null` : trop peu de parties, ou rien à corriger. */
export function chooseObjective(games: readonly GameCosts[], held: ObjectiveId | null = null): ObjectiveId | null {
  if (games.length < COSTS_MIN_GAMES) return null;
  const cost = (id: ObjectiveId) => mean(games.map(({ player }) => player[id]));
  const [top] = OBJECTIVES.toSorted((a, b) => cost(b) - cost(a));
  if (cost(top) === 0) return null;
  const costly = OBJECTIVES.filter((id) => id === top || !isCheaper(id, top, games));
  if (held && costly.includes(held)) return held;
  const excess = (id: ObjectiveId) => mean(games.map(({ player, opponent }) => player[id] - opponent[id]));
  return costly.toSorted((a, b) => excess(b) - excess(a))[0];
}

export interface ObjectiveProgress {
  id: ObjectiveId;
  /** Points perdus par partie avant le premier exercice, ou jusqu'ici. */
  before: { player: number; opponent: number };
  /** `null` tant que l'exercice n'a pas été fait. */
  practice: {
    /** Jours différents où il a servi. */
    days: number;
    /** Parties jouées depuis le premier. */
    games: number;
    /** Points perdus par partie depuis ; `null` sous `COSTS_MIN_GAMES` parties. */
    after: number | null;
  } | null;
}

/** `exercises` : dates des exercices faits pour cet objectif, de la plus ancienne à la plus récente. */
export function measureObjective(id: ObjectiveId, games: readonly GameCosts[], exercises: readonly Date[]): ObjectiveProgress {
  const [start] = exercises;
  const earlier = start ? games.filter(({ playedAt }) => playedAt <= start) : games;
  const later = start ? games.filter(({ playedAt }) => playedAt > start) : [];
  const average = (group: readonly GameCosts[], side: "player" | "opponent") => (group.length === 0 ? 0 : mean(group.map((game) => game[side][id])));
  return {
    id,
    before: { player: average(earlier, "player"), opponent: average(earlier, "opponent") },
    practice: start
      ? { days: new Set(exercises.map((date) => date.toISOString().slice(0, 10))).size, games: later.length, after: later.length < COSTS_MIN_GAMES ? null : average(later, "player") }
      : null,
  };
}
