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

/** Premier lot de cours : des chapitres peuvent n'avoir qu'une explication, seul le dernier est un test. */
const WITH_FINAL_TEST = [
  "pm-activite-des-pieces-contre-materiel",
  "pm-doubler-les-pions-adverses",
  "pm-l-avant-poste-du-cavalier",
  "pm-l-avantage-d-espace",
  "pm-la-case-faible-dans-le-camp-adverse",
  "pm-la-centralisation-des-pieces",
  "pm-la-chaine-de-pions",
  "pm-la-colonne-ouverte",
  "pm-la-colonne-semi-ouverte",
  "pm-la-paire-de-fous",
  "pm-la-restriction-des-pieces-adverses",
  "pm-la-securite-du-roi-en-milieu-de-partie",
  "pm-la-surprotection-nimzowitsch",
  "pm-la-tour-a-la-7e-rangee",
  "pm-le-blocus-du-pion-passe",
  "pm-le-complexe-de-cases-faibles",
  "pm-le-fou-contre-trois-pions",
  "pm-le-mauvais-fou",
  "pm-le-pion-isole-de-la-dame",
  "pm-le-pion-passe-protege",
  "pm-les-coups-de-rupture",
  "pm-les-pions-pendants",
  "pm-prophylaxie-anticiper-le-plan-adverse",
  "pm-transformer-un-avantage",
];

describe("« À retenir » du premier lot", () => {
  it.each(WITH_FINAL_TEST)("%s : finit par un test sur une position nouvelle, commentée à chaque coup", (id) => {
    const { chapters } = COURSE_TREES[id];
    const { title, root } = chapters.at(-1)!;
    expect(title).toBe("À retenir");
    expect(root.comment).toContain("Dernier test");
    expect(chapters.slice(0, -1).map((chapter) => chapter.root.fen)).not.toContain(root.fen);
    expect(mainLine(root).length).toBeGreaterThanOrEqual(3);
    for (const node of collectNodes(root)) expect(node.comment, `coup ${node.san}`).toBeTruthy();
  });
});
