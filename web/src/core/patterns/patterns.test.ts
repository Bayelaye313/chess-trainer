import { describe, expect, it } from "vitest";
import { MOTIFS } from "../chess/types";
import { CURRICULUM_THEMES } from "../curriculum/catalog";
import { isReplacedCategory, patternForLichessTag, patternForMotif, redirectOfTheme } from "./bridge";
import { findPattern, PATTERNS } from "./catalog";
import { PATTERN_CONTENT } from "./content";
import { isDue, patternMemory, type PatternAttempt } from "./memory";
import { interleave, patternChoices, pickPuzzles, seriesTargets } from "./practice";
import type { StoredPuzzle } from "./types";

const day = (n: number) => new Date(2026, 0, n, 12);
const attempts = (n: number, scores: number[]): PatternAttempt[] => scores.map((score, i) => ({ patternId: "clouage", puzzleId: `${n}-${i}`, score, at: day(n) }));
const LEARN = attempts(1, [1, 0, 0, 1, 0]);

describe("mémoire des patterns", () => {
  it("reste à découvrir tant que cinq exercices ne sont pas faits", () => {
    expect(patternMemory(attempts(1, [1, 1, 1, 1]))).toEqual({ stage: 0, dueAt: null });
  });
  it("revient le lendemain de l'apprentissage, puis de plus en plus tard", () => {
    expect(patternMemory(LEARN)).toEqual({ stage: 1, dueAt: new Date(2026, 0, 2) });
    expect(patternMemory([...LEARN, ...attempts(2, [1, 1, 0.5])])).toEqual({ stage: 2, dueAt: new Date(2026, 0, 5) });
  });
  it("un rappel raté ramène au lendemain", () => {
    const all = [...LEARN, ...attempts(2, [1, 1, 1]), ...attempts(5, [0, 0, 1])];
    expect(patternMemory(all)).toEqual({ stage: 1, dueAt: new Date(2026, 0, 6) });
  });
  it("s'exercer en avance ou s'arrêter au premier exercice ne change rien", () => {
    const base = [...LEARN, ...attempts(2, [1, 1, 1])];
    expect(patternMemory([...base, ...attempts(3, [0, 0, 0])])).toEqual(patternMemory(base));
    expect(patternMemory([...base, ...attempts(5, [1])])).toEqual(patternMemory(base));
  });
  it("est dû à partir du jour dit", () => {
    const memory = patternMemory(LEARN);
    expect(isDue(memory, day(1))).toBe(false);
    expect(isDue(memory, new Date(2026, 0, 2))).toBe(true);
  });
});

const puzzle = (id: string, elo: number): StoredPuzzle => ({ id, elo, fen: "", uci: "", cle: 0, aussi: [] });

describe("choix des exercices", () => {
  const pool = Array.from({ length: 30 }, (_, i) => puzzle(`p${i}`, 600 + i * 60));
  it("monte du plus simple jusqu'un peu au-dessus du niveau, sans doublon", () => {
    const series = pickPuzzles(pool, seriesTargets(1500, 1), new Map());
    expect(new Set(series.map(({ id }) => id)).size).toBe(10);
    expect(series[0].elo).toBeLessThan(1100);
    expect(series.at(-1)!.elo).toBeGreaterThan(1600);
  });
  it("reprend d'abord les ratés, et évite les exercices réussis", () => {
    const first = pickPuzzles(pool, seriesTargets(1500, 1), new Map());
    const last = new Map(first.map(({ id }, i) => [id, i === 0 ? 0 : 1]));
    const again = pickPuzzles(pool, seriesTargets(1500, 1), last);
    expect(again).toHaveLength(10);
    expect(again.filter(({ id }) => last.has(id)).map(({ id }) => id)).toEqual([first[0].id]);
  });
  it("mélange les patterns", () => {
    expect(interleave([["a1", "a2"], ["b1", "b2"]])).toEqual(["a1", "b1", "b2", "a2"]);
    expect(interleave([])).toEqual([]);
  });
  it("ne propose jamais une réponse elle aussi présente dans la position", () => {
    for (const { id } of PATTERNS) {
      for (const item of PATTERN_CONTENT[id].puzzles.slice(0, 10)) {
        const choices = patternChoices(id, item);
        expect(new Set(choices).size).toBe(4);
        expect(choices).toContain(id);
        expect(choices.some((choice) => item.aussi.includes(choice))).toBe(false);
      }
    }
  });
});

describe("liens vers les cours", () => {
  it("chaque motif de l'analyse a son pattern", () => {
    for (const motif of MOTIFS) expect(patternForMotif(motif)).toBeTruthy();
  });
  it("départage les fourchettes par la pièce qui la donne", () => {
    expect(patternForLichessTag("fork", { fen: "4k3/8/8/3n1b2/8/4P3/8/4K3 w - - 0 1", line: ["e3e4", "e8e7"] })?.id).toBe("fourchette-pion");
    expect(patternForLichessTag("fork", { fen: "4k3/8/8/r7/8/8/8/3QK3 w - - 0 1", line: ["d1e2", "e8d7"] })?.id).toBe("fourchette-cavalier");
    expect(patternForLichessTag("fork", { fen: "4k3/8/8/8/7r/8/8/3QK3 w - - 0 1", line: ["d1a4", "e8e7"] })?.id).toBe("fourchette-dame");
  });
  it("les anciens thèmes retirés mènent quelque part, les autres restent", () => {
    expect(redirectOfTheme("tm-l-enfilade")).toBe("/apprendre?pattern=enfilade");
    for (const { id, category } of CURRICULUM_THEMES) {
      const target = redirectOfTheme(id);
      if (!isReplacedCategory(category)) expect(target).toBeNull();
      else expect(target === "/apprendre" || findPattern(target!.split("=")[1])).toBeTruthy();
    }
  });
});
