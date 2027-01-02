import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());
const engine = vi.hoisted(() => ({ evaluate: vi.fn(), newGame: vi.fn(async () => {}), quit: vi.fn() }));
const start = vi.hoisted(() => vi.fn());
vi.mock("@/server/engine/stockfish-process", () => ({ StockfishProcess: { start } }));
const startPuzzleAudit = vi.hoisted(() => vi.fn());
vi.mock("./audit-puzzles", () => ({ startPuzzleAudit }));
vi.mock("./check-trades", () => ({ startTradeCheck: () => {} }));
const platform = vi.hoisted(() => ({ fetchNewGamesSince: vi.fn() }));
vi.mock("./sync-platforms", () => ({ ...platform, INITIAL_SYNC_MAX_GAMES: 200, SYNC_MAX_GAMES: 50 }));

const { db } = await import("@/server/db");
const { seedUsers } = await import("@/test/test-db");
const { games, moves, platformLinks, userScope } = await import("@/server/db/user-scope");
const { listPendingGames } = await import("./pending-games");
const { runSync } = await import("./run-sync");

const pgn = (opponent: string, variant = "") =>
  `[White "Moi"]\n[Black "${opponent}"]\n[Result "1-0"]\n[UTCDate "2026.12.30"]\n[UTCTime "20:00:00"]\n${variant}\n1. e4 e5 2. Nf3 Nc6 1-0`;

describe("runSync", () => {
  const userId = "a";
  const s = () => userScope(userId);

  beforeEach(async () => {
    vi.clearAllMocks();
    start.mockResolvedValue(engine);
    await seedUsers(db, userId);
    db.delete(moves).where(s().owns(moves)).run();
    db.delete(games).where(s().owns(games)).run();
    db.delete(platformLinks).where(s().owns(platformLinks)).run();
    db.insert(platformLinks).values(s().own({ source: "chesscom" as const, username: "Moi", linkedAt: new Date(), lastSyncedAt: new Date(), lastImportedPlayedAt: null })).run();
  });

  it("montre les parties trouvées avant leur analyse, sans rien écrire en base", async () => {
    platform.fetchNewGamesSince.mockResolvedValue([
      { pgn: pgn("Zoé"), externalId: "2" },
      { pgn: pgn("Ali"), externalId: "1" },
    ]);
    const seen: { waiting: number; first: string | null | undefined; saved: number }[] = [];
    engine.evaluate.mockImplementation(async () => {
      const { waiting, games: shown } = listPendingGames(userId);
      seen.push({ waiting, first: shown[0]?.opponentName, saved: db.select().from(games).where(s().owns(games)).all().length });
      return { cp: 20, mate: null, bestMoveUci: null, pv: [], depth: 1, secondBest: null, lines: [] };
    });

    const summary = await runSync(userId);

    expect(summary?.totalGamesImported).toBe(2);
    expect(seen[0]).toEqual({ waiting: 2, first: "Zoé", saved: 0 });
    expect(seen.at(-1)).toEqual({ waiting: 1, first: "Ali", saved: 1 });
    expect(listPendingGames(userId).waiting).toBe(0);
    expect(db.select().from(moves).where(s().owns(moves)).all()).toHaveLength(8);
    // Rien ne continue à tourner une fois la synchro finie.
    expect(engine.quit).toHaveBeenCalledTimes(start.mock.calls.length);
  });

  it("ne réveille pas le moteur quand il n'y a rien à analyser", async () => {
    platform.fetchNewGamesSince.mockResolvedValue([{ pgn: pgn("Zoé", '[Variant "Chess960"]\n'), externalId: "3" }]);
    expect((await runSync(userId))?.totalGamesImported).toBe(0);
    expect(start).not.toHaveBeenCalled();
  });

  it("ne relance pas les contrôles à chaque vérification, mais toujours après une partie nouvelle", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 3_600_000 });
    try {
      platform.fetchNewGamesSince.mockResolvedValue([]);
      await runSync(userId);
      await runSync(userId);
      expect(startPuzzleAudit).toHaveBeenCalledTimes(1);

      engine.evaluate.mockResolvedValue({ cp: 20, mate: null, bestMoveUci: null, pv: [], depth: 1, secondBest: null, lines: [] });
      platform.fetchNewGamesSince.mockResolvedValue([{ pgn: pgn("Zoé"), externalId: "5" }]);
      await runSync(userId);
      expect(startPuzzleAudit).toHaveBeenCalledTimes(2);

      platform.fetchNewGamesSince.mockResolvedValue([]);
      vi.setSystemTime(Date.now() + 61_000);
      await runSync(userId);
      expect(startPuzzleAudit).toHaveBeenCalledTimes(3);
    } finally {
      vi.useRealTimers();
    }
  });

  it("vide la file quand l'analyse échoue", async () => {
    platform.fetchNewGamesSince.mockResolvedValue([{ pgn: pgn("Zoé"), externalId: "4" }]);
    start.mockRejectedValue(new Error("moteur en panne"));
    expect((await runSync(userId))?.results[0].error).toBe("moteur en panne");
    expect(listPendingGames(userId).waiting).toBe(0);
  });
});
