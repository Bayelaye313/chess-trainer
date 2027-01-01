import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, puzzles, reviewLogs, trainingEvents } = await import("@/server/db/schema");
const { getFinishedWeek, getWeekReport } = await import("./week-report");
const { seedUsers } = await import("@/test/test-db");

const MONDAY = new Date("2026-12-21T00:00:00Z");
const at = (day: number, hour = 12) => new Date(MONDAY.getTime() + (day * 24 + hour) * 60 * 60 * 1000);
await seedUsers(db, "a", "b");

type Kind = (typeof trainingEvents.$inferInsert)["kind"];
const work = (id: string, kind: Kind, occurredAt: Date, over: Partial<typeof trainingEvents.$inferInsert> = {}) =>
  db.insert(trainingEvents).values({ id, userId: "a", kind, entityId: "g:3", score: 1, seconds: 60, occurredAt, ...over });
const play = (id: string, playedAt: Date, result: "1-0" | "0-1" | "1/2-1/2" | null, source: "lichess" | "local" = "lichess") =>
  db.insert(games).values({ id, userId: "a", source, externalId: id, pgn: "", initialFen: "x", playerColor: "w", timeControl: "300", result, playedAt, createdAt: playedAt });

it("est vide sans rien", async () => {
  expect(await getWeekReport("b", null, at(2))).toMatchObject({ start: MONDAY, isCurrent: true, hasEarlier: false, days: [0, 0, 0, 0, 0, 0, 0], work: [], games: { played: 0, points: 0 }, verdicts: [] });
  expect(await getFinishedWeek("b", at(7))).toBeNull();
});

it("réunit le travail, la mémoire et les parties de la semaine", async () => {
  await play("g1", at(1), "1-0");
  await play("g2", at(1), "1/2-1/2");
  await play("en-cours", at(1), null);
  await play("bot", at(1), "1-0", "local");
  await play("avant", at(-3), "1-0");

  await work("d1", "debrief", at(-2), { score: 0 });
  await work("d2", "debrief", at(1), { score: 1 });
  // La carte de la même position avance avec le débrief : un seul exercice.
  await work("d2-carte", "puzzle", at(1), { entityId: "p1" });
  await work("p", "puzzle", at(2), { entityId: "p1", seconds: 30 });
  await work("idee", "idea", at(2), { entityId: "p1", score: 1, seconds: null });
  await work("idee-ratee", "idea", at(-2), { entityId: "p2", score: 0, seconds: null });
  await work("reprise", "game", at(2), { sourceGameId: "g1", seconds: null });
  await work("contre-un-bot", "game", at(2), { seconds: null });

  await db.insert(puzzles).values({ id: "p1", userId: "a", deck: "opening_mistakes", fenBefore: "x", solution: ["a2a3"], solutionSan: ["a3"], source: "local", createdAt: MONDAY });
  const log = { userId: "a", puzzleId: "p1", state: 1, due: MONDAY, stability: 1, difficulty: 1, elapsedDays: 0, lastElapsedDays: 0, scheduledDays: 1 };
  // Premier jour, puis deux réponses le même jour : seule la première compte, elle est ratée.
  await db.insert(reviewLogs).values([{ ...log, rating: 1, reviewedAt: at(-1) }, { ...log, rating: 1, reviewedAt: at(2, 9) }, { ...log, rating: 3, reviewedAt: at(2, 10) }]);

  const week = await getWeekReport("a", null, at(3));
  expect(week).toMatchObject({ days: [0, 1, 2, 0, 0, 0, 0], minutes: 2, comebacks: { found: 1, total: 2 }, ideas: { found: 1, total: 1 }, games: { played: 2, points: 1.5 }, hasEarlier: true, isCurrent: true, defects: [] });
  expect(week.work.toSorted((a, b) => a.kind.localeCompare(b.kind))).toEqual([{ kind: "debrief", count: 1 }, { kind: "game", count: 1 }, { kind: "puzzle", count: 1 }]);

  // Une semaine passée se relit, une semaine à venir n'existe pas encore.
  expect(await getWeekReport("a", MONDAY, at(20))).toMatchObject({ start: MONDAY, isCurrent: false, games: { played: 2 } });
  expect(await getWeekReport("a", at(700), at(3))).toMatchObject({ start: MONDAY, isCurrent: true });
  expect(await getWeekReport("a", at(-7, 0), at(3))).toMatchObject({ hasEarlier: false, games: { played: 1 } });
});

it("annonce la semaine finie le lundi et le mardi seulement", async () => {
  for (const day of [7, 8]) expect(await getFinishedWeek("a", at(day))).toEqual({ start: MONDAY, exercises: 3, games: 2 });
  expect(await getFinishedWeek("a", at(9))).toBeNull();
});
