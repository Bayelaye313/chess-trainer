import { describe, expect, it } from "vitest";
import { bestChoice, drawThinkSession, THINK_SESSION_SIZE, type ThinkCandidate, type ThinkChoice } from "./think-or-play";

const CALM = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3";
const HANGING = "rnbqkb1r/pppppppp/5n2/4P3/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2";

describe("bestChoice", () => {
  /** Le joueur a les Noirs ; `loss` et `swing` en centipions, point de vue des Blancs. */
  const choice = (fen: string, { loss = 0, san = "Bc4", uci = "f1c4", bestUci = "g8f6", ply = 14, before = 0, start = 0 } = {}) =>
    bestChoice({ san, uci, cpBefore: before, mateBefore: null }, { ply, fenBefore: fen, bestUci, cpBefore: start, mateBefore: null, cpAfter: start + loss, mateAfter: null }, "b");

  it("ne garde que les exemples clairs", () => {
    expect(choice(CALM)).toBe("play");
    expect(choice(CALM, { loss: 300 })).toBeNull();
    expect(choice(HANGING, { loss: 300 })).toBe("think");
    expect(choice(HANGING)).toBeNull();
  });

  it("écarte la simple reprise, l'erreur adverse et la partie déjà jouée", () => {
    expect(choice(CALM, { san: "Bxc4", loss: 300 })).toBe("think");
    expect(choice(CALM, { san: "Bxc4", loss: 300, bestUci: "b5c4" })).toBeNull();
    expect(choice(CALM, { before: 200 })).toBeNull();
    expect(choice(CALM, { before: 900, start: 900 })).toBeNull();
    expect(choice(CALM, { ply: 10 })).toBeNull();
    expect(choice(CALM, { ply: 32 })).toBeNull();
  });
});

describe("drawThinkSession", () => {
  const many = (count: number, choice: ThinkChoice, thinkSeconds: number | null = 3) =>
    Array.from({ length: count }, (_, i): ThinkCandidate => ({ id: `${choice}${thinkSeconds}-${i}`, gameId: `${choice}${thinkSeconds}-${i}`, choice, thinkSeconds, timeControl: "300" }));
  const counts = (session: readonly ThinkCandidate[]) => [session.filter(({ choice }) => choice === "play").length, session.filter(({ choice }) => choice === "think").length];

  it("tire autant de positions calmes que tendues", () => {
    expect(counts(drawThinkSession([...many(20, "play"), ...many(20, "think")], new Map()))).toEqual([THINK_SESSION_SIZE / 2, THINK_SESSION_SIZE / 2]);
    expect(counts(drawThinkSession([...many(20, "play"), ...many(2, "think")], new Map()))).toEqual([2, 2]);
    expect(drawThinkSession(many(20, "play"), new Map())).toEqual([]);
  });

  it("préfère les positions calmes où le joueur avait perdu du temps, et garde les ratées pour après les nouvelles", () => {
    const long = many(5, "play", 25);
    const session = drawThinkSession([...many(20, "play"), ...long, ...many(6, "think")], new Map([["think3-0", { score: 0, at: 1 }]]));
    expect(session.filter(({ choice }) => choice === "play").map(({ id }) => id).toSorted()).toEqual(long.map(({ id }) => id));
    expect(session.some(({ id }) => id === "think3-0")).toBe(false);
  });
});
