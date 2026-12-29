import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { getDiagnosis } = await import("./diagnosis");
const { seedUsers } = await import("@/test/test-db");

const START = new Date("2026-12-01T12:00:00Z").getTime();
await seedUsers(db, "a", "b");

/** Le joueur, avec les Blancs, prend `seconds` par coup ; son adversaire 2. */
async function seedGame(userId: string, index: number, seconds: number, over: Partial<typeof games.$inferInsert> = {}) {
  const id = `${userId}${over.source ?? ""}${over.timeControl ?? ""}${index}`;
  const playedAt = new Date(START + index * 60 * 60 * 1000);
  await db.insert(games).values({ id, userId, source: "chesscom", externalId: id, pgn: "", initialFen: "x", playerColor: "w", timeControl: "300", result: "0-1", termination: "x won on time", playedAt, createdAt: playedAt, ...over });
  await db.insert(moves).values(
    Array.from({ length: 30 }, (_, i) => ({ userId, gameId: id, ply: i + 1, side: i % 2 ? ("b" as const) : ("w" as const), byPlayer: i % 2 === 0, uci: "a2a3", san: "a3", fenBefore: "x", quality: "okay" as const, phase: "opening" as const, cpBefore: 0, cpAfter: 0, clockMs: 100_000, thinkSeconds: i % 2 ? 2 : seconds })),
  );
}

it("compare le joueur à ses adversaires humains, à sa cadence principale", async () => {
  for (let i = 0; i < 20; i += 1) await seedGame("a", i, 4 + (i % 2));
  await seedGame("a", 21, 90, { timeControl: "600" });
  await seedGame("a", 22, 90, { source: "local" });
  await seedGame("a", 23, 90, { timeControl: "180", result: null });
  await seedGame("b", 1, 90);

  const { games: count, areas } = await getDiagnosis("a");
  expect(count).toBe(21);
  expect(areas.filter(({ status }) => status === "weak")).toEqual([
    { id: "lost_on_time", status: "weak", player: 1, opponent: 0, games: 21 },
    { id: "opening_time", status: "weak", player: 67.5, opponent: 30, games: 20 },
  ]);
  expect(areas.find(({ id }) => id === "opening")).toMatchObject({ status: "even", player: 0, opponent: 0 });
  expect((await getDiagnosis("b")).areas.every(({ status }) => status === "rare")).toBe(true);
});

it("ne met en avant qu'un point faible, et sait s'il a été travaillé aujourd'hui", async () => {
  const now = new Date("2026-12-20T15:00:00Z");
  const work = (userId: string, id: string, occurredAt: string, over: Partial<typeof trainingEvents.$inferInsert> = {}) =>
    db.insert(trainingEvents).values({ id, userId, kind: "game", entityId: id, sourceGameId: `${userId}1`, score: 1, occurredAt: new Date(occurredAt), ...over });

  expect((await getDiagnosis("b", now)).priority).toBeNull();
  expect((await getDiagnosis("a", now)).priority).toMatchObject({ area: { id: "lost_on_time" }, workedToday: false });

  await work("a", "hier", "2026-12-19T23:00:00Z");
  await work("a", "partie-ordinaire", "2026-12-20T10:00:00Z", { sourceGameId: null });
  await work("a", "reprise-abandonnée", "2026-12-20T10:00:00Z", { score: null });
  await work("a", "autre-exercice", "2026-12-20T10:00:00Z", { kind: "quick_decision" });
  await work("b", "autre-joueur", "2026-12-20T10:00:00Z");
  expect((await getDiagnosis("a", now)).priority?.workedToday).toBe(false);

  await work("a", "reprise", "2026-12-20T10:00:00Z");
  expect((await getDiagnosis("a", now)).priority?.workedToday).toBe(true);
});

it("passe au point suivant quand l'exercice a réglé le premier", async () => {
  await seedUsers(db, "c");
  // 30 parties lentes, puis 30 au rythme de l'adversaire ; perdues au temps du début à la fin.
  for (let i = 0; i < 60; i += 1) await seedGame("c", i, i < 30 ? 6 + (i % 2) : 2);
  expect((await getDiagnosis("c")).priority).toMatchObject({ area: { id: "lost_on_time" }, followUp: null });

  await db.insert(trainingEvents).values({ id: "c-ex", userId: "c", kind: "quick_decision", entityId: "c1:1", sourceGameId: "c1", score: 1, occurredAt: new Date(START + 29.5 * 60 * 60 * 1000) });
  const { priority, fixed } = await getDiagnosis("c");
  expect(fixed).toEqual([{ id: "opening_time", stage: "fixed", games: 30, practiceDays: 1, before: { player: 97.5, opponent: 30 }, after: { player: 30, opponent: 30 } }]);
  expect(priority?.area.id).toBe("lost_on_time");
});

it("suit l'exercice de remplacement quand le premier ne suffit pas", async () => {
  await seedUsers(db, "d");
  for (let i = 0; i < 80; i += 1) await seedGame("d", i, 6 + (i % 2), { termination: "x resigned" });
  const work = (id: string, kind: "quick_decision" | "think_or_play", at: number) =>
    db.insert(trainingEvents).values({ id, userId: "d", kind, entityId: "d1:1", sourceGameId: "d1", score: 1, occurredAt: new Date(at) });
  const HOUR = 60 * 60 * 1000;
  for (let day = 0; day < 5; day += 1) await work(`d-${day}`, "quick_decision", START + (20.5 + 24 * day) * HOUR);
  const now = new Date(START + (20.5 + 24 * 4) * HOUR);
  expect((await getDiagnosis("d", now)).priority).toMatchObject({ area: { id: "opening_time" }, followUp: { stage: "stuck" }, workedToday: false });
  await work("d-autre", "think_or_play", now.getTime());
  expect((await getDiagnosis("d", now)).priority?.workedToday).toBe(true);
});
