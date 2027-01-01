/**
 * Temps dépensé dans l'ouverture : le retard sur l'adversaire au 15e coup, et
 * ce que l'exercice « Décide vite » dit des décisions rapides.
 *
 * L'adversaire sert de repère : même partie, même cadence, même position.
 */
import { parseTimeControl } from "@/core/chess/move-times";
import { LONG_THINK_SHARE, QUICK_SECONDS } from "./quick-decision";

/** Les 15 premiers coups des deux camps. */
export const OPENING_PLIES = 30;
export const OPENING_MIN_GAMES = 8;
export const QUICK_MIN_ANSWERS = 10;
/** Environ 95 % pour l'ENSEMBLE d'une quinzaine d'ouvertures. */
const GROUP_Z = 3;

export interface TimedGame {
  timeControl: string | null;
  /** « Sicilian Defense: Najdorf » : la famille est ce qui précède « : » ou « , ». */
  openingName: string | null;
  playerColor: "w" | "b";
  /** Les demi-coups de l'ouverture, dans l'ordre. */
  moves: readonly { byPlayer: boolean; thinkSeconds: number | null }[];
}

/** Secondes prises par le joueur moins celles de l'adversaire ; `null` si l'ouverture est incomplète ou sans pendule. */
export function openingLag({ moves }: Pick<TimedGame, "moves">): number | null {
  if (moves.length < OPENING_PLIES) return null;
  let lag = 0;
  for (const { byPlayer, thinkSeconds } of moves.slice(0, OPENING_PLIES)) {
    if (thinkSeconds === null) return null;
    lag += byPlayer ? thinkSeconds : -thinkSeconds;
  }
  return lag;
}

export interface OpeningLag {
  /** Famille d'ouverture, nom d'origine. */
  family: string;
  playerColor: "w" | "b";
  games: number;
  lag: number;
  /** Nettement plus de retard que dans le reste des parties. */
  standsOut: boolean;
}

export interface OpeningTime {
  /** Cadence la plus jouée : les secondes ne se comparent pas d'une cadence à l'autre. */
  timeControl: string;
  games: number;
  lag: number;
  gamesBehind: number;
  /** Longues réflexions par partie. */
  longThinks: { player: number; opponent: number };
  openings: OpeningLag[];
}

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
/** Variance de la moyenne. */
const meanVariance = (values: readonly number[]) => {
  const center = mean(values);
  return values.reduce((sum, value) => sum + (value - center) ** 2, 0) / (values.length - 1) / values.length;
};

function standsOut(inside: readonly number[], rest: readonly number[]): boolean {
  if (rest.length < OPENING_MIN_GAMES) return false;
  const spread = Math.sqrt(meanVariance(inside) + meanVariance(rest));
  return spread > 0 && (mean(inside) - mean(rest)) / spread >= GROUP_Z;
}

export function computeOpeningTime(games: readonly TimedGame[]): OpeningTime | null {
  const timed = games.flatMap((game) => {
    const lag = openingLag(game);
    return lag === null || game.timeControl === null ? [] : [{ ...game, timeControl: game.timeControl, lag }];
  });
  const [main] = [...Map.groupBy(timed, ({ timeControl }) => timeControl)].toSorted(([, a], [, b]) => b.length - a.length);
  if (!main || main[1].length < OPENING_MIN_GAMES) return null;

  const [timeControl, played] = main;
  const limit = (parseTimeControl(timeControl)?.baseSeconds ?? Infinity) * LONG_THINK_SHARE;
  const longThinks = (byPlayer: boolean) =>
    mean(played.map(({ moves }) => moves.slice(0, OPENING_PLIES).filter((move) => move.byPlayer === byPlayer && move.thinkSeconds! > limit).length));

  const keyOf = ({ openingName, playerColor }: TimedGame) => `${playerColor}${openingName!.split(/[:,]/)[0].trim()}`;
  const openings = [...Map.groupBy(played.filter(({ openingName }) => openingName), keyOf)]
    .filter(([, group]) => group.length >= OPENING_MIN_GAMES)
    .map(([key, group]): OpeningLag => {
      const inside = group.map(({ lag }) => lag);
      const rest = played.filter((game) => !group.includes(game)).map(({ lag }) => lag);
      return { family: key.slice(1), playerColor: group[0].playerColor, games: group.length, lag: mean(inside), standsOut: standsOut(inside, rest) };
    })
    .toSorted((a, b) => b.lag - a.lag);

  return {
    timeControl,
    games: played.length,
    lag: mean(played.map(({ lag }) => lag)),
    gamesBehind: played.filter(({ lag }) => lag > 0).length,
    longThinks: { player: longThinks(true), opponent: longThinks(false) },
    openings,
  };
}

export interface QuickAttempt {
  id: string;
  score: number;
  seconds: number | null;
}

export interface QuickExercise {
  answered: number;
  sound: number;
  late: number;
  /** Temps moyen des coups joués à temps ; `null` si aucun. */
  seconds: number | null;
  /** Coups corrects dans la partie d'origine, sur les MÊMES positions et avec tout son temps. */
  soundInGame: { sound: number; total: number };
}

/** `attempts` du plus ancien au plus récent : seul le premier essai compte, ensuite on se souvient de la réponse. */
export function computeQuickExercise(attempts: readonly QuickAttempt[], soundInGame: ReadonlyMap<string, boolean | null>): QuickExercise | null {
  const first = new Map<string, QuickAttempt>();
  for (const attempt of attempts) if (!first.has(attempt.id)) first.set(attempt.id, attempt);
  if (first.size === 0) return null;

  const all = [...first.values()];
  const isLate = ({ score, seconds }: QuickAttempt) => score === 0 && seconds !== null && seconds >= QUICK_SECONDS;
  const inTime = all.filter((attempt) => !isLate(attempt) && attempt.seconds !== null);
  const known = all.map(({ id }) => soundInGame.get(id)).filter((sound) => typeof sound === "boolean");
  return {
    answered: all.length,
    sound: all.filter(({ score }) => score === 1).length,
    late: all.filter(isLate).length,
    seconds: inTime.length > 0 ? mean(inTime.map(({ seconds }) => seconds!)) : null,
    soundInGame: { sound: known.filter(Boolean).length, total: known.length },
  };
}
