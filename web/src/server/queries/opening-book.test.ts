import { Chess } from "chess.js";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/db", async () => (await import("@/test/test-db")).createTestDb());

const { OPENINGS } = await import("@/core/curriculum/openings");
const { BookOpponentPolicy } = await import("@/core/engine/opponent-policy");
const { locateInOpening } = await import("@/core/engine/opening-replies");
const { getOpeningBook } = await import("./opening-book");

describe("getOpeningBook", () => {
  it.each(OPENINGS.map(({ id, moves }) => [id, moves] as const))("%s : le bot joue l'ouverture, puis seulement ses variantes", (id, moves) => {
    const book = getOpeningBook(id, null)!;
    const policy = new BookOpponentPolicy({ temperature: 0.35, deviationRate: 1 });
    for (let game = 0; game < 5; game += 1) {
      const board = new Chess();
      const played: string[] = [];
      for (;;) {
        const uci = policy.choose(locateInOpening(book, played).replies);
        if (!uci) break;
        board.move(uci);
        played.push(uci);
        expect(locateInOpening(book, played).where).not.toBe("out");
      }
      expect(board.history().slice(0, moves.length)).toEqual(moves);
      expect(played.length).toBeGreaterThan(moves.length);
    }
  });

  it("suit une ligne précise, et refuse une ligne inconnue", () => {
    expect(getOpeningBook("caro-kann", "main_line")?.line.length).toBeGreaterThan(15);
    expect(getOpeningBook("caro-kann", "X99|Inconnue")).toBeNull();
    expect(getOpeningBook("inconnue", null)).toBeNull();
  });
});
