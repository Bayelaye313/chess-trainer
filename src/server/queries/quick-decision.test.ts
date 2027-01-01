import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { drawQuickDecisions, getOpeningTimeProgress, loadQuickReport, recordQuickDecision } = await import("./quick-decision");
const { seedUsers } = await import("@/test/test-db");

const AT = new Date("2026-12-29T12:00:00Z");
await seedUsers(db, "a", "b");

async function seedGame(userId: string, id: string, thinkSeconds: number | null, source: "chesscom" | "local" = "chesscom") {
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: "x", playerColor: "b", opponentName: "X", openingName: "Caro-Kann", timeControl: "300", result: "1-0", playedAt: AT, createdAt: AT });
  await db.insert(moves).values([
    { userId, gameId: id, ply: 13, side: "w", byPlayer: false, uci: "g1f3", san: "Nf3", fenBefore: "avant", cpBefore: 0, quality: "okay", phase: "opening", thinkSeconds: 40 },
    { userId, gameId: id, ply: 14, side: "b", byPlayer: true, uci: "a7a6", san: "a6", fenBefore: "après", cpBefore: 0, cpAfter: 100, quality: "okay", phase: "opening", bestUci: "g8f6", bestSan: "Nf6", thinkSeconds },
  ]);
}

it("tire les longues réflexions des parties humaines, et n'enregistre que les réponses du compte", async () => {
  await seedGame("a", "lente", 25);
  await seedGame("a", "rapide", 4);
  await seedGame("a", "sans-temps", null);
  await seedGame("a", "bot", 25, "local");
  await seedGame("b", "autre", 25);

  expect(await drawQuickDecisions("a")).toEqual([
    {
      id: "lente:14", gameId: "lente", ply: 14, playerColor: "b", opponentName: "X", openingName: "Caro-Kann", playedAt: AT, fenStart: "avant", opponentUci: "g1f3", opponentSan: "Nf3",
      fen: "après", bestUci: "g8f6", bestSan: "Nf6", playedSan: "a6", thinkSeconds: 25, playedSound: false,
    },
  ]);

  expect(await recordQuickDecision("a", { gameId: "lente", ply: 14, sound: true, seconds: 99 })).toBe(true);
  expect(await recordQuickDecision("a", { gameId: "autre", ply: 14, sound: true, seconds: 3 })).toBe(false);
  expect(await recordQuickDecision("a", { gameId: "lente", ply: 13, sound: true, seconds: 3 })).toBe(false);
  expect(await recordQuickDecision("a", { gameId: "lente", ply: 14, sound: true, seconds: NaN })).toBe(false);
  expect(await db.select().from(trainingEvents)).toMatchObject([{ userId: "a", kind: "quick_decision", entityId: "lente:14", sourceGameId: "lente", score: 1, seconds: 8 }]);
  // Seule position connue : elle revient, même réussie.
  expect(await drawQuickDecisions("a")).toHaveLength(1);

  // La partie n'était pas correcte ; trop peu de coups pour mesurer l'ouverture.
  expect(await loadQuickReport("a")).toEqual({ exercise: { answered: 1, sound: 1, late: 0, seconds: 8, soundInGame: { sound: 0, total: 1 } }, time: null });
  expect((await loadQuickReport("b")).exercise).toBeNull();
});

it("mesure le retard d'ouverture du compte, sans les parties contre un bot", async () => {
  await seedUsers(db, "c");
  for (const [id, source] of [...Array.from({ length: 8 }, (_, i) => [`c${i}`, "chesscom"] as const), ["c-bot", "local"] as const]) {
    await db.insert(games).values({ id, userId: "c", source, externalId: id, pgn: "", initialFen: "x", playerColor: "w", openingName: "Ruy Lopez: Exchange", timeControl: "300", result: "1-0", playedAt: AT, createdAt: AT });
    await db.insert(moves).values(
      Array.from({ length: 32 }, (_, i) => ({ userId: "c", gameId: id, ply: i + 1, side: i % 2 ? ("b" as const) : ("w" as const), byPlayer: i % 2 === 0, uci: "a2a3", san: "a3", fenBefore: "x", quality: "okay" as const, phase: "opening" as const, thinkSeconds: i % 2 ? 1 : 3 })),
    );
  }
  expect((await loadQuickReport("c")).time).toEqual({
    timeControl: "300", games: 8, lag: 30, gamesBehind: 8, longThinks: { player: 0, opponent: 0 }, openings: [{ family: "Ruy Lopez", playerColor: "w", games: 8, lag: 30, standsOut: false }],
  });

  // Ces coups ne sont pas analysés : pas de valeur, mais un retard.
  const start = { timeControl: "300", gamesPerGroup: 0, lag: { before: 30, after: null, verdict: null }, loss: { before: null, after: null, verdict: null } };
  expect(await getOpeningTimeProgress("c")).toEqual({ progress: { ...start, gamesSince: null }, answered: 0 });
  await db.insert(trainingEvents).values({ id: "q1", userId: "c", kind: "quick_decision", entityId: "c0:9", score: 1, seconds: 3, occurredAt: AT });
  expect(await getOpeningTimeProgress("c")).toEqual({ progress: { ...start, gamesSince: 0 }, answered: 1 });
  expect(await getOpeningTimeProgress("b")).toEqual({ progress: null, answered: 0 });
});
