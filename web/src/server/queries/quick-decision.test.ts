import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { drawQuickDecisions, recordQuickDecision } = await import("./quick-decision");
const { seedUsers } = await import("@/test/test-db");

const AT = new Date("2026-12-29T12:00:00Z");
await seedUsers(db, "a", "b");

async function seedGame(userId: string, id: string, thinkSeconds: number | null, source: "chesscom" | "local" = "chesscom") {
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: "x", playerColor: "b", opponentName: "X", openingName: "Caro-Kann", timeControl: "300", result: "1-0", playedAt: AT, createdAt: AT });
  await db.insert(moves).values([
    { userId, gameId: id, ply: 13, side: "w", byPlayer: false, uci: "g1f3", san: "Nf3", fenBefore: "avant", cpBefore: 0, quality: "okay", phase: "opening", thinkSeconds: 40 },
    { userId, gameId: id, ply: 14, side: "b", byPlayer: true, uci: "a7a6", san: "a6", fenBefore: "après", cpBefore: 0, cpAfter: 100, quality: "okay", phase: "opening", bestUci: "g8f6", bestSan: "Nf6", thinkSeconds },
  ]);
}

it("tire les longues réflexions des parties humaines, et n'enregistre que les réponses du compte", async () => {
  await seedGame("a", "lente", 25);
  await seedGame("a", "rapide", 4);
  await seedGame("a", "sans-temps", null);
  await seedGame("a", "bot", 25, "local");
  await seedGame("b", "autre", 25);

  expect(await drawQuickDecisions("a")).toEqual([
    {
      id: "lente:14", gameId: "lente", ply: 14, playerColor: "b", opponentName: "X", openingName: "Caro-Kann", playedAt: AT, fenStart: "avant", opponentUci: "g1f3", opponentSan: "Nf3",
      fen: "après", bestUci: "g8f6", bestSan: "Nf6", playedSan: "a6", thinkSeconds: 25, playedSound: false,
    },
  ]);

  expect(await recordQuickDecision("a", { gameId: "lente", ply: 14, sound: true, seconds: 99 })).toBe(true);
  expect(await recordQuickDecision("a", { gameId: "autre", ply: 14, sound: true, seconds: 3 })).toBe(false);
  expect(await recordQuickDecision("a", { gameId: "lente", ply: 13, sound: true, seconds: 3 })).toBe(false);
  expect(await recordQuickDecision("a", { gameId: "lente", ply: 14, sound: true, seconds: NaN })).toBe(false);
  expect(await db.select().from(trainingEvents)).toMatchObject([{ userId: "a", kind: "quick_decision", entityId: "lente:14", sourceGameId: "lente", score: 1, seconds: 8 }]);
  // Seule position connue : elle revient, même réussie.
  expect(await drawQuickDecisions("a")).toHaveLength(1);
});
