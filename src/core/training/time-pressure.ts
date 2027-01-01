/**
 * La pendule fait-elle gaffer ? Compare la part de gaffes selon le temps
 * restant et le temps de réflexion, cadence par cadence.
 *
 * Fonctions pures. Les coups d'une même partie se ressemblent (même
 * adversaire, même forme du jour) : la marge d'erreur se calcule donc par
 * PARTIE, sinon une seule mauvaise partie passerait pour une habitude.
 */
export interface TimedMove {
  gameId: string;
  /** « Blitz », « Rapide »… : on ne mélange pas les cadences. */
  speed: string;
  /** Temps restant avant le coup. */
  beforeMs: number;
  thinkSeconds: number;
  blunder: boolean;
}

export type TimeFactorId = "low_clock" | "long_think" | "fast_move";
/** `rare` : trop peu de coups ou de gaffes pour comparer. */
export type TimeVerdict = "worse" | "better" | "unclear" | "rare";

export interface BlunderShare {
  moves: number;
  blunders: number;
}

export interface TimeFactor {
  id: TimeFactorId;
  inside: BlunderShare;
  outside: BlunderShare;
  verdict: TimeVerdict;
}

export interface SpeedTiming {
  speed: string;
  games: number;
  factors: TimeFactor[];
}

export const LOW_CLOCK_MS = 60_000;
export const LONG_THINK_SECONDS = 30;
export const FAST_MOVE_SECONDS = 4;
export const TIMING_MIN_GAMES = 20;
const MIN_MOVES = 50;
const MIN_BLUNDERS = 10;
/** 95 % pour l'ENSEMBLE des trois comparaisons d'une cadence (Bonferroni). */
const SIGNIFICANT_Z = 2.39;

const share = (moves: readonly TimedMove[]): BlunderShare => ({ moves: moves.length, blunders: moves.filter((move) => move.blunder).length });

function compare(id: TimeFactorId, moves: readonly TimedMove[], isInside: (move: TimedMove) => boolean): TimeFactor {
  const inside = share(moves.filter(isInside));
  const outside = share(moves.filter((move) => !isInside(move)));
  const factor = { id, inside, outside };
  if (Math.min(inside.moves, outside.moves) < MIN_MOVES || inside.blunders + outside.blunders < MIN_BLUNDERS) return { ...factor, verdict: "rare" };

  const rateIn = inside.blunders / inside.moves;
  const rateOut = outside.blunders / outside.moves;
  // Part de chaque partie dans l'écart : leur dispersion donne la marge d'erreur.
  const pulls = new Map<string, number>();
  for (const move of moves) {
    const pull = isInside(move) ? (Number(move.blunder) - rateIn) / inside.moves : -(Number(move.blunder) - rateOut) / outside.moves;
    pulls.set(move.gameId, (pulls.get(move.gameId) ?? 0) + pull);
  }
  const spread = Math.sqrt(([...pulls.values()].reduce((sum, pull) => sum + pull * pull, 0) * pulls.size) / (pulls.size - 1));
  const isClear = spread > 0 && Math.abs(rateIn - rateOut) / spread >= SIGNIFICANT_Z;
  return { ...factor, verdict: !isClear ? "unclear" : rateIn > rateOut ? "worse" : "better" };
}

/** Cadences comptant assez de parties, la plus jouée d'abord. */
export function computeTiming(moves: readonly TimedMove[]): SpeedTiming[] {
  const bySpeed = Map.groupBy(moves, (move) => move.speed);
  return [...bySpeed]
    .map(([speed, played]) => {
      // Sous la minute, tout le monde joue vite : la vitesse se juge avec du temps en réserve.
      const comfortable = played.filter((move) => move.beforeMs >= LOW_CLOCK_MS);
      return {
        speed,
        games: new Set(played.map((move) => move.gameId)).size,
        factors: [
          compare("low_clock", played, (move) => move.beforeMs < LOW_CLOCK_MS),
          compare("long_think", comfortable, (move) => move.thinkSeconds >= LONG_THINK_SECONDS),
          compare("fast_move", comfortable, (move) => move.thinkSeconds < FAST_MOVE_SECONDS),
        ],
      };
    })
    .filter(({ games }) => games >= TIMING_MIN_GAMES)
    .sort((a, b) => b.games - a.games || a.speed.localeCompare(b.speed));
}
