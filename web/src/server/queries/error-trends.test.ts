import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, puzzles, reviews } = await import("@/server/db/schema");
const { initialReviewFields } = await import("@/server/srs/fsrs");
const { submitPuzzleAnswer } = await import("./spaced-repetition");
const { getErrorTrends } = await import("./error-trends");
const { seedUsers } = await import("@/test/test-db");

const NOW = new Date("2026-12-28T12:00:00Z");
const HOUR = 60 * 60 * 1000;
const FEN = "4k3/8/8/8/8/8/8/4K2R w K - 0 1";
await seedUsers(db, "a", "b");

/** Une partie de 12 coups du joueur, avec ou sans gaffe en finale. */
async function seedGame(userId: string, id: string, hoursAgo: number, blunder: boolean, timeControl: string | null = "300") {
  const playedAt = new Date(NOW.getTime() - hoursAgo * HOUR);
  await db.insert(games).values({
    id, userId, source: timeControl ? "chesscom" : "local", externalId: id, pgn: "", initialFen: FEN, playerColor: "w", timeControl, playedAt, createdAt: playedAt,
  });
  await db.insert(moves).values(
    Array.from({ length: 12 }, (_, i) => ({
      userId, gameId: id, ply: 2 * i + 1, side: "w" as const, byPlayer: true, uci: "e1e2", san: "Ke2", fenBefore: FEN,
      quality: blunder && i === 0 ? ("blunder" as const) : ("best" as const), phase: "endgame" as const,
    })),
  );
}

it("compare les parties récentes aux anciennes et suit les exercices, compte par compte", async () => {
  for (let i = 0; i < 24; i += 1) await seedGame("a", `a${i}`, i + 1, i >= 14);
  await seedGame("a", "ordinateur", 0.5, true, null);
  await seedGame("b", "b0", 1, true);
  await db.insert(puzzles).values({
    id: "p", userId: "a", deck: "endgame_mistakes", gameId: "a20", fenBefore: FEN, solution: ["h1h8"], solutionSan: ["Rh8+"],
    quality: "blunder", phase: "endgame", source: "local", createdAt: NOW, auditedAt: NOW,
  });
  await db.insert(reviews).values({ ...initialReviewFields(NOW), userId: "a", puzzleId: "p" });

  expect(await getErrorTrends("a", NOW)).toEqual({
    gamesPerGroup: 12,
    trends: [{ id: "endgame", recent: 0, before: 10, verdict: "improving", practiced: 0, gamesSincePractice: null }],
  });

  // Revoir le même exercice ne compte pas double ; les parties comptent depuis la première fois.
  await submitPuzzleAnswer("a", { puzzleId: "p", grade: "again" }, new Date(NOW.getTime() - 3.5 * HOUR));
  await submitPuzzleAnswer("a", { puzzleId: "p", grade: "good" }, NOW);
  expect((await getErrorTrends("a", NOW)).trends[0]).toMatchObject({ practiced: 1, gamesSincePractice: 4 });

  expect(await getErrorTrends("b", NOW)).toEqual({ gamesPerGroup: 0, trends: [] });
});
