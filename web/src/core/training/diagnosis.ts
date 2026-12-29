/**
 * « Ton vrai point faible » : le joueur comparé à ses adversaires, dans les
 * MÊMES parties (même niveau, même cadence, mêmes positions).
 *
 * Une faiblesse n'est annoncée que si l'écart dépasse le hasard ET se retrouve
 * dans les parties anciennes comme dans les récentes. Le reste est montré pour
 * ce qu'il est : fausse piste, égalité, ou point fort.
 */
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { moveClock } from "@/core/chess/move-times";
import type { GamePhase, Motif, MoveQuality } from "@/core/chess/types";
import { classifyReply } from "./opportunities";
import { openingLag, OPENING_PLIES } from "./opening-time";
import { winLoss } from "./quick-decision";
import { isWinning } from "./replay-position";
import { LOW_CLOCK_MS } from "./time-pressure";

export const AREAS = ["opening_time", "opening", "middlegame", "endgame", "low_clock", "missed_mistakes", "wasted_advantage", "lost_on_time"] as const;
export type AreaId = (typeof AREAS)[number];

/** Total d'un camp : `sum` / `weight` donne sa moyenne ou son taux. Plus c'est bas, mieux c'est. */
export interface Share {
  sum: number;
  weight: number;
}
export interface Duel {
  player: Share;
  opponent: Share;
}

export type DiagnosedGame = Record<AreaId | "endgame_any_clock", Duel>;

export interface GameMove {
  ply: number;
  side: "w" | "b";
  byPlayer: boolean;
  phase: GamePhase;
  quality: MoveQuality;
  cpBefore: number | null;
  mateBefore: number | null;
  cpAfter: number | null;
  mateAfter: number | null;
  motifs: readonly Motif[];
  clockMs: number | null;
  thinkSeconds: number | null;
}

export interface FinishedGame {
  timeControl: string | null;
  playerColor: "w" | "b";
  result: string | null;
  lostOnTime: { player: boolean; opponent: boolean };
  /** Tous les demi-coups, dans l'ordre. */
  moves: readonly GameMove[];
}

/** Hors de ces bornes la partie est jouée : une erreur n'y coûte presque plus rien. */
const UNDECIDED: readonly [number, number] = [5, 95];
const share = (values: readonly number[]): Share => ({ sum: values.reduce((sum, value) => sum + value, 0), weight: values.length });

/** `measureOpening` : seules les parties à la cadence principale ont un temps d'ouverture comparable. */
export function measureGame({ timeControl, playerColor, result, lostOnTime, moves }: FinishedGame, measureOpening: boolean): DiagnosedGame {
  const opponentColor = playerColor === "w" ? "b" : "w";
  const duel = (of: (byPlayer: boolean, color: "w" | "b") => Share): Duel => ({ player: of(true, playerColor), opponent: of(false, opponentColor) });

  const losses = moves.flatMap((move) => {
    const chances = winPercentFromWhitePov(move.cpBefore, move.mateBefore, move.side === "w");
    const loss = winLoss(move, move.side);
    if (loss === null || chances < UNDECIDED[0] || chances > UNDECIDED[1]) return [];
    const clock = moveClock(move, timeControl);
    return [{ byPlayer: move.byPlayer, phase: move.phase, loss, rushed: clock === null ? null : clock.beforeMs < LOW_CLOCK_MS }];
  });
  const lossWhen = (test: (move: (typeof losses)[number]) => boolean) => duel((byPlayer) => share(losses.filter((move) => move.byPlayer === byPlayer && test(move)).map(({ loss }) => loss)));

  const isTimed = measureOpening && openingLag({ moves }) !== null;
  return {
    opening_time: duel((byPlayer) => (isTimed ? { sum: moves.slice(0, OPENING_PLIES).reduce((sum, move) => sum + (move.byPlayer === byPlayer ? move.thinkSeconds! : 0), 0), weight: 1 } : share([]))),
    opening: lossWhen(({ phase }) => phase === "opening"),
    // Avec du temps : sinon le manque de temps passerait pour un défaut de technique.
    middlegame: lossWhen(({ phase, rushed }) => phase === "middlegame" && rushed !== true),
    endgame: lossWhen(({ phase, rushed }) => phase === "endgame" && rushed !== true),
    endgame_any_clock: lossWhen(({ phase }) => phase === "endgame"),
    low_clock: lossWhen(({ phase, rushed }) => phase !== "opening" && rushed === true),
    missed_mistakes: duel((byPlayer, color) =>
      share(
        moves.flatMap((reply, index) => {
          const previous = moves[index - 1];
          if (reply.byPlayer !== byPlayer || !previous || previous.byPlayer === byPlayer) return [];
          const classified = classifyReply(previous, reply, color);
          return classified?.kind === "opportunity" ? [Number(classified.missed)] : [];
        }),
      ),
    ),
    wasted_advantage: duel((byPlayer, color) => {
      const wasWinning = moves.some((move) => move.byPlayer === byPlayer && isWinning(move, color));
      return share(wasWinning ? [Number(result !== (color === "w" ? "1-0" : "0-1"))] : []);
    }),
    lost_on_time: duel((byPlayer) => share(timeControl === null ? [] : [Number(byPlayer ? lostOnTime.player : lostOnTime.opponent)])),
  };
}

