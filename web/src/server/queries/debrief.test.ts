import { and, eq } from "drizzle-orm";
import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, puzzles, reviewLogs, reviews, trainingEvents } = await import("@/server/db/schema");
const { listDebriefDay, getDebrief, getDebriefPositions, getDueRecalls, getFreshDebrief, getRetention, recordDebriefAnswer } = await import("./debrief");
const { getFaultRepeat } = await import("./fault-repeat");
const { initialReviewFields } = await import("@/server/srs/fsrs");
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

const FEN = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";
const AFTER = "rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2";

it("rejoue chaque moment une fois, et avance la carte de révision de la même position", async () => {
  await seedUsers(db, "d");
  for (const [index, id] of ["d1", "d2"].entries()) {
    await seedGame("d", id, ago(30 - index), { source: "lichess" }, false);
    const base = { userId: "d", gameId: id, quality: "blunder" as const, phase: "opening" as const };
    await db.insert(moves).values([
      { ...base, ply: 3, side: "w", byPlayer: false, uci: "d1h5", san: "Qh5", fenBefore: FEN, cpBefore: 0, cpAfter: 0 },
      { ...base, ply: 4, side: "b", byPlayer: true, uci: "e8e7", san: "Ke7", bestUci: "b8c6", bestSan: "Nc6", bestPv: ["b8c6", "f1c4", "g7g6"], fenBefore: AFTER, cpBefore: 0, cpAfter: 900 },
      { ...base, ply: 5, side: "w", byPlayer: false, uci: "h5e5", san: "Qxe5#", bestUci: "h5e5", bestSan: "Qxe5#", fenBefore: "x", cpBefore: 900, cpAfter: 900 },
    ]);
  }
  const [move] = (await db.select().from(moves)).filter(({ gameId, ply }) => gameId === "d1" && ply === 4);
  await db.insert(puzzles).values({ id: "carte", userId: "d", deck: "opening_mistakes", gameId: "d1", moveId: move.id, fenBefore: AFTER, solution: ["b8c6"], solutionSan: ["Nc6"], source: "local", createdAt: NOW });
  await db.insert(reviews).values({ puzzleId: "carte", userId: "d", ...initialReviewFields(NOW) });

  const positions = await getDebriefPositions("d", "big_error", NOW);
  expect(positions).toHaveLength(2);
  expect(positions.find(({ gameId }) => gameId === "d1")).toMatchObject({
    id: "d1:4", playerColor: "b", fenStart: FEN, previousUci: "d1h5", previousSan: "Qh5", fen: AFTER, uci: "e8e7", replySan: "Qxe5#", bestUci: "b8c6", bestSan: "Nc6", bestLine: ["b8c6", "f1c4", "g7g6"], refutation: ["h5e5"], lead: null,
  });

  const answer = { gameId: "d1", ply: 4, outcome: "missed" as const, playedUci: "g7g6", seconds: 9999 };
  expect(await recordDebriefAnswer("a", answer, NOW)).toBe(false);
  expect(await recordDebriefAnswer("d", { ...answer, ply: 5 }, NOW)).toBe(false);
  expect(await recordDebriefAnswer("d", { ...answer, outcome: "toString" as "missed" }, NOW)).toBe(false);
  expect(await recordDebriefAnswer("d", { ...answer, playedUci: "n'importe quoi" }, NOW)).toBe(false);
  expect(await recordDebriefAnswer("d", answer, NOW)).toBe(true);
  // Seul le premier essai compte.
  expect(await recordDebriefAnswer("d", { ...answer, outcome: "found" }, NOW)).toBe(false);

  expect((await db.select().from(trainingEvents)).filter(({ kind }) => kind === "debrief")).toMatchObject([{ userId: "d", entityId: "d1:4", sourceGameId: "d1", score: 0, seconds: 600 }]);
  expect(await db.select().from(reviewLogs)).toMatchObject([{ puzzleId: "carte", playedUci: "g7g6", rating: 1 }]);

  expect((await getDebrief("d", null, NOW))?.moments.map(({ gameId, outcome }) => [gameId, outcome]).toSorted()).toEqual([["d1", "missed"], ["d2", null]]);
  expect((await getDebriefPositions("d", null, NOW)).map(({ id }) => id)).toEqual(["d2:4"]);
  // Sans carte de révision, la réponse compte aussi.
  expect(await recordDebriefAnswer("d", { ...answer, gameId: "d2", outcome: "second" }, NOW)).toBe(true);
  expect((await getDebriefPositions("d", null, NOW)).map(({ id }) => id).toSorted()).toEqual(["d1:4", "d2:4"]);

  expect(await listDebriefDay("d", NOW)).toEqual({ moments: [NOW, NOW], recalls: [] });
  expect(await listDebriefDay("a", NOW)).toEqual({ moments: [], recalls: [] });

  // Trois jours plus tard : d1 a une carte, la séance du jour s'en charge ; d2 revient ici.
  const later = (days: number) => new Date(NOW.getTime() + days * 24 * 60 * MINUTE);
  const due = async (days: number, userId = "d") => (await getDueRecalls(userId, later(days))).map(({ id }) => id);
  const recall = { ...answer, gameId: "d2", outcome: "found" as const };
  expect(await due(2)).toEqual([]);
  expect(await recordDebriefAnswer("d", recall, later(2))).toBe(false);
  expect(await due(3, "a")).toEqual([]);
  const [position] = await getDueRecalls("d", later(3));
  expect(position).toMatchObject({ id: "d2:4", playerColor: "b", fenStart: FEN, fen: AFTER, san: "Ke7", replySan: "Qxe5#", bestSan: "Nc6" });
  expect(position.before).toBeCloseTo(50);
  expect(position.after).toBeLessThan(10);
  expect(await due(3)).toEqual(["d2:4"]);
  expect(await recordDebriefAnswer("d", recall, later(3))).toBe(true);
  expect(await listDebriefDay("d", later(3))).toEqual({ moments: [], recalls: [later(3)] });
  expect(await recordDebriefAnswer("d", recall, later(3))).toBe(false);
  expect(await due(12)).toEqual([]);
  expect(await due(13)).toEqual(["d2:4"]);
  expect(await recordDebriefAnswer("d", recall, later(13))).toBe(true);
  expect(await due(300)).toEqual([]);
  expect(await getRetention("d")).toEqual({ missed: 2, first: { found: 1, total: 1 }, second: { found: 1, total: 1 } });
  expect(await getRetention("a")).toMatchObject({ missed: 0 });
  expect(await getDebriefPositions("b", null, new Date("2027-01-30T12:00:00Z"))).toEqual([]);
});

