import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { botMoveBudgetMs, createClock, findTimeControl, formatClock, pauseClock, punchClock, remainingMs, runClock, timeoutOutcome } from "./clock";

const control = findTimeControl("600+5")!;

describe("pendule", () => {
  it("ne retire du temps qu'au camp qui réfléchit", () => {
    const clock = runClock(createClock(control), "w", 1_000);
    expect(remainingMs(clock, "w", 4_000)).toBe(597_000);
    expect(remainingMs(clock, "b", 4_000)).toBe(600_000);
  });

  it("ajoute l'incrément après le coup, puis reste arrêtée pendant l'analyse", () => {
    const clock = punchClock(runClock(createClock(control), "w", 0), "w", 10_000);
    expect(clock.running).toBeNull();
    expect(remainingMs(clock, "w", 60_000)).toBe(595_000);
  });

  it("passe d'un camp à l'autre sans perdre de temps", () => {
    let clock = runClock(createClock(control), "w", 0);
    clock = runClock(clock, "b", 2_000);
    expect(remainingMs(clock, "w", 9_000)).toBe(598_000);
    expect(remainingMs(clock, "b", 9_000)).toBe(593_000);
  });

  it("s'arrête à zéro", () => {
    const clock = runClock(createClock(control), "b", 0);
    expect(remainingMs(clock, "b", 700_000)).toBe(0);
    expect(pauseClock(clock, 700_000).b).toBe(0);
  });

  it("le bot joue plus vite quand son temps baisse", () => {
    const clock = createClock(findTimeControl("300+0")!);
    expect(botMoveBudgetMs(clock, "b", 0)).toBe(15_000);
    expect(botMoveBudgetMs({ ...clock, b: 2_000 }, "b", 0)).toBe(100);
    expect(botMoveBudgetMs({ ...clock, b: 0 }, "b", 0)).toBe(50);
  });
});

describe("timeoutOutcome", () => {
  it("donne la partie à l'adversaire", () => {
    expect(timeoutOutcome(new Chess(), "w")).toEqual({ result: "0-1", termination: "timeout" });
    expect(timeoutOutcome(new Chess(), "b")).toEqual({ result: "1-0", termination: "timeout" });
  });

  it("annule la partie si l'adversaire n'a plus que son roi", () => {
    const chess = new Chess("7k/8/8/8/8/8/P7/K7 w - - 0 1");
    expect(timeoutOutcome(chess, "w").result).toBe("1/2-1/2");
    expect(timeoutOutcome(chess, "b").result).toBe("1-0");
  });
});

describe("formatClock / findTimeControl", () => {
  it("affiche les dixièmes en fin de temps seulement", () => {
    expect(formatClock(600_000)).toBe("10:00");
    expect(formatClock(65_900)).toBe("1:05");
    expect(formatClock(7_390)).toBe("0:07,3");
    expect(formatClock(0)).toBe("0:00,0");
  });

  it("ignore une cadence inconnue", () => {
    expect(findTimeControl("1+1")).toBeNull();
    expect(findTimeControl(null)).toBeNull();
  });
});
