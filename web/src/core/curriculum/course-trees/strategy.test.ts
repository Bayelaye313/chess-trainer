import { describe, expect, it } from "vitest";
import { collectNodes, mainLine } from "@/core/chess/move-tree";
import { COURSE_TREES } from "../course-tree";

const IDS = [
  "pm-cavalier-contre-fou-qui-domine",
  "pm-evaluer-un-echange-de-pieces",
  "pm-la-technique-de-simplification",
  "pm-le-complexe-de-cases-de-couleur",
  "pm-la-forteresse-defensive",
  "pm-la-superiorite-de-l-aile-dame",
];

describe("cours de stratégie", () => {
  for (const id of IDS) {
    it(`${id} : une introduction par chapitre, un commentaire par coup`, () => {
      for (const { title, root } of COURSE_TREES[id].chapters) {
        for (const node of collectNodes(root)) expect(node.comment, `${title} ${node.san}`).toBeTruthy();
      }
    });

    it(`${id} : une position par chapitre, menée jusqu'au bout, puis « À retenir »`, () => {
      const { chapters } = COURSE_TREES[id];
      expect(chapters.length).toBeGreaterThanOrEqual(7);
      expect(chapters.at(-1)!.title).toBe("À retenir");
      expect(new Set(chapters.map(({ root }) => root.fen)).size).toBe(chapters.length);
      for (const { title, root } of chapters) expect(mainLine(root).length, title).toBeGreaterThanOrEqual(3);
    });
  }
});
