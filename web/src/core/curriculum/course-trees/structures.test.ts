import { describe, expect, it } from "vitest";
import { collectNodes, mainLine } from "@/core/chess/move-tree";
import { COURSE_TREES } from "../course-tree";

const courses = Object.entries(COURSE_TREES).filter(([id]) => /^p[sw]-/.test(id));

describe("cours de structures de pions", () => {
  it("couvrent les neuf structures et le pion arriéré", () => {
    expect(courses).toHaveLength(10);
  });

  for (const [id, { chapters }] of courses) {
    it(`${id} : une introduction par chapitre, un commentaire par coup`, () => {
      for (const { title, root } of chapters) {
        for (const node of collectNodes(root)) expect(node.comment, `${title} ${node.san}`).toBeTruthy();
      }
    });

    it(`${id} : une position par chapitre, menée jusqu'au bout, puis « À retenir »`, () => {
      expect(chapters.length).toBeGreaterThanOrEqual(6);
      expect(chapters.at(-1)!.title).toBe("À retenir");
      expect(new Set(chapters.map(({ root }) => root.fen)).size).toBe(chapters.length);
      for (const { title, root } of chapters) expect(mainLine(root).length, title).toBeGreaterThanOrEqual(3);
    });
  }
});
