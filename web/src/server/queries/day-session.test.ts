import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { chooseSessionLength, getDaySession } = await import("./day-session");
const { recordDebriefAnswer } = await import("./debrief");
const { seedUsers } = await import("@/test/test-db");

const HOUR = 60 * 60 * 1000;
const NOW = new Date("2026-12-30T12:00:00Z");
const ago = (hours: number) => new Date(NOW.getTime() - hours * HOUR);
const FEN = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";
await seedUsers(db, "a", "b");

/** Le joueur a les Blancs et fait une grosse erreur au premier coup enregistré. */
async function seedGame(userId: string, id: string, playedAt: Date) {
  await db.insert(games).values({ id, userId, source: "lichess", externalId: id, pgn: "", initialFen: "x", playerColor: "w", opponentName: "X", timeControl: "300", result: "0-1", playedAt, createdAt: playedAt });
  await db.insert(moves).values({ userId, gameId: id, ply: 3, side: "w", byPlayer: true, uci: "d1h5", san: "Qh5", bestUci: "g1f3", bestSan: "Nf3", fenBefore: FEN, quality: "blunder", phase: "opening", cpBefore: 0, cpAfter: -500 });
}
const steps = async (userId = "a", now = NOW) => (await getDaySession(userId, now)).steps.map(({ id, done, left }) => `${id} ${done}+${left}`);
const work = (id: string, occurredAt: Date) => db.insert(trainingEvents).values({ id, userId: "a", kind: "safe_move", entityId: "vieille-0:3", sourceGameId: "vieille-0", score: 1, seconds: 5, occurredAt });

it("est vide sans partie", async () => {
  expect(await getDaySession("b", NOW)).toMatchObject({ steps: [], minutesLeft: 0 });
});

it("avance avec les réponses du jour, et garde les étapes finies", async () => {
  for (let i = 0; i < 20; i++) await seedGame("a", `vieille-${i}`, ago(24 * 10 + i * 5));
  await seedGame("a", "hier", ago(20));
  expect(await steps()).toEqual(["debrief 0+1", "objectif 0+6"]);
  expect(await steps("b")).toEqual([]);

  expect(await recordDebriefAnswer("a", { gameId: "hier", ply: 3, outcome: "missed", playedUci: "a2a3", seconds: 5 }, NOW)).toBe(true);
  for (let i = 0; i < 2; i++) await work(`e${i}`, NOW);
  expect(await steps()).toEqual(["debrief 1+0", "objectif 2+4"]);
  for (let i = 2; i < 6; i++) await work(`e${i}`, NOW);
  expect(await getDaySession("a", NOW)).toMatchObject({ minutesLeft: 0, steps: [{ id: "debrief", left: 0 }, { id: "objectif", done: 6, left: 0 }] });

  // Le lendemain, tout repart ; trois jours après, la position ratée revient, puis se compte à part.
  expect(await steps("a", ago(-24))).toEqual(["objectif 0+6"]);
  expect(await steps("a", ago(-72))).toEqual(["rappels 0+1", "objectif 0+6"]);
  await recordDebriefAnswer("a", { gameId: "hier", ply: 3, outcome: "found", playedUci: "g1f3", seconds: 5 }, ago(-72));
  expect(await steps("a", ago(-72))).toEqual(["rappels 1+0", "objectif 0+6"]);
});

it("retient la durée choisie, et la fait repartir de zéro à chaque choix et chaque jour", async () => {
  await seedUsers(db, "c");
  for (let i = 0; i < 5; i++) await seedGame("c", `c${i}`, ago(2 - i * 0.2));
  const later = (seconds: number) => new Date(NOW.getTime() + seconds * 1000);
  const replay = (id: string, at: Date) => recordDebriefAnswer("c", { gameId: id, ply: 3, outcome: "missed", playedUci: "a2a3", seconds: 5 }, at);

  expect(await steps("c")).toEqual(["debrief 0+5"]);
  expect(await chooseSessionLength("c", 7 as 5, NOW)).toBe(false);
  expect(await chooseSessionLength("c", 5, later(1))).toBe(true);
  expect(await steps("c", later(2))).toEqual(["debrief 0+3"]);
  expect((await getDaySession("a", NOW)).length).toBeNull();

  for (const id of ["c0", "c1", "c2"]) await replay(id, later(10));
  expect(await getDaySession("c", later(20))).toMatchObject({ steps: [{ done: 3, left: 0 }], minutesLeft: 0, allMinutesLeft: 3, length: 5 });
  // Choisie de nouveau, elle redonne du temps.
  await chooseSessionLength("c", 5, later(30));
  expect(await steps("c", later(31))).toEqual(["debrief 3+2"]);

  // Le lendemain, la durée est encore là et le compte repart.
  for (let i = 5; i < 10; i++) await seedGame("c", `c${i}`, ago(-20 - i * 0.2));
  expect(await getDaySession("c", ago(-23))).toMatchObject({ steps: [{ id: "debrief", done: 0, left: 3 }], length: 5 });
});
