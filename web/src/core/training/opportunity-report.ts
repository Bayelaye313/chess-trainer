/**
 * Bilan de « Y a-t-il quelque chose ? » : ce que le joueur laisse passer, et
 * les erreurs qu'il croit voir.
 *
 * L'exercice et les vraies parties restent séparés : l'exercice choisit d'abord
 * les erreurs manquées en partie, son taux est donc forcément plus sévère.
 */
import type { GamePhase } from "@/core/chess/types";
import { ANSWER_SECONDS, type Candidate } from "./opportunities";
import { compareTallies, type Tally } from "./pressure-progress";

/** Nature du coup qui punit. */
export type ReplyType = "mate" | "recapture" | "capture" | "check" | "quiet";

export function replyType(opponentUci: string, reply: { mateBefore: number | null; bestUci: string; bestSan: string | null }, playerColor: "w" | "b"): ReplyType {
  if (reply.mateBefore !== null && reply.mateBefore > 0 === (playerColor === "w")) return "mate";
  if (reply.bestUci.slice(2, 4) === opponentUci.slice(2, 4)) return "recapture";
  if (reply.bestSan?.includes("x")) return "capture";
  return reply.bestSan?.includes("+") ? "check" : "quiet";
}

export interface ReportCandidate extends Candidate {
  replyType: ReplyType;
  phase: GamePhase;
}

export interface ExerciseAnswer {
  id: string;
  score: number;
  seconds: number | null;
}

/** `few` : trop peu de réponses ; `even` : aucun penchant net. */
export type Tendency = "few" | "misses" | "alarms" | "even";

export interface ExerciseReport {
  /** Erreurs adverses rencontrées. */
  mistakes: number;
  punished: number;
  /** Vues, sans trouver le coup. */
  seen: number;
  /** Parmi les erreurs non punies, celles où le temps est passé. */
  timedOut: number;
  quiet: number;
  falseAlarms: number;
  tendency: Tendency;
}

export type OpportunityGroupId = ReplyType | GamePhase;

export interface OpportunityGroup {
  id: OpportunityGroupId;
  tally: Tally;
  /** Nettement plus souvent manqué que le reste. */
  standsOut: boolean;
}

export interface OpportunityReport {
  /** `null` : aucune réponse enregistrée. */
  exercise: ExerciseReport | null;
  games: { all: Tally; replyTypes: OpportunityGroup[]; phases: OpportunityGroup[] };
}

export const TENDENCY_MIN_CASES = 10;
const REPLY_TYPES: readonly ReplyType[] = ["mate", "recapture", "capture", "check", "quiet"];
const PHASES: readonly GamePhase[] = ["opening", "middlegame", "endgame"];
/** 95 % pour une seule comparaison. */
const TENDENCY_Z = 1.96;
/** 95 % pour l'ENSEMBLE des huit groupes (Bonferroni). */
const GROUP_Z = 2.74;

const count = <T>(items: readonly T[], test: (item: T) => boolean) => items.filter(test).length;

function tendencyOf(missed: Tally, alarms: Tally): Tendency {
  if (Math.min(missed.total, alarms.total) < TENDENCY_MIN_CASES) return "few";
  const single = ({ bad, total }: Tally) => Array.from({ length: total }, (_, i): Tally => ({ bad: Number(i < bad), total: 1 }));
  const verdict = compareTallies(single(alarms), single(missed), TENDENCY_Z);
  return verdict === "worse" ? "misses" : verdict === "better" ? "alarms" : "even";
}

/** `answers` du plus ancien au plus récent. Seul le premier essai compte : ensuite, on se souvient de la réponse. */
function reportExercise(candidates: readonly ReportCandidate[], answers: readonly ExerciseAnswer[]): ExerciseReport | null {
  const kinds = new Map(candidates.map(({ id, kind }) => [id, kind]));
  const first = new Map<string, ExerciseAnswer>();
  for (const answer of answers) if (kinds.has(answer.id) && !first.has(answer.id)) first.set(answer.id, answer);
  if (first.size === 0) return null;

  const onMistake = [...first.values()].filter(({ id }) => kinds.get(id) === "opportunity");
  const quiet = first.size - onMistake.length;
  const falseAlarms = count([...first.values()], ({ id, score }) => kinds.get(id) === "quiet" && score < 1);
  return {
    mistakes: onMistake.length,
    punished: count(onMistake, ({ score }) => score === 1),
    seen: count(onMistake, ({ score }) => score === 0.5),
    timedOut: count(onMistake, ({ score, seconds }) => score < 1 && seconds !== null && seconds >= ANSWER_SECONDS),
    quiet,
    falseAlarms,
    tendency: tendencyOf({ bad: count(onMistake, ({ score }) => score === 0), total: onMistake.length }, { bad: falseAlarms, total: quiet }),
  };
}

/** Un élément par partie : deux erreurs manquées dans la même partie ne sont pas indépendantes. */
function talliesByGame(candidates: readonly ReportCandidate[]): Tally[] {
  return [...Map.groupBy(candidates, ({ gameId }) => gameId).values()].map((group) => ({ bad: count(group, ({ missed }) => missed), total: group.length }));
}

export function computeOpportunityReport(candidates: readonly ReportCandidate[], answers: readonly ExerciseAnswer[]): OpportunityReport {
  const mistakes = candidates.filter(({ kind }) => kind === "opportunity");
  const tally = (items: readonly ReportCandidate[]): Tally => ({ bad: count(items, ({ missed }) => missed), total: items.length });
  const group = (id: OpportunityGroupId, belongs: (candidate: ReportCandidate) => boolean): OpportunityGroup => {
    const inside = mistakes.filter(belongs);
    const rest = mistakes.filter((candidate) => !belongs(candidate));
    return { id, tally: tally(inside), standsOut: compareTallies(talliesByGame(rest), talliesByGame(inside), GROUP_Z) === "worse" };
  };
  return {
    exercise: reportExercise(candidates, answers),
    games: {
      all: tally(mistakes),
      replyTypes: REPLY_TYPES.map((id) => group(id, (candidate) => candidate.replyType === id)),
      phases: PHASES.map((id) => group(id, (candidate) => candidate.phase === id)),
    },
  };
}
