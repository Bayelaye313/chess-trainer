import { expect, it, vi } from "vitest";
import type { EngineLine } from "@/core/puzzle/game-puzzle-audit";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { games, moves, trainingEvents } = await import("@/server/db/schema");
const { checkNewTrades, listUncheckedGames } = await import("./check-trades");
const { readTradeBank } = await import("@/server/queries/trade-bank");
const { drawTrades, recordTradeAnswer } = await import("@/server/queries/trade-choice");
const { seedUsers } = await import("@/test/test-db");

await seedUsers(db, "a", "b");
/** Les Noirs peuvent échanger en d5. */
const FEN = "r2qk2r/1p2b1pp/p1npbn2/3NppB1/4P3/2N2P2/PPPQ2PP/R3KB1R b KQkq - 0 12";
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

async function seedGame(userId: string, id: string, day: number, over: { previousSan?: string; source?: "local" } = {}) {
  const playedAt = new Date(Date.UTC(2026, 11, day));
  await db.insert(games).values({ id, userId, source: over.source ?? "lichess", externalId: id, pgn: "", initialFen: START, playerColor: "w", opponentName: `adv-${id}`, result: "1-0", playedAt, createdAt: playedAt });
  const base = { userId, gameId: id, quality: "best" as const, phase: "middlegame" as const };
  await db.insert(moves).values([
    { ...base, ply: 23, side: "w", byPlayer: true, uci: "d1d2", san: over.previousSan ?? "Qd2", fenBefore: START },
    { ...base, ply: 24, side: "b", byPlayer: false, uci: "e8g8", san: "O-O", fenBefore: FEN },
  ]);
}

/** `trade` et `keep` : évaluation, en centipions, du meilleur échange et du meilleur autre coup. */
const engine = (trade: number, keep: number) => ({
  analyse: vi.fn(async (_fen: string, _depth: number, _lines: number, searchMoves = ""): Promise<EngineLine[]> => [
    searchMoves.split(" ").includes("f6d5") ? { kind: "cp", v: trade, pv: ["f6d5", "e4d5"] } : { kind: "cp", v: keep, pv: ["f5e4", "g5f6"] },
  ]),
  quit: vi.fn(),
});

it("passe chaque partie au crible une seule fois, et ne garde que les choix nets", async () => {
  await seedGame("a", "net", 5);
  await seedGame("a", "egal", 4);
  await seedGame("a", "reprise", 3, { previousSan: "Nxd5" });
  await seedGame("a", "bot", 2, { source: "local" });
  await seedGame("b", "autre", 6);
  expect(await listUncheckedGames("a")).toEqual(["net", "egal", "reprise"]);

  const broken = { analyse: vi.fn(async () => Promise.reject(new Error("panne"))), quit: vi.fn() };
  await expect(checkNewTrades("a", async () => broken)).rejects.toThrow("panne");
  expect(broken.quit).toHaveBeenCalledOnce();
  expect(await listUncheckedGames("a")).toHaveLength(3);

  const clear = engine(300, 0);
  expect(await checkNewTrades("a", async () => clear)).toBe(2);
  expect(clear.quit).toHaveBeenCalledOnce();
  // Deux recherches par position, aucune pour la simple reprise.
  expect(clear.analyse).toHaveBeenCalledTimes(4);
  expect(Object.keys((await readTradeBank("a")).positions)).toEqual(["net:24", "egal:24"]);
  expect(await listUncheckedGames("a")).toEqual([]);
  expect(await checkNewTrades("a", async () => Promise.reject(new Error("inutile")))).toBe(0);

  expect(await checkNewTrades("b", async () => engine(20, 0))).toBe(0);
  expect((await readTradeBank("b")).games).toEqual(["autre"]);
});

it("propose une série équilibrée, et n'enregistre que des réponses valables", async () => {
  // Que des échanges à faire : pas encore de série.
  expect(await drawTrades("a")).toEqual([]);
  await seedGame("a", "garder", 7);
  await checkNewTrades("a", async () => engine(-300, 0));
  const series = await drawTrades("a");
  expect(series.map(({ right }) => right).toSorted()).toEqual(["keep", "trade"]);
  expect(series.find(({ right }) => right === "keep")).toMatchObject({ id: "garder:24", color: "b", isOwn: false, previousUci: "d1d2", playedSan: "O-O", options: { trade: { uci: "f6d5", line: ["Nxd5", "exd5"] }, keep: { line: ["fxe4", "Bxf6"] } } });
  expect(await drawTrades("b")).toEqual([]);

  const answer = { gameId: "garder", ply: 24, score: 1, seconds: 12 };
  expect(await recordTradeAnswer("a", answer)).toBe(true);
  for (const bad of [{ gameId: "autre" }, { ply: 23 }, { score: 0.7 }, { seconds: Number.NaN }]) expect(await recordTradeAnswer("a", { ...answer, ...bad })).toBe(false);
  expect(await db.select().from(trainingEvents)).toMatchObject([{ userId: "a", kind: "trade", entityId: "garder:24", sourceGameId: "garder", score: 1, seconds: 12 }]);
});
