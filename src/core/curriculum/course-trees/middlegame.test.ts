import { describe, expect, it } from "vitest";
import { collectNodes, mainLine } from "@/core/chess/move-tree";
import { CASES_CLAIRES_ET_SOMBRES } from "./mg-cases-claires-et-cases-sombres";
import { LES_CAVALIERS } from "./mg-les-cavaliers";
import { LES_FOUS } from "./mg-les-fous";
import { PIONS_PAS_DES_PERSONNES } from "./mg-les-pions-ne-sont-pas-des-personnes";
import { LES_TOURS } from "./mg-les-tours";
import { PARLE_A_TES_PIECES } from "./mg-parle-a-tes-pieces";
import { SACRIFIER_LA_QUALITE } from "./mg-toujours-sacrifier-la-qualite";

const courses = {
  LES_CAVALIERS,
  LES_FOUS,
  LES_TOURS,
  SACRIFIER_LA_QUALITE,
  CASES_CLAIRES_ET_SOMBRES,
  PARLE_A_TES_PIECES,
  PIONS_PAS_DES_PERSONNES,
};

describe("cours de milieu de partie", () => {
  for (const [name, { chapters }] of Object.entries(courses)) {
    it(`${name} : une introduction par chapitre, un commentaire par coup`, () => {
      for (const { title, root } of chapters) {
        for (const node of collectNodes(root)) expect(node.comment, `${title} ${node.san}`).toBeTruthy();
      }
    });

    it(`${name} : des positions distinctes, menées au-delà du premier coup, puis « À retenir »`, () => {
      expect(chapters.length).toBeGreaterThanOrEqual(9);
      expect(chapters.at(-1)!.title).toBe("À retenir");
      expect(new Set(chapters.map(({ root }) => root.fen)).size).toBe(chapters.length);
      for (const { title, root } of chapters) expect(mainLine(root).length, title).toBeGreaterThanOrEqual(3);
    });
  }
});
