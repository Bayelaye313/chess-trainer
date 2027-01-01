/**
 * Une erreur revient-elle moins souvent dans les nouvelles parties ?
 *
 * Fonctions pures. Trois choix évitent les fausses bonnes nouvelles :
 *  - on compte les PARTIES touchées, pas les coups : une seule partie peut
 *    contenir dix mats manqués d'affilée ;
 *  - chaque partie récente a en face une partie plus ancienne de même
 *    catégorie (cadence, humain ou ordinateur) : on se trompe bien plus en
 *    blitz qu'en rapide, changer de cadence passerait pour un progrès ;
 *  - un écart que le hasard suffit à expliquer n'est pas annoncé.
 */
import { severityOf, weaknessOf, type PlayedMove, type WeaknessId } from "./error-session";

export interface TrendGame {
  id: string;
  playedAt: Date;
  /** Seules des parties de même catégorie sont comparées entre elles. */
  category: string;
  /** Coups joués par l'utilisateur. */
  playerMoves: number;
}

/** Un exercice travaillé au moins une fois. */
export interface PracticedCard {
  weakness: WeaknessId;
  firstPracticedAt: Date;
}

/** `rare` : même une disparition totale ne prouverait rien sur si peu de cas. */
export type TrendVerdict = "improving" | "worsening" | "steady" | "rare";

export interface WeaknessTrend {
  id: WeaknessId;
  /** Parties touchées dans chaque groupe. */
  recent: number;
  before: number;
  verdict: TrendVerdict;
  practiced: number;
  /** Parties jouées depuis le premier exercice de ce type ; `null` sans exercice. */
  gamesSincePractice: number | null;
}

export interface ErrorTrends {
  /** Taille de chacun des deux groupes ; 0 : pas assez de parties comparables. */
  gamesPerGroup: number;
  trends: WeaknessTrend[];
}

export const TREND_MAX_GAMES = 50;
export const TREND_MIN_GAMES = 10;
/** Une partie abandonnée au 5e coup n'a pas laissé le temps de se tromper. */
const MIN_PLAYER_MOVES = 10;
/** Seuil usuel à 95 %. */
const SIGNIFICANT_Z = 1.96;

/** Les parties récentes, et autant de parties plus anciennes des mêmes catégories. */
export function matchGames(games: readonly TrendGame[]): { recent: TrendGame[]; before: TrendGame[] } {
  const sorted = [...games].sort((a, b) => b.playedAt.getTime() - a.playedAt.getTime() || a.id.localeCompare(b.id));
  const byCategory = new Map<string, TrendGame[]>();
  for (const game of sorted) byCategory.set(game.category, [...(byCategory.get(game.category) ?? []), game]);

  const recent: TrendGame[] = [];
  const taken = new Map<string, number>();
  for (const game of sorted) {
    if (recent.length >= TREND_MAX_GAMES) break;
    const count = taken.get(game.category) ?? 0;
    if (count >= Math.floor(byCategory.get(game.category)!.length / 2)) continue;
    recent.push(game);
    taken.set(game.category, count + 1);
  }
  const before = [...taken].flatMap(([category, count]) => byCategory.get(category)!.slice(count, count * 2));
  return { recent, before };
}

/** Comparaison de deux proportions sur des groupes égaux, avec la correction de Yates (prudente). */
function isSignificant(a: number, b: number, size: number): boolean {
  const share = (a + b) / (2 * size);
  const spread = Math.sqrt((share * (1 - share) * 2) / size);
  return spread > 0 && (Math.abs(a - b) - 1) / size / spread >= SIGNIFICANT_Z;
}

export function trendVerdict(recent: number, before: number, size: number): TrendVerdict {
  const total = recent + before;
  if (isSignificant(recent, before, size)) return recent < before ? "improving" : "worsening";
  // Trop peu de cas : même tous du même côté, l'écart resterait explicable par le hasard.
  return total <= size && !isSignificant(0, total, size) ? "rare" : "steady";
}

/**
 * Tendance de chaque type d'erreur : d'abord les points faibles de l'accueil
 * (`first`), puis les autres, du plus au moins fréquent.
 */
export function computeErrorTrends(
  games: readonly TrendGame[],
  errors: readonly PlayedMove[],
  practiced: readonly PracticedCard[],
  first: readonly WeaknessId[],
): ErrorTrends {
  const eligible = games.filter((game) => game.playerMoves >= MIN_PLAYER_MOVES);
  const { recent, before } = matchGames(eligible);
  if (recent.length < TREND_MIN_GAMES) return { gamesPerGroup: 0, trends: [] };

  const touched = new Map<WeaknessId, Set<string>>(first.map((id) => [id, new Set<string>()]));
  for (const move of errors) {
    if (severityOf(move) === 0) continue;
    const id = weaknessOf(move);
    touched.set(id, (touched.get(id) ?? new Set<string>()).add(move.gameId));
  }

  const trends = [...touched].map(([id, gameIds]): WeaknessTrend => {
    const count = (group: readonly TrendGame[]) => group.filter((game) => gameIds.has(game.id)).length;
    const counts = { recent: count(recent), before: count(before) };
    const dates = practiced.filter((card) => card.weakness === id).map((card) => card.firstPracticedAt.getTime());
    const start = Math.min(...dates);
    return {
      id,
      ...counts,
      verdict: trendVerdict(counts.recent, counts.before, recent.length),
      practiced: dates.length,
      gamesSincePractice: dates.length > 0 ? games.filter((game) => game.playedAt.getTime() > start).length : null,
    };
  });

  const rank = (id: WeaknessId) => (first.includes(id) ? first.indexOf(id) : first.length);
  return {
    gamesPerGroup: recent.length,
    trends: trends
      .filter((trend) => first.includes(trend.id) || trend.recent + trend.before > 1)
      .sort((a, b) => rank(a.id) - rank(b.id) || b.recent + b.before - (a.recent + a.before) || a.id.localeCompare(b.id)),
  };
}
