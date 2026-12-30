import { beforeEach, describe, expect, it, vi } from "vitest";

/** Le parcours libre : changer d'étape, ouvrir n'importe quelle leçon, refaire ses exercices ratés. */
vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { seedUsers } = await import("@/test/test-db");
const { RETRY_KEY } = await import("@/core/programme/dto");
const programmeQ = await import("./programme");

let n = 0;
let user = "";
beforeEach(async () => {
  user = `parcours-${++n}`;
  await seedUsers(db, user);
});

/** Joue une séance entière ; `isRight` décide de chaque exercice. */
async function play(key: string | undefined, isRight: (index: number) => boolean) {
  const payload = (await programmeQ.startOrResumeSession(user, key))!;
  for (const [index, { puzzle, sourceDayKey, role }] of payload.puzzles.entries()) {
    await programmeQ.recordProgrammeResult(user, { sessionId: payload.sessionId, puzzleId: puzzle.puzzle_id, sourceDayKey, role, skeletonOk: true, solved: isRight(index) });
  }
  return { payload, outcome: await programmeQ.completeProgrammeSession(user, payload.sessionId) };
}

describe("parcours libre", () => {
  it("se poursuit à l'étape choisie", async () => {
    await programmeQ.chooseProgrammePhase(user, 3);
    const overview = await programmeQ.getProgrammeOverview(user);
    expect(overview.phases.map(({ status }) => status)).toEqual(["derriere", "derriere", "en_cours", "plus_loin", "plus_loin"]);
    expect([overview.semaine, overview.jour]).toEqual([overview.phases[2].semaineDebut, 1]);
    await expect(programmeQ.chooseProgrammePhase(user, 9)).rejects.toThrow("Étape inconnue");
  });

  it("reprend une étape à la première leçon pas encore faite", async () => {
    await play(undefined, () => true);
    await programmeQ.chooseProgrammePhase(user, 4);
    await programmeQ.chooseProgrammePhase(user, 1);
    const { semaine, jour } = await programmeQ.getProgrammeOverview(user);
    expect([semaine, jour]).toEqual([1, 2]);
  });

  it("une leçon choisie librement ne déplace pas le parcours, mais gagne ses étoiles", async () => {
    const { payload, outcome } = await play("S3J5", () => true);
    expect(payload).toMatchObject({ kind: "lesson", dayKey: "S3J5" });
    expect(outcome.next).toMatchObject({ semaine: 1, jour: 1, finished: false });
    expect(outcome.next.titre).not.toBe("");
    const overview = await programmeQ.getProgrammeOverview(user);
    expect([overview.semaine, overview.jour]).toEqual([1, 1]);
    expect(overview.phases[0].lessons.find(({ key }) => key === "S3J5")?.stars).toBe(3);
    expect(overview.stats.streak).toBe(1);
  });

  it("une leçon ouverte se reprend avec les mêmes exercices, une clé inconnue ne donne rien", async () => {
    const first = await programmeQ.startOrResumeSession(user, "S2J3");
    const again = await programmeQ.startOrResumeSession(user, "S2J3");
    expect(again!.sessionId).toBe(first!.sessionId);
    expect(again!.puzzles).toEqual(first!.puzzles);
    expect((await programmeQ.getProgrammeOverview(user)).openKeys).toEqual(["S2J3"]);
    expect(await programmeQ.startOrResumeSession(user, "S99J1")).toBeNull();
    expect(await programmeQ.startOrResumeSession(user, "n'importe quoi")).toBeNull();
  });

  it("« À refaire » reprend les exercices ratés, sans toucher au parcours ni à la difficulté", async () => {
    expect(await programmeQ.startOrResumeSession(user, RETRY_KEY)).toBeNull();
    const { payload } = await play(undefined, (index) => index > 1);
    const failed = payload.puzzles.slice(0, 2).map(({ puzzle }) => puzzle.puzzle_id);
    const before = await programmeQ.getProgrammeOverview(user);
    expect(before.retryCount).toBe(2);

    const { payload: retry, outcome } = await play(RETRY_KEY, (index) => index === 0);
    expect(retry.kind).toBe("retry");
    expect(retry.puzzles.map(({ puzzle }) => puzzle.puzzle_id).sort()).toEqual(failed.sort());
    expect(outcome.newOffset).toBe(outcome.previousOffset);
    const after = await programmeQ.getProgrammeOverview(user);
    expect(after.retryCount).toBe(1);
    expect([after.semaine, after.jour]).toEqual([before.semaine, before.jour]);
    expect(after.stats.completedSessions).toBe(before.stats.completedSessions);
  });
});
