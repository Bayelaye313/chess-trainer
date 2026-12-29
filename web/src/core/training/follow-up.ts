/**
 * Le suivi d'un point faible : l'écart avec les adversaires, avant et depuis le
 * premier exercice. Il décide de la suite : continuer, changer d'exercice, ou
 * passer au point suivant.
 *
 * Le verdict est relu à chaque partie : les seuils sont sévères pour que cette
 * relecture répétée ne finisse pas par annoncer un progrès dû au hasard.
 */
import { compareDuels, DIAGNOSIS_MIN_GAMES, DIAGNOSIS_Z, isUseful, type Area, type AreaId, type DiagnosedGame } from "./diagnosis";

export type FollowUpStage =
  /** Trop tôt, ou l'écart n'a pas parlé. */
  | "running"
  /** Progrès net, mais l'écart n'est pas comblé. */
  | "better"
  /** Progrès net, payé ailleurs (voir `MUST_NOT_WORSEN`). */
  | "spoiled"
  /** Progrès net, et l'essentiel de l'écart a disparu. */
  | "fixed"
  /** L'écart est toujours là, mais l'exercice a à peine servi. */
  | "unpracticed"
  /** L'écart est toujours là malgré l'exercice. */
  | "stuck";

export interface FollowUp {
  id: AreaId;
  stage: FollowUpStage;
  /** Parties depuis le premier exercice où ce point se mesure. */
  games: number;
  /** Jours différents où l'exercice a servi. */
  practiceDays: number;
  /** Avant le premier exercice, puis sur les parties récentes ; `null` sans aucun cas. */
  before: { player: number; opponent: number } | null;
  after: { player: number; opponent: number } | null;
}

/** En dessous, même un point réglé ne se verrait pas toujours : pas de quoi changer d'exercice. */
export const STUCK_MIN_GAMES = 50;
export const MIN_PRACTICE_DAYS = 5;
/** Le niveau actuel, pas une vieille période : une rechute doit pouvoir se voir. */
const RECENT_GAMES = 100;

/** 95 % : il reste nettement moins, ou nettement plus, que la moitié de l'écart de départ. */
const HALF_Z = 1.64;

/** Gagner du temps en jouant plus mal n'est pas un progrès. */
const MUST_NOT_WORSEN: Partial<Record<AreaId, AreaId>> = { opening_time: "opening" };

function change(id: AreaId, before: readonly DiagnosedGame[], after: readonly DiagnosedGame[]) {
  const [old, recent] = [before, after].map((group) => compareDuels(group.map((game) => game[id]).filter(isUseful)));
  if (!old || !recent) return { old, recent, z: 0 };
  const spread = Math.hypot(old.spread, recent.spread);
  return { old, recent, z: spread === 0 ? 0 : (recent.gap - old.gap) / spread };
}

/** `before` et `after` : parties de la plus ancienne à la plus récente, de part et d'autre du premier exercice. */
export function followUp(id: AreaId, before: readonly DiagnosedGame[], after: readonly DiagnosedGame[], practiceDays: number): FollowUp {
  const [earlier, since] = [before, after].map((group) => group.filter((game) => isUseful(game[id])));
  const { old, recent, z } = change(id, earlier, since.slice(-RECENT_GAMES));
  const figures = (group: typeof old) => group && { player: group.player, opponent: group.opponent };
  const base = { id, games: since.length, practiceDays, before: figures(old), after: figures(recent) };
  if (!recent || since.length < DIAGNOSIS_MIN_GAMES) return { ...base, stage: "running" };

  // Sans point de départ solide, tout écart compte comme restant.
  const half = old && old.gap > 0 && earlier.length >= DIAGNOSIS_MIN_GAMES ? old.gap / 2 : 0;
  if (half > 0 && z <= -DIAGNOSIS_Z) {
    const guard = MUST_NOT_WORSEN[id];
    const isSpoiled = guard !== undefined && change(guard, before, after.slice(-RECENT_GAMES)).z >= DIAGNOSIS_Z;
    const isClosed = recent.gap + HALF_Z * recent.spread < half;
    return { ...base, stage: isSpoiled ? "spoiled" : isClosed ? "fixed" : "better" };
  }
  const isStillThere = recent.z >= DIAGNOSIS_Z && recent.gap - HALF_Z * recent.spread > half;
  if (since.length < STUCK_MIN_GAMES || !isStillThere) return { ...base, stage: "running" };
  return { ...base, stage: practiceDays < MIN_PRACTICE_DAYS ? "unpracticed" : "stuck" };
}

/** Le seul point à travailler : le plus net qui n'est pas réglé. `null` : aucun. */
export function choosePriority(areas: readonly Area[], followUps: readonly FollowUp[]): Area | null {
  const fixed = new Set(followUps.filter(({ stage }) => stage === "fixed").map(({ id }) => id));
  return areas.find(({ id, status }) => status === "weak" && !fixed.has(id)) ?? null;
}
