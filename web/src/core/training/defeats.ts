/**
 * « Pourquoi tu perds » : la cause de chaque défaite, lue dans l'évaluation du
 * moteur. Tout se joue sur le DERNIER coup que le joueur a joué dans une
 * position encore tenable : ensuite, il n'y est plus jamais revenu.
 */
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { moveClock } from "@/core/chess/move-times";
import type { GamePhase } from "@/core/chess/types";
import { LOW_CLOCK_MS } from "./time-pressure";

/** Chances de gain, en %. En dessous, la partie penche nettement pour l'adversaire. */
export const TENABLE = 45;
/** Chances de gain perdues en un coup, en points. */
export const BIG_ERROR = 20;
export const DEFEATS_MIN = 5;

export type DefeatCause =
  /** Une seule grosse erreur a fait basculer la partie. */
  | "big_error"
  /** Plusieurs petites pertes, sans tournant net. */
  | "slide"
  /** Pendule tombée dans une position tenable ou meilleure. */
  | "time"
  /** Abandon ou coupure alors que rien n'était perdu, ou partie sans analyse. */
  | "unknown";
export const DEFEAT_CAUSES: readonly DefeatCause[] = ["big_error", "slide", "time", "unknown"];

export interface JudgedMove {
  ply: number;
  byPlayer: boolean;
  san: string;
  phase: GamePhase;
  cpBefore: number | null;
  mateBefore: number | null;
  cpAfter: number | null;
  mateAfter: number | null;
  clockMs: number | null;
  thinkSeconds: number | null;
}

export interface JudgedGame {
  id: string;
  playedAt: Date;
  opponentName: string | null;
  timeControl: string | null;
  playerColor: "w" | "b";
  result: string | null;
  lostOnTime: boolean;
  /** Au moins tous les coups du joueur, dans l'ordre. */
  moves: readonly JudgedMove[];
}

/** Le coup qui a fait basculer une défaite. */
export interface TurningPoint {
  gameId: string;
  playedAt: Date;
  opponentName: string | null;
  ply: number;
  san: string;
  phase: GamePhase;
  /** Chances de gain du joueur, en %. */
  before: number;
  after: number;
  /** Il restait plus d'une minute ; `null` sans pendule. */
  hadTime: boolean | null;
}

export interface DefeatReport {
  games: number;
  defeats: number;
  causes: Record<DefeatCause, number>;
  /** Le plus récent d'abord. */
  turningPoints: TurningPoint[];
  /** Points marqués par partie (1, ½, 0), selon les grosses erreurs commises ; `null` sans partie. */
  score: { clean: number | null; withError: number | null; gamesWithError: number };
}

const pointsOf = ({ result, playerColor }: JudgedGame) => (result === "1/2-1/2" ? 0.5 : Number(result === (playerColor === "w" ? "1-0" : "0-1")));
const mean = (values: readonly number[]) => (values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length);

/** Les coups du joueur dans une position tenable, avec ses chances de gain avant et après. */
export function tenableMoves<Move extends JudgedMove>({ playerColor, moves }: { playerColor: "w" | "b"; moves: readonly Move[] }) {
  const isWhite = playerColor === "w";
  return moves.flatMap((move) => {
    if (!move.byPlayer || (move.cpBefore === null && move.mateBefore === null) || (move.cpAfter === null && move.mateAfter === null)) return [];
    const before = winPercentFromWhitePov(move.cpBefore, move.mateBefore, isWhite);
    if (before < TENABLE) return [];
    const after = winPercentFromWhitePov(move.cpAfter, move.mateAfter, isWhite);
    return [{ move, before, after, isBigError: before - after >= BIG_ERROR }];
  });
}

function explain(game: JudgedGame, tenable: ReturnType<typeof tenableMoves>): { cause: DefeatCause; turn: TurningPoint | null } {
  const last = tenable.at(-1);
  if (!last) return { cause: game.moves.some((move) => move.byPlayer && move.cpBefore !== null) ? "slide" : "unknown", turn: null };
  if (last.isBigError) {
    const { move, before, after } = last;
    const clock = moveClock(move, game.timeControl);
    return {
      cause: "big_error",
      turn: { gameId: game.id, playedAt: game.playedAt, opponentName: game.opponentName, ply: move.ply, san: move.san, phase: move.phase, before, after, hadTime: clock && clock.beforeMs >= LOW_CLOCK_MS },
    };
  }
  // Son tout dernier coup : la position tenait encore quand la partie s'est arrêtée.
  const isOver = last.move === game.moves.findLast(({ byPlayer }) => byPlayer);
  if (isOver && last.after >= TENABLE) return { cause: game.lostOnTime ? "time" : "unknown", turn: null };
  return { cause: "slide", turn: null };
}

export function computeDefeats(games: readonly JudgedGame[]): DefeatReport {
  const causes: Record<DefeatCause, number> = { big_error: 0, slide: 0, time: 0, unknown: 0 };
  const turningPoints: TurningPoint[] = [];
  const scores: { clean: number[]; withError: number[] } = { clean: [], withError: [] };

  for (const game of games) {
    const tenable = tenableMoves(game);
    const points = pointsOf(game);
    scores[tenable.some(({ isBigError }) => isBigError) ? "withError" : "clean"].push(points);
    if (points > 0) continue;
    const { cause, turn } = explain(game, tenable);
    causes[cause] += 1;
    if (turn) turningPoints.push(turn);
  }
  return {
    games: games.length,
    defeats: DEFEAT_CAUSES.reduce((sum, cause) => sum + causes[cause], 0),
    causes,
    turningPoints: turningPoints.toSorted((a, b) => b.playedAt.getTime() - a.playedAt.getTime()),
    score: { clean: mean(scores.clean), withError: mean(scores.withError), gamesWithError: scores.withError.length },
  };
}
