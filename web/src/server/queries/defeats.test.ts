import { eq } from "drizzle-orm";
import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { getDefeats } = await import("./defeats");
const { seedUsers } = await import("@/test/test-db");

const AT = new Date("2026-12-01T12:00:00Z");
await seedUsers(db, "a", "b");

async function seedGame(userId: string, id: string, over: Partial<typeof games.$inferInsert> = {}) {
  await db.insert(games).values({ id, userId, source: "chesscom", externalId: id, pgn: "", initialFen: "x", playerColor: "w", opponentName: "X", timeControl: "300", result: "0-1", playedAt: AT, createdAt: AT, ...over });
  await db.insert(moves).values([
    { userId, gameId: id, ply: 1, side: "w", byPlayer: true, uci: "a2a3", san: "a3", fenBefore: "x", quality: "blunder", phase: "opening", cpBefore: 0, cpAfter: -500, clockMs: 100_000, thinkSeconds: 3 },
    { userId, gameId: id, ply: 2, side: "b", byPlayer: false, uci: "a7a6", san: "a6", fenBefore: "x", quality: "blunder", phase: "opening", cpBefore: -500, cpAfter: 500 },
  ]);
}

it("explique les défaites du compte contre des humains", async () => {
  await seedGame("a", "perdue");
  await seedGame("a", "gagnée", { result: "1-0" });
  await seedGame("a", "bot", { source: "local" });
  await seedGame("a", "en-cours", { result: null });
  await seedGame("b", "autre");

  const report = await getDefeats("a");
  expect(report).toMatchObject({ games: 2, defeats: 1, causes: { big_error: 1, slide: 0, time: 0, unknown: 0 } });
  expect(report.turningPoints).toMatchObject([{ gameId: "perdue", ply: 1, san: "a3", hadTime: true }]);
  expect(report).toMatchObject({ judged: 0, progress: { gamesSince: null, gamesPerGroup: 0, measures: [{ before: { bad: 2, total: 2 }, after: null, verdict: null }] } });
});

it("compare les grosses erreurs avant et depuis le premier exercice du compte", async () => {
  const day = (n: number) => new Date(AT.getTime() + n * 86_400_000);
  await seedUsers(db, "c");
  for (let i = 1; i <= 20; i++) {
    await seedGame("c", `avant-${i}`, { playedAt: day(-i) });
    await seedGame("c", `apres-${i}`, { playedAt: day(i) });
    await db.update(moves).set({ cpAfter: 0 }).where(eq(moves.gameId, `apres-${i}`));
  }
  const answer = (userId: string, entityId: string, at: Date, kind: "safe_move" | "opportunity" = "safe_move") => ({ id: crypto.randomUUID(), userId, kind, entityId, score: 0, seconds: 5, occurredAt: at });
  await db.insert(trainingEvents).values([
    answer("c", "x:1", day(0)),
    answer("c", "x:1", day(3)),
    answer("c", "x:3", day(3)),
    // Ni un autre exercice, ni un autre compte ne lancent la mesure.
    answer("c", "x:5", day(-10), "opportunity"),
    answer("b", "x:7", day(-10)),
  ]);

  expect(await getDefeats("c")).toMatchObject({
    judged: 2,
    progress: { gamesSince: 20, gamesPerGroup: 20, measures: [{ id: "big_error", before: { bad: 20, total: 20 }, after: { bad: 0, total: 20 }, verdict: "better" }] },
  });
});
