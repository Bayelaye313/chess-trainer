import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves } = await import("@/server/db/schema");
const { loadFinishedMoves, loadOnlineMoves } = await import("./online-moves");
const { seedUsers } = await import("@/test/test-db");

const FEN = "4k3/8/8/8/8/8/4P3/4K2R w K - 0 1";

async function seedGame(userId: string, id: string, result: "1-0" | null, source: "local" | "lichess" = "lichess") {
  const at = new Date("2026-12-01T10:00:00Z");
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: FEN, playerColor: "w", result, playedAt: at, createdAt: at });
  // Insérés à l'envers : l'ordre vient de la requête.
  for (const ply of [2, 1]) await db.insert(moves).values({ userId, gameId: id, ply, side: ply === 1 ? "w" : "b", byPlayer: ply === 1, uci: "e2e3", san: "e3", fenBefore: FEN, quality: "best", phase: "opening" });
}

it("lit les coups des parties humaines du compte, partie par partie et dans l'ordre", async () => {
  await seedUsers(db, "a", "b");
  await seedGame("a", "g2", "1-0");
  await seedGame("a", "g1", null);
  await seedGame("a", "bot", "1-0", "local");
  await seedGame("b", "autre", "1-0");
  const ids = (rows: { gameId: string; ply: number }[]) => rows.map(({ gameId, ply }) => `${gameId}:${ply}`);
  expect(ids(await loadOnlineMoves("a"))).toEqual(["g1:1", "g1:2", "g2:1", "g2:2"]);
  expect(ids(await loadFinishedMoves("a"))).toEqual(["g2:1", "g2:2"]);
});
