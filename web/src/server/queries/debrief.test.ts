import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves } = await import("@/server/db/schema");
const { getDebrief } = await import("./debrief");
const { seedUsers } = await import("@/test/test-db");

const MINUTE = 60_000;
const NOW = new Date("2026-12-30T12:00:00Z");
const ago = (minutes: number) => new Date(NOW.getTime() - minutes * MINUTE);
await seedUsers(db, "a", "b", "c");

/** Le joueur a les Noirs et perd la partie d'un coup au 2e demi-coup. */
async function seedGame(userId: string, id: string, playedAt: Date, over: Partial<typeof games.$inferInsert> = {}, isAnalysed = true) {
  await db.insert(games).values({ id, userId, source: "chesscom", externalId: id, pgn: "", initialFen: "x", playerColor: "b", opponentName: "X", timeControl: "300", result: "1-0", playedAt, createdAt: playedAt, ...over });
  if (!isAnalysed) return;
  const evals = [0, 0, 300];
  await db.insert(moves).values(
    [2, 1].map((ply) => ({ userId, gameId: id, ply, side: ply % 2 ? ("w" as const) : ("b" as const), byPlayer: ply === 2, uci: "a2a3", san: `m${ply}`, bestUci: "b2b3", fenBefore: "x", quality: "blunder" as const, phase: "middlegame" as const, cpBefore: evals[ply - 1], cpAfter: evals[ply] })),
  );
}

it("ne garde que la dernière session, contre des humains", async () => {
  await seedGame("a", "autre-session", ago(300));
  await seedGame("a", "perdue", ago(100));
  await seedGame("a", "nulle", ago(60), { result: "1/2-1/2" });
  await seedGame("a", "gagnée", ago(50), { result: "0-1" }, false);
  await seedGame("a", "bot", ago(20), { source: "local" });
  await seedGame("a", "en-cours", ago(10), { result: null });
  await seedGame("b", "autre-joueur", ago(40));

  const debrief = await getDebrief("a", "big_error", NOW);
  expect(debrief).toMatchObject({ playedAt: ago(50), games: 3, points: 1.5, analysed: 2, objective: { id: "big_error", games: 2 } });
  expect(debrief?.moments.map(({ gameId, ply, san }) => [gameId, ply, san]).toSorted()).toEqual([["nulle", 2, "m2"], ["perdue", 2, "m2"]]);
});

it("s'efface après deux jours, sans couper une session en deux", async () => {
  const DAY = 24 * 60;
  await seedGame("c", "c1", ago(2 * DAY + 30));
  await seedGame("c", "c2", ago(2 * DAY - 10));
  expect(await getDebrief("c", null, NOW)).toMatchObject({ games: 2, objective: null });
  expect(await getDebrief("c", null, new Date(NOW.getTime() + 20 * MINUTE))).toBeNull();
});
