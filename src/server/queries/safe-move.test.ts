import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { drawSafeMoves, recordSafeAnswer } = await import("./safe-move");
const { seedUsers } = await import("@/test/test-db");

const AT = new Date("2026-12-29T12:00:00Z");
const FEN = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
await seedUsers(db, "a", "b");

/** Coup 13 : `trap` joue Nxe5, que Nxe5 punit ; sinon Bb5, sans danger. */
async function seedGame(userId: string, id: string, trap: boolean, source: "chesscom" | "local" = "chesscom") {
  const base = { userId, gameId: id, quality: "okay" as const, phase: "middlegame" as const };
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: "x", playerColor: "w", opponentName: "X", openingName: "Ruy Lopez", timeControl: "300", playedAt: AT, createdAt: AT });
  await db.insert(moves).values([
    { ...base, ply: 24, side: "b", byPlayer: false, uci: "b8c6", san: "Nc6", fenBefore: "avant" },
    { ...base, ply: 25, side: "w", byPlayer: true, uci: trap ? "f3e5" : "f1b5", san: trap ? "Nxe5" : "Bb5", fenBefore: FEN, cpBefore: 20, cpAfter: trap ? -300 : 20, bestUci: "f1b5", bestSan: "Bb5" },
    { ...base, ply: 26, side: "b", byPlayer: false, uci: "a7a6", san: "a6", fenBefore: "après", bestUci: trap ? "c6e5" : "a7a6", bestSan: "x", bestPv: trap ? ["c6e5", "d2d4"] : ["a7a6"] },
  ]);
}

it("propose les coups du compte contre des humains, et n'enregistre que ses réponses", async () => {
  await seedGame("a", "piège", true);
  expect(await drawSafeMoves("a")).toEqual([]);
  await seedGame("a", "sûr", false);
  await seedGame("a", "bot", true, "local");
  await seedGame("b", "autre", true);

  const drawn = await drawSafeMoves("a");
  expect(drawn.map(({ gameId }) => gameId).toSorted()).toEqual(["piège", "sûr"]);
  expect(drawn.find(({ gameId }) => gameId === "piège")).toEqual({
    id: "piège:25", gameId: "piège", ply: 25, playerColor: "w", phase: "middlegame", opponentName: "X", openingName: "Ruy Lopez", previousUci: "b8c6", fen: FEN, uci: "f3e5", san: "Nxe5", bestSan: "Bb5",
    refutation: { line: ["Nxe5", "d4"], material: 2, isMate: false }, replyUci: "c6e5",
  });
  expect(drawn.find(({ gameId }) => gameId === "sûr")).toMatchObject({ san: "Bb5", refutation: null, replyUci: null });

  expect(await recordSafeAnswer("a", { gameId: "piège", ply: 25, score: 0.5, seconds: 99 })).toBe(true);
  expect(await recordSafeAnswer("a", { gameId: "autre", ply: 25, score: 1, seconds: 3 })).toBe(false);
  expect(await recordSafeAnswer("a", { gameId: "piège", ply: 26, score: 1, seconds: 3 })).toBe(false);
  expect(await recordSafeAnswer("a", { gameId: "piège", ply: 25, score: 0.7, seconds: 3 })).toBe(false);
  expect(await recordSafeAnswer("a", { gameId: "piège", ply: 25, score: 1, seconds: NaN })).toBe(false);
  expect(await db.select().from(trainingEvents)).toMatchObject([{ userId: "a", kind: "safe_move", entityId: "piège:25", sourceGameId: "piège", score: 0.5, seconds: 20 }]);
});
