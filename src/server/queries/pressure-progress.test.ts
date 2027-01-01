import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { getPressureProgress } = await import("./pressure-progress");
const { seedUsers } = await import("@/test/test-db");

const DAY = 24 * 60 * 60 * 1000;
const SINCE = new Date("2026-12-29T12:00:00Z");
await seedUsers(db, "a", "b");

/** Avec les Noirs : un coup gagnant sous la minute, un coup déjà perdu sous la minute, un coup d'ouverture. */
async function seedGame(userId: string, id: string, day: number, won: boolean, source: "chesscom" | "local" = "chesscom") {
  const playedAt = new Date(SINCE.getTime() + day * DAY);
  await db.insert(games).values({
    id, userId, source, externalId: id, pgn: "", initialFen: "x", playerColor: "b", timeControl: "300",
    result: won ? "0-1" : "1-0", termination: won ? "moi won by resignation" : "x won on time", playedAt, createdAt: playedAt,
  });
  const move = { userId, gameId: id, side: "b" as const, byPlayer: true, uci: "e7e5", san: "e5", fenBefore: "x", clockMs: 30_000, thinkSeconds: 2 };
  await db.insert(moves).values([
    { ...move, ply: 2, quality: "blunder", phase: "opening", cpBefore: 0 },
    { ...move, ply: 4, quality: won ? "best" : "blunder", phase: "middlegame", cpBefore: -400 },
    { ...move, ply: 6, quality: "blunder", phase: "endgame", cpBefore: 900 },
  ]);
}
const event = (userId: string, id: string, day: number, score: number | null) => ({
  id, userId, kind: "game" as const, entityId: id, sourceGameId: "a-1", score, occurredAt: new Date(SINCE.getTime() + day * DAY),
});

it("mesure les parties humaines avant et depuis la première reprise terminée, compte par compte", async () => {
  for (let i = 1; i <= 20; i += 1) {
    await seedGame("a", `a-${i}`, -i, false);
    await seedGame("a", `a+${i}`, i, true);
  }
  await seedGame("a", "bot", 1, false, "local");
  await seedGame("b", "b1", -1, false);

  const start = { gamesSince: null, gamesPerGroup: 0, replays: { finished: 0, won: 0 } };
  expect(await getPressureProgress("a")).toMatchObject({ ...start, measures: [{ before: { bad: 20, total: 40 } }, { before: { bad: 20, total: 40 } }, { before: { bad: 20, total: 40 } }] });

  // Une reprise jamais finie ne lance pas la mesure.
  await db.insert(trainingEvents).values([event("a", "ouverte", -10, null), event("a", "r1", 0, 0), event("a", "r2", 2, 1)]);
  const better = { before: { bad: 20, total: 20 }, after: { bad: 0, total: 20 }, verdict: "better" };
  expect(await getPressureProgress("a")).toEqual({
    gamesSince: 20,
    gamesPerGroup: 20,
    measures: ["wasted_advantage", "low_clock_blunder", "lost_on_time"].map((id) => ({ id, ...better })),
    replays: { finished: 2, won: 1 },
  });

  expect(await getPressureProgress("b")).toMatchObject({ ...start, measures: [{ before: { bad: 1, total: 1 } }, {}, {}] });
});
