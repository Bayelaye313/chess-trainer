import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves } = await import("@/server/db/schema");
const { getPointCosts } = await import("./point-costs");
const { seedUsers } = await import("@/test/test-db");

const AT = new Date("2026-12-29T12:00:00Z");
await seedUsers(db, "a", "b");

/** Le joueur a les Noirs : il se trompe au 2e demi-coup, puis sa pendule tombe. */
async function seedGame(userId: string, id: string, over: Partial<typeof games.$inferInsert> = {}) {
  await db.insert(games).values({ id, userId, source: "chesscom", externalId: id, pgn: "", initialFen: "x", playerColor: "b", opponentName: "X", timeControl: "300", result: "1-0", termination: "X won on time", playedAt: AT, createdAt: AT, ...over });
  const evals = [0, 0, 300];
  await db.insert(moves).values(
    [2, 1].map((ply) => ({ userId, gameId: id, ply, side: ply % 2 ? ("w" as const) : ("b" as const), byPlayer: ply === 2, uci: "a2a3", san: `m${ply}`, fenBefore: "x", quality: "blunder" as const, phase: "middlegame" as const, cpBefore: evals[ply - 1], cpAfter: evals[ply], clockMs: 100_000, thinkSeconds: 3 })),
  );
}

it("compte les parties terminées du compte, contre des humains", async () => {
  for (let i = 0; i < 20; i++) await seedGame("a", `partie-${i}`);
  await seedGame("a", "bot", { source: "local" });
  await seedGame("a", "en-cours", { result: null });
  await seedGame("b", "autre");

  const report = await getPointCosts("a");
  expect(report.games).toBe(20);
  expect(report.costs.slice(0, 2)).toEqual([
    { id: "big_error", player: expect.closeTo(0.25, 2), opponent: 0, versus: "more" },
    { id: "flag", player: expect.closeTo(0.25, 2), opponent: 0, versus: "more" },
  ]);
  expect(await getPointCosts("b")).toMatchObject({ games: 1, costs: [] });
});
