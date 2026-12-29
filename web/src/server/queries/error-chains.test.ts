import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves } = await import("@/server/db/schema");
const { getErrorChains } = await import("./error-chains");
const { seedUsers } = await import("@/test/test-db");

const AT = new Date("2026-12-01T12:00:00Z");
await seedUsers(db, "a", "b");

async function seedGame(userId: string, id: string, over: Partial<typeof games.$inferInsert> = {}) {
  await db.insert(games).values({ id, userId, source: "chesscom", externalId: id, pgn: "", initialFen: "x", playerColor: "w", opponentName: "X", timeControl: "300", result: "0-1", playedAt: AT, createdAt: AT, ...over });
  const evals = [150, 0, 0, -150];
  // Insérés à l'envers : la lecture doit les remettre dans l'ordre.
  await db.insert(moves).values(
    [3, 2, 1].map((ply) => ({ userId, gameId: id, ply, side: ply % 2 ? ("w" as const) : ("b" as const), byPlayer: ply % 2 === 1, uci: "a2a3", san: `m${ply}`, fenBefore: "x", quality: "blunder" as const, phase: "middlegame" as const, cpBefore: evals[ply - 1], cpAfter: evals[ply] })),
  );
}

it("lit les enchaînements du compte, contre des humains", async () => {
  await seedGame("a", "partie");
  await seedGame("a", "bot", { source: "local" });
  await seedGame("a", "en-cours", { result: null });
  await seedGame("b", "autre");

  const report = await getErrorChains("a");
  expect(report).toMatchObject({ games: 1, player: { after: { bad: 1, total: 1 }, otherwise: { bad: 1, total: 1 } } });
  expect(report.chains).toMatchObject([{ gameId: "partie", first: { ply: 1, san: "m1" }, second: { ply: 3, san: "m3" } }]);
});
