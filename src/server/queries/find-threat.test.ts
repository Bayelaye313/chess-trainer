import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { drawThreats, recordThreatAnswer } = await import("./find-threat");
const { seedUsers } = await import("@/test/test-db");
await seedUsers(db, "a", "b");

/** Le joueur a les Blancs ; ...d4 attaque son cavalier. */
const BEFORE = "6k1/5ppp/8/3p4/8/4N3/3P1PPP/6K1 b - - 0 10";
const AFTER = "6k1/5ppp/8/8/3p4/4N3/3P1PPP/6K1 w - - 0 11";

async function seedGame(id: string, over: { userId?: string; source?: "chesscom" | "local"; ply?: number; quietSan?: string } = {}) {
  const { userId = "a", source = "chesscom", ply = 20, quietSan = "d4" } = over;
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: "x", playerColor: "w", opponentName: "X", result: "1-0", playedAt: new Date(), createdAt: new Date() });
  const base = { userId, gameId: id, quality: "best" as const, phase: "middlegame" as const, cpBefore: 50 };
  await db.insert(moves).values([
    { ...base, ply, side: "b", byPlayer: false, uci: "d5d4", san: quietSan, fenBefore: BEFORE, cpAfter: 50 },
    { ...base, ply: ply + 1, side: "w", byPlayer: true, uci: "h2h3", san: "h3", fenBefore: AFTER, cpAfter: -300 },
  ]);
}

it("propose les coups calmes adverses qui menacent, et enregistre la réponse", async () => {
  await seedGame("menace");
  await seedGame("bot", { source: "local" });
  await seedGame("ouverture", { ply: 6 });
  await seedGame("prise", { quietSan: "cxd4" });
  await seedGame("autre", { userId: "b" });

  const { positions, spares } = await drawThreats("a");
  expect(spares).toEqual([]);
  expect(positions).toEqual([
    { id: "menace:21", gameId: "menace", ply: 21, playerColor: "w", opponentName: "X", fenStart: BEFORE, quietUci: "d5d4", quietSan: "d4", fen: AFTER, playedSan: "h3", missed: true, threats: [{ uci: "d4e3", san: "dxe3", gain: 2 }] },
  ]);

  const answer = { gameId: "menace", ply: 21, score: 0.5, seconds: 9999 };
  expect(await recordThreatAnswer("b", answer)).toBe(false);
  expect(await recordThreatAnswer("a", { ...answer, ply: 20 })).toBe(false);
  expect(await recordThreatAnswer("a", { ...answer, score: 0.7 })).toBe(false);
  expect(await recordThreatAnswer("a", { ...answer, seconds: Number.NaN })).toBe(false);
  expect(await recordThreatAnswer("a", answer)).toBe(true);
  expect(await db.select().from(trainingEvents)).toMatchObject([{ userId: "a", kind: "threat", entityId: "menace:21", sourceGameId: "menace", score: 0.5, seconds: 600 }]);
});
