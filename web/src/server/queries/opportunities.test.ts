import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { drawOpportunities, loadOpportunityReport, recordOpportunityAnswer } = await import("./opportunities");
const { seedUsers } = await import("@/test/test-db");

const AT = new Date("2026-12-29T12:00:00Z");
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const AFTER_F3 = "rnbqkbnr/pppppppp/8/8/8/5P2/PPPPP1PP/RNBQKBNR b KQkq - 0 1";
await seedUsers(db, "a", "b");

/** Avec les Noirs, après un coup adverse qui vaut `cp` (point de vue des Blancs). */
async function seedGame(userId: string, id: string, cp: number, source: "chesscom" | "local" = "chesscom") {
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: START, playerColor: "b", opponentName: "X", result: "1-0", playedAt: AT, createdAt: AT });
  await db.insert(moves).values([
    { userId, gameId: id, ply: 1, side: "w", byPlayer: false, uci: "f2f3", san: "f3", fenBefore: START, cpBefore: 0, quality: "okay", phase: "middlegame" },
    { userId, gameId: id, ply: 2, side: "b", byPlayer: true, uci: "a7a6", san: "a6", fenBefore: AFTER_F3, cpBefore: cp, cpAfter: 0, quality: "okay", phase: "middlegame", bestUci: "e7e5", bestSan: "e5", bestPv: ["e7e5", "g2g3", "illisible"] },
  ]);
}

it("tire des occasions et des positions calmes, et n'enregistre que les réponses du compte", async () => {
  await seedGame("a", "calme", 0);
  expect(await drawOpportunities("a")).toEqual([]);

  await seedGame("a", "occasion", -500);
  await seedGame("a", "bot", -500, "local");
  await seedGame("b", "autre", -500);
  const session = await drawOpportunities("a");
  expect(session.map(({ id, kind, missed }) => [id, kind, missed]).sort()).toEqual([["calme:2", "quiet", false], ["occasion:2", "opportunity", true]]);
  expect(session.find(({ gameId }) => gameId === "occasion")).toMatchObject({
    ply: 2, playerColor: "b", fenStart: START, opponentUci: "f2f3", fen: AFTER_F3, bestSan: "e5", line: ["e5", "g3"], playedSan: "a6", winBefore: 50, winAfter: 86,
  });

  expect(await recordOpportunityAnswer("a", { gameId: "occasion", ply: 2, score: 0.5, seconds: 99 })).toBe(true);
  expect(await recordOpportunityAnswer("a", { gameId: "autre", ply: 2, score: 1, seconds: 3 })).toBe(false);
  expect(await recordOpportunityAnswer("a", { gameId: "occasion", ply: 1, score: 1, seconds: 3 })).toBe(false);
  expect(await recordOpportunityAnswer("a", { gameId: "occasion", ply: 2, score: 7, seconds: 3 })).toBe(false);
  expect(await recordOpportunityAnswer("a", { gameId: "occasion", ply: 2, score: 1, seconds: NaN })).toBe(false);
  expect(await db.select().from(trainingEvents)).toMatchObject([{ userId: "a", kind: "opportunity", entityId: "occasion:2", sourceGameId: "occasion", score: 0.5, seconds: 30 }]);

  const report = await loadOpportunityReport("a");
  expect(report.exercise).toMatchObject({ mistakes: 1, punished: 0, seen: 1, timedOut: 1, quiet: 0 });
  expect(report.games.all).toEqual({ bad: 1, total: 1 });
  expect((await loadOpportunityReport("b")).exercise).toBeNull();
});
