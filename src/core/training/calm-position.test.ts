import { describe, expect, it } from "vitest";
import { computeThinkingTime, readSignal, THINKING_MIN_GAMES, type TimedMove } from "./calm-position";

const CALM = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3";
const HANGING = "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";

describe("readSignal", () => {
  it("reconnaît une position calme", () => {
    expect(readSignal(CALM, "Bc4")).toBe("calm");
    // Un cavalier attaqué par un fou mais défendu : rien d'urgent.
    expect(readSignal("r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3", "Bb5")).toBe("calm");
  });

  it("voit l'échec, la prise et la pièce en prise", () => {
    expect(readSignal("rnbqkbnr/ppp2ppp/3p4/1B2p3/4P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 3", "Bb5+")).toBe("check");
    expect(readSignal(CALM, "Bxc4")).toBe("capture");
    // Le pion e4 est attaqué sans défenseur, d5 est défendu.
    expect(readSignal(HANGING, "d5")).toBe("mine_hanging");
    // Un pion défendu attaque un cavalier défendu : la pièce vaut plus que l'attaquant.
    expect(readSignal("rnbqkb1r/pppppppp/5n2/4P3/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2", "e5")).toBe("mine_hanging");
    expect(readSignal("rnbqkb1r/pppppppp/5n2/4P3/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", "a6")).toBe("theirs_hanging");
    expect(readSignal("rnbqkbnr/ppp2ppp/8/3pp3/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3", "e5")).toBe("both_hanging");
  });
});

const AT = new Date("2026-12-01T12:00:00Z");
/** Le joueur a les Blancs ; `think` : secondes au 10e coup, `fen` : position de ce coup. */
function game(think: number, { fen = CALM, opponent = 2, cpAfter = 0, timeControl = "300" } = {}) {
  const moves = Array.from({ length: 30 }, (_, i): TimedMove => ({
    ply: i + 1, side: i % 2 ? "b" : "w", byPlayer: i % 2 === 0, san: "a3", fenBefore: i === 18 ? fen : CALM, thinkSeconds: i === 18 ? think : i === 19 ? opponent : 6, cpBefore: 0, mateBefore: null, cpAfter: i === 18 ? cpAfter : 0, mateAfter: null,
  }));
  return { playedAt: AT, timeControl, moves };
}
const many = (count: number, make: (index: number) => ReturnType<typeof game>) => Array.from({ length: count }, (_, i) => make(i));

describe("computeThinkingTime", () => {
  it("sépare le calme du tendu, contre les adversaires des mêmes parties", () => {
    const result = computeThinkingTime([...many(20, (i) => game(40 + (i % 2))), ...many(20, () => game(30, { fen: HANGING, opponent: 12 })), ...many(3, () => game(200, { timeControl: "600" }))], null)!;
    expect(result).toMatchObject({ timeControl: "300", games: 40, longSeconds: 10, quickSeconds: 5, isSlowerWhenCalm: true, progress: null });
    expect(result.calm).toEqual({ player: { count: 0.5, seconds: 20.25 }, opponent: { count: 0.5, seconds: 6 } });
    expect(result.tense).toEqual({ player: { count: 0.5, seconds: 15 }, opponent: { count: 0, seconds: 0 } });
  });

  it("n'accuse pas le joueur quand l'écart tient au hasard", () => {
    expect(computeThinkingTime(many(30, (i) => (i === 0 ? game(60) : game(6))), null)!.isSlowerWhenCalm).toBe(false);
    expect(computeThinkingTime(many(30, () => game(20, { opponent: 20 })), null)!.isSlowerWhenCalm).toBe(false);
  });

  it("compte les fautes du joueur seul, rapides et longues", () => {
    const result = computeThinkingTime([...many(10, () => game(3)), ...many(10, () => game(3, { cpAfter: -400 })), ...many(10, () => game(20, { cpAfter: -400 }))], null)!;
    expect(result.calmFaults).toEqual({ quick: { bad: 10, total: 20 }, long: { bad: 10, total: 10 } });
  });

  it("se tait sans assez de parties avec une pendule", () => {
    expect(computeThinkingTime(many(THINKING_MIN_GAMES - 1, () => game(20)), null)).toBeNull();
    expect(computeThinkingTime(many(30, () => ({ ...game(20), timeControl: null! })), null)).toBeNull();
  });

  describe("progrès depuis le premier exercice", () => {
    const since = new Date("2026-12-10T12:00:00Z");
    const late = new Date("2026-12-20T12:00:00Z");
    const progress = (count: number, make: Parameters<typeof many>[1]) =>
      computeThinkingTime([...many(40, (i) => game(20 + (i % 2) * 10)), ...many(count, (i) => ({ ...make(i), playedAt: late }))], since)!.progress!;

    it("donne le point de départ, puis compare des groupes égaux", () => {
      expect(progress(19, () => game(6))).toMatchObject({ gamesSince: 19, gamesPerGroup: 0, calm: { before: 25, after: null, verdict: null }, faults: { before: { bad: 0, total: 400 }, after: null, verdict: null } });
      expect(progress(30, () => game(6))).toMatchObject({ gamesSince: 30, gamesPerGroup: 30, calm: { before: 25, after: 0, verdict: "better" }, tense: { before: 0, after: 0, verdict: "unclear" }, faults: { verdict: "rare" } });
      expect(progress(30, (i) => game(20 + (i % 2) * 10)).calm.verdict).toBe("unclear");
      expect(progress(30, (i) => game(40 + (i % 2) * 10)).calm.verdict).toBe("worse");
    });

    it("voit les fautes qui paient le temps gagné", () => {
      expect(progress(30, () => game(6, { cpAfter: -400 }))).toMatchObject({ calm: { verdict: "better" }, faults: { before: { bad: 0, total: 300 }, after: { bad: 30, total: 300 }, verdict: "worse" } });
    });

    it("fonctionne sans aucune partie d'avant", () => {
      expect(computeThinkingTime(many(30, () => ({ ...game(20), playedAt: late })), since)!.progress).toMatchObject({ gamesSince: 30, gamesPerGroup: 0, calm: { before: null, after: null } });
    });
  });
});
