import { Chess, DEFAULT_POSITION } from "chess.js";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { db } = await import("@/server/db");
const { sparringSessions } = await import("@/server/db/schema");
const { seedUsers } = await import("@/test/test-db");
const { createGame, finishGame } = await import("./play");
const { finishOpeningGame } = await import("./opening-report");

/** Une partie des Noirs perdue par abandon ; `opening` : Caro-Kann. */
async function play(userId: string, line: string, firstExitPly: number | null, hasOpening = true) {
  const { gameId } = await createGame(userId, {
    playerColor: "b",
    engineElo: 1500,
    initialFen: DEFAULT_POSITION,
    opponentName: "Club",
    timeControl: null,
    opening: hasOpening ? { openingId: "caro-kann", variationKey: "main_line", isReal: false } : undefined,
  });
  const board = new Chess();
  for (const san of line.split(" ").filter(Boolean)) board.move(san);
  await finishGame(userId, { gameId, finalFen: board.fen(), pgn: board.pgn(), outcome: { result: "1-0", termination: "resignation" } });
  return { gameId, report: await finishOpeningGame(userId, gameId, firstExitPly) };
}

describe("finishOpeningGame", () => {
  beforeAll(() => seedUsers(db, "a", "b"));

  it("dresse le bilan, et compare aux parties d'avant du même joueur", async () => {
    await play("b", "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5", null);
    const first = await play("a", "e4 c6 d4 d5 Nc3 h6", 5);
    expect(first.report).toMatchObject({ endedBy: "player", exitSan: "h6", expected: ["dxe4"], knownMoves: 2, previous: [], online: { games: 0, exits: 0 } });
    const second = await play("a", "e4 c6 d4 d5 Nc3 dxe4 Nxe4 a6", 7);
    expect(second.report).toMatchObject({ knownMoves: 3, previous: [2] });
    // Écart repris : la partie suit la théorie, le compte s'arrête au premier écart.
    const third = await play("a", "e4 c6 d4 d5 Nc3 dxe4", 3);
    expect(third.report).toMatchObject({ knownMoves: 1, hasTakenBack: true, previous: [3, 2] });
    expect((await play("a", "e4 c6 d4 d5", null)).report?.previous).toEqual([1, 3, 2]);
  });

  it("enregistre la fin de l'ouverture avec la partie", async () => {
    const { gameId } = await play("a", "e4 c6 d4 d5 Nc3 h6", null);
    const row = (await db.select().from(sparringSessions)).find(({ id }) => id === gameId);
    expect(row).toMatchObject({ userId: "a", openingId: "caro-kann", policy: "book", result: "loss", theoryExitPly: 5 });
    expect(row?.finishedAt).not.toBeNull();
  });

  it("ne dit rien d'une partie sans ouverture, sans coup du joueur, ou d'un autre joueur", async () => {
    expect((await play("a", "e4 c6", null, false)).report).toBeNull();
    expect((await play("a", "e4", null)).report).toBeNull();
    const { gameId } = await play("a", "e4 c6 d4 d5", null);
    expect(await finishOpeningGame("b", gameId, null)).toBeNull();
  });
});
