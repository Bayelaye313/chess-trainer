/**
 * La séance du jour, étape par étape : ce qui est frais d'abord, puis ce qu'il
 * faut retenir, l'objectif, le sprint si les fins de partie coûtent des points, les échanges et la finale ratés qui reviennent, et enfin les cartes d'erreurs.
 */
import { DEBRIEF_MOMENTS } from "./debrief";
import type { ObjectiveId } from "./objective";

/** Dans l'ordre de la séance ; aussi le nom de l'étape dans l'adresse (`/seance?etape=`). */
export const DAY_STEPS = ["debrief", "rappels", "objectif", "sprint", "echanges", "finale", "erreurs"] as const;
export type DayStepId = (typeof DAY_STEPS)[number];

/** Une série courte de l'exercice de l'objectif. `flag` se travaille en jouant une partie, hors séance. */
export const OBJECTIVE_SERIES: Record<Exclude<ObjectiveId, "flag">, number> = { big_error: 6, missed_chance: 5, chained: 3 };

export interface DayStep {
  id: DayStepId;
  /** Positions faites aujourd'hui, et celles qui restent. */
  done: number;
  left: number;
}

/** Ordre de grandeur, réflexion et correction comprises. */
const MINUTES: Record<Exclude<DayStepId, "objectif">, number> = { debrief: 1.5, rappels: 1, sprint: 1.25, echanges: 1, finale: 4, erreurs: 1.5 };
const OBJECTIVE_MINUTES: Record<ObjectiveId, number> = { big_error: 0.75, missed_chance: 0.75, chained: 2, flag: 0 };

/** Une série courte de sprints par jour. */
export const SPRINTS_PER_DAY = 3;
/** Choix d'échange ratés à refaire, au plus par jour. */
export const TRADES_PER_DAY = 3;

/** `null` : tout faire. */
export const SESSION_LENGTHS = [5, 10, 20] as const;
export type SessionLength = (typeof SESSION_LENGTHS)[number] | null;

/** Le travail d'aujourd'hui ; `recent` : la part faite depuis que la durée est choisie. */
interface Done {
  done: number;
  recent: number;
}

export interface DayWork {
  /** Moments du débrief pas encore rejoués, le plus important d'abord. */
  debrief: Done & { left: number };
  /** Tous les rappels arrivés à échéance. */
  recalls: Done & { due: number };
  /** L'objectif en cours, et les réponses données à son exercice. */
  objective: (Done & { id: ObjectiveId }) | null;
  /** Sprints encore à jouer, `SPRINTS_PER_DAY` au plus par jour ; aucun si les fins de partie ne coûtent rien. */
  sprints: Done & { left: number };
  /** Choix d'échange ratés à refaire, `TRADES_PER_DAY` au plus. */
  trades: Done & { left: number };
  /** Une finale ratée à refaire : une par jour, elle se joue jusqu'au mat. */
  endgame: Done & { left: number };
  cards: Done & { total: number };
}

export interface DayPlan {
  /** Seulement les étapes qui ont, ou ont eu aujourd'hui, quelque chose à faire. */
  steps: DayStep[];
  /** Durée estimée de ce qui reste, dans le temps choisi puis en tout. */
  minutesLeft: number;
  allMinutesLeft: number;
  /** Durées plus courtes que tout faire, et celle qui s'applique. */
  lengths: Exclude<SessionLength, null>[];
  length: SessionLength;
}

/**
 * Ce qui passe d'abord quand le temps manque : les deux plus grosses fautes de
 * la session, deux rappels, l'objectif et le sprint (il leur faut des jours réguliers), puis le reste.
 */
const PRIORITY: readonly { id: DayStepId; upTo: number }[] = [
  { id: "debrief", upTo: 2 },
  { id: "rappels", upTo: 2 },
  { id: "objectif", upTo: Infinity },
  { id: "sprint", upTo: Infinity },
  { id: "debrief", upTo: Infinity },
  { id: "rappels", upTo: Infinity },
  { id: "echanges", upTo: Infinity },
  { id: "finale", upTo: 1 },
  { id: "erreurs", upTo: Infinity },
];

