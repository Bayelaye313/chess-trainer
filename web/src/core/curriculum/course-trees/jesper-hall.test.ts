import { describe, expect, it } from "vitest";
import { collectNodes, mainLine } from "@/core/chess/move-tree";
import { COURSE_TREES } from "../course-tree";

const IDS = [
  "jh-module-1-structures-de-pions-symetriques",
  "jh-module-2-jouer-contre-l-isolani",
  "jh-module-3-la-structure-carlsbad",
  "jh-module-4-la-structure-maroczy",
  "jh-module-5-le-herisson-hedgehog",
  "jh-module-6-la-chaine-de-pions-en-francais",
  "jh-module-7-structures-a-pions-doubles",
  "jh-module-8-le-roque-oppose-et-l-attaque-de-pions",
  "jh-module-9-la-minorite-d-attaque",
  "jh-module-10-le-sacrifice-positionnel-de-qualite",
  "jh-module-11-les-finales-de-tours-pratiques",
  "jh-module-12-les-finales-de-fous-de-couleurs-opposees",
  "jh-module-13-transition-milieu-de-partie-vers-finale",
  "jh-module-14-l-art-de-la-conversion",
  "jh-module-15-fou-contre-cavalier-mode-d-emploi",
  "jh-module-16-construire-un-plan-a-long-terme",
  "jh-module-17-calcul-et-intuition-positionnelle",
  "jh-module-18-evaluation-dynamique-contre-statique",
  "jh-module-19-les-cases-de-couleur-au-milieu-de-partie",
  "jh-module-20-le-roi-actif-en-finale",
  "jh-module-21-jouer-les-structures-fermees",
  "jh-module-22-affronter-le-fianchetto",
  "jh-module-23-le-controle-du-centre",
  "jh-module-24-le-zugzwang-positionnel",
  "jh-module-25-synthese-parties-commentees",
];

describe("modules de Jesper Hall", () => {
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
