import { and, eq, inArray } from "drizzle-orm";
import { expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { getEndgameLessons, getEndgameProgress, getReturningEndgame, listWinningEndgames, recordEndgameAnswer } = await import("./winning-endgames");
const { seedUsers } = await import("@/test/test-db");

await seedUsers(db, "a", "b");
const FEN = "4k3/8/8/8/8/8/4P3/4K2R w K - 0 1";

/** Le joueur a les Blancs, gagne à +5, puis lâche tout au 3e demi-coup. */
async function seedGame(userId: string, id: string, day: number, result: "1-0" | "0-1" | "1/2-1/2" | null, over: { source?: "local" | "lichess"; termination?: string } = {}) {
  const playedAt = new Date(Date.UTC(2026, 11, day));
  await db.insert(games).values({ id, userId, source: over.source ?? "lichess", externalId: id, pgn: "", initialFen: FEN, playerColor: "w", opponentName: `adv-${id}`, timeControl: "300+2", result, termination: over.termination, playedAt, createdAt: playedAt });
  const evals = [500, 500, 500, 0];
  await db.insert(moves).values(
    [0, 1, 2].map((i) => ({ userId, gameId: id, ply: i + 1, side: i % 2 ? ("b" as const) : ("w" as const), byPlayer: i % 2 === 0, uci: "e2e3", san: `c${i + 1}`, fenBefore: FEN, quality: "best" as const, phase: "endgame" as const, cpBefore: evals[i], cpAfter: evals[i + 1], clockMs: 60_000, thinkSeconds: 4 })),
  );
}

it("liste les finales gagnantes non gagnées et retient ce qui a été gagné", async () => {
  await seedGame("a", "nulle", 3, "1/2-1/2");
  await seedGame("a", "temps", 5, "0-1", { termination: "adv won on time" });
  await seedGame("a", "gagnee", 6, "1-0");
  await seedGame("a", "sans-resultat", 7, null);
  await seedGame("a", "bot", 8, "0-1", { source: "local" });
  await seedGame("b", "autre", 9, "0-1");

  expect(await listWinningEndgames("a")).toMatchObject([
    { id: "temps:1", ending: "timeout", escapeSan: "c3", clockMs: 62_000, incrementMs: 2000, attempts: 0, isWon: false, isWonOnTime: false, previousUci: null },
    { id: "nulle:1", ending: "draw", kind: "bare_king" },
  ]);
  // La faute, sans meilleur coup connu, ne montre aucun geste.
  expect(await getEndgameLessons("a")).toEqual({ games: 4, gestures: [] });
  // Le meilleur coup de la faute était un coup de roi, dans deux parties à soi.
  await db.update(moves).set({ bestUci: "e1d2" }).where(and(eq(moves.ply, 3), inArray(moves.gameId, ["nulle", "gagnee", "bot", "autre"])));
  expect(await getEndgameLessons("a")).toEqual({ games: 4, gestures: [{ gesture: "king", games: 2 }] });
  expect(await getEndgameLessons("b")).toEqual({ games: 1, gestures: [] });

  const answer = { gameId: "temps", ply: 1, isTimed: false, isWon: true, seconds: 40 };
  expect(await recordEndgameAnswer("a", { ...answer, isWon: false, seconds: 9999 })).toBe(true);
  expect(await recordEndgameAnswer("a", answer)).toBe(true);
  expect(await listWinningEndgames("a")).toMatchObject([{ id: "nulle:1" }, { id: "temps:1", attempts: 2, isWon: true, isWonOnTime: false }]);
  await recordEndgameAnswer("a", { ...answer, isTimed: true });
  expect(await listWinningEndgames("a")).toMatchObject([{ id: "nulle:1" }, { id: "temps:1", attempts: 3, isWonOnTime: true }]);

  // Partie d'un autre compte, coup adverse, temps illisible.
  expect(await recordEndgameAnswer("a", { ...answer, gameId: "autre" })).toBe(false);
  expect(await recordEndgameAnswer("a", { ...answer, ply: 2 })).toBe(false);
  expect(await recordEndgameAnswer("a", { ...answer, seconds: Number.NaN })).toBe(false);
  expect(await db.select().from(trainingEvents)).toMatchObject([{ score: 0, seconds: 1800, sourceGameId: "temps" }, { score: 1 }, { entityId: "temps:1:pendule" }]);
});

it("fait revenir une finale ratée, et mesure les finales gagnantes avant et depuis", async () => {
  await seedUsers(db, "c");
  expect(await getEndgameProgress("c")).toMatchObject({ gamesSince: null, measures: [{ before: { bad: 0, total: 0 } }], practice: { available: 0, won: 0 } });
  await seedGame("c", "c-nulle", 3, "1/2-1/2");
  await seedGame("c", "c-gagnee", 4, "1-0");
  expect(await getReturningEndgame("c")).toBeNull();

  const attempt = (id: string, day: number, score: number, entityId = "c-nulle:1", userId = "c") =>
    db.insert(trainingEvents).values({ id, userId, kind: "endgame", entityId, sourceGameId: "c-nulle", score, seconds: 60, occurredAt: new Date(Date.UTC(2026, 11, day, 9)) });
  const on = (day: number) => getReturningEndgame("c", new Date(Date.UTC(2026, 11, day, 12)));
  // Ratée avec la pendule seulement : elle ne revient pas.
  await attempt("t0", 5, 0, "c-nulle:1:pendule");
  expect(await on(6)).toBeNull();
  await attempt("t1", 6, 0);
  // Une finale qui n'existe plus est ignorée.
  await attempt("t2", 5, 0, "c-nulle:99");
  expect(await on(6)).toBeNull();
  expect(await on(7)).toMatchObject({ position: { id: "c-nulle:1", gameId: "c-nulle" }, doneAt: null });
  expect(await getReturningEndgame("a", new Date(Date.UTC(2026, 11, 7)))).toBeNull();

  await seedGame("c", "c-perdue", 7, "0-1");
  await attempt("t3", 7, 1);
  expect(await on(7)).toMatchObject({ position: { id: "c-nulle:1", isWon: true }, doneAt: new Date(Date.UTC(2026, 11, 7, 9)) });
  expect(await on(8)).toBeNull();
  expect(await getEndgameProgress("c")).toMatchObject({ gamesSince: 1, gamesPerGroup: 0, measures: [{ before: { bad: 1, total: 2 }, after: null, verdict: null }], practice: { available: 2, won: 1 } });
});