export type AreaStatus =
  /** Écart net, retrouvé dans les deux moitiés des parties. */
  | "weak"
  | "strong"
  /** Semble faible, mais l'écart n'est pas établi. */
  | "unproven"
  /** Semble faible, mais seulement quand le temps manque. */
  | "time"
  | "even"
  | "rare";

export interface Area {
  id: AreaId;
  status: AreaStatus;
  /** Moyenne ou taux de chacun ; `null` sans aucun cas. */
  player: number | null;
  opponent: number | null;
  /** Parties qui y apportent quelque chose. */
  games: number;
}

export interface Diagnosis {
  games: number;
  /** Les faiblesses établies, la plus nette d'abord. */
  areas: Area[];
}

export const DIAGNOSIS_MIN_GAMES = 20;
/** 95 % pour l'ENSEMBLE des huit domaines, dans les deux sens (Bonferroni). */
export const DIAGNOSIS_Z = 2.74;
const MAX_Z = 1000;
const STATUS_ORDER: readonly AreaStatus[] = ["weak", "time", "unproven", "even", "strong", "rare"];

const total = (shares: readonly Share[]): Share => shares.reduce((all, { sum, weight }) => ({ sum: all.sum + sum, weight: all.weight + weight }), { sum: 0, weight: 0 });
const ratio = ({ sum, weight }: Share) => (weight === 0 ? null : sum / weight);

/** Écart joueur − adversaire, avec une marge d'erreur calculée par PARTIE. `null` si un camp n'a aucun cas. */
export function compareDuels(duels: readonly Duel[]): { player: number; opponent: number; gap: number; spread: number; z: number } | null {
  const [mine, theirs] = [total(duels.map(({ player }) => player)), total(duels.map(({ opponent }) => opponent))];
  const [player, opponent] = [ratio(mine), ratio(theirs)];
  if (player === null || opponent === null) return null;
  const variance = duels.reduce((sum, duel) => {
    const pull = (duel.player.sum - player * duel.player.weight) / mine.weight - (duel.opponent.sum - opponent * duel.opponent.weight) / theirs.weight;
    return sum + pull ** 2;
  }, 0);
  const gap = player - opponent;
  // Le même écart à chaque partie : aucune incertitude, l'écart est aussi net que possible.
  const spread = Math.sqrt(variance);
  return { player, opponent, gap, spread, z: spread === 0 ? Math.sign(gap) * MAX_Z : gap / spread };
}

export const isUseful = ({ player, opponent }: Duel) => player.weight + opponent.weight > 0;

function assess(id: AreaId, games: readonly DiagnosedGame[]): Area & { z: number } {
  const duels = games.map((game) => game[id]).filter(isUseful);
  const all = compareDuels(duels);
  const base = { id, player: all?.player ?? null, opponent: all?.opponent ?? null, games: duels.length, z: all?.z ?? 0 };
  if (!all || duels.length < DIAGNOSIS_MIN_GAMES) return { ...base, status: "rare" };

  const middle = Math.floor(duels.length / 2);
  const halves = [compareDuels(duels.slice(0, middle)), compareDuels(duels.slice(middle))];
  const holds = (sign: 1 | -1) => all.z * sign >= DIAGNOSIS_Z && halves.every((half) => half !== null && half.gap * sign > 0);
  if (holds(1)) return { ...base, status: "weak" };
  if (holds(-1)) return { ...base, status: "strong" };
  if (all.gap > 0) return { ...base, status: "unproven" };

  if (id === "endgame") {
    const anyClock = compareDuels(games.map((game) => game.endgame_any_clock).filter(isUseful));
    if (anyClock && anyClock.gap > 0) return { ...base, status: "time" };
  }
  return { ...base, status: "even" };
}

/** `games` de la plus ancienne à la plus récente. */
export function diagnose(games: readonly DiagnosedGame[]): Diagnosis {
  const areas = AREAS.map((id) => assess(id, games)).toSorted((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || b.z - a.z);
  return { games: games.length, areas: areas.map(({ id, status, player, opponent, games: count }) => ({ id, status, player, opponent, games: count })) };
}
