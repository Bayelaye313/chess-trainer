import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { drawSprintPositions, recordSprintAnswer } = await import("./sprint");
const { seedUsers } = await import("@/test/test-db");

const AT = new Date("2026-12-29T12:00:00Z");
await seedUsers(db, "a", "b");

/** Gagnante au 61e demi-coup, l'avantage file au 63e. */
async function seedGame(userId: string, id: string, over: Partial<typeof games.$inferInsert> = {}) {
  await db.insert(games).values({ id, userId, source: "chesscom", externalId: id, pgn: "", initialFen: "x", playerColor: "w", opponentName: "X", opponentRating: 1200, timeControl: "300", result: "0-1", playedAt: AT, createdAt: AT, ...over });
  const evals = [400, 400, 400, 400, -400];
  await db.insert(moves).values(
    [60, 61, 62, 63].map((ply, index) => ({ userId, gameId: id, ply, side: ply % 2 ? ("w" as const) : ("b" as const), byPlayer: ply % 2 === 1, uci: `u${ply}`, san: `m${ply}`, fenBefore: `f${ply}`, quality: "blunder" as const, phase: "endgame" as const, cpBefore: evals[index], cpAfter: evals[index + 1] })),
  );
}

it("tire les fins de partie du compte contre des humains, et n'enregistre que ses réponses", async () => {
  expect(await drawSprintPositions("a")).toEqual([]);
  await seedGame("a", "partie");
  await seedGame("a", "bot", { source: "local" });
  await seedGame("a", "en-cours", { result: null });
  await seedGame("b", "autre");

  expect(await drawSprintPositions("a")).toEqual([
    { id: "partie:61", gameId: "partie", ply: 61, hasSlipped: true, playerColor: "w", opponentName: "X", opponentRating: 1200, playedAt: AT, fenStart: "f60", previousSan: "m60", previousUci: "u60", fen: "f61", slip: { san: "m63", after: 1 } },
  ]);

  const answer = { gameId: "partie", ply: 61, isKept: true, seconds: 999 };
  expect(await recordSprintAnswer("a", answer)).toBe(true);
  expect(await recordSprintAnswer("a", { ...answer, gameId: "autre" })).toBe(false);
  expect(await recordSprintAnswer("a", { ...answer, ply: 60 })).toBe(false);
  expect(await recordSprintAnswer("a", { ...answer, seconds: NaN })).toBe(false);
  expect(await recordSprintAnswer("a", { ...answer, isKept: "oui" as unknown as boolean })).toBe(false);
  expect(await db.select().from(trainingEvents)).toMatchObject([{ userId: "a", kind: "sprint", entityId: "partie:61", sourceGameId: "partie", score: 1, seconds: 30 }]);
});
