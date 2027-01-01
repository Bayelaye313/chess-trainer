import { eq } from "drizzle-orm";
import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { createGame, finishGame, recordPlayerMove } = await import("./play");
const { listReplayGameIds, listReplayPositions } = await import("./replay-positions");
const { seedUsers } = await import("@/test/test-db");

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
await seedUsers(db, "a", "b");

/** Trois demi-coups ; les Blancs ont +5 avant le troisième. */
async function seedGame(userId: string, id: string, result: "1-0" | "0-1" | "1/2-1/2" | null, day: number, termination = "x won by resignation", source: "chesscom" | "local" = "chesscom") {
  const at = new Date(Date.UTC(2026, 11, day));
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "x", initialFen: START, playerColor: "w", opponentRating: 1000, timeControl: "300", result, termination, playedAt: at, createdAt: at });
  await db.insert(moves).values(
    ["e4", "f6", "d4"].map((san, index) => ({
      userId, gameId: id, ply: index + 1, side: index % 2 ? ("b" as const) : ("w" as const), byPlayer: index % 2 === 0, uci: "e2e4", san, fenBefore: START,
      cpBefore: index === 2 ? 500 : 0, quality: "best" as const, phase: "middlegame" as const, clockMs: 100_000 - index * 1000, thinkSeconds: 1,
    })),
  );
}

const replay = (sourceId: string, userId = "a") =>
  createGame(userId, { playerColor: "w", engineElo: 1500, initialFen: START, opponentName: "Club", timeControl: "300", replayOf: sourceId });
const finish = (gameId: string, result: "1-0" | "0-1" | "1/2-1/2") =>
  finishGame("a", { gameId, finalFen: START, pgn: "x", outcome: { result, termination: "timeout" } });

it("propose les avantages non gagnés et suit les reprises, compte par compte", async () => {
  await seedGame("a", "perdue", "0-1", 3, "x won on time");
  await seedGame("a", "nulle", "1/2-1/2", 2);
  await seedGame("a", "gagnee", "1-0", 4);
  await seedGame("a", "inconnue", null, 4);
  await seedGame("a", "bot", "0-1", 5, "timeout", "local");
  await seedGame("b", "autre", "0-1", 6);

  const before = await listReplayPositions("a");
  expect(before.map(({ gameId, ending, attempts }) => [gameId, ending, attempts])).toEqual([["perdue", "timeout", 0], ["nulle", "draw", 0]]);
  expect(before[0]).toMatchObject({ opponentBot: "club", ply: 3, moves: ["e4", "f6"], cp: 500, clock: { playerMs: 99_000, opponentMs: 99_000, incrementMs: 0 } });

  // Commencée mais jamais finie : pas un essai.
  const open = await replay("perdue");
  expect((await listReplayPositions("a"))[0]).toMatchObject({ gameId: "perdue", attempts: 0, converted: false });

  await finish((await replay("perdue")).gameId, "1/2-1/2");
  expect((await listReplayPositions("a"))[0]).toMatchObject({ gameId: "perdue", attempts: 1, converted: false });

  await finish((await replay("perdue")).gameId, "1-0");
  const after = await listReplayPositions("a");
  expect(after.map(({ gameId, attempts, converted }) => [gameId, attempts, converted])).toEqual([["nulle", 0, false], ["perdue", 2, true]]);

  const ids = await listReplayGameIds("a");
  expect(ids.size).toBe(3);
  expect(ids.has(open.gameId)).toBe(true);
  expect(await listReplayGameIds("b")).toEqual(new Set());
});

it("refuse de reprendre la partie d'un autre compte et ne note pas une partie ordinaire", async () => {
  await expect(replay("perdue", "b")).rejects.toThrow("introuvable");
  const { gameId } = await createGame("a", { playerColor: "w", engineElo: 1500, initialFen: START, opponentName: "Club", timeControl: null });
  await finish(gameId, "1-0");
  expect(await db.select().from(trainingEvents).where(eq(trainingEvents.entityId, gameId))).toEqual([]);
});

it("enregistre le temps des coups joués contre le bot", async () => {
  const { gameId } = await replay("nulle");
  await recordPlayerMove("a", {
    gameId, ply: 3, side: "w", time: { clockMs: 42_000, thinkSeconds: 7.5 },
    evaluated: { uci: "d2d4", san: "d4", fenBefore: START, quality: "best", phase: "opening", motifs: [], bestPv: [] } as never,
  });
  expect(await db.select({ clock: moves.clockMs, think: moves.thinkSeconds }).from(moves).where(eq(moves.gameId, gameId))).toEqual([{ clock: 42_000, think: 7.5 }]);
});
