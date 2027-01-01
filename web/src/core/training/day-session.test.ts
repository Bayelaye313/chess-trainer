import { expect, it } from "vitest";
import { nextDayStep, planDaySession, SESSION_LENGTHS, type DayStepId, type DayWork, type SessionLength } from "./day-session";
import type { ObjectiveId } from "./objective";

interface Short {
  debrief?: [done: number, left: number];
  recalls?: [done: number, due: number];
  objective?: [id: ObjectiveId, done: number] | null;
  sprints?: [done: number, left: number];
  trades?: [done: number, left: number];
  endgame?: [done: number, left: number];
  cards?: [done: number, total: number];
  /** Fait avant de choisir la durée. */
  before?: Partial<Record<DayStepId, number>>;
}

const NONE: Short = { debrief: [0, 0], recalls: [0, 0], objective: null, cards: [0, 0] };
function plan({ debrief = [0, 3], recalls = [0, 2], objective = ["big_error", 0], sprints = [0, 0], trades = [0, 0], endgame = [0, 0], cards = [0, 6], before = {} }: Short = {}, length: SessionLength = null) {
  const done = (id: DayStepId, count: number) => ({ done: count, recent: count - (before[id] ?? 0) });
  const work: DayWork = {
    debrief: { ...done("debrief", debrief[0]), left: debrief[1] },
    recalls: { ...done("rappels", recalls[0]), due: recalls[1] },
    objective: objective && { id: objective[0], ...done("objectif", objective[1]) },
    sprints: { ...done("sprint", sprints[0]), left: sprints[1] },
    trades: { ...done("echanges", trades[0]), left: trades[1] },
    endgame: { ...done("finale", endgame[0]), left: endgame[1] },
    cards: { ...done("erreurs", cards[0]), total: cards[1] },
  };
  return planDaySession(work, length);
}
const list = (...args: Parameters<typeof plan>) => plan(...args).steps.map(({ id, done, left }) => `${id} ${done}+${left}`);
const step = (id: DayStepId, ...args: Parameters<typeof plan>) => plan(...args).steps.find((one) => one.id === id);

it("suit toujours le même ordre et saute les étapes vides", () => {
  expect(list()).toEqual(["debrief 0+3", "rappels 0+2", "objectif 0+6", "erreurs 0+6"]);
  expect(list({ ...NONE, cards: [0, 6] })).toEqual(["erreurs 0+6"]);
  expect(list({ objective: ["flag", 2] })).toEqual(["debrief 0+3", "rappels 0+2", "erreurs 0+6"]);
  expect(plan(NONE)).toEqual({ steps: [], minutesLeft: 0, allMinutesLeft: 0, lengths: [], length: null });
});

it("garde une étape finie aujourd'hui", () => {
  expect(list({ debrief: [3, 0], objective: ["chained", 9] })).toEqual(["debrief 3+0", "rappels 0+2", "objectif 3+0", "erreurs 0+6"]);
});

it("ne rouvre pas la série de l'objectif pour une seule réponse non comptée", () => {
  expect(step("objectif", { objective: ["missed_chance", 3] })).toMatchObject({ done: 3, left: 2 });
  expect(step("objectif", { objective: ["missed_chance", 4] })).toMatchObject({ done: 4, left: 0 });
});

it("ne demande pas plus de cinq rappels par jour", () => {
  for (const [done, due, left] of [[0, 8, 5], [3, 5, 2], [5, 3, 0], [7, 1, 0]]) expect(step("rappels", { recalls: [done, due] })).toMatchObject({ left });
});

it("reprend à la première étape inachevée, et ramène à la fin celle qu'on a passée", () => {
  const { steps } = plan({ recalls: [2, 0] });
  expect(nextDayStep(steps)?.id).toBe("debrief");
  expect(nextDayStep(steps, "debrief")?.id).toBe("objectif");
  expect(nextDayStep(steps, "erreurs")?.id).toBe("debrief");
  const last = plan({ ...NONE, debrief: [3, 0], cards: [2, 6] }).steps;
  expect(nextDayStep(last, "erreurs")).toBeNull();
  expect(nextDayStep(last)?.id).toBe("erreurs");
});

it("estime le temps de ce qui reste seulement", () => {
  expect(plan({ recalls: [2, 0], cards: [4, 6] })).toMatchObject({ minutesLeft: 12, allMinutesLeft: 12 }); // 4,5 + 4,5 + 3
});

it("garde d'abord ce qui compte le plus", () => {
  const day: Short = { debrief: [0, 5], recalls: [0, 5] };
  expect(list(day, 5)).toEqual(["debrief 0+2", "rappels 0+2"]);
  expect(list(day, 10)).toEqual(["debrief 0+2", "rappels 0+2", "objectif 0+6"]);
  expect(list(day, 20)).toEqual(["debrief 0+5", "rappels 0+5", "objectif 0+6", "erreurs 0+2"]);
  // Un jour sans partie : l'objectif, puis les cartes.
  expect(list({ ...NONE, objective: ["big_error", 0], cards: [0, 6] }, 5)).toEqual(["objectif 0+6"]);
  expect(list({ ...NONE, cards: [0, 6] }, 5)).toEqual(["erreurs 0+3"]);
});

