import { and, eq } from "drizzle-orm";
import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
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
  expect(report).toMatchObject({ worked: 0, progress: { gamesSince: null, gamesPerGroup: 0, measures: [{ id: "after", before: { bad: 1, total: 1 }, after: null }, { id: "otherwise" }] } });
});

it("compare les fautes en chaîne avant et depuis le premier exercice du compte", async () => {
  const day = (n: number) => new Date(AT.getTime() + n * 86_400_000);
  await seedUsers(db, "c");
  for (let i = 1; i <= 20; i++) {
    await seedGame("c", `avant-${i}`, { playedAt: day(-i) });
    await seedGame("c", `apres-${i}`, { playedAt: day(i) });
    // Depuis : la première faute reste, la seconde disparaît.
    await db.update(moves).set({ cpAfter: 0 }).where(and(eq(moves.gameId, `apres-${i}`), eq(moves.ply, 3)));
  }
  const answer = (userId: string, entityId: string, at: Date, kind: "limit_damage" | "safe_move" = "limit_damage") => ({ id: crypto.randomUUID(), userId, kind, entityId, score: 0, seconds: 5, occurredAt: at });
  await db.insert(trainingEvents).values([
    answer("c", "x:1", day(0)),
    answer("c", "x:1", day(3)),
    answer("c", "x:3", day(3)),
    // Ni un autre exercice, ni un autre compte ne lancent la mesure.
    answer("c", "x:5", day(-10), "safe_move"),
    answer("b", "x:7", day(-10)),
  ]);

  expect(await getErrorChains("c")).toMatchObject({
    worked: 2,
    progress: {
      gamesSince: 20,
      gamesPerGroup: 20,
      measures: [
        { id: "after", before: { bad: 20, total: 20 }, after: { bad: 0, total: 20 }, verdict: "better" },
        { id: "otherwise", before: { bad: 20, total: 20 }, after: { bad: 20, total: 20 }, verdict: "unclear" },
      ],
    },
  });
});
