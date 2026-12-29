import { asc, eq } from "drizzle-orm";
import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves } = await import("@/server/db/schema");
const { fillMissingMoveTimes } = await import("./move-times");
const { getTimePressure } = await import("@/server/queries/time-pressure");
const { getGameDetail } = await import("@/server/queries/games");
const { seedUsers } = await import("@/test/test-db");

const NOW = new Date("2026-12-29T12:00:00Z");
const PGN = "1. e4 {[%clk 0:04:58]} 1... e5 {[%clk 0:04:57]} 2. Nf3 {[%clk 0:04:50]} 2... Nc6 {[%clk 0:04:47]} 0-1";
await seedUsers(db, "a", "b");

async function seedGame(userId: string, id: string, pgn: string, termination = "x won on time") {
  await db.insert(games).values({
    id, userId, source: "chesscom", externalId: id, pgn, initialFen: "x", playerColor: "w", timeControl: "300", result: "0-1", termination, playedAt: NOW, createdAt: NOW,
  });
  await db.insert(moves).values(
    [1, 2, 3, 4].map((ply) => ({
      userId, gameId: id, ply, side: ply % 2 ? ("w" as const) : ("b" as const), byPlayer: ply % 2 === 1, uci: "e2e4", san: "e4", fenBefore: "x", quality: "best" as const, phase: "middlegame" as const,
    })),
  );
}
const times = async (id: string) =>
  (await db.select({ clock: moves.clockMs, think: moves.thinkSeconds }).from(moves).where(eq(moves.gameId, id)).orderBy(asc(moves.ply))).map(({ clock, think }) => [clock, think]);

it("remplit une seule fois le temps des anciennes parties du compte", async () => {
  await seedGame("a", "avec", PGN);
  await seedGame("a", "sans", "1. e4 e5 2. Nf3 Nc6 0-1", "x won by resignation");
  await seedGame("b", "autre", PGN);

  expect(await fillMissingMoveTimes("a")).toBe(1);
  expect(await times("avec")).toEqual([[298_000, 2], [297_000, 3], [290_000, 8], [287_000, 10]]);
  expect(await times("sans")).toEqual(Array(4).fill([null, null]));
  expect(await times("autre")).toEqual(Array(4).fill([null, null]));
  expect(await fillMissingMoveTimes("a")).toBe(0);

  expect((await getGameDetail("a", "avec"))?.timeline[2].analysis?.clock).toEqual({ beforeMs: 298_000, thinkSeconds: 8 });
  expect(await getTimePressure("a")).toEqual({ speeds: [], lostOnTime: 1 });
});
