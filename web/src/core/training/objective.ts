/**
 * « Ton objectif » : un seul défaut à la fois, parmi ceux qu'un exercice
 * travaille, choisi par ce qu'il coûte (`point-costs.ts`).
 *
 * Des coûts proches ne se départagent pas : entre eux, on prend le défaut où le
 * joueur perd le plus par rapport à ses adversaires, là où il y a le plus à gagner.
 *
 * Le verdict compte les PARTIES où le défaut apparaît, avant et depuis le premier
 * exercice : plus régulier que son coût. Il n'est lu qu'à deux moments fixes. Relu
 * à chaque partie, il finirait par annoncer un progrès dû au hasard. Simulé sur
 * 206 vraies parties : un défaut divisé par deux est vu 8 fois sur 10 à 150 parties,
 * 9 fois sur 10 à 300 ; un exercice sans effet passe pour utile moins de 1 fois sur 20.
 */
import { COSTS_MIN_GAMES, type CostId } from "./point-costs";

/** Sans « autres fautes » : c'est un mélange, et la séance du jour les travaille déjà. */
export const OBJECTIVES = ["big_error", "missed_chance", "chained", "flag"] as const satisfies readonly CostId[];
export type ObjectiveId = (typeof OBJECTIVES)[number];

/** Parties après lesquelles un verdict est lu ; au dernier, l'objectif se termine toujours. */
export const CHECKPOINTS = [150, 300] as const;
/** 95 % pour l'ENSEMBLE des deux lectures (Pocock). */
const CHECKPOINT_Z = 2.18;
/** En dessous, un défaut inchangé ne dit rien de l'exercice. */
export const MIN_PRACTICE_DAYS = 5;
/** Le niveau d'avant l'exercice, pas une vieille période. */
const BEFORE_GAMES = 300;
/** Une cadence jouée moins souvent avant l'exercice n'a pas de point de comparaison. */
const MIN_SPEED_GAMES = 10;
/** Au-delà (95 %), un défaut coûte nettement moins que le plus cher. */
const CHEAPER_Z = 1.96;

