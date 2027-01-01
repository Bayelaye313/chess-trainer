import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { uciOf } from "@/core/analysis/evaluate-move";
import { chooseOpponentReply, readOpponentHabits, type RealGame } from "./opponent-habits";

/** Italienne jouée par le joueur avec les Blancs ; les Noirs répondent. */
const IDENTITY = "e4 e5 Nf3 Nc6 Bc4";
const play = (line: string) => {
  const board = new Chess();
  const moves = line.split(" ").map((san) => {
    const fenBefore = board.fen();
    const byPlayer = board.turn() === "w";
    return { uci: uciOf(board.move(san)), fenBefore, byPlayer };
  });
  return { fen: board.fen(), ucis: moves.map(({ uci }) => uci), game: { moves } satisfies RealGame };
};
const book = { line: play(IDENTITY).ucis, variations: [`${IDENTITY} Bc5 c3 Nf6 d3`, `${IDENTITY} Nf6 d3 Be7`].map((line) => play(line).ucis) };
const games = (...lines: string[]) => lines.map((line) => play(line).game);
const habitsOf = (...lines: string[]) => readOpponentHabits(book, play(IDENTITY).fen, games(...lines));
const bot = (habits: ReturnType<typeof habitsOf>, line: string, rolls: number[], isPreciseLine = false) => {
  const { fen, ucis } = play(line);
  return chooseOpponentReply({ book, habits, isPreciseLine }, fen, ucis, { next: () => rolls.shift() ?? 0 });
};

describe("readOpponentHabits", () => {
  it("compte les réponses adverses des parties passées par l'ouverture", () => {
    const habits = habitsOf(`${IDENTITY} Bc5 c3`, `${IDENTITY} Bc5 O-O`, `${IDENTITY} h6 d4`, "d4 d5");
    expect(habits.gameCount).toBe(3);
    expect(Object.values(habits.replies)).toEqual([[{ uci: "f8c5", games: 2 }, { uci: "h7h6", games: 1 }]]);
  });

  it("ignore une position vue moins de trois fois", () => {
    expect(habitsOf(`${IDENTITY} Bc5 c3`, `${IDENTITY} h6 d4`).replies).toEqual({});
  });

  it("reconnaît l'ouverture atteinte dans un autre ordre", () => {
    expect(habitsOf("e4 e5 Bc4 Nc6 Nf3 Bc5").gameCount).toBe(1);
  });

  it("part de la fréquence habituelle, puis suit les parties du joueur", () => {
    const none = habitsOf().departureRate;
    expect(none).toBeGreaterThan(0);
    expect(habitsOf(...Array<string>(30).fill(`${IDENTITY} h6 d4`)).departureRate).toBeGreaterThan(none);
    expect(habitsOf(...Array<string>(30).fill(`${IDENTITY} Bc5 c3 Nf6`)).departureRate).toBeLessThan(none);
  });

  it("ne compte pas comme une sortie de l'adversaire ce qui suit celle du joueur", () => {
    const habits = habitsOf(...Array<string>(30).fill(`${IDENTITY} Bc5 a3 h6`), `${IDENTITY} h6 a3`);
    expect(habits.departureRate).toBeLessThan(habitsOf().departureRate);
    expect(habits.playerExits).toBe(30);
  });
});

describe("chooseOpponentReply", () => {
  const seen = habitsOf(...Array<string>(3).fill(`${IDENTITY} h6`), `${IDENTITY} Bc5`);

  it("joue les réponses des parties, selon leur fréquence", () => {
    expect(bot(seen, IDENTITY, [0.5])).toEqual({ uci: "h7h6", avoid: null });
    expect(bot(seen, IDENTITY, [0.9])).toEqual({ uci: "f8c5", avoid: null });
  });

  it("met d'abord l'ouverture en place, sans jamais en sortir avant", () => {
    for (const roll of [0, 0.99]) expect(bot(seen, "e4", [roll, roll, roll])).toEqual({ uci: "e7e5", avoid: null });
  });

  it("suit la théorie ailleurs, et la quitte parfois en évitant ses coups", () => {
    const empty = habitsOf();
    expect(bot(empty, IDENTITY, [0.9, 0.99])?.avoid).toBeNull();
    expect(bot(empty, IDENTITY, [0.9, 0])?.avoid).toEqual(["f8c5", "g8f6"]);
  });

  it("préfère la variante choisie aux réponses des parties", () => {
    expect(bot(seen, IDENTITY, [0.9, 0.99], true)?.uci).not.toBe("h7h6");
  });

  it("n'a plus rien à proposer hors de l'ouverture", () => {
    expect(bot(seen, `${IDENTITY} Bc5 a3`, [])).toBeNull();
  });
});
