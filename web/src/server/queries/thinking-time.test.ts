import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { getThinkingTime } = await import("./thinking-time");
const { seedUsers } = await import("@/test/test-db");

const CALM = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3";
await seedUsers(db, "a", "b");

async function seedGame(userId: string, id: string, seconds: number, source: "chesscom" | "local" = "chesscom") {
  const at = new Date("2026-12-01T12:00:00Z");
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: "x", playerColor: "w", timeControl: "300", playedAt: at, createdAt: at });
  await db.insert(moves).values(
    Array.from({ length: 30 }, (_, i) => ({ userId, gameId: id, ply: i + 1, side: i % 2 ? ("b" as const) : ("w" as const), byPlayer: i % 2 === 0, uci: "a2a3", san: "a3", fenBefore: CALM, quality: "okay" as const, phase: "opening" as const, cpBefore: 0, cpAfter: 0, clockMs: 100_000, thinkSeconds: i === 20 ? seconds : 2 })),
  );
}

it("ne lit que les parties humaines du joueur", async () => {
  for (let i = 0; i < 20; i += 1) await seedGame("a", `a${i}`, 20 + (i % 2));
  await seedGame("a", "bot", 200, "local");
  await seedGame("b", "autre", 200);

  expect(await getThinkingTime("a")).toMatchObject({ games: 20, isSlowerWhenCalm: true, calm: { player: { count: 1, seconds: 20.5 }, opponent: { count: 0, seconds: 0 } } });
  expect(await getThinkingTime("b")).toBeNull();
  expect((await getThinkingTime("a"))?.progress).toBeNull();

  const practice = (userId: string, id: string, day: string, kind: "think_or_play" | "quick_decision" = "think_or_play") =>
    db.insert(trainingEvents).values({ id, userId, kind, entityId: id, sourceGameId: "a0", score: 1, occurredAt: new Date(`2026-${day}T12:00:00Z`) });
  await practice("b", "autre-compte", "11-01");
  await practice("a", "autre-exercice", "11-01", "quick_decision");
  await practice("a", "deuxième", "12-12");
  await practice("a", "premier", "12-10");
  expect((await getThinkingTime("a"))?.progress).toMatchObject({ gamesSince: 0, gamesPerGroup: 0, calm: { before: 20.5, after: null } });
});
