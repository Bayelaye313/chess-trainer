import { eq } from "drizzle-orm";
import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, settings, trainingEvents } = await import("@/server/db/schema");
const { getObjective, getObjectiveId } = await import("./objective");
const { seedUsers } = await import("@/test/test-db");

const DAY = 86_400_000;
const START = Date.UTC(2026, 11, 1, 12);
const at = (day: number) => new Date(START + day * DAY);
await seedUsers(db, "a", "b");

/** Le joueur a les Blancs. `error` : il retourne la partie d'un coup. `flag` : sa pendule tombe. */
async function seedGame(userId: string, index: number, playedAt: Date, { error = false, flag = false }: { error?: boolean; flag?: boolean }) {
  const id = `${userId}${index}`;
  await db.insert(games).values({ id, userId, source: "chesscom", externalId: id, pgn: "", initialFen: "x", playerColor: "w", timeControl: "300", result: "0-1", termination: flag ? "X won on time" : "X won by resignation", playedAt, createdAt: playedAt });
  await db.insert(moves).values({ userId, gameId: id, ply: 1, side: "w", byPlayer: true, uci: "a2a3", san: "a3", fenBefore: "x", quality: "okay", phase: "middlegame", cpBefore: 0, cpAfter: error ? -300 : 0, clockMs: 100_000, thinkSeconds: 3 });
}
const work = (id: string, occurredAt: Date, over: Partial<typeof trainingEvents.$inferInsert> = {}) =>
  db.insert(trainingEvents).values({ id, userId: "a", kind: "safe_move", entityId: id, sourceGameId: "a1", score: 1, occurredAt, ...over });

it("attend assez de parties, puis mémorise l'objectif affiché", async () => {
  for (let i = 0; i < 19; i++) await seedGame("a", i, at(0), { error: true });
  expect(await getObjective("a", at(1))).toBeNull();
  expect(await getObjectiveId("a")).toBeNull();

  await seedGame("a", 19, at(0), { error: true });
  await work("avant-l'objectif", at(0.5));
  expect(await getObjective("a", at(1))).toEqual({ id: "big_error", before: { player: expect.closeTo(0.25, 2), opponent: 0 }, practice: null, workedToday: false });
  expect(await getObjectiveId("a")).toBe("big_error");
  expect(await getObjectiveId("b")).toBeNull();
});

it("change d'avis tant que l'exercice n'est pas commencé", async () => {
  for (let i = 20; i < 60; i++) await seedGame("a", i, at(1), { flag: true });
  expect((await getObjective("a", at(2)))?.id).toBe("flag");
  await db.delete(moves).where(eq(moves.userId, "a"));
  await db.delete(games).where(eq(games.userId, "a"));
  for (let i = 0; i < 20; i++) await seedGame("a", i, at(1), { error: true });
  expect((await getObjective("a", at(2)))?.id).toBe("big_error");
});

it("ne bouge plus une fois l'exercice commencé", async () => {
  await work("autre-exercice", at(3), { kind: "opportunity" });
  await work("sans-réponse", at(3), { score: null });
  expect((await getObjective("a", at(3)))?.practice).toBeNull();

  await work("premier", at(3));
  for (let i = 20; i < 80; i++) await seedGame("a", i, at(4), { flag: true });
  expect(await getObjective("a", at(3))).toMatchObject({ id: "big_error", practice: { days: 1, games: 60, after: 0 }, workedToday: true });
  expect(await getObjective("a", at(5))).toMatchObject({ id: "big_error", workedToday: false });
});

it("se remet d'un réglage illisible", async () => {
  await db.update(settings).set({ value: { id: "inconnu", since: "?" } }).where(eq(settings.userId, "a"));
  expect((await getObjective("a", at(6)))?.id).toBe("flag");
});
