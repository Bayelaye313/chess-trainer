/** Le bot proposé d'emblée : le plus proche du niveau du joueur. */
import { BOT_PROFILES, type BotProfileId } from "./bot-profiles";

/** Sans classement connu, mieux vaut une première partie accessible. */
export const DEFAULT_BOT: BotProfileId = "amateur";

export interface PlatformRating {
  source: "chesscom" | "lichess";
  /** Tag PGN `TimeControl` : « 600 », « 180+2 », « 1/86400 » par correspondance. */
  timeControl: string | null;
  rating: number;
}

type Scale = "chesscomBlitz" | "chesscomRapid" | "lichessBlitz" | "lichessRapid";

/**
 * Les mêmes joueurs, d'une échelle à l'autre. Relevé sur
 * chessgoals.com/rating-comparison (juillet 2026, quelques milliers de
 * joueurs, à 70-115 points près) : assez pour choisir entre des bots distants
 * de 250 à 500 points, pas pour afficher un classement.
 */
const SAME_PLAYERS: readonly Record<Scale, number>[] = [
  { chesscomBlitz: 800, chesscomRapid: 1085, lichessBlitz: 1290, lichessRapid: 1490 },
  { chesscomBlitz: 1000, chesscomRapid: 1255, lichessBlitz: 1425, lichessRapid: 1615 },
  { chesscomBlitz: 1200, chesscomRapid: 1420, lichessBlitz: 1555, lichessRapid: 1740 },
  { chesscomBlitz: 1400, chesscomRapid: 1580, lichessBlitz: 1685, lichessRapid: 1850 },
  { chesscomBlitz: 1600, chesscomRapid: 1730, lichessBlitz: 1820, lichessRapid: 1960 },
  { chesscomBlitz: 1800, chesscomRapid: 1870, lichessBlitz: 1950, lichessRapid: 2065 },
  { chesscomBlitz: 2000, chesscomRapid: 1995, lichessBlitz: 2080, lichessRapid: 2165 },
  { chesscomBlitz: 2200, chesscomRapid: 2110, lichessBlitz: 2210, lichessRapid: 2260 },
  { chesscomBlitz: 2400, chesscomRapid: 2215, lichessBlitz: 2340, lichessRapid: 2355 },
];

/** Secondes estimées (base + 40 incréments) à partir desquelles chaque site classe la partie en rapide. */
const RAPID_FROM = { chesscom: 600, lichess: 480 } as const;

function scaleOf({ source, timeControl }: PlatformRating): Scale {
  const [, base, increment] = /^(\d+)(?:\+(\d+))?$/.exec(timeControl ?? "") ?? [];
  // Illisible ou par correspondance : des parties lentes.
  const isRapid = base === undefined || Number(base) + 40 * Number(increment ?? 0) >= RAPID_FROM[source];
  return `${source}${isRapid ? "Rapid" : "Blitz"}`;
}

/** Sur l'échelle des bots (Lichess, blitz). Hors du relevé, la pente du bord continue. */
export function toBotScale(level: PlatformRating): number {
  const scale = scaleOf(level);
  const above = SAME_PLAYERS.findIndex((players) => players[scale] >= level.rating);
  const end = Math.max(1, above === -1 ? SAME_PLAYERS.length - 1 : above);
  const [low, high] = [SAME_PLAYERS[end - 1], SAME_PLAYERS[end]];
  const share = (level.rating - low[scale]) / (high[scale] - low[scale]);
  return Math.round(low.lichessBlitz + share * (high.lichessBlitz - low.lichessBlitz));
}

/** Le bot humain le plus proche : Stockfish sans bride n'est le niveau de personne. */
export function suggestBot(level: PlatformRating): BotProfileId {
  const rating = toBotScale(level);
  return BOT_PROFILES.filter(({ human }) => human).reduce((best, profile) => (Math.abs(profile.nominalElo - rating) < Math.abs(best.nominalElo - rating) ? profile : best)).id;
}

/** Le bot qui tient la place de l'adversaire d'une partie ; « Club » si son classement est inconnu. */
export function botLikeOpponent({ source, timeControl, opponentRating }: { source: PlatformRating["source"] | "local"; timeControl: string | null; opponentRating: number | null }): BotProfileId {
  return source === "local" || opponentRating === null ? "club" : suggestBot({ source, timeControl, rating: opponentRating });
}