it("met devant le moment de la partie tout juste analysée, et cherche la même erreur ailleurs", async () => {
  await seedUsers(db, "e", "f");
  const seedMate = async (userId: string, id: string, minutes: number, over: Partial<typeof games.$inferInsert> = {}) => {
    await seedGame(userId, id, ago(minutes), { source: "lichess", ...over }, false);
    const base = { userId, gameId: id, quality: "blunder" as const, phase: "opening" as const };
    await db.insert(moves).values([
      { ...base, ply: 4, side: "b", byPlayer: true, uci: "e8e7", san: "Ke7", bestUci: "b8c6", bestSan: "Nc6", bestPv: ["b8c6"], fenBefore: AFTER, cpBefore: 0, mateAfter: 1 },
      { ...base, ply: 5, side: "w", byPlayer: false, uci: "h5e5", san: "Qxe5#", bestUci: "h5e5", bestSan: "Qxe5#", fenBefore: "x", mateBefore: 1 },
    ]);
  };
  for (let index = 0; index < 7; index += 1) await seedMate("e", `e${index}`, 30 - index);
  await seedGame("e", "sans-faute", ago(10), { result: "0-1" }, false);
  await db.insert(moves).values({ userId: "e", gameId: "sans-faute", ply: 2, side: "b", byPlayer: true, uci: "a7a6", san: "a6", bestUci: "a7a6", fenBefore: "x", quality: "best", phase: "opening", cpBefore: 0, cpAfter: 0 });
  await seedGame("e", "pas-analysée", ago(8), {}, false);
  await seedMate("e", "bot-e", 5, { source: "local" });
  await seedMate("f", "partie-de-f", 5);

  // Cinq moments au plus d'habitude : celui de la partie demandée y est toujours, une seule fois.
  for (const wanted of ["e0", "e6"]) {
    const ids = (await getDebriefPositions("e", null, NOW, wanted)).map(({ gameId }) => gameId);
    expect(ids[0]).toBe(wanted);
    expect(new Set(ids).size).toBe(ids.length);
  }
  expect((await getDebriefPositions("e", null, NOW, "partie-de-f")).map(({ gameId }) => gameId)).not.toContain("partie-de-f");

  expect(await getFreshDebrief("e", null, ["e3", "sans-faute"], NOW)).toMatchObject({ moment: { gameId: "e3", ply: 4, opponentName: "X" } });
  expect(await getFreshDebrief("e", null, ["sans-faute"], NOW)).toEqual({ moment: null });
  // On ne dit « aucune faute » que si toutes ont été regardées.
  expect(await getFreshDebrief("e", null, ["sans-faute", "absente"], NOW)).toBeNull();
  expect(await getFreshDebrief("e", null, ["partie-de-f"], NOW)).toBeNull();

  expect(await getFaultRepeat("e", "e3", 4)).toEqual({ family: "mated", games: 6, compared: 7 });
  // Une partie analysée de nouveau est relue.
  await db.update(moves).set({ cpAfter: 0, mateAfter: null }).where(and(eq(moves.gameId, "e0"), eq(moves.ply, 4)));
  expect(await getFaultRepeat("e", "e3", 4)).toMatchObject({ games: 5, compared: 7 });
  expect(await getFaultRepeat("e", "e3", 5)).toBeNull();
  expect(await getFaultRepeat("f", "e3", 4)).toBeNull();
});

