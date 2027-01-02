import { describe, expect, it } from "vitest";
import { isCheckDue, isListOutdated } from "./check-timing";

describe("isCheckDue", () => {
  it("regarde au retour sur l'onglet, mais pas deux fois de suite", () => {
    expect(isCheckDue({ sinceLastMs: 4_000, visible: true, justReturned: true, lastFailed: false })).toBe(true);
    expect(isCheckDue({ sinceLastMs: 1_000, visible: true, justReturned: true, lastFailed: false })).toBe(false);
  });

  it("regarde toutes les dix secondes à l'écran, chaque minute en arrière-plan", () => {
    const since = (sinceLastMs: number, visible: boolean) => isCheckDue({ sinceLastMs, visible, justReturned: false, lastFailed: false });
    expect(since(9_000, true)).toBe(false);
    expect(since(10_000, true)).toBe(true);
    expect(since(59_000, false)).toBe(false);
    expect(since(60_000, false)).toBe(true);
  });

  it("espace les essais après un échec, sauf si le joueur revient", () => {
    expect(isCheckDue({ sinceLastMs: 10_000, visible: true, justReturned: false, lastFailed: true })).toBe(false);
    expect(isCheckDue({ sinceLastMs: 60_000, visible: true, justReturned: false, lastFailed: true })).toBe(true);
    expect(isCheckDue({ sinceLastMs: 10_000, visible: true, justReturned: true, lastFailed: true })).toBe(true);
  });
});

describe("isListOutdated", () => {
  it("recharge à chaque partie finie, sauf pendant un gros import", () => {
    expect(isListOutdated(2, 1)).toBe(true);
    expect(isListOutdated(1, 0)).toBe(true);
    expect(isListOutdated(0, 2)).toBe(false);
    expect(isListOutdated(200, 199)).toBe(false);
  });
});
