import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { drawHoldPositions, recordHoldAnswer } = await import("./limit-damage");
const { seedUsers } = await import("@/test/test-db");

const AT = new Date("2026-12-29T12:00:00Z");
await seedUsers(db, "a", "b");

/** Le joueur se trompe au 1er demi-coup, et encore au 3e. */
async function seedGame(userId: string, id: string, over: Partial<typeof games.$inferInsert> = {}) {
  await db.insert(games).values({ id, userId, source: "chesscom", externalId: id, pgn: "", initialFen: "x", playerColor: "w", opponentName: "X", timeControl: "300", result: "0-1", playedAt: AT, createdAt: AT, ...over });
  const evals = [150, 0, 0, -150];
  await db.insert(moves).values(
    [1, 2, 3].map((ply) => ({ userId, gameId: id, ply, side: ply % 2 ? ("w" as const) : ("b" as const), byPlayer: ply % 2 === 1, uci: `u${ply}`, san: `m${ply}`, fenBefore: `f${ply}`, quality: "blunder" as const, phase: "middlegame" as const, cpBefore: evals[ply - 1], cpAfter: evals[ply] })),
  );
}

it("reprend les fautes du compte contre des humains, et n'enregistre que ses réponses", async () => {
  expect(await drawHoldPositions("a")).toEqual([]);
  await seedGame("a", "partie");
  await seedGame("a", "bot", { source: "local" });
  await seedGame("a", "en-cours", { result: null });
  await seedGame("b", "autre");

  expect(await drawHoldPositions("a")).toEqual([
    { id: "partie:3", gameId: "partie", ply: 3, isChained: true, playerColor: "w", opponentName: "X", playedAt: AT, mistakeSan: "m1", mistakeUci: "u1", cost: 13, fenStart: "f2", replySan: "m2", replyUci: "u2", fen: "f3", playedSan: "m3" },
  ]);

  const answer = { gameId: "partie", ply: 3, held: 3, seconds: 9999 };
  expect(await recordHoldAnswer("a", answer)).toBe(true);
  expect(await recordHoldAnswer("a", { ...answer, gameId: "autre" })).toBe(false);
  expect(await recordHoldAnswer("a", { ...answer, ply: 2 })).toBe(false);
  for (const held of [-1, 4, 1.5, NaN]) expect(await recordHoldAnswer("a", { ...answer, held })).toBe(false);
  expect(await recordHoldAnswer("a", { ...answer, seconds: NaN })).toBe(false);
  expect(await db.select().from(trainingEvents)).toMatchObject([{ userId: "a", kind: "limit_damage", entityId: "partie:3", sourceGameId: "partie", score: 1, seconds: 600 }]);
});
