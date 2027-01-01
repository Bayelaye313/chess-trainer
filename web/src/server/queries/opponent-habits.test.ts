import { Chess } from "chess.js";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves } = await import("@/server/db/schema");
const { seedUsers } = await import("@/test/test-db");
const { uciOf } = await import("@/core/analysis/evaluate-move");
const { getOpponentHabits } = await import("./opponent-habits");

const LINE = "e4 c6 d4 d5 e5 Bf5";

async function addGame(id: string, userId: string, playerColor: "w" | "b", source: "local" | "chesscom" = "chesscom") {
  const now = new Date();
  await db.insert(games).values({ id, userId, source, externalId: id, initialFen: new Chess().fen(), playerColor, playedAt: now, createdAt: now });
  const board = new Chess();
  await db.insert(moves).values(
    LINE.split(" ").map((san, index): typeof moves.$inferInsert => {
      const fenBefore = board.fen();
      const side = board.turn();
      return { userId, gameId: id, ply: index + 1, side, san, uci: uciOf(board.move(san)), fenBefore, byPlayer: side === playerColor, quality: "best", phase: "opening" };
    }),
  );
}

describe("getOpponentHabits", () => {
  beforeAll(async () => {
    await seedUsers(db, "a", "b");
    for (const id of ["1", "2", "3"]) await addGame(`a${id}`, "a", "b");
    await addGame("blancs", "a", "w");
    await addGame("bot", "a", "b", "local");
    await addGame("autre", "b", "b");
  });

  it("ne lit que les parties en ligne de ce joueur, avec cette couleur", async () => {
    const habits = (await getOpponentHabits("a", "caro-kann", "b"))!;
    expect(habits.gameCount).toBe(3);
    expect(Object.values(habits.replies).flat()).toContainEqual({ uci: "e4e5", games: 3 });
    expect((await getOpponentHabits("b", "caro-kann", "b"))?.gameCount).toBe(1);
  });

  it("refuse une ouverture inconnue", async () => {
    expect(await getOpponentHabits("a", "inconnue", "b")).toBeNull();
  });
});
