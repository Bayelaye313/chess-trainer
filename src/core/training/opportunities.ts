/**
 * « Y a-t-il quelque chose ? » : reconnaître, sans être prévenu, qu'un
 * adversaire vient de se tromper. Les positions viennent des parties du
 * joueur ; une partie d'entre elles sont calmes, sinon la réponse serait
 * toujours « oui ».
 */
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import type { GamePhase, Motif, MoveQuality } from "@/core/chess/types";

/** Un coup adverse qui offre au moins autant de chances de gain est une occasion. */
export const OPPORTUNITY_GAIN = 20;
/** Une réponse qui rend au plus cela a quand même puni l'erreur. */
export const PUNISH_MAX_LOSS = 10;
const QUIET_MAX_GAIN = 3;
const QUIET_BALANCE: readonly [number, number] = [35, 65];

export const SESSION_SIZE = 10;
/** Version courte, avant une première partie. */
export const WARM_UP_SIZE = 5;
export const ANSWER_SECONDS = 30;

interface Scored {
  cpBefore: number | null;
  mateBefore: number | null;
}

export interface ReplyRow extends Scored {
  cpAfter: number | null;
  mateAfter: number | null;
  quality: MoveQuality;
  phase: GamePhase;
  /** Motifs du MEILLEUR coup. */
  motifs: readonly Motif[];
}

export type OpportunityKind = "opportunity" | "quiet";

export interface Classified {
  kind: OpportunityKind;
  /** Erreur adverse que le joueur n'a pas punie dans sa partie. */
  missed: boolean;
}

/** Chances de gain du joueur avant et après le coup adverse. */
export function winSwing(opponentMove: Scored, reply: Scored, playerIsWhite: boolean): { before: number; after: number } {
  return {
    before: winPercentFromWhitePov(opponentMove.cpBefore, opponentMove.mateBefore, playerIsWhite),
    after: winPercentFromWhitePov(reply.cpBefore, reply.mateBefore, playerIsWhite),
  };
}

/** `null` : ni une vraie erreur ni une position calme, l'exercice serait ambigu. */
export function classifyReply(opponentMove: Scored, reply: ReplyRow, playerColor: "w" | "b"): Classified | null {
  const isWhite = playerColor === "w";
  const { before, after } = winSwing(opponentMove, reply, isWhite);
  const gain = after - before;

  if (gain >= OPPORTUNITY_GAIN) {
    // Partie finie sur ce coup : pas d'évaluation après, seul un mat donné est noté « meilleur coup ».
    const ended = reply.cpAfter === null && reply.mateAfter === null;
    const missed = ended ? reply.quality !== "best" : after - winPercentFromWhitePov(reply.cpAfter, reply.mateAfter, isWhite) > PUNISH_MAX_LOSS;
    return { kind: "opportunity", missed };
  }

  const isQuiet =
    Math.abs(gain) < QUIET_MAX_GAIN && reply.phase !== "opening" && reply.mateBefore === null && reply.motifs.length === 0 && after >= QUIET_BALANCE[0] && after <= QUIET_BALANCE[1];
  return isQuiet ? { kind: "quiet", missed: false } : null;
}

export interface Candidate extends Classified {
  id: string;
  gameId: string;
}

/** Dernier essai sur une position. */
export interface LastAnswer {
  score: number;
  at: number;
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Occasions manquées jamais vues, puis ratées à l'exercice, puis saisies en
 * partie, puis déjà réussies. Une position calme déjà vue passe toujours après
 * les nouvelles : on se souviendrait de la réponse.
 */
function rank({ kind, missed }: Candidate, last: LastAnswer | undefined): number {
  if (kind === "quiet") return last ? 1 : 0;
  if (last) return last.score < 1 ? 1 : 3;
  return missed ? 0 : 2;
}

/**
 * Une série mélangée, une position par partie. Le nombre d'occasions varie
 * d'une série à l'autre : on ne peut pas le deviner en comptant.
 */
export function drawSession(candidates: readonly Candidate[], answers: ReadonlyMap<string, LastAnswer>, size = SESSION_SIZE, random: () => number = Math.random): Candidate[] {
  const ordered = shuffle(candidates, random).sort((a, b) => {
    const [lastA, lastB] = [answers.get(a.id), answers.get(b.id)];
    return rank(a, lastA) - rank(b, lastB) || (lastA?.at ?? 0) - (lastB?.at ?? 0);
  });
  const usedGames = new Set<string>();
  const take = (kind: OpportunityKind, count: number) => {
    const picked: Candidate[] = [];
    for (const candidate of ordered) {
      if (picked.length === count) break;
      if (candidate.kind !== kind || usedGames.has(candidate.gameId)) continue;
      usedGames.add(candidate.gameId);
      picked.push(candidate);
    }
    return picked;
  };

  // De 40 à 60 % d'occasions.
  const least = Math.ceil(size * 0.4);
  const wanted = least + Math.floor(random() * (size - 2 * least + 1));
  const opportunities = take("opportunity", wanted);
  if (opportunities.length === 0) return [];
  return shuffle([...opportunities, ...take("quiet", size - wanted)], random);
}

export type AnswerOutcome =
  /** Erreur vue et punie. */
  | "found"
  /** Erreur vue, mais le coup joué ne la punit pas. */
  | "seen"
  | "missed"
  | "calm"
  | "false_alarm"
  /** Rien à voir, mais le temps est passé : ni juste ni faux. */
  | "slow";

/** `null` : essai non compté. */
export const OUTCOME_SCORE: Record<AnswerOutcome, number | null> = { found: 1, seen: 0.5, missed: 0, calm: 1, false_alarm: 0, slow: null };

/** `punished` : le coup joué garde l'avantage offert ; `null` si aucun coup n'a été joué. */
export function judgeAnswer(kind: OpportunityKind, answer: "yes" | "no" | "timeout", punished: boolean | null = null): AnswerOutcome {
  if (kind === "quiet") return answer === "yes" ? "false_alarm" : answer === "no" ? "calm" : "slow";
  if (answer !== "yes") return "missed";
  return punished ? "found" : "seen";
}
