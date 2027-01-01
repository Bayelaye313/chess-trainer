/** Chaque position du contenu est rejouée : à part, parce que c'est long. */
import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { PATTERNS } from "./catalog";
import { PATTERN_CONTENT } from "./content";
import { patternMoveIndex } from "./detect";
import { LICHESS_TAG } from "./lichess-tags";

const moveInput = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4) || undefined });

describe("contenu", () => {
  it.each(PATTERNS.map(({ id }) => id))("%s : positions jouables, uniques, et le pattern y est", (id) => {
    const { puzzles, champions } = PATTERN_CONTENT[id];
    expect(LICHESS_TAG[id]).toBeTruthy();
    expect(puzzles.length).toBeGreaterThanOrEqual(50);
    expect(new Set(puzzles.map((p) => p.id)).size).toBe(puzzles.length);
    for (const { fen, uci } of [...puzzles, ...champions]) {
      const [setup, ...line] = uci.split(" ");
      const board = new Chess(fen);
      board.move(moveInput(setup));
      const start = board.fen();
      expect(line.length % 2).toBe(1);
      // Vérifier le pattern rejoue déjà toute la suite (et le mat) ; sans vérification possible, on la rejoue ici.
      const index = patternMoveIndex(id, { fen: start, line });
      expect(index).not.toBe(-1);
      if (index === null) for (const move of line) board.move(moveInput(move));
    }
  });
});
