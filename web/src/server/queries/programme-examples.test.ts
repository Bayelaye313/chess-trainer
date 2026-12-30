import { eq } from "drizzle-orm";
import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { findOwnGameExamples, getMissedConcepts, MAX_EXAMPLES } = await import("./programme-examples");
const { seedUsers } = await import("@/test/test-db");

const AT = new Date("2026-12-29T12:00:00Z");
/** Les Noirs donnent leur tour en a2, et les Blancs ne la prennent pas. */
const BEFORE = "r5k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1";
const AFTER = "6k1/5ppp/8/8/8/8/r4PPP/R5K1 w - - 0 2";
await seedUsers(db, "a", "b");

async function seedGame(userId: string, id: string, { cpAfter = -500 as number | null, source = "chesscom" as "chesscom" | "local" } = {}) {
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: BEFORE, playerColor: "w", opponentName: "X", result: "0-1", playedAt: AT, createdAt: AT });
  await db.insert(moves).values([
    { userId, gameId: id, ply: 1, side: "b", byPlayer: false, uci: "a8a2", san: "Ra2", fenBefore: BEFORE, quality: "blunder", phase: "endgame" },
    { userId, gameId: id, ply: 2, side: "w", byPlayer: true, uci: "g1f1", san: "Kf1", fenBefore: AFTER, cpBefore: 900, cpAfter, quality: "blunder", phase: "endgame", bestUci: "a1a2", bestSan: "Rxa2", bestPv: ["a1a2", "h7h6"] },
  ]);
}

it("retrouve le concept dans les seules parties importées du compte, sans les erreurs minimes ni les coups qui matent", async () => {
  await seedGame("a", "g1");
  await seedGame("a", "minime", { cpAfter: 850 });
  await seedGame("a", "mat", { cpAfter: null });
  await seedGame("a", "bot", { source: "local" });
  await seedGame("b", "autre");

  const examples = await findOwnGameExamples("a", "pierre-descellee");
  expect(examples).toEqual([
    {
      gameId: "g1", ply: 2, playerColor: "w", opponentName: "X", playedAt: AT, fen: AFTER, bestUci: "a1a2", playedUci: "g1f1", playedSan: "Kf1",
      opponent: { fenBefore: BEFORE, uci: "a8a2", san: "Ra2" },
    },
  ]);
  // Le concept n'est pas là : aucun exemple plutôt qu'un exemple hors sujet.
  expect(await findOwnGameExamples("a", "carrefour")).toEqual([]);
});

it("limite le nombre d'exemples et garde pour la fin ceux déjà retrouvés", async () => {
  for (const id of ["g2", "g3", "g4"]) await seedGame("a", id);
  await db.insert(trainingEvents).values({ id: "e1", userId: "a", kind: "review", entityId: "g1:2", sourceGameId: "g1", score: 1, occurredAt: AT });
  const examples = await findOwnGameExamples("a", "pierre-descellee");
  expect(examples).toHaveLength(MAX_EXAMPLES);
  expect(examples.map(({ gameId }) => gameId)).not.toContain("g1");
});

it("compte les idées manquées par partie, et se relit quand une partie de plus est analysée", async () => {
  await seedUsers(db, "c");
  await seedGame("c", "c1");
  await db.update(games).set({ analysedAt: AT }).where(eq(games.id, "c1"));
  const first = await getMissedConcepts("c");
  expect(first.length).toBeGreaterThan(0);
  expect(first.every(({ games: count }) => count === 1)).toBe(true);
  await seedGame("c", "c2");
  await db.update(games).set({ analysedAt: AT }).where(eq(games.id, "c2"));
  expect((await getMissedConcepts("c"))[0].games).toBe(2);
});
