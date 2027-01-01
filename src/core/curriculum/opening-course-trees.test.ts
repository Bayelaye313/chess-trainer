import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { collectNodes } from "@/core/chess/move-tree";
import { OFF_REPERTOIRE_COURSE_IDS, OPENING_COURSE_IDS } from "./opening-course-ids";
import { OPENING_COURSE_TREES } from "./opening-course-trees";
import { OPENINGS } from "./openings";

const SQUARE = /^[a-h][1-8]$/;
const OPENING_IDS = new Set(OPENINGS.map((opening) => opening.id));
// Les figurines Unicode font planter l'affichage côté client : SAN en texte brut uniquement.
const FIGURINES = /[\u2654-\u265F]/;

describe("OPENING_COURSE_TREES", () => {
  it("la liste légère OPENING_COURSE_IDS (lien « Cours » de la fiche) coïncide avec le registre", () => {
    expect([...OPENING_COURSE_IDS].sort()).toEqual(Object.keys(OPENING_COURSE_TREES).sort());
  });

  it("les fautes se punissent avec le camp de la fiche, celui que le lecteur joue", () => {
    for (const [openingId, tree] of Object.entries(OPENING_COURSE_TREES)) {
      const side = OPENINGS.find((opening) => opening.id === openingId)!.side;
      const turns = tree.chapters.flatMap((chapter) => collectNodes(chapter.root).filter((node) => node.hints.length > 0).map((node) => node.fen.split(" ")[1]));
      if (turns.length > 0) expect(turns.filter((turn) => turn === side[0]).length, openingId).toBeGreaterThan(turns.length / 2);
    }
  });

  it("ne cible que des ouvertures qui existent dans OPENINGS", () => {
    for (const openingId of Object.keys(OPENING_COURSE_TREES)) {
      expect(OPENING_IDS.has(openingId), openingId).toBe(true);
    }
  });

  it("chaque chapitre part de la position initiale et contient les coups de l'ouverture (ligne principale ou variante)", () => {
    for (const [openingId, tree] of Object.entries(OPENING_COURSE_TREES)) {
      const expected = OPENINGS.find((opening) => opening.id === openingId)!.moves;
      for (const chapter of tree.chapters) {
        expect(chapter.root.fen, `${openingId} (${chapter.title})`).toBe(new Chess().fen());
        let node = chapter.root;
        for (const san of expected) {
          const next = node.children.find((child) => child.san === san);
          expect(next, `${openingId} (${chapter.title}) : ${san} introuvable`).toBeDefined();
          node = next!;
        }
      }
    }
  });

  it("chaque chapitre a un titre, une introduction et une explication sur chaque coup, variantes comprises", () => {
    for (const [openingId, tree] of Object.entries(OPENING_COURSE_TREES)) {
      for (const chapter of tree.chapters) {
        expect(chapter.title.trim().length, openingId).toBeGreaterThan(0);
        expect(chapter.root.comment, `${openingId} (${chapter.title}) : introduction`).toBeTruthy();
        for (const node of collectNodes(chapter.root)) {
          if (node.san === null) continue;
          expect(node.comment, `${openingId} (${chapter.title}) : ${node.san} sans explication`).toBeTruthy();
        }
      }
    }
  });

  it.each(["scotch-game", "caro-kann", "scotch-gambit", "italian-game", "sicilian-dragon"])("%s : chaque coup porte une évaluation pour la barre et chaque commentaire gèle le jeu ([%%txt])", (openingId) => {
    for (const chapter of OPENING_COURSE_TREES[openingId].chapters) {
      for (const node of collectNodes(chapter.root)) {
        if (node.san === null) continue;
        const where = `${chapter.title} : ${node.san} (${node.id})`;
        expect(node.evaluationScore !== null || node.evaluationMate !== null, where).toBe(true);
        expect(node.showEvalBar, where).toBe(true);
        expect(node.freeze, where).toBe(true);
      }
    }
  });

  it("Gambit Écossais : chaque faute noire signalée porte 3 indices progressifs, et ses cases d'indice existent", () => {
    let withHints = 0;
    for (const chapter of OPENING_COURSE_TREES["scotch-gambit"].chapters) {
      for (const node of collectNodes(chapter.root)) {
        if (node.hints.length === 0) continue;
        withHints++;
        expect(node.hints, `${chapter.title} : ${node.san}`).toHaveLength(3);
        expect(node.hintHighlights.length, `${chapter.title} : ${node.san}`).toBeGreaterThan(0);
        for (const highlight of node.hintHighlights) expect(highlight.square).toMatch(SQUARE);
      }
    }
    expect(withHints).toBeGreaterThanOrEqual(8);
  });

  it("aucune figurine Unicode dans les commentaires, flèches et surbrillances sur des cases réelles", () => {
    for (const [openingId, tree] of Object.entries(OPENING_COURSE_TREES)) {
      for (const chapter of tree.chapters) {
        expect(FIGURINES.test(chapter.title), `${openingId} titre`).toBe(false);
        for (const node of collectNodes(chapter.root)) {
          expect(FIGURINES.test(node.comment ?? ""), `${openingId} (${chapter.title}) nœud ${node.id}`).toBe(false);
          expect(() => new Chess(node.fen)).not.toThrow();
          for (const arrow of node.arrows) {
            expect(arrow.from, `${openingId} nœud ${node.id}`).toMatch(SQUARE);
            expect(arrow.to, `${openingId} nœud ${node.id}`).toMatch(SQUARE);
          }
          for (const highlight of node.highlights) {
            expect(highlight.square, `${openingId} nœud ${node.id}`).toMatch(SQUARE);
          }
        }
      }
    }
  });

  it("« Mon répertoire » (hors OFF_REPERTOIRE_COURSE_IDS) = Écossaise avec les Blancs, 1...e5 et 1...Nf6 avec les Noirs", () => {
    const repertoire = (side: "white" | "black") =>
      Object.keys(OPENING_COURSE_TREES)
        .filter((id) => !OFF_REPERTOIRE_COURSE_IDS.has(id) && OPENINGS.find((opening) => opening.id === id)!.side === side)
        .sort();
    expect(repertoire("white")).toEqual(["caro-kann-white", "french-white", "open-sicilian-white", "philidor-white", "pirc-modern-white", "scandinavian-white", "scotch-gambit", "scotch-game"]);
    expect(repertoire("black")).toEqual(["anti-english-black", "anti-london-black", "berlin-black", "bishops-center-black", "italian-game-black", "kings-gambit-vienna-black", "kings-indian", "queens-gambit-declined", "scotch-four-knights-black"]);
    // Cours écrits pour les Blancs, ouvertures que l'utilisateur ne joue qu'avec les Noirs : « Autres ouvertures ».
    for (const id of ["ruy-lopez", "italian-game"]) {
      expect(OFF_REPERTOIRE_COURSE_IDS.has(id), id).toBe(true);
      expect(OPENINGS.find((opening) => opening.id === id)!.side, id).toBe("white");
    }
  });
});
