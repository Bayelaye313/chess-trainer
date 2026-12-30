import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { getQuietPunishments } = await import("./quiet-punishment");
const { seedUsers } = await import("@/test/test-db");
await seedUsers(db, "a", "b");

const day = (n: number) => new Date(2026, 0, n + 1);

/** Le joueur a les Blancs et se trompe au premier coup. */
async function seedGame(id: string, playedAt: Date, replySan: string, over: { userId?: string; source?: "chesscom" | "local"; result?: "0-1" | null } = {}) {
  const { userId = "a", source = "chesscom", result = "0-1" } = over;
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: "x", playerColor: "w", opponentName: "X", timeControl: "300", result, playedAt, createdAt: playedAt });
  const base = { userId, gameId: id, uci: "a2a3", fenBefore: "x", quality: "blunder" as const, phase: "middlegame" as const };
  await db.insert(moves).values([
    { ...base, ply: 1, side: "w", byPlayer: true, san: "m1", cpBefore: 0, cpAfter: -300 },
    { ...base, ply: 2, side: "b", byPlayer: false, san: "m2", bestSan: replySan, cpBefore: -300, cpAfter: -300 },
  ]);
}

it("compare avant et depuis le premier exercice, sur les parties en ligne terminées", async () => {
  for (let i = 0; i < 40; i++) await seedGame(`g${i}`, day(i), i < 20 ? "Bc5" : "Bxf2");
  await seedGame("bot", day(1), "Bc5", { source: "local" });
  await seedGame("en-cours", day(1), "Bc5", { result: null });
  await seedGame("autre", day(1), "Bc5", { userId: "b" });

  const start = await getQuietPunishments("a");
  expect(start).toMatchObject({ games: 40, worked: 0, rates: { player: { quiet: { bad: 20, total: 40 }, sharp: { bad: 20, total: 40 } } }, progress: { gamesSince: null } });
  expect(start.punishments).toHaveLength(20);
  expect(start.punishments[0]).toMatchObject({ gameId: "g19", ply: 1, san: "m1", replySan: "Bc5" });

  const event = (id: string, userId: string, at: Date, kind: "threat" | "safe_move" = "threat") => ({ id, userId, kind, entityId: `g1:${id.slice(-1)}`, score: 1, seconds: 5, occurredAt: at });
  await db.insert(trainingEvents).values([event("e1", "a", new Date(2026, 0, 20, 12)), event("e2", "a", day(30)), event("x1", "a", day(2), "safe_move"), event("y1", "b", day(2))]);
  const after = await getQuietPunishments("a");
  expect(after.worked).toBe(2);
  expect(after.progress).toMatchObject({ gamesSince: 20, gamesPerGroup: 20 });
  expect(after.progress.measures).toMatchObject([
    { id: "quiet", before: { bad: 20, total: 20 }, after: { bad: 0, total: 20 }, verdict: "better" },
    { id: "sharp", verdict: "worse" },
  ]);
  expect((await getQuietPunishments("b")).worked).toBe(1);
});
