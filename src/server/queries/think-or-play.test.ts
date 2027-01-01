import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { drawThinkPositions, recordThinkAnswer } = await import("./think-or-play");
const { seedUsers } = await import("@/test/test-db");

const AT = new Date("2026-12-29T12:00:00Z");
const CALM = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3";
const HANGING = "rnbqkb1r/pppppppp/5n2/4P3/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2";
await seedUsers(db, "a", "b");

async function seedGame(userId: string, id: string, fen: string, cpAfter: number, source: "chesscom" | "local" = "chesscom") {
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: "x", playerColor: "b", opponentName: "X", openingName: "Caro-Kann", timeControl: "300", playedAt: AT, createdAt: AT });
  await db.insert(moves).values([
    { userId, gameId: id, ply: 13, side: "w", byPlayer: false, uci: "f1c4", san: "Bc4", fenBefore: "avant", cpBefore: 0, quality: "okay", phase: "opening" },
    { userId, gameId: id, ply: 14, side: "b", byPlayer: true, uci: "a7a6", san: "a6", fenBefore: fen, cpBefore: 0, cpAfter, quality: "okay", phase: "opening", bestUci: "g8f6", bestSan: "Nf6", thinkSeconds: 12 },
  ]);
}

it("tire des positions des parties humaines du compte, et n'enregistre que ses réponses", async () => {
  await seedGame("a", "calme", CALM, 0);
  expect(await drawThinkPositions("a")).toEqual([]);

  await seedGame("a", "tendue", HANGING, 300);
  await seedGame("a", "bot", HANGING, 300, "local");
  await seedGame("b", "autre", HANGING, 300);
  const drawn = await drawThinkPositions("a");
  expect(drawn.map(({ id, choice }) => [id, choice]).toSorted()).toEqual([["calme:14", "play"], ["tendue:14", "think"]]);
  expect(drawn.find(({ gameId }) => gameId === "tendue")).toMatchObject({ fenStart: "avant", opponentUci: "f1c4", fen: HANGING, bestSan: "Nf6", playedSan: "a6", thinkSeconds: 12 });

  expect(await recordThinkAnswer("a", { gameId: "tendue", ply: 14, correct: true, seconds: 99 })).toBe(true);
  expect(await recordThinkAnswer("a", { gameId: "autre", ply: 14, correct: true, seconds: 3 })).toBe(false);
  expect(await recordThinkAnswer("a", { gameId: "tendue", ply: 13, correct: true, seconds: 3 })).toBe(false);
  expect(await recordThinkAnswer("a", { gameId: "tendue", ply: 14, correct: true, seconds: NaN })).toBe(false);
  expect(await db.select().from(trainingEvents)).toMatchObject([{ userId: "a", kind: "think_or_play", entityId: "tendue:14", sourceGameId: "tendue", score: 1, seconds: 6 }]);
});