/** Points perdus par chaque camp dans une partie. */
export interface GameCosts {
  playedAt: Date;
  /** Cadence : on ne compare que des parties de même rythme. */
  speed: string;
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
export function chooseObjective(games: readonly GameCosts[], held: ObjectiveId | null = null, among: readonly ObjectiveId[] = OBJECTIVES): ObjectiveId | null {
  if (games.length < COSTS_MIN_GAMES || among.length === 0) return null;
  const cost = (id: ObjectiveId) => mean(games.map(({ player }) => player[id]));
  const [top] = among.toSorted((a, b) => cost(b) - cost(a));
  if (cost(top) === 0) return null;
  const costly = among.filter((id) => id === top || !isCheaper(id, top, games));
  if (held && costly.includes(held)) return held;
  const excess = (id: ObjectiveId) => mean(games.map(({ player, opponent }) => player[id] - opponent[id]));
  return costly.toSorted((a, b) => excess(b) - excess(a))[0];
}

/** Avant et depuis le premier exercice, à cadences égales. */
export interface Change {
  /** Part des parties où le défaut apparaît. */
  share: { before: number; after: number };
  /** Points perdus par partie. */
  cost: { before: number; after: number };
}

export type Outcome =
  /** Le défaut apparaît nettement moins souvent. */
  | "reached"
  | "no_effect"
  /** Pas de progrès, mais l'exercice a à peine servi. */
  | "unpracticed"
  /** Trop de parties à des cadences nouvelles. */
  | "incomparable";

export interface Verdict {
  id: ObjectiveId;
  outcome: Outcome;
  /** Parties comparées depuis le premier exercice. */
  games: number;
  /** Jours différents où l'exercice a servi. */
  days: number;
  /** `null` si rien n'est comparable. */
  change: Change | null;
}

export interface ObjectiveProgress {
  id: ObjectiveId;
  /** Points perdus par partie jusqu'ici. */
  cost: { player: number; opponent: number };
  /** `null` tant que l'exercice n'a pas été fait. */
  practice: {
    days: number;
    /** Parties comparables depuis le premier exercice, et le prochain bilan. */
    games: number;
    target: number;
    /** Parties à des cadences trop peu jouées avant : rien à comparer. */
    skipped: number;
    /** `null` sous `COSTS_MIN_GAMES` parties. */
    change: Change | null;
  } | null;
}

const countDays = (dates: readonly Date[]) => new Set(dates.map((date) => date.toISOString().slice(0, 10))).size;

/** `z` négatif : le défaut recule. Chaque cadence pèse autant qu'elle est jouée depuis l'exercice. */
function compare(id: ObjectiveId, before: ReadonlyMap<string, GameCosts[]>, after: readonly GameCosts[]): Change & { z: number } {
  const change = { share: { before: 0, after: 0 }, cost: { before: 0, after: 0 } };
  let variance = 0;
  for (const [speed, later] of Map.groupBy(after, (game) => game.speed)) {
    const earlier = before.get(speed)!;
    const weight = later.length / after.length;
    const share = (group: readonly GameCosts[]) => mean(group.map(({ player }) => Number(player[id] > 0)));
    const cost = (group: readonly GameCosts[]) => mean(group.map(({ player }) => player[id]));
    change.share.before += weight * share(earlier);
    change.share.after += weight * share(later);
    change.cost.before += weight * cost(earlier);
    change.cost.after += weight * cost(later);
    // Taux commun aux deux périodes : l'hypothèse « rien n'a changé ».
    const common = share([...earlier, ...later]);
    variance += weight ** 2 * common * (1 - common) * (1 / earlier.length + 1 / later.length);
  }
  return { ...change, z: variance === 0 ? 0 : (change.share.after - change.share.before) / Math.sqrt(variance) };
}

/** Les cadences assez jouées avant pour servir de point de comparaison. */
function comparableSpeeds(earlier: readonly GameCosts[]): Map<string, GameCosts[]> {
  return new Map([...Map.groupBy(earlier.slice(-BEFORE_GAMES), ({ speed }) => speed)].filter(([, group]) => group.length >= MIN_SPEED_GAMES));
}

/** Un défaut avant et pendant une période, sans rien conclure ; `null` si aucune partie n'est comparable. */
export function compareDefect(id: ObjectiveId, earlier: readonly GameCosts[], later: readonly GameCosts[]): (Change & { z: number; games: number }) | null {
  const before = comparableSpeeds(earlier);
  const after = later.filter(({ speed }) => before.has(speed));
  return after.length > 0 ? { ...compare(id, before, after), games: after.length } : null;
}

/** `games` et `exercises` du plus ancien au plus récent ; `exercises` : ceux faits pour cet objectif. */
export function followObjective(id: ObjectiveId, games: readonly GameCosts[], exercises: readonly Date[]): ObjectiveProgress | Verdict {
  const cost = { player: games.length ? mean(games.map(({ player }) => player[id])) : 0, opponent: games.length ? mean(games.map(({ opponent }) => opponent[id])) : 0 };
  const [start] = exercises;
  if (!start) return { id, cost, practice: null };

  const before = comparableSpeeds(games.filter(({ playedAt }) => playedAt <= start));
  const since = games.filter(({ playedAt }) => playedAt > start);
  const comparable = since.filter(({ speed }) => before.has(speed));

  const [, last] = CHECKPOINTS;
  let target: number = CHECKPOINTS[0];
  for (const checkpoint of CHECKPOINTS) {
    target = checkpoint;
    if (comparable.length < checkpoint) break;
    const after = comparable.slice(0, checkpoint);
    const { z, ...change } = compare(id, before, after);
    // Seulement ce qui a été fait avant le bilan : son résultat ne dépend pas du jour où il est lu.
    const days = countDays(exercises.filter((date) => date <= after[checkpoint - 1].playedAt));
    const verdict = (outcome: Outcome): Verdict => ({ id, outcome, games: checkpoint, days, change });
    if (z <= -CHECKPOINT_Z) return verdict("reached");
    if (days >= MIN_PRACTICE_DAYS && (z >= 0 || checkpoint === last)) return verdict("no_effect");
    if (checkpoint === last) return verdict("unpracticed");
  }
  const change = comparable.length > 0 ? compare(id, before, comparable) : null;
  const shown = change && { share: change.share, cost: change.cost };
  if (since.length >= last && comparable.length < CHECKPOINTS[0]) return { id, outcome: "incomparable", games: comparable.length, days: countDays(exercises), change: shown };
  return { id, cost, practice: { days: countDays(exercises), games: comparable.length, target, skipped: since.length - comparable.length, change: comparable.length < COSTS_MIN_GAMES ? null : shown } };
}

/** Ce qui peut suivre : pas deux fois le même d'affilée, ni ce qu'un exercice n'a pas fait reculer. `past` : du plus récent au plus ancien. */
export function nextObjectives(past: readonly Verdict[]): readonly ObjectiveId[] {
  const latest = (id: ObjectiveId) => past.find((verdict) => verdict.id === id);
  const others = OBJECTIVES.filter((id) => id !== past[0]?.id);
  const fresh = others.filter((id) => (latest(id)?.outcome ?? "reached") === "reached");
  return fresh.length > 0 ? fresh : others;
}
