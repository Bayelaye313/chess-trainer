import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games } = await import("@/server/db/schema");
const { playerLevel, playerRating } = await import("./player-rating");
const { seedUsers } = await import("@/test/test-db");

it("lit le dernier classement de la cadence la plus jouée, sans les bots ni les autres joueurs", async () => {
  await seedUsers(db, "a", "b");
  const seed = (id: string, hour: number, over: Partial<typeof games.$inferInsert>) => {
    const playedAt = new Date(Date.UTC(2026, 11, 30, hour));
    return db.insert(games).values({ id, userId: "a", source: "chesscom", externalId: id, pgn: "", initialFen: "x", playerColor: "w", timeControl: "600", result: "1-0", playedAt, createdAt: playedAt, ...over });
  };
  expect(await playerLevel("a")).toBeNull();
  await seed("bot", 9, { source: "local", playerRating: null, timeControl: null });
  expect(await playerLevel("a")).toBeNull();
  expect(await playerRating("a")).toBeNull();

  await seed("r1", 1, { playerRating: 1200 });
  await seed("r2", 2, { playerRating: 1210 });
  await seed("blitz", 3, { playerRating: 900, timeControl: "180" });
  await seed("autre", 4, { userId: "b", playerRating: 2500 });
  expect(await playerLevel("a")).toEqual({ source: "chesscom", timeControl: "600", rating: 1210 });
  expect(await playerRating("a")).toBe(1210);
});
