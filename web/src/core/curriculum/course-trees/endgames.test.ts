import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { collectNodes, mainLine } from "@/core/chess/move-tree";
import { FACE_AU_ROI_SEUL } from "./eg-face-au-roi-seul";
import { FINALES_DE_PIONS } from "./eg-finales-de-pions";
import { MATS_DE_FORCE_ECRASANTE } from "./eg-mats-de-force-ecrasante";

/** Nulles tenues sans pat : la ligne s'arrête quand la méthode est démontrée. */
const HELD_DRAWS = new Set(["Un pion passé protégé : défendre", "La règle du carré : le roi arrive"]);
const courses = { MATS_DE_FORCE_ECRASANTE, FACE_AU_ROI_SEUL, FINALES_DE_PIONS };

describe("cours de finales", () => {
  for (const [name, { chapters }] of Object.entries(courses)) {
    it(`${name} : chaque ligne va jusqu'au bout`, () => {
      for (const { title, root } of chapters) {
        const last = mainLine(root).at(-1)!;
        const board = new Chess(last.fen);
        const over = board.isCheckmate() || board.isStalemate() || /=Q/.test(last.san ?? "");
        expect(over || HELD_DRAWS.has(title) || title === "À retenir", title).toBe(true);
      }
    });

    it(`${name} : une introduction par chapitre, un commentaire par coup`, () => {
      for (const { title, root } of chapters) {
        for (const node of collectNodes(root)) expect(node.comment, `${title} ${node.san}`).toBeTruthy();
      }
    });
  }
});
