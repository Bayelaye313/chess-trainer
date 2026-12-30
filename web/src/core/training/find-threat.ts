/**
 * « Que menace-t-il ? » : l'adversaire vient de jouer un coup calme. Trouver ce
 * qu'il prépare, puis y répondre. Quelques coups ne menacent rien : on ne peut
 * pas répondre sans regarder.
 */
import { describeThreat } from "@/core/analysis/fault-reason";
import type { PositionEvaluation } from "@/core/analysis/types";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import type { QuietThreat } from "@/core/chess/quiet-threat";
import type { LastAnswer } from "./opportunities";
import { drawQuickSession } from "./quick-decision";

export const THREAT_SESSION_SIZE = 8;
/** Coups qui ne menacent rien, dans une série. */
const CALM: readonly [number, number] = [2, 3];
/** En plus de la série, pour remplacer ce que le moteur écarte. */
const SPARE_THREATS = 4;
const SPARE_CALM = 3;

export const FIRST_THREAT_PLY = 11;
/** Partie encore disputée, en chances de gain du joueur. */
const CONTESTED: readonly [number, number] = [15, 90];

interface Scored {
  cpBefore: number | null;
  mateBefore: number | null;
}

export function isContested({ cpBefore, mateBefore }: Scored, playerColor: "w" | "b"): boolean {
  if (cpBefore === null && mateBefore === null) return false;
  const chances = winPercentFromWhitePov(cpBefore, mateBefore, playerColor === "w");
  return chances >= CONTESTED[0] && chances <= CONTESTED[1];
}

export interface ThreatCandidate {
  id: string;
  gameId: string;
  /** Le joueur a fait une vraie faute juste après ce coup. */
  missed: boolean;
}

export interface ThreatSeries<Candidate> {
  positions: (Candidate & { threats: QuietThreat[] })[];
  /** Remplaçantes : du même genre (menace ou rien) que la position écartée. */
  spares: (Candidate & { threats: QuietThreat[] })[];
}

/**
 * Une position par partie, celles qui ont précédé une faute d'abord. `detect`
 * coûte cher : on s'arrête dès que la série est complète.
 */
export function drawThreatSeries<Candidate extends ThreatCandidate>(
  candidates: readonly Candidate[],
  detect: (candidate: Candidate) => QuietThreat[] | null,
  answers: ReadonlyMap<string, LastAnswer>,
  random: () => number = Math.random,
): ThreatSeries<Candidate> {
  const calmCount = random() < 0.5 ? CALM[0] : CALM[1];
  const wanted = { threat: THREAT_SESSION_SIZE - calmCount + SPARE_THREATS, calm: calmCount + SPARE_CALM };
  const found: Record<"threat" | "calm", ThreatSeries<Candidate>["positions"]> = { threat: [], calm: [] };
  const used = new Set<string>();
  const byLast = (list: readonly Candidate[]) =>
    drawQuickSession(list.map((candidate) => ({ id: candidate.id, gameId: candidate.id, candidate })), answers, random, list.length).map(({ candidate }) => candidate);
  const isNew = ({ id }: Candidate) => !answers.has(id);
  const ordered = [...byLast(candidates.filter((one) => isNew(one) && one.missed)), ...byLast(candidates.filter((one) => !(isNew(one) && one.missed)))];

  for (const candidate of ordered) {
    if (found.threat.length === wanted.threat && found.calm.length === wanted.calm) break;
    if (used.has(candidate.gameId)) continue;
    const threats = detect(candidate);
    if (!threats) continue;
    const kind = threats.length > 0 ? "threat" : "calm";
    if (found[kind].length === wanted[kind]) continue;
    found[kind].push({ ...candidate, threats });
    used.add(candidate.gameId);
  }
  // Sans menace, l'exercice n'a pas d'objet.
  if (found.threat.length === 0) return { positions: [], spares: [] };
  const threatCount = THREAT_SESSION_SIZE - calmCount;
  return {
    positions: [...found.threat.slice(0, threatCount), ...found.calm.slice(0, calmCount)]
      .map((position) => ({ position, order: random() }))
      .sort((a, b) => a.order - b.order)
      .map(({ position }) => position),
    spares: [...found.threat.slice(threatCount), ...found.calm.slice(calmCount)],
  };
}

/** Points de chances de gain que rejouer aussitôt doit rapporter à l'adversaire, ou ne pas rapporter. */
const REAL_THREAT = 5;
const HARMLESS = 15;

/** Le moteur confirme-t-il ? `now` : la position ; `next` : la même, l'adversaire au trait. */
export function confirmsThreat(isThreat: boolean, threatFen: string, now: PositionEvaluation, next: PositionEvaluation): boolean {
  const isWhite = threatFen.split(" ")[1] === "w";
  const gain = winPercentFromWhitePov(next.cp, next.mate, isWhite) - winPercentFromWhitePov(now.cp, now.mate, isWhite);
  const text = describeThreat(threatFen, next.pv);
  return isThreat ? text !== null && gain >= REAL_THREAT : text === null && gain < HARMLESS;
}

export interface ThreatResult {
  isThreat: boolean;
  /** Menace vue, ou absence de menace reconnue. */
  found: boolean;
  /** Bonne parade ; `null` : rien à parer. */
  parried: boolean | null;
}

/** La menace compte pour moitié, la parade pour l'autre. */
export const threatScore = ({ found, parried }: ThreatResult): number => (parried === null ? Number(found) : (Number(found) + Number(parried)) / 2);
export const THREAT_SCORES: readonly number[] = [0, 0.5, 1];
