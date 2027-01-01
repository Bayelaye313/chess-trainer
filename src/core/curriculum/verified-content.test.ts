import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildAcademyPuzzleFromJsonEntry, type AcademyJsonEntry } from "./academy-parser";
import { CURRICULUM_THEMES } from "./catalog";

/** Exercices vérifiés installés par `npm run setup` (voir `scripts/academy-mining/README.md`). */
const DIR = join(process.cwd(), "scripts/academy-content");
const files = readdirSync(DIR).filter((name) => name.endsWith(".json"));

describe.each(files)("%s", (file) => {
  const entries = JSON.parse(readFileSync(join(DIR, file), "utf8")) as (AcademyJsonEntry & { themeId: string; fen: string; moves: string[] })[];

  it("ne contient que des exercices jouables, rattachés à un thème, d'au moins deux coups", () => {
    const ids = new Set(CURRICULUM_THEMES.map((theme) => theme.id));
    const broken = entries.filter((entry, i) => !ids.has(entry.themeId) || entry.moves.length < 3 || buildAcademyPuzzleFromJsonEntry(entry, { idPrefix: `${i}` })?.themeId !== entry.themeId);
    expect(broken).toEqual([]);
  }, 30_000);

  it("ne sert jamais deux fois la même position", () => {
    const positions = entries.map((entry) => entry.fen.split(" ").slice(0, 4).join(" "));
    expect(positions.length - new Set(positions).size).toBe(0);
  });

  it("donne au moins huit exercices à chaque thème qu'il remplace", () => {
    const counts = new Map<string, number>();
    for (const { themeId } of entries) counts.set(themeId, (counts.get(themeId) ?? 0) + 1);
    expect([...counts].filter(([, count]) => count < 8)).toEqual([]);
  });
});
