import { describe, expect, it } from "vitest";
import { isCheckDue, isListOutdated } from "./check-timing";

describe("isCheckDue", () => {
  it("regarde au retour sur l'onglet, mais pas deux fois de suite", () => {
    expect(isCheckDue({ sinceLastMs: 20_000, visible: true, justReturned: true })).toBe(true);
    expect(isCheckDue({ sinceLastMs: 5_000, visible: true, justReturned: true })).toBe(false);
  });

  it("regarde chaque minute à l'écran, toutes les cinq minutes en arrière-plan", () => {
    expect(isCheckDue({ sinceLastMs: 59_000, visible: true, justReturned: false })).toBe(false);
    expect(isCheckDue({ sinceLastMs: 60_000, visible: true, justReturned: false })).toBe(true);
    expect(isCheckDue({ sinceLastMs: 60_000, visible: false, justReturned: false })).toBe(false);
    expect(isCheckDue({ sinceLastMs: 300_000, visible: false, justReturned: false })).toBe(true);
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