it("garde les moments pas rejoués quand une nouvelle session commence", async () => {
  await seedUsers(db, "g");
  const HOUR = 60;
  const replayed = (gameId: string, at: Date) => db.insert(trainingEvents).values({ id: `g-${gameId}`, userId: "g", kind: "debrief", entityId: `${gameId}:2`, sourceGameId: gameId, score: 1, seconds: 5, occurredAt: at });
  const seen = async (now = NOW) => {
    const debrief = await getDebrief("g", null, now);
    return { last: debrief?.moments.map(({ gameId }) => gameId).toSorted(), earlier: debrief?.earlier.map(({ gameId }) => gameId).toSorted() };
  };
  await seedGame("g", "trop-vieille", ago(60 * HOUR));
  for (const id of ["g1", "g2", "g3"]) await seedGame("g", id, ago(20 * HOUR - Number(id[1])));
  expect(await seen()).toEqual({ last: ["g1", "g2", "g3"], earlier: [] });

  // Une partie sans faute, le soir : elle ne les efface pas.
  await seedGame("g", "propre", ago(10 * HOUR), { result: "0-1" }, false);
  await db.insert(moves).values({ userId: "g", gameId: "propre", ply: 2, side: "b", byPlayer: true, uci: "a7a6", san: "a6", bestUci: "a7a6", fenBefore: "x", quality: "best", phase: "opening", cpBefore: 0, cpAfter: 0 });
  expect(await getDebrief("g", null, NOW)).toMatchObject({ games: 1, points: 1, analysed: 1, moments: [] });
  expect(await seen()).toEqual({ last: [], earlier: ["g1", "g2", "g3"] });
  expect(await getFreshDebrief("g", null, ["g1", "propre"], NOW)).toMatchObject({ moment: { gameId: "g1" } });
  expect(await seen(new Date(NOW.getTime() + 30 * HOUR * MINUTE))).toEqual({ last: [], earlier: [] });

  // Ils complètent la dernière session jusqu'à cinq, et un moment fait aujourd'hui n'en appelle pas un autre.
  for (let index = 0; index < 3; index += 1) await seedGame("g", `n${index}`, ago(60 - index));
  expect(await seen()).toMatchObject({ last: ["n0", "n1", "n2"], earlier: [expect.any(String), expect.any(String)] });
  const [first, second] = (await seen()).earlier!;
  await replayed(first, NOW);
  expect((await seen()).earlier).toEqual([second]);
  await replayed(second, NOW);
  expect((await seen()).earlier).toEqual([]);
});
