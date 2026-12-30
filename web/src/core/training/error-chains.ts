/**
 * « Enchaînes-tu les fautes ? » : une faute arrive-t-elle plus souvent dans les
 * deux coups qui suivent une autre faute ?
 *
 * Vérifié sur 206 parties. Au-delà de deux coups, le risque retombe. L'écart
 * tient à difficulté égale (nombre de coups corrects selon le moteur) : 14 %
 * contre 4 %. Mais les adversaires enchaînent aussi, et une partie de l'écart
 * vient des moments difficiles d'une partie, où les fautes se regroupent.
 */
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { compareTallies, type Tally } from "./pressure-progress";
import { winLoss } from "./quick-decision";

/** Chances de gain perdues en un coup, en points. */
export const CHAIN_FAULT = 10;
/** Coups du même camp après une faute où le risque reste élevé. */
export const CHAIN_REACH = 2;
export const CHAINS_MIN_GAMES = 20;
/** En dessous, un pourcentage ne veut rien dire. */
const MIN_CASES = 30;
/** Hors de ces bornes, la partie est jouée. */
const UNDECIDED: readonly [number, number] = [15, 85];

export interface ChainMove {
  ply: number;
  side: "w" | "b";
  byPlayer: boolean;
  san: string;
  cpBefore: number | null;
  mateBefore: number | null;
  cpAfter: number | null;
  mateAfter: number | null;
}

export interface ChainGame {
  id: string;
  playedAt: Date;
  opponentName: string | null;
  /** Tous les coups, dans l'ordre. */
  moves: readonly ChainMove[];
}

/** Deux fautes du joueur coup sur coup, ou à un coup d'intervalle. */
export interface ErrorChain {
  gameId: string;
  playedAt: Date;
  opponentName: string | null;
  first: { ply: number; san: string };
  second: { ply: number; san: string };
}

/** Fautes d'un camp, selon qu'il vient ou non d'en faire une. */
export interface ChainRates {
  after: Tally;
  otherwise: Tally;
}

export interface ChainReport {
  games: number;
  player: ChainRates;
  opponent: ChainRates;
  /** `null` : trop peu de parties ou de cas. */
  verdict: "chains" | "unclear" | null;
  /** Du plus récent au plus ancien. */
  chains: ErrorChain[];
}

const isFault = (move: ChainMove | undefined): boolean => move !== undefined && (move.cpBefore !== null || move.mateBefore !== null) && (winLoss(move, move.side) ?? 0) >= CHAIN_FAULT;

/** Les coups d'un camp dans une partie encore disputée ; `previous` : sa faute récente, la plus proche. */
export function chainMoves<Move extends ChainMove>(moves: readonly Move[], byPlayer: boolean) {
  const own = moves.filter((move) => move.byPlayer === byPlayer);
  return own.flatMap((move, index) => {
    if ((move.cpBefore === null && move.mateBefore === null) || winLoss(move, move.side) === null) return [];
    const chances = winPercentFromWhitePov(move.cpBefore, move.mateBefore, move.side === "w");
    if (chances < UNDECIDED[0] || chances > UNDECIDED[1]) return [];
    // L'autre camp vient de se tromper : rater sa chance n'est pas enchaîner.
    if (isFault(moves.find(({ ply }) => ply === move.ply - 1))) return [];
    const recent = own.slice(Math.max(0, index - CHAIN_REACH), index);
    return [{ move, isFault: isFault(move), previous: recent.findLast(isFault) ?? null }];
  });
}

const tally = (moves: ReturnType<typeof chainMoves>): Tally => ({ bad: moves.filter((move) => move.isFault).length, total: moves.length });
/** Fautes d'un camp dans une partie, juste après une autre ou non. */
export function chainRates(moves: ReturnType<typeof chainMoves>): ChainRates {
  return { after: tally(moves.filter(({ previous }) => previous)), otherwise: tally(moves.filter(({ previous }) => !previous)) };
}

const sum = (tallies: readonly Tally[]): Tally => ({ bad: tallies.reduce((all, { bad }) => all + bad, 0), total: tallies.reduce((all, { total }) => all + total, 0) });

export function computeErrorChains(games: readonly ChainGame[]): ChainReport {
  const read = (byPlayer: boolean) =>
    games.map((game) => {
      const moves = chainMoves(game.moves, byPlayer);
      return { game, moves, ...chainRates(moves) };
    });
  const rates = (group: ReturnType<typeof read>): ChainRates => ({ after: sum(group.map(({ after }) => after)), otherwise: sum(group.map(({ otherwise }) => otherwise)) });

  const own = read(true);
  const player = rates(own);
  const isEnough = games.length >= CHAINS_MIN_GAMES && Math.min(player.after.total, player.otherwise.total) >= MIN_CASES;
  const isMoreOften = compareTallies(own.map(({ otherwise }) => otherwise), own.map(({ after }) => after)) === "worse";

  return {
    games: games.length,
    player,
    opponent: rates(read(false)),
    verdict: !isEnough ? null : isMoreOften ? "chains" : "unclear",
    chains: own
      .flatMap(({ game: { id, playedAt, opponentName }, moves }) =>
        moves.flatMap(({ move, previous, isFault }) =>
          isFault && previous ? [{ gameId: id, playedAt, opponentName, first: { ply: previous.ply, san: previous.san }, second: { ply: move.ply, san: move.san } }] : [],
        ),
      )
      .toSorted((a, b) => b.playedAt.getTime() - a.playedAt.getTime() || a.second.ply - b.second.ply),
  };
}
