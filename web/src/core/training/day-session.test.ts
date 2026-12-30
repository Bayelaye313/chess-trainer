import { expect, it } from "vitest";
import { estimateDayMinutes, nextDayStep, planDaySession, type DayWork } from "./day-session";

const work = (over: Partial<DayWork> = {}): DayWork => ({ debrief: { done: 0, left: 3 }, recalls: { done: 0, due: 2 }, objective: { id: "big_error", done: 0 }, cards: { done: 0, total: 6 }, ...over });
const ids = (over?: Partial<DayWork>) => planDaySession(work(over)).map(({ id }) => id);

it("suit toujours le même ordre et saute les étapes vides", () => {
  expect(ids()).toEqual(["debrief", "rappels", "objectif", "erreurs"]);
  expect(ids({ debrief: { done: 0, left: 0 }, recalls: { done: 0, due: 0 }, objective: null })).toEqual(["erreurs"]);
  expect(ids({ objective: { id: "flag", done: 2 } })).toEqual(["debrief", "rappels", "erreurs"]);
  expect(ids({ debrief: { done: 0, left: 0 }, recalls: { done: 0, due: 0 }, objective: null, cards: { done: 0, total: 0 } })).toEqual([]);
});

it("garde une étape finie aujourd'hui", () => {
  const steps = planDaySession(work({ debrief: { done: 3, left: 0 }, objective: { id: "chained", done: 9 } }));
  expect(steps[0]).toEqual({ id: "debrief", done: 3, left: 0 });
  expect(steps[2]).toEqual({ id: "objectif", done: 3, left: 0 });
});

it("ne rouvre pas la série de l'objectif pour une seule réponse non comptée", () => {
  const objective = (done: number) => planDaySession(work({ objective: { id: "missed_chance", done } })).find(({ id }) => id === "objectif");
  expect(objective(3)).toEqual({ id: "objectif", done: 3, left: 2 });
  expect(objective(4)).toEqual({ id: "objectif", done: 4, left: 0 });
});

it("ne demande pas plus de cinq rappels par jour", () => {
  const recalls = (done: number, due: number) => planDaySession(work({ recalls: { done, due } })).find(({ id }) => id === "rappels");
  expect(recalls(0, 8)).toMatchObject({ left: 5 });
  expect(recalls(3, 5)).toMatchObject({ left: 2 });
  expect(recalls(5, 3)).toMatchObject({ left: 0 });
  expect(recalls(7, 1)).toMatchObject({ left: 0 });
});

it("reprend à la première étape inachevée, et ramène à la fin celle qu'on a passée", () => {
  const steps = planDaySession(work({ recalls: { done: 2, due: 0 } }));
  expect(nextDayStep(steps)?.id).toBe("debrief");
  expect(nextDayStep(steps, "debrief")?.id).toBe("objectif");
  expect(nextDayStep(steps, "erreurs")?.id).toBe("debrief");
  const last = planDaySession({ debrief: { done: 3, left: 0 }, recalls: { done: 0, due: 0 }, objective: null, cards: { done: 2, total: 6 } });
  expect(nextDayStep(last, "erreurs")).toBeNull();
  expect(nextDayStep(last)?.id).toBe("erreurs");
});

it("estime le temps de ce qui reste seulement", () => {
  const steps = planDaySession(work({ recalls: { done: 2, due: 0 }, cards: { done: 4, total: 6 } }));
  expect(estimateDayMinutes(steps, "big_error")).toBe(12); // 4,5 + 4,5 + 3
  expect(estimateDayMinutes(planDaySession(work({ debrief: { done: 1, left: 0 }, recalls: { done: 0, due: 0 }, objective: null, cards: { done: 6, total: 6 } })), null)).toBe(0);
});
