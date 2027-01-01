import { eq } from "drizzle-orm";
import { beforeEach, expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, sessions, settings, trainingRecommendations, userPresence, users } = await import("@/server/db/schema");
const { remember } = await import("./result-cache");
const { userScope } = await import("./user-scope");
const { seedUsers } = await import("@/test/test-db");

const count = vi.fn(async (userId: string) => (await db.select().from(settings).where(userScope(userId).where(settings))).length);
const read = (userId: string, version: unknown = 1, now?: Date) => remember(version, userId, count, { now });
const write = (userId: string, key: string) => db.insert(settings).values(userScope(userId).own({ key, value: 1, updatedAt: new Date() }));

await seedUsers(db, "a", "b");
beforeEach(() => {
  count.mockClear();
});

it("ne recalcule qu'après une écriture du compte", async () => {
  expect([await read("a"), await read("a"), await read("b")]).toEqual([0, 0, 0]);
  expect(count).toHaveBeenCalledTimes(2);

  await write("a", "un");
  expect([await read("a"), await read("b")]).toEqual([1, 0]);
  expect(count).toHaveBeenCalledTimes(3);
  await db.update(settings).set({ value: 2 }).where(userScope("a").where(settings));
  await read("a");
  db.transaction((tx) => {
    tx.delete(settings).where(userScope("a").where(settings)).run();
  });
  expect(await read("a")).toBe(0);
  expect(count).toHaveBeenCalledTimes(5);
});

it("garde les résultats quand l'écriture ne les concerne pas", async () => {
  await read("a");
  count.mockClear();
  await db.insert(userPresence).values({ userId: "a", lastSeenAt: new Date(), currentSection: "x" });
  await db.insert(sessions).values({ sessionToken: "t", userId: "a", expires: new Date() });
  await db.insert(trainingRecommendations).values({ id: "r", userId: "a", entityType: "puzzle", entityId: "p", reasonCode: "x", priority: 1, dueAt: new Date() });
  await read("a");
  expect(count).not.toHaveBeenCalled();
});

it("ne refait pas un calcul sur les parties après un exercice, mais après une partie", async () => {
  const fromGames = vi.fn(async (_userId: string) => 0);
  const readGames = () => remember(1, "a", fromGames, { tables: new Set(["games", "moves"]) });
  await Promise.all([read("a"), readGames()]);
  count.mockClear();

  await write("a", "exercice");
  await Promise.all([read("a"), readGames()]);
  expect([count, fromGames].map(({ mock }) => mock.calls.length)).toEqual([1, 1]);
  await db.insert(games).values({ id: "g", userId: "a", source: "lichess", initialFen: "", playerColor: "w", playedAt: new Date(), createdAt: new Date() });
  await readGames();
  await db.delete(moves).where(userScope("a").where(moves));
  await readGames();
  expect(fromGames).toHaveBeenCalledTimes(3);
});

it("oublie tout quand un contenu commun change, ou qu'un autre programme écrit", async () => {
  await Promise.all([read("a"), read("b")]);
  count.mockClear();
  await db.update(users).set({ name: "z" }).where(eq(users.id, "b"));
  await Promise.all([read("a"), read("b")]);
  expect(count).toHaveBeenCalledTimes(2);
  await read("a", 2);
  expect(count).toHaveBeenCalledTimes(3);
  await read("a", 1);
});

it("recalcule le lendemain", async () => {
  await read("a", 1, new Date("2026-12-31T23:59:00Z"));
  count.mockClear();
  await read("a", 1, new Date("2026-12-31T10:00:00Z"));
  expect(count).not.toHaveBeenCalled();
  await read("a", 1, new Date("2027-01-01T00:01:00Z"));
  expect(count).toHaveBeenCalledTimes(1);
});

it("partage un calcul en cours, mais ne garde ni un échec ni un résultat dépassé", async () => {
  let finish = (_value: number) => {};
  const slow = vi.fn((_userId: string) => new Promise<number>((resolve) => (finish = resolve)));
  const first = remember(1, "a", slow);
  void remember(1, "a", slow);
  expect(slow).toHaveBeenCalledTimes(1);
  // Une partie arrive pendant le calcul : le visiteur suivant ne doit pas recevoir l'ancien résultat.
  await write("a", "pendant");
  finish(1);
  expect(await first).toBe(1);
  void remember(1, "a", slow);
  expect(slow).toHaveBeenCalledTimes(2);

  const failing = vi.fn((_userId: string) => Promise.reject<number>(new Error("panne")));
  await expect(remember(1, "a", failing)).rejects.toThrow("panne");
  await expect(remember(1, "a", failing)).rejects.toThrow("panne");
  expect(failing).toHaveBeenCalledTimes(2);
});
