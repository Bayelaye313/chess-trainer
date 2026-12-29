/**
 * « Réfléchir ou jouer ? » : reconnaître en quelques secondes si une position
 * mérite une longue réflexion. La réponse se lit sur l'échiquier (voir
 * `calm-position.ts`) : aucun moteur.
 */
import { readSignal } from "./calm-position";
import { drawQuickSession, LONG_THINK_SHARE, SOUND_MAX_LOSS, winLoss } from "./quick-decision";
import { winSwing, type LastAnswer } from "./opportunities";
import { parseTimeControl } from "@/core/chess/move-times";

export type ThinkChoice = "play" | "think";
export const THINK_SECONDS = 6;
export const THINK_SESSION_SIZE = 10;

/** Coups 6 à 15, là où la règle a été vérifiée au moteur. */
export const FIRST_THINK_PLY = 11;
export const LAST_THINK_PLY = 30;
/** Hors de ces bornes la partie est jouée. */
const UNDECIDED: readonly [number, number] = [10, 90];
/** L'adversaire vient de se tromper : réfléchir vaut le coup, même si rien ne se voit. */
const MAX_SWING = 10;

interface Scored {
  cpBefore: number | null;
  mateBefore: number | null;
}
interface OpponentMove extends Scored {
  san: string;
  uci: string;
}
interface Reply extends Scored {
  ply: number;
  fenBefore: string;
  bestUci: string | null;
  cpAfter: number | null;
  mateAfter: number | null;
}

/**
 * La bonne réponse ; `null` si la position n'est pas un exemple clair. Calme :
 * le coup de la partie suffisait. Tendue : il a coûté cher, le choix comptait.
 */
export function bestChoice(opponent: OpponentMove, reply: Reply, playerColor: "w" | "b"): ThinkChoice | null {
  if (reply.ply < FIRST_THINK_PLY || reply.ply > LAST_THINK_PLY) return null;
  const { before, after } = winSwing(opponent, reply, playerColor === "w");
  const loss = winLoss(reply, playerColor);
  if (loss === null || after < UNDECIDED[0] || after > UNDECIDED[1]) return null;

  const isSound = loss <= SOUND_MAX_LOSS;
  // Une simple reprise : le choix compte, mais il saute aux yeux.
  const isRecapture = opponent.san.includes("x") && reply.bestUci?.slice(2, 4) === opponent.uci.slice(2, 4);
  if (isSound ? after - before >= MAX_SWING : isRecapture) return null;
  const isCalm = readSignal(reply.fenBefore, opponent.san) === "calm";
  if (isCalm !== isSound) return null;
  return isCalm ? "play" : "think";
}

export interface ThinkCandidate {
  id: string;
  gameId: string;
  choice: ThinkChoice;
  thinkSeconds: number | null;
  timeControl: string | null;
}

const isLong = ({ thinkSeconds, timeControl }: ThinkCandidate) => {
  const control = parseTimeControl(timeControl);
  return control !== null && thinkSeconds !== null && thinkSeconds > control.baseSeconds * LONG_THINK_SHARE;
};

/** Autant de positions calmes que tendues, mélangées. Vide s'il manque une des deux : la réponse serait connue d'avance. */
export function drawThinkSession<Position extends ThinkCandidate>(positions: readonly Position[], answers: ReadonlyMap<string, LastAnswer>, random: () => number = Math.random): Position[] {
  const half = THINK_SESSION_SIZE / 2;
  const calm = positions.filter(({ choice }) => choice === "play");
  const wasted = calm.filter(isLong);
  // De préférence, là où le joueur avait vraiment perdu du temps.
  const drawn = [wasted.length >= half ? wasted : calm, positions.filter(({ choice }) => choice === "think")].map((group) => drawQuickSession(group, answers, random, half));
  const size = Math.min(...drawn.map(({ length }) => length));
  return drawn
    .flatMap((group) => group.slice(0, size))
    .map((position) => ({ position, order: random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ position }) => position);
}
