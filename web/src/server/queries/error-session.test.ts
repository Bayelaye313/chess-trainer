import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, puzzles, reviews } = await import("@/server/db/schema");
const { initialReviewFields } = await import("@/server/srs/fsrs");
const { ensureDailySet, getErrorSessionOverview, submitPuzzleAnswer } = await import("./spaced-repetition");
const { getNextDuePuzzle } = await import("./reviews");
const { seedUsers } = await import("@/test/test-db");

const NOW = new Date("2026-12-28T08:00:00Z");
await seedUsers(db, "a", "b");

async function seedError(userId: string, id: string, quality: "blunder" | "inaccuracy" | "okay", phase: "endgame" | "middlegame") {
  await db.insert(games).values({
    id: `g-${id}`, userId, source: "chesscom", externalId: id, pgn: "", initialFen: "8/8/8/8/8/8/8/8 w - - 0 1", finalFen: "8/8/8/8/8/8/8/8 w - - 0 1",
    playerColor: "w", opponentName: `adversaire-${id}`, playedAt: NOW, createdAt: NOW,
  });
  await db.insert(moves).values({
    userId, gameId: `g-${id}`, ply: 1, side: "w", byPlayer: true, uci: "e1e2", san: "Ke2",
    fenBefore: "4k3/8/8/8/8/8/8/4K2R w K - 0 1", quality, phase,
  });
  await db.insert(puzzles).values({
    id, userId, deck: "positional_mistakes", gameId: `g-${id}`, fenBefore: "4k3/8/8/8/8/8/8/4K2R w K - 0 1",
    solution: ["h1h8"], solutionSan: ["Rh8+"], playedUci: "e1e2", playedSan: "Ke2", quality, phase, source: "local", createdAt: NOW, auditedAt: NOW,
  });
  await db.insert(reviews).values({ ...initialReviewFields(NOW), userId, puzzleId: id });
}

describe("séance du jour tirée des erreurs", () => {
  it("sert les exercices dans l'ordre de la séance, avec leur origine, et suit l'avancement", async () => {
    await seedError("a", "correct", "okay", "middlegame");
    await seedError("a", "milieu-1", "inaccuracy", "middlegame");
    await seedError("a", "milieu-2", "inaccuracy", "middlegame");
    await seedError("a", "finale-1", "blunder", "endgame");
    await seedError("a", "finale-2", "blunder", "endgame");
    await seedError("b", "autre-compte", "blunder", "endgame");

    const overview = await getErrorSessionOverview("a", NOW);
    expect(overview).toMatchObject({ total: 5, done: 0 });
    expect(overview.weaknesses.map((w) => [w.id, w.errors, w.games])).toEqual([["endgame", 2, 2], ["positional", 2, 2]]);

    // Pas encore commencée et incomplète : une carte contrôlée entre-temps la complète.
    await seedError("a", "tardive", "inaccuracy", "middlegame");
    const order = await ensureDailySet("a", NOW);
    expect(order).toHaveLength(6);
    expect(order.slice(-2)).toEqual(["correct", "tardive"]);
    expect(order).not.toContain("autre-compte");

    for (const [index, id] of order.entries()) {
      const puzzle = await getNextDuePuzzle("a", "daily", NOW);
      expect(puzzle?.id).toBe(id);
      expect(puzzle?.origin).toMatchObject({ opponent: `adversaire-${id}`, playedSan: "Ke2", playedAt: NOW.toISOString() });
      await submitPuzzleAnswer("a", { puzzleId: id, grade: index === 0 ? "again" : "good" }, NOW);
    }
    expect(await getNextDuePuzzle("a", "daily", NOW)).toBeNull();
    expect(await getErrorSessionOverview("a", NOW)).toMatchObject({ total: 6, done: 6, minutesLeft: 0 });
    // Purger des cartes douteuses n'efface pas les erreurs des statistiques.
    await db.delete(puzzles);
    expect((await getErrorSessionOverview("a", NOW)).weaknesses.map((w) => w.errors)).toEqual([2, 3]);
    // Une autre partie importée le même jour ne change pas la séance figée.
    await seedError("a", "nouvelle", "blunder", "endgame");
    expect(await ensureDailySet("a", NOW)).toEqual(order);
  });
});
