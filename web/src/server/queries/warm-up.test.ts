import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, trainingEvents } = await import("@/server/db/schema");
const { getWarmUpEffect } = await import("./warm-up");
const { seedUsers } = await import("@/test/test-db");

const START = new Date("2026-12-29T12:00:00Z").getTime();
const at = (minutes: number) => new Date(START + minutes * 60 * 1000);
await seedUsers(db, "a", "b");

const game = (userId: string, id: string, minutes: number, playerColor: "w" | "b", result: "1-0" | "0-1" | "1/2-1/2" | null, source: "chesscom" | "local" = "chesscom") => ({
  id, userId, source, externalId: id, pgn: "", initialFen: "x", playerColor, result, playedAt: at(minutes), createdAt: at(minutes),
});
const event = (userId: string, id: string, minutes: number, kind: "opportunity" | "game") => ({ id, userId, kind, entityId: id, score: 1, occurredAt: at(minutes) });

it("compte les points des parties humaines terminées, et seulement l'exercice du compte", async () => {
  await db.insert(games).values([
    game("a", "g1", 0, "w", "1-0"),
    game("a", "g2", 10, "b", "1-0"),
    game("a", "g3", 20, "b", "1/2-1/2"),
    game("a", "bot", 25, "w", "1-0", "local"),
    game("a", "en-cours", 30, "w", null),
    game("b", "g4", 0, "b", "0-1"),
  ]);
  await db.insert(trainingEvents).values([event("a", "autre-exercice", -5, "game"), event("b", "e1", -5, "opportunity")]);

  expect(await getWarmUpEffect("a")).toEqual({
    cold: { series: 1, opening: { points: 1, games: 2 }, later: { points: 0.5, games: 1 } }, warm: null, verdict: null,
  });
  expect((await getWarmUpEffect("b")).warm).toEqual({ series: 1, opening: { points: 1, games: 1 } });
});
