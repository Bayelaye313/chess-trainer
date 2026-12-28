import { describe, expect, it, vi } from "vitest";
import type { EngineLine } from "@/core/puzzle/game-puzzle-audit";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { dailySets, games, moves, puzzlePurges, puzzles, reviews } = await import("@/server/db/schema");
const { auditNewPuzzles } = await import("./audit-puzzles");
const { ensureDailySet, extractPuzzlesFromGame } = await import("@/server/queries/spaced-repetition");
const { seedUsers } = await import("@/test/test-db");

const NOW = new Date("2026-12-28T10:00:00Z");
const MATE_FEN = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4";
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

async function seed(userId: string, id: string, fen: string, played: [string, string], best: [string, string]) {
  await db.insert(games).values({ id, userId, source: "chesscom", initialFen: fen, playerColor: "w", createdAt: NOW, playedAt: NOW } as never);
  await db.insert(moves).values({
    userId, gameId: id, ply: 1, side: "w", byPlayer: true, uci: played[0], san: played[1], fenBefore: fen,
    quality: "blunder", phase: "opening", bestUci: best[0], bestSan: best[1], bestPv: [best[0]],
  } as never);
  await extractPuzzlesFromGame(userId, id, NOW);
}

/** Mat unique dans MATE_FEN ; ailleurs, deux coups se valent. */
function fakeEngine() {
  const lines = (fen: string): EngineLine[] => {
    if (fen === MATE_FEN) return [{ kind: "mate", v: 1, pv: ["h5f7"] }, { kind: "cp", v: 50, pv: ["d2d3"] }];
    if (fen === START) return [{ kind: "cp", v: 30, pv: ["e2e4"] }, { kind: "cp", v: 28, pv: ["d2d4"] }];
    return [{ kind: "cp", v: 0, pv: ["f6h5"] }];
  };
  return { analyse: async (fen: string) => lines(fen), quit: vi.fn() };
}

describe("contrôle automatique des nouvelles cartes", () => {
  it("garde la bonne carte, retire la mauvaise pour toujours, et ne touche pas aux autres comptes", async () => {
    await seedUsers(db, "a", "b");
    await seed("a", "bonne", MATE_FEN, ["d2d3", "d3"], ["h5f7", "Qxf7#"]);
    await seed("a", "ambigue", START, ["g2g4", "g4"], ["e2e4", "e4"]);
    await seed("b", "autre", START, ["g2g4", "g4"], ["e2e4", "e4"]);
    // Rien n'est contrôlé : la séance attend.
    expect(await ensureDailySet("a", NOW)).toEqual([]);
    const all = await db.select().from(puzzles);
    const [good, bad] = ["bonne", "ambigue"].map((id) => all.find((p) => p.gameId === id)!.id);
    await db.insert(dailySets).values({ userId: "a", day: "2026-12-27", puzzleIds: [bad, good], createdAt: NOW });

    const engine = fakeEngine();
    expect(await auditNewPuzzles("a", async () => engine)).toEqual({ kept: 1, purged: 1, failed: 0 });
    expect(engine.quit).toHaveBeenCalledOnce();

    const left = await db.select().from(puzzles);
    expect(left.map((p) => p.gameId).sort()).toEqual(["autre", "bonne"]);
    const kept = left.find((p) => p.id === good)!;
    expect(kept.auditedAt).not.toBeNull();
    expect(kept.coachComment).toContain("Qxf7#");
    expect(await db.select().from(reviews)).toHaveLength(2);
    expect((await db.select().from(puzzlePurges)).map((p) => [p.gameId, p.reason, p.userId])).toEqual([["ambigue", "ambiguous", "a"]]);
    expect((await db.select().from(dailySets))[0].puzzleIds).toEqual([good]);

    expect((await extractPuzzlesFromGame("a", "ambigue", NOW)).created).toBe(0);
    expect(await ensureDailySet("a", NOW)).toEqual([good]);
    expect(await auditNewPuzzles("a", async () => Promise.reject(new Error("inutile")))).toEqual({ kept: 0, purged: 0, failed: 0 });
  });

  it("un moteur en panne ne supprime rien : la carte sera reprise", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await auditNewPuzzles("b", async () => Promise.reject(new Error("panne")))).toEqual({ kept: 0, purged: 0, failed: 1 });
    expect(await auditNewPuzzles("b", async () => fakeEngine())).toEqual({ kept: 0, purged: 1, failed: 0 });
    errors.mockRestore();
  });
});