/** Des séries : une position seule n'en vaut pas la peine. */
const isSeries = (id: DayStepId) => id === "objectif" || id === "sprint";

type Item = DayStep & { recent: number; minutes: number };

/** Positions accordées à chaque étape, celles déjà faites depuis le choix comprises : le partage ne bouge pas en cours de route. */
function share(items: readonly Item[], length: number): Map<DayStepId, number> {
  const given = new Map<DayStepId, number>();
  let budget = length;
  for (const { id, upTo } of PRIORITY) {
    const item = items.find((one) => one.id === id);
    if (!item) continue;
    const already = given.get(id) ?? 0;
    const wanted = Math.min(upTo, item.recent + item.left) - already;
    if (wanted <= 0) continue;
    const count = Math.min(wanted, Math.floor(budget / item.minutes));
    if (isSeries(id) && count < Math.min(2, wanted)) continue;
    given.set(id, already + count);
    budget -= count * item.minutes;
  }
  return given;
}

const minutesOf = (items: readonly { minutes: number; count: number }[]) => items.reduce((sum, { minutes, count }) => sum + minutes * count, 0);

export function planDaySession({ debrief, recalls, objective, sprints, trades, endgame, cards }: DayWork, wanted: SessionLength = null): DayPlan {
  const series = objective && objective.id !== "flag" ? OBJECTIVE_SERIES[objective.id] : 0;
  const answered = Math.min(series, objective?.done ?? 0);
  const items: Item[] = [
    { id: "debrief", ...debrief, minutes: MINUTES.debrief },
    // Au plus une série par jour : les autres attendent demain.
    { id: "rappels", ...recalls, left: Math.min(recalls.due, Math.max(0, DEBRIEF_MOMENTS - recalls.done)), minutes: MINUTES.rappels },
    { id: "objectif", done: answered, recent: Math.min(answered, objective?.recent ?? 0), left: series - answered, minutes: objective ? OBJECTIVE_MINUTES[objective.id] : 0 },
    { id: "sprint", ...sprints, minutes: MINUTES.sprint },
    { id: "echanges", ...trades, minutes: MINUTES.echanges },
    { id: "finale", ...endgame, minutes: MINUTES.finale },
    { id: "erreurs", ...cards, left: Math.max(0, cards.total - cards.done), minutes: MINUTES.erreurs },
  ];
  const full = minutesOf(items.map(({ minutes, recent, left }) => ({ minutes, count: recent + left })));
  const lengths = SESSION_LENGTHS.filter((minutes) => minutes < full);
  const length = lengths.find((minutes) => minutes === wanted) ?? null;
  const given = length && share(items, length);

  // Une réponse hors temps ou non vérifiée n'est pas comptée : pour une seule, la série ne rouvre pas.
  const close = (id: DayStepId, left: number) => (isSeries(id) && left === 1 ? 0 : left);
  const planned = items.map((item) => ({ ...item, all: close(item.id, item.left), left: close(item.id, given ? Math.min(item.left, Math.max(0, (given.get(item.id) ?? 0) - item.recent)) : item.left) }));
  return {
    steps: planned.filter(({ done, left }) => done + left > 0).map(({ id, done, left }) => ({ id, done, left })),
    minutesLeft: Math.ceil(minutesOf(planned.map(({ minutes, left }) => ({ minutes, count: left })))),
    allMinutesLeft: Math.ceil(minutesOf(planned.map(({ minutes, all }) => ({ minutes, count: all })))),
    lengths,
    length,
  };
}

/** L'étape à faire après `current` ; une étape passée revient à la fin. `null` : tout le reste est fait. */
export function nextDayStep(steps: readonly DayStep[], current?: DayStepId): DayStep | null {
  const from = current === undefined ? -1 : DAY_STEPS.indexOf(current);
  const todo = steps.filter(({ id, left }) => left > 0 && id !== current);
  return todo.find(({ id }) => DAY_STEPS.indexOf(id) > from) ?? todo[0] ?? null;
}