it("glisse la finale ratée avant les cartes, si le temps le permet", () => {
  expect(list({ endgame: [0, 1] })).toEqual(["debrief 0+3", "rappels 0+2", "objectif 0+6", "finale 0+1", "erreurs 0+6"]);
  expect(list({ endgame: [1, 0] })).toContain("finale 1+0");
  expect(list({ ...NONE, endgame: [0, 1], cards: [0, 6] }, 5)).toEqual(["finale 0+1"]);
  expect(step("finale", { endgame: [0, 1] }, 10)).toBeUndefined();
});

it("met le sprint juste après l'objectif, en série", () => {
  expect(list({ sprints: [0, 3], trades: [0, 2] })).toEqual(["debrief 0+3", "rappels 0+2", "objectif 0+6", "sprint 0+3", "echanges 0+2", "erreurs 0+6"]);
  // Un jour sans partie, l'objectif et le sprint tiennent en dix minutes.
  expect(list({ ...NONE, objective: ["big_error", 0], sprints: [0, 3], cards: [0, 6] }, 10)).toEqual(["objectif 0+6", "sprint 0+3", "erreurs 0+1"]);
  // Il passe avant la fin du débrief, mais jamais pour une seule position.
  expect(list({ debrief: [0, 5], recalls: [0, 0], objective: null, sprints: [0, 3] }, 5)).toEqual(["debrief 0+3"]);
  expect(step("sprint", { sprints: [2, 1] })).toMatchObject({ done: 2, left: 0 });
});

it("glisse les échanges ratés entre l'objectif et la finale", () => {
  expect(list({ trades: [1, 2], endgame: [0, 1] })).toEqual(["debrief 0+3", "rappels 0+2", "objectif 0+6", "echanges 1+2", "finale 0+1", "erreurs 0+6"]);
  expect(list({ ...NONE, trades: [0, 3], endgame: [0, 1], cards: [0, 6] }, 5)).toEqual(["echanges 0+3", "erreurs 0+1"]);
});

it("ne lance pas une série d'une seule position", () => {
  expect(list({ ...NONE, debrief: [0, 1], recalls: [0, 1], objective: ["chained", 0], cards: [0, 6] }, 5)).toEqual(["debrief 0+1", "rappels 0+1", "erreurs 0+1"]);
});

it("ne propose que des durées plus courtes que tout faire", () => {
  expect(plan({}, 20)).toMatchObject({ lengths: [5, 10], length: null, minutesLeft: 20 });
  expect(plan({ ...NONE, cards: [0, 2] }, 5)).toMatchObject({ lengths: [], length: null, minutesLeft: 3 });
});

it("compte le temps à partir du choix : le travail du matin n'est pas repris sur le soir", () => {
  const evening: Short = { debrief: [2, 3], recalls: [2, 0], objective: ["big_error", 6], before: { debrief: 2, rappels: 2, objectif: 6 } };
  expect(list(evening, 5)).toEqual(["debrief 2+3", "rappels 2+0", "objectif 6+0"]);
  expect(plan({ ...evening, before: {} }, 5)).toMatchObject({ minutesLeft: 0, allMinutesLeft: 14, length: 5 });
});

it("tient dans le temps choisi, et le partage ne bouge pas en cours de route", () => {
  for (const id of ["big_error", "missed_chance", "chained", "flag"] as const) {
    for (const [moments, due, cards] of [[5, 5, 6], [5, 0, 6], [1, 3, 6], [0, 1, 6], [3, 8, 0]]) {
      for (const length of SESSION_LENGTHS) {
        const did = { debrief: 0, rappels: 0, objectif: 0, sprint: 0, echanges: 0, finale: 0, erreurs: 0 };
        const now = () => plan({ debrief: [did.debrief, moments - did.debrief], recalls: [did.rappels, due - did.rappels], objective: [id, did.objectif], sprints: [did.sprint, 3 - did.sprint], trades: [did.echanges, 3 - did.echanges], endgame: [did.finale, 1 - did.finale], cards: [did.erreurs, cards] }, length);
        const start = now();
        if (start.length) expect(start.minutesLeft).toBeLessThanOrEqual(length);
        const promised = Object.fromEntries(start.steps.map((one) => [one.id, one.left]));
        for (let next = nextDayStep(start.steps); next; next = nextDayStep(now().steps)) did[next.id] += 1;
        for (const [step, count] of Object.entries(did)) {
          // La dernière position d'une série n'est pas redemandée si une réponse n'a pas compté.
          expect((promised[step] ?? 0) - count).toBe((step === "objectif" || step === "sprint") && count > 0 ? 1 : 0);
        }
      }
    }
  }
});
