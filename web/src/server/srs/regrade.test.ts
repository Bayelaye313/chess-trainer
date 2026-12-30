import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { puzzles, reviewLogs, reviews, trainingEvents } = await import("@/server/db/schema");
const { initialReviewFields } = await import("./fsrs");
const { regradeCards } = await import("./regrade");
const { submitPuzzleAnswer } = await import("@/server/queries/spaced-repetition");
const { seedUsers } = await import("@/test/test-db");

const day = (n: number) => new Date(Date.UTC(2026, 11, n, 12));
const FEN = "4k3/8/8/8/8/8/8/4K2R w K - 0 1";
const BEFORE = day(20);
await seedUsers(db, "a", "b");

async function seedCard(userId: string, id: string, solution = ["h1h8"]) {
  await db.insert(puzzles).values({ id, userId, deck: "endgame_mistakes", fenBefore: FEN, solution, solutionSan: solution, quality: "blunder", phase: "endgame", source: "local", createdAt: day(1) });
  await db.insert(reviews).values({ ...initialReviewFields(day(1)), userId, puzzleId: id });
}
const cardOf = async (id: string) => (await db.select().from(reviews)).find(({ puzzleId }) => puzzleId === id)!;

it("rend aux coups trouvés la note qu'ils méritaient, sans toucher au reste", async () => {
  // Trouvée trois fois et notée « Encore » ; son double reçoit d'emblée les bonnes notes.
  await seedCard("a", "trouvee");
  await seedCard("a", "modele");
  for (const n of [2, 3, 6]) {
    await submitPuzzleAnswer("a", { puzzleId: "trouvee", grade: "again", playedUci: "h1h8" }, day(n));
    await submitPuzzleAnswer("a", { puzzleId: "modele", grade: "good", playedUci: "h1h8" }, day(n));
  }
  await seedCard("a", "ratee");
  await submitPuzzleAnswer("a", { puzzleId: "ratee", grade: "hard", playedUci: "h1h2" }, day(2));
  await seedCard("a", "suite", ["h1h8", "e8e7", "h8h7"]);
  await submitPuzzleAnswer("a", { puzzleId: "suite", grade: "again", playedUci: "h1h8" }, day(2));
  // Notée par l'appli, après le changement : la fin de la suite a été ratée.
  await submitPuzzleAnswer("a", { puzzleId: "suite", grade: "again", playedUci: "h1h8" }, day(21));
  await seedCard("a", "divergente");
  await submitPuzzleAnswer("a", { puzzleId: "divergente", grade: "again", playedUci: "h1h8" }, day(2));
  const { eq } = await import("drizzle-orm");
  await db.update(reviews).set({ stability: 42 }).where(eq(reviews.puzzleId, "divergente"));
  await seedCard("b", "autre");
  await submitPuzzleAnswer("b", { puzzleId: "autre", grade: "again", playedUci: "h1h8" }, day(2));

  const untouched = await db.select().from(reviews);
  const preview = await regradeCards("a", { before: BEFORE, apply: false });
  expect(await db.select().from(reviews)).toEqual(untouched);
  expect(Object.fromEntries(preview.map((card) => [card.puzzleId, card.to]))).toEqual({
    trouvee: ["good", "good", "good"],
    ratee: ["again"],
    suite: ["hard", "again"],
    divergente: ["good"],
  });

  await regradeCards("a", { before: BEFORE, apply: true });
  const { puzzleId: _model, ...model } = await cardOf("modele");
  expect(await cardOf("trouvee")).toEqual({ ...model, puzzleId: "trouvee" });
  expect(model.state).toBe(2);
  expect((await cardOf("divergente")).stability).toBe(42);
  expect(await cardOf("autre")).toEqual(untouched.find(({ puzzleId }) => puzzleId === "autre"));

  const logs = await db.select().from(reviewLogs);
  expect(logs.filter(({ puzzleId }) => puzzleId === "trouvee").map(({ rating }) => rating)).toEqual([3, 3, 3]);
  const scores = (await db.select().from(trainingEvents)).filter(({ entityId }) => entityId === "suite").map(({ score }) => score);
  expect(scores).toEqual([0.5, 0]);

  // Relancée, la reprise ne trouve plus que la carte qu'elle ne sait pas expliquer.
  expect((await regradeCards("a", { before: BEFORE, apply: true })).map(({ puzzleId, isReplayable }) => [puzzleId, isReplayable])).toEqual([["divergente", false]]);
});
