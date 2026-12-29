import { describe, expect, it } from "vitest";
import { moveClock, readMoveTimes } from "./move-times";

const PGN = "1. e4 {[%clk 0:02:59.5]} 1... e5 {[%clk 0:03:01]} 2. Nf3 {[%clk 0:02:31.5]} 2... Nc6 {[%clk 0:02:53]} *";

describe("readMoveTimes", () => {
  it("déduit la réflexion de chaque camp, incrément compris", () => {
    expect(readMoveTimes(PGN, "180+2")).toEqual([
      { clockMs: 179_500, thinkSeconds: 2.5 },
      { clockMs: 181_000, thinkSeconds: 1 },
      { clockMs: 151_500, thinkSeconds: 30 },
      { clockMs: 173_000, thinkSeconds: 10 },
    ]);
  });

  it("laisse vide un coup sans temps et le suivant du même camp", () => {
    const pgn = "1. e4 {[%clk 0:04:58]} 1... e5 {[%clk 0:04:59]} 2. Nf3 2... Nc6 {[%clk 0:04:50]} 3. Bb5 {[%clk 0:04:40]} *";
    expect(readMoveTimes(pgn, "300").map((time) => time?.thinkSeconds ?? null)).toEqual([2, 1, null, 9, null]);
  });

  it("ne rend jamais de réflexion négative", () => {
    expect(readMoveTimes("1. e4 {[%clk 0:05:01]} *", "300")[0]?.thinkSeconds).toBe(0);
  });

  it("ignore les parties sans temps, par correspondance ou illisibles", () => {
    expect(readMoveTimes("1. e4 e5 *", "300")).toEqual([]);
    expect(readMoveTimes(PGN, "1/86400")).toEqual([]);
    expect(readMoveTimes(PGN, null)).toEqual([]);
    expect(readMoveTimes("1. e5 {[%clk 0:05:00]} *", "300")).toEqual([]);
  });
});

it("retrouve le temps affiché avant le coup", () => {
  expect(moveClock({ clockMs: 151_500, thinkSeconds: 30 }, "180+2")).toEqual({ beforeMs: 179_500, thinkSeconds: 30 });
  expect(moveClock({ clockMs: null, thinkSeconds: null }, "180+2")).toBeNull();
});
