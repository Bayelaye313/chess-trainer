import { describe, expect, it } from "vitest";
import { getCoachBrief } from "./coach-briefs";
import { describeWeaknesses, narrateMove } from "./coach-narration";
import { DETECTED_CONCEPTS, showsConcept } from "./concept-detectors";
import { METAPHOR_LIBRARY } from "./metaphors";

describe("fiches du coach", () => {
  it("chaque concept a sa fiche et son détecteur", () => {
    const ids = METAPHOR_LIBRARY.map(({ id }) => id);
    expect([...DETECTED_CONCEPTS].sort()).toEqual([...ids].sort());
    for (const id of ids) {
      const { titre, idee, question, reflexe } = getCoachBrief(id);
      expect(question.endsWith("?"), id).toBe(true);
      // Une bulle, pas un cours : au-delà, le coach ennuie.
      for (const text of [titre, idee, question, reflexe]) expect(text.length, `${id} : ${text}`).toBeLessThanOrEqual(115);
    }
    expect(() => getCoachBrief("inconnu")).toThrow("Fiche du coach manquante");
  });
});

describe("le concept est-il dans la position ?", () => {
  const OPEN_FILE = "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1";

  it("mat du couloir", () => {
    expect(showsConcept("crypte", { fen: OPEN_FILE, line: ["a1a8"] })).toBe(true);
    expect(showsConcept("chambre-close", { fen: OPEN_FILE, line: ["a1a8"] })).toBe(true);
    expect(showsConcept("carrefour", { fen: OPEN_FILE, line: ["a1a8"] })).toBe(false);
  });

  it("colonne ouverte ou semi-ouverte", () => {
    expect(showsConcept("nef", { fen: OPEN_FILE, line: ["a1d1"] })).toBe(true);
    const halfOpen = "6k1/3p1ppp/8/8/8/8/5PPP/R5K1 w - - 0 1";
    expect(showsConcept("nef", { fen: halfOpen, line: ["a1d1"] })).toBe(false);
    expect(showsConcept("bas-cote", { fen: halfOpen, line: ["a1d1"] })).toBe(true);
  });

  it("fourchette de cavalier", () => {
    expect(showsConcept("carrefour", { fen: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", line: ["d5c7"] })).toBe(true);
  });

  it("vérifier avant de jouer : seulement si le coup joué laisse une pièce en prise", () => {
    const base = { fen: "4k3/8/8/2p5/8/4N3/8/4K3 w - - 0 1", line: ["e3d5"], win: { before: 80, after: 50 } };
    expect(showsConcept("sablier", { ...base, played: "e1f2" })).toBe(false);
  });

  it("ligne illisible ou concept inconnu : non", () => {
    expect(showsConcept("nef", { fen: OPEN_FILE, line: ["a1b7"] })).toBe(false);
    expect(showsConcept("nef", { fen: OPEN_FILE, line: [] })).toBe(false);
    expect(showsConcept("nef", { fen: "n'importe quoi", line: ["a1a8"] })).toBe(false);
    expect(showsConcept("inconnu", { fen: OPEN_FILE, line: ["a1a8"] })).toBe(false);
  });
});

describe("voix du coach", () => {
  it("dit qui bouge, ce qui est pris et ce qui est attaqué", () => {
    expect(narrateMove("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "a1a8", true)).toBe("Ta tour va en a8 : échec et mat.");
    expect(narrateMove("r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", "d5c7", true)).toBe("Ton cavalier va en c7 : échec, avec une attaque sur la tour en a8.");
    expect(narrateMove("4k3/8/8/8/8/2n5/1P6/4K3 w - - 0 1", "b2c3", false)).toBe("Le pion adverse prend le cavalier en c3.");
    expect(narrateMove("4k3/P7/8/8/8/8/8/4K3 w - - 0 1", "a7a8q", true)).toBe("Ton pion va en a8 et devient une dame : échec.");
    expect(narrateMove("4k3/8/8/8/8/8/8/4K2R w K - 0 1", "e1g1", true)).toBe("Tu roques.");
  });

  it("décrit les faiblesses avec le bon genre", () => {
    const fen = "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1";
    expect(describeWeaknesses(fen, [{ case: "a8", type: "non_defendue" }, { case: "e8", type: "roi_expose" }])).toBe("Regarde : personne ne protège la tour en a8 et le roi en e8 peut recevoir un échec.");
    expect(describeWeaknesses(fen, [{ case: "a8", type: "piece_clouee" }])).toBe("Regarde : la tour en a8 est clouée.");
    expect(describeWeaknesses(fen, [])).toBe("Ici, aucune cible évidente : il faut créer une menace.");
  });
});
