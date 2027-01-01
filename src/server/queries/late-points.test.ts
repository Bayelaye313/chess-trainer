import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { getLatePoints } = await import("./late-points");
const { seedUsers } = await import("@/test/test-db");

const DAY = 24 * 60 * 60 * 1000;
const SINCE = new Date("2026-12-29T12:00:00Z");
await seedUsers(db, "a", "b");

/** Avec les Noirs, à égalité au 41e coup. */
async function seedGame(userId: string, id: string, day: number, result: "0-1" | "1-0" | "1/2-1/2" | null, { source = "chesscom", lastPly = 81 }: { source?: "chesscom" | "local"; lastPly?: number } = {}) {
  const playedAt = new Date(SINCE.getTime() + day * DAY);
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: "x", playerColor: "b", timeControl: "300", result, playedAt, createdAt: playedAt });
  await db.insert(moves).values({ userId, gameId: id, ply: lastPly, side: lastPly % 2 ? "w" : "b", byPlayer: lastPly % 2 === 0, uci: "e2e4", san: "e4", fenBefore: "x", quality: "best", phase: "endgame", cpBefore: 0 });
}

it("compare les points marqués et promis après le 40e coup, avant et depuis le premier sprint, compte par compte", async () => {
  for (let i = 1; i <= 20; i += 1) {
    await seedGame("a", `a-${i}`, -i, "1-0");
    await seedGame("a", `a+${i}`, i, i % 2 ? "0-1" : "1/2-1/2");
  }
  await seedGame("a", "courte", 1, "0-1", { lastPly: 80 });
  await seedGame("a", "en-cours", 1, null);
  await seedGame("a", "bot", 1, "0-1", { source: "local" });
  await seedGame("b", "b1", -1, "0-1");

  expect(await getLatePoints("a")).toMatchObject({ gamesSince: null, before: { games: 40, promised: 0.5, scored: 0.375 }, after: null, practice: { played: 0, kept: 0 } });

  const event = (id: string, day: number, score: number | null, kind: "sprint" | "game" = "sprint") => ({ id, userId: "a", kind, entityId: id, sourceGameId: "a-1", score, occurredAt: new Date(SINCE.getTime() + day * DAY) });
  await db.insert(trainingEvents).values([event("autre", -10, 1, "game"), event("s1", 0, 0), event("s2", 2, 1)]);
  expect(await getLatePoints("a")).toEqual({
    gamesSince: 20,
    gamesPerGroup: 20,
    before: { games: 20, promised: 0.5, scored: 0 },
    after: { games: 20, promised: 0.5, scored: 0.75 },
    verdict: "better",
    isLeaking: false,
    practice: { played: 2, kept: 1 },
  });
  expect(await getLatePoints("b")).toMatchObject({ gamesSince: null, before: { games: 1, scored: 1 }, practice: { played: 0 } });
});
