/** Les cours rédigés : tous construits, complets, et aucune note perdue. */
import { describe, expect, it } from "vitest";
import type { ChessMoveNode } from "../chess/move-tree";
import { PATTERNS } from "./catalog";
import { PATTERN_CONTENT } from "./content";
import { coursePuzzles, patternCourse } from "./course";
import { PATTERN_COURSES } from "./courses";

const mainLine = (root: ChessMoveNode): ChessMoveNode[] => {
  const line: ChessMoveNode[] = [];
  for (let node = root.children[0]; node; node = node.children[0]) line.push(node);
  return line;
};
const MIN_CHAPTERS = 9;
const MIN_WORDS = 500;

describe("cours des patterns", () => {
  it("un cours par pattern, sans intrus", () => {
    expect(Object.keys(PATTERN_COURSES).sort()).toEqual(PATTERNS.map(({ id }) => id).sort());
  });

  it.each(PATTERNS.map(({ id }) => id))("%s", (id) => {
    const { chapters } = patternCourse(id);
    const sources = PATTERN_COURSES[id];
    expect(chapters.length).toBeGreaterThanOrEqual(MIN_CHAPTERS);
    const kinds = new Set(sources.map(({ kind }) => kind));
    for (const kind of ["example", "trap", "defense", "recap"] as const) expect(kinds).toContain(kind);
    expect(sources.at(-1)!.kind).toBe("recap");

    const words = chapters.flatMap(({ root }) => [root, ...mainLine(root)]).flatMap(({ comment }) => comment?.split(/\s+/) ?? []);
    expect(words.length).toBeGreaterThanOrEqual(MIN_WORDS);

    chapters.forEach(({ root }, index) => {
      const source = sources[index];
      const line = mainLine(root);
      expect(line.length, source.title).toBeGreaterThan(0);
      if (source.kind === "trap" || source.kind === "defense") expect(root.children, source.title).toHaveLength(2);
      if (source.kind !== "example" && source.kind !== "game") return;
      for (const [key, note] of Object.entries(source.notes)) {
        const ply = source.kind === "example" ? Number(key) - 1 : (Number.parseInt(key) - 1) * 2 + (key.endsWith("b") ? 1 : 0);
        expect(line[ply]?.comment, `${source.title}, coup ${key}`).toContain(note);
      }
    });
  });

  it("il reste assez de positions neuves pour la série", () => {
    for (const { id } of PATTERNS) {
      const seen = coursePuzzles(id);
      expect(PATTERN_CONTENT[id].puzzles.filter((puzzle) => !seen.has(puzzle.id)).length, id).toBeGreaterThanOrEqual(35);
    }
  });
});
