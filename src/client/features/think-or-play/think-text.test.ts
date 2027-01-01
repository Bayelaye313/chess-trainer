import { expect, it } from "vitest";
import { readPosition } from "@/core/training/calm-position";
import { whatToSee } from "./think-text";

const see = (fen: string, san: string) => whatToSee(readPosition(fen, san), san);

it("nomme ce qu'il fallait voir", () => {
  expect(see("r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3", "Bc4")).toEqual([]);
  expect(see("rnbqkb1r/pppppppp/5n2/4P3/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2", "e5")).toEqual(["Pièce en prise : ton cavalier en f6."]);
  expect(see("rnbqkbnr/ppp2ppp/8/3pp3/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3", "exd5")).toEqual(["Il vient de prendre : exd5.", expect.stringMatching(/^Pièces en prise : ton pion en \w\d, .*son pion en \w\d\.$/)]);
  expect(see("rnbqkbnr/ppp2ppp/3p4/1B2p3/4P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 3", "Bb5+")[0]).toBe("Tu es en échec.");
});
