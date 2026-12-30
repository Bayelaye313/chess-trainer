/**
 * « Vois-tu venir les coups calmes ? » : les fautes que la meilleure réponse
 * punit sans prise ni échec, donc sans prévenir, et celles punies sur-le-champ.
 *
 * La menace directe laissée sans réponse, elle, ne se suit pas : 7 cas en 213
 * parties. Les fautes punies par un coup calme (1,7 % des coups) suffisent :
 * deux fois moins se voit 79 fois sur 100 en 150 parties, 89 en 200.
 */
import { isQuiet } from "@/core/analysis/fault-reason";
import { CHAINS_MIN_GAMES, chainMoves, type ChainMove } from "./error-chains";
import type { Tally } from "./pressure-progress";

export interface PunishedMove extends ChainMove {
  bestSan: string | null;
}

export interface PunishedGame {
  id: string;
  playedAt: Date;
  opponentName: string | null;
  /** Tous les coups, dans l'ordre. */
  moves: readonly PunishedMove[];
}

/** Fautes d'un camp, sur ses coups dans une partie encore disputée. */
export interface PunishmentRates {
  quiet: Tally;
  sharp: Tally;
}

/** Une faute, et le coup calme qui la punissait. */
export interface QuietPunishment {
  gameId: string;
  playedAt: Date;
  opponentName: string | null;
  ply: number;
  san: string;
  replySan: string;
}

export interface PunishmentReport {
  games: number;
  /** `null` : trop peu de parties. */
  rates: { player: PunishmentRates; opponent: PunishmentRates } | null;
  /** De la plus récente à la plus ancienne. */
  punishments: QuietPunishment[];
}

function readFaults(moves: readonly PunishedMove[], byPlayer: boolean) {
  const own = chainMoves(moves, byPlayer);
  const faults = own.flatMap(({ move, isFault }) => {
    // Sans réponse analysée, on ne sait pas comment la faute se punissait.
    const replySan = isFault ? moves.find(({ ply }) => ply === move.ply + 1)?.bestSan : null;
    return replySan ? [{ move, replySan, isPunishedQuietly: isQuiet(replySan) }] : [];
  });
  return { total: own.length, faults };
}

export function punishmentRates(moves: readonly PunishedMove[], byPlayer: boolean): PunishmentRates {
  const { total, faults } = readFaults(moves, byPlayer);
  const bad = faults.filter(({ isPunishedQuietly }) => isPunishedQuietly).length;
  return { quiet: { bad, total }, sharp: { bad: faults.length - bad, total } };
}

const sum = (tallies: readonly Tally[]): Tally => ({ bad: tallies.reduce((all, { bad }) => all + bad, 0), total: tallies.reduce((all, { total }) => all + total, 0) });

export function computePunishments(games: readonly PunishedGame[]): PunishmentReport {
  const rates = (byPlayer: boolean): PunishmentRates => {
    const all = games.map(({ moves }) => punishmentRates(moves, byPlayer));
    return { quiet: sum(all.map(({ quiet }) => quiet)), sharp: sum(all.map(({ sharp }) => sharp)) };
  };
  return {
    games: games.length,
    rates: games.length < CHAINS_MIN_GAMES ? null : { player: rates(true), opponent: rates(false) },
    punishments: games
      .flatMap(({ id: gameId, playedAt, opponentName, moves }) =>
        readFaults(moves, true).faults.flatMap(({ move, replySan, isPunishedQuietly }) => (isPunishedQuietly ? [{ gameId, playedAt, opponentName, ply: move.ply, san: move.san, replySan }] : [])),
      )
      .toSorted((a, b) => b.playedAt.getTime() - a.playedAt.getTime() || a.ply - b.ply),
  };
}
