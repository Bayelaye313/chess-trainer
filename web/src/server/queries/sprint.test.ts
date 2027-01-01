import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { drawSprintPositions, getSessionSprints, recordSprintAnswer } = await import("./sprint");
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

it("la séance n'en propose trois que si les dernières fins de partie coûtent des points, et compte ceux du jour", async () => {
  await seedUsers(db, "fuit", "tient");
  const late = { ply: 81, side: "w" as const, byPlayer: true, uci: "u81", san: "m81", fenBefore: "f81", quality: "best" as const, phase: "endgame" as const, cpBefore: 400 };
  for (let i = 0; i < 20; i += 1) {
    for (const [userId, result] of [["fuit", "0-1"], ["tient", "1-0"]] as const) {
      await seedGame(userId, `${userId}-${i}`, { result: i === 0 ? "1/2-1/2" : result });
      await db.insert(moves).values({ ...late, userId, gameId: `${userId}-${i}` });
    }
  }
  const now = new Date();
  expect(await getSessionSprints("tient", now)).toEqual({ doneAt: [], left: 0 });
  expect(await getSessionSprints("fuit", now)).toEqual({ doneAt: [], left: 3 });
  expect(await drawSprintPositions("fuit", 2)).toHaveLength(2);

  for (let i = 0; i < 2; i += 1) await recordSprintAnswer("fuit", { gameId: `fuit-${i}`, ply: 61, isKept: false, seconds: 20 });
  expect(await getSessionSprints("fuit", now)).toMatchObject({ doneAt: [expect.any(Date), expect.any(Date)], left: 1 });
  expect(await getSessionSprints("fuit", new Date(now.getTime() + 24 * 60 * 60 * 1000))).toEqual({ doneAt: [], left: 3 });
});
