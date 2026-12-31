import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { writeTradeBank } = await import("./trade-bank");
const { getReturningTrades, getTradeProgress } = await import("./trade-choice");
const { seedUsers } = await import("@/test/test-db");

/** Tour contre tour : `d1d7` échange, `d1c1` garde. */
const FEN = "3r2k1/3r1ppp/8/8/8/8/5PPP/3R2K1 w - - 0 30";
const TRADE = { trade: { chances: 60, line: ["d1d7"] }, keep: { chances: 30, line: ["d1c1"] } };
const KEEP = { trade: { chances: 30, line: ["d1d7"] }, keep: { chances: 60, line: ["d1c1"] } };
const day = (value: number, hour = 10) => new Date(Date.UTC(2026, 11, value, hour));

async function seedGame(userId: string, id: string, uci: string, source: "local" | "lichess" = "lichess", byPlayer = true) {
  await db.insert(games).values({ id, userId, source, externalId: id, pgn: "", initialFen: FEN, playerColor: byPlayer ? "w" : "b", timeControl: "300+2", result: "1-0", playedAt: day(1), createdAt: day(1) });
  await db.insert(moves).values({ userId, gameId: id, ply: 59, side: "w", byPlayer, uci, san: "R", fenBefore: FEN, quality: "best", phase: "middlegame" });
}
const answer = (userId: string, gameId: string, at: Date, score: number) =>
  db.insert(trainingEvents).values({ id: crypto.randomUUID(), userId, kind: "trade", entityId: `${gameId}:59`, sourceGameId: gameId, score, seconds: 5, occurredAt: at });

await seedUsers(db, "a", "b");
await seedGame("a", "juste", "d1d7");
await seedGame("a", "rate", "d1c1");
await seedGame("a", "hatif", "d1d7");
await seedGame("a", "adverse", "d1c1", "lichess", false);
await seedGame("a", "bot", "d1c1", "local");
await seedGame("a", "attente", "d1c1");
await seedGame("b", "autre", "d1c1");
await writeTradeBank("a", {
  games: ["juste", "rate", "hatif", "adverse", "bot", "supprimee"],
  positions: { "juste:59": TRADE, "rate:59": TRADE, "hatif:59": KEEP, "adverse:59": TRADE, "bot:59": TRADE, "supprimee:59": TRADE, "autre:59": TRADE },
  queens: {},
});

it("sépare les échanges manqués des échanges de trop, dans les parties vérifiées du joueur", async () => {
  expect(await getTradeProgress("a")).toMatchObject({
    gamesSince: null,
    unchecked: 1,
    measures: [
      { id: "missed", before: { bad: 1, total: 2 } },
      { id: "hasty", before: { bad: 1, total: 1 } },
    ],
    practice: { failed: 0, recovered: 0 },
  });
  expect(await getTradeProgress("b")).toMatchObject({ unchecked: 1, measures: [{ before: { total: 0 } }, { before: { total: 0 } }] });
});

it("fait revenir les choix ratés, trois au plus, sans les parties supprimées", async () => {
  await answer("a", "juste", day(2), 1);
  for (const [index, id] of ["supprimee", "rate", "hatif", "adverse", "bot"].entries()) if (id !== "supprimee") await answer("a", id, day(2, index + 1), id === "rate" ? 0.5 : 0);
  await db.insert(trainingEvents).values({ id: "x", userId: "a", kind: "trade", entityId: "supprimee:59", score: 0, occurredAt: day(2) });
  const ids = async (now: Date) => (await getReturningTrades("a", now)).map(({ position, doneAt }) => `${position.gameId}${doneAt ? " fait" : ""}`);

  expect(await ids(day(2, 20))).toEqual([]);
  const due = await ids(day(3));
  expect(due).toHaveLength(3);
  expect(due).not.toContain("supprimee");
  // Refaite, elle reste dans les trois du jour ; aucune quatrième ne s'ajoute.
  await answer("a", due[1], day(3, 11), 1);
  const after = await ids(day(3, 12));
  expect(after.toSorted()).toEqual([due[0], `${due[1]} fait`, due[2]].toSorted());
  expect(await ids(day(4))).not.toContain(due[1]);
  expect(await getReturningTrades("b", day(3))).toEqual([]);
  expect((await getTradeProgress("a")).practice).toEqual({ failed: 5, recovered: 1 });
});
