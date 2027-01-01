import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { attacksFrom, hasHangingPiece, isPinned } from "./attacks";
import { classifyMove } from "./classify";
import { categorizeDeck } from "./decks";
import { gamePhase, phaseMaterial } from "./phase";
import { isBrilliantSacrifice, isFreeCapture, isSacrifice, sacrificedPiece } from "./sacrifice";

describe("attacksFrom", () => {
  it("donne les diagonales d'un pion, jamais sa poussée", () => {
    const board = new Chess("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1");
    expect(attacksFrom(board, "e2").sort()).toEqual(["d3", "f3"]);
  });

  it("arrête le rayon d'une tour sur la première pièce, incluse", () => {
    // Tour a1, pion blanc a4 : la tour contrôle a2, a3 et a4 (défense), pas au-delà.
    const board = new Chess("4k3/8/8/8/P7/8/8/R3K3 w - - 0 1");
    const attacked = attacksFrom(board, "a1");
    expect(attacked).toContain("a4");
    expect(attacked).not.toContain("a5");
  });

  it("donne les huit sauts d'un cavalier au centre", () => {
    const board = new Chess("4k3/8/8/8/3N4/8/8/4K3 w - - 0 1");
    expect(attacksFrom(board, "d4")).toHaveLength(8);
  });
});

describe("isPinned", () => {
  it("détecte un cavalier cloué contre son roi", () => {
    // Cavalier noir d7 entre son roi d8 et la tour blanche d1.
    const board = new Chess("3k4/3n4/8/8/8/8/8/3RK3 b - - 0 1");
    expect(isPinned(board, "b", "d7")).toBe(true);
  });

  it("ne cloue pas si une pièce s'interpose", () => {
    const board = new Chess("3k4/3n4/8/3p4/8/8/8/3RK3 b - - 0 1");
    expect(isPinned(board, "b", "d7")).toBe(false);
  });

  it("ne cloue pas contre une pièce qui n'attaque pas dans cette direction", () => {
    // Un fou blanc en d1 n'attaque pas la colonne d.
    const board = new Chess("3k4/3n4/8/8/8/8/8/3BK3 b - - 0 1");
    expect(isPinned(board, "b", "d7")).toBe(false);
  });

  it("ne considère jamais le roi comme cloué", () => {
    const board = new Chess("3k4/8/8/8/8/8/8/3RK3 b - - 0 1");
    expect(isPinned(board, "b", "d8")).toBe(false);
  });
});

describe("hasHangingPiece", () => {
  it("détecte une pièce attaquée sans aucun défenseur", () => {
    // Dame d5, attaquée par la tour a5 (rang dégagé), aucun défenseur blanc.
    const board = new Chess("4k3/8/8/r2Q4/8/8/8/4K3 b - - 1 1");
    expect(hasHangingPiece(board, "w")).toBe(true);
  });

  it("ne compte pas une pièce attaquée mais réellement défendue", () => {
    // Même position, mais le pion c4 défend d5 (reprise immédiate possible).
    const board = new Chess("4k3/8/8/r2Q4/2P5/8/8/4K3 b - - 1 1");
    expect(hasHangingPiece(board, "w")).toBe(false);
  });

  it("compte une pièce en prise même si son seul défenseur est cloué", () => {
    // Cavalier e5 attaqué par le pion d6 ; le fou c3 « défend » e5 sur une
    // autre diagonale que celle où il est cloué (dame a5 → roi e1) — reprise
    // en réalité illégale. Même angle mort que `isSacrifice`, voir attacks.ts.
    const board = new Chess("6k1/8/3p4/q3N3/8/2B5/8/4K3 b - - 1 1");
    expect(hasHangingPiece(board, "w")).toBe(true);
  });

  it("ne signale rien quand aucune pièce n'est attaquée", () => {
    const board = new Chess("4k3/8/8/8/8/8/8/3K4 b - - 1 1");
    expect(hasHangingPiece(board, "w")).toBe(false);
  });

  it("ignore le roi lui-même", () => {
    // Roi e1 en échec (tour e2), mais cavalier g1 hors d'atteinte : le roi
    // attaqué ne doit pas, à lui seul, déclencher un faux positif.
    const board = new Chess("4k3/8/8/8/8/8/4r3/4K1N1 w - - 0 1");
    expect(hasHangingPiece(board, "w")).toBe(false);
  });
});

describe("gamePhase", () => {
  it("appelle ouverture les dix premiers coups", () => {
    expect(gamePhase(new Chess())).toBe("opening");
  });

  it("bascule en finale quand le matériel fond", () => {
    // Coup 30, deux tours seulement : 10 points, sous le seuil de 14.
    const board = new Chess("4k3/8/8/8/8/8/r7/R3K3 w - - 0 30");
    expect(phaseMaterial(board)).toBe(10);
    expect(gamePhase(board)).toBe("endgame");
  });

  it("reste en milieu de partie tant que le matériel est là", () => {
    const board = new Chess("r2qk2r/pppppppp/8/8/8/8/PPPPPPPP/R2QK2R w KQkq - 0 20");
    expect(gamePhase(board)).toBe("middlegame");
  });
});

describe("isSacrifice", () => {
  it("reconnaît un cavalier donné pour un pion", () => {
    // Nxh7 : le cavalier est repris par le roi, moins cher que lui.
    const board = new Chess("4k2r/5ppp/8/4N3/8/8/8/4K3 w k - 0 20");
    const move = new Chess(board.fen()).move("Nxf7");
    expect(isSacrifice(board, move)).toBe(true);
  });

  it("ne compte pas un échange, même quand la dame peut prendre", () => {
    // Nd7 est défendu par la tour : la dame y perdrait 9 pour 3.
    const board = new Chess("2q4k/8/8/4N3/8/8/8/3RK3 w - - 0 20");
    const move = new Chess(board.fen()).move("Nd7");
    expect(isSacrifice(board, move)).toBe(false);
  });

  it("ne compte pas un coup sans repreneur", () => {
    // d3 n'est atteint par aucune pièce noire.
    const board = new Chess("4k3/8/8/4N3/8/8/8/4K3 w - - 0 20");
    const move = new Chess(board.fen()).move("Nd3");
    expect(isSacrifice(board, move)).toBe(false);
  });

  it("ignore les coups de pion", () => {
    const board = new Chess("4k3/3p4/8/4P3/8/8/8/4K3 w - - 0 20");
    const move = new Chess(board.fen()).move("e6");
    expect(isSacrifice(board, move)).toBe(false);
  });

  it("ne compte pas une pièce en prise mais défendue", () => {
    // Nd5 : attaqué par le cavalier f6, défendu par le pion e4 — cavalier
    // contre cavalier, simple échange.
    const board = new Chess("4k3/8/5n2/8/4P3/2N5/8/4K3 w - - 0 20");
    const move = new Chess(board.fen()).move("Nd5");
    expect(isSacrifice(board, move)).toBe(false);
  });

  it("reconnaît un cavalier rendu contre un seul pion, même défendu", () => {
    // Nd5 cxd5 exd5 : trois pour un, le sacrifice classique de la Sicilienne.
    const board = new Chess("4k3/8/2p5/8/4P3/2N5/8/4K3 w - - 0 20");
    const move = new Chess(board.fen()).move("Nd5");
    expect(isSacrifice(board, move)).toBe(true);
  });

  it("reconnaît un sacrifice quand le seul « défenseur » est cloué sur une autre ligne", () => {
    // Fou c3 cloué par la tour c8 devant son roi c1 : il « voit » e5 mais ne
    // peut pas y reprendre le cavalier. `attackers()` ne voit que la
    // géométrie, pas la légalité.
    const board = new Chess("2r3k1/3n4/8/8/8/2B2N2/1P6/2K5 w - - 0 1");
    const move = new Chess(board.fen()).move("Ne5");
    expect(isSacrifice(board, move)).toBe(true);
  });

  it("ne compte pas un défenseur qui reste légalement libre de reprendre", () => {
    // Même position sans la tour qui cloue : Bxe5 redevient légal.
    const board = new Chess("6k1/3n4/8/8/8/2B2N2/1P6/2K5 w - - 0 1");
    const move = new Chess(board.fen()).move("Ne5");
    expect(isSacrifice(board, move)).toBe(false);
  });
});

describe("sacrificedPiece", () => {
  const given = (fen: string, san: string) => sacrificedPiece(new Chess(fen), new Chess(fen).move(san));

  it("nomme la pièce jouée", () => {
    expect(given("4k2r/5ppp/8/4N3/8/8/8/4K3 w k - 0 20", "Nxf7")).toEqual({ square: "f7", piece: "n", hasMoved: true });
  });

  it("voit une AUTRE pièce laissée en prise", () => {
    // Le fou e7 attaque la tour b4 : Nd4 l'y abandonne, au lieu de la sauver.
    expect(given("6k1/4bppp/8/8/1R6/5N2/5PPP/6K1 w - - 0 1", "Nd4")).toEqual({ square: "b4", piece: "r", hasMoved: false });
  });

  it("compte la qualité : une tour pour un cavalier défendu", () => {
    expect(given("6k1/5ppp/3p4/4n3/8/8/5PPP/4R1K1 w - - 0 1", "Rxe5")?.piece ?? null).toBe("r");
  });

  it("ne compte pas une prise rendue ailleurs au coup suivant", () => {
    // Bxb4 découvre le fou h4 sur la tour d8 : tour contre tour.
    expect(given("3r2k1/4bppp/8/8/1R5B/8/5PPP/6K1 w - - 0 1", "h3")).toBeNull();
  });

  it("ne compte pas une pièce déjà perdue", () => {
    // La dame a1 est enfermée : tous les coups la laissent prendre.
    expect(given("6k1/8/8/8/8/1n6/PP6/QK6 w - - 0 1", "axb3")).toBeNull();
  });

  it("ne compte pas le pion promu aussitôt repris", () => {
    expect(given("r5k1/3P4/8/8/8/8/8/6K1 w - - 0 1", "d8=Q+")).toBeNull();
  });
});

describe("isFreeCapture", () => {
  const isFree = (fen: string, san: string) => isFreeCapture(new Chess(fen).move(san));

  it("reconnaît une pièce laissée en prise", () => {
    expect(isFree("6k1/5ppp/8/4n3/8/8/5PPP/4R1K1 w - - 0 1", "Rxe5")).toBe(true);
  });

  it("refuse une pièce défendue ou un simple pion", () => {
    expect(isFree("6k1/5ppp/3p4/4n3/8/8/5PPP/4R1K1 w - - 0 1", "Rxe5")).toBe(false);
    expect(isFree("6k1/5ppp/8/4p3/8/8/5PPP/4R1K1 w - - 0 1", "Rxe5")).toBe(false);
  });
});

describe("isBrilliantSacrifice", () => {
  const fen = "4k2r/5ppp/8/4N3/8/8/8/4K3 w k - 0 20";
  const board = new Chess(fen);
  const nxf7 = new Chess(fen).move("Nxf7");

  it("surclasse un sacrifice qui est aussi le meilleur coup, position gagnante — même quand il était aussi, techniquement, le seul coup qui tienne", () => {
    // Cahier des charges explicite (2026-09-03) : Brillant a priorité absolue
    // sur Critique. `quality` n'est plus un paramètre de cette fonction —
    // `evaluate-move.ts` l'appelle après `classifyMove` pour lui laisser le
    // dernier mot, y compris pour surclasser un `critical`.
    expect(isBrilliantSacrifice({ foundBest: true, winPercentLoss: 0, winPercentAfter: 55, secondBestWinPercent: null }, board, nxf7)).toBe(true);
  });

  it("ne surclasse pas un sacrifice qui n'est pas le coup recommandé par le moteur et perd trop de gain", () => {
    // Ni foundBest, ni proche du sommet (5 points de gain perdus, très
    // au-dessus de BRILLIANT_NEAR_BEST_MAX_LOSS) — une simple erreur mineure,
    // pas un éclair de génie.
    expect(isBrilliantSacrifice({ foundBest: false, winPercentLoss: 5, winPercentAfter: 55, secondBestWinPercent: null }, board, nxf7)).toBe(false);
  });

  it("surclasse un sacrifice qui n'est pas l'exact premier choix mais reste à quasi-égalité (tolérance)", () => {
    // docs/04-REGLES-ANALYSE.md : « matches the Best engine choice OR is highly evaluated » —
    // 0.3 point perdu, sous BRILLIANT_NEAR_BEST_MAX_LOSS (0.5) : quasi ex æquo
    // avec le sommet, le sacrifice mérite le label même sans matcher `foundBest`.
    expect(isBrilliantSacrifice({ foundBest: false, winPercentLoss: 0.3, winPercentAfter: 55, secondBestWinPercent: null }, board, nxf7)).toBe(true);
  });

  it("ne surclasse pas juste en dehors de la marge de tolérance", () => {
    expect(isBrilliantSacrifice({ foundBest: false, winPercentLoss: 0.6, winPercentAfter: 55, secondBestWinPercent: null }, board, nxf7)).toBe(false);
  });

  it("ne surclasse pas quand la perte est démesurée même si le résultat est nominalement 'best'", () => {
    // Ne devrait jamais arriver en pratique (foundBest implique winPercentLoss
    // nul via classify.ts), mais la fonction ne doit dépendre que de ses
    // propres garanties : winPercentLoss null (non mesuré) sans foundBest
    // reste hors marge, par sécurité.
    expect(isBrilliantSacrifice({ foundBest: false, winPercentLoss: null, winPercentAfter: 55, secondBestWinPercent: null }, board, nxf7)).toBe(false);
  });

  it("ne surclasse JAMAIS un coup qui laisse la position perdante, même proche du sommet du classement moteur", () => {
    // Le bug rapporté : « proche du meilleur coup » ne veut rien dire quand
    // le meilleur coup lui-même reste perdant — le moteur doit confirmer que
    // la position qui SUIT est gagnante ou nettement meilleure, pas juste que
    // le coup n'a pas empiré une mauvaise position de plus qu'un autre.
    // foundBest=true (c'est même le meilleur coup du moteur) + sacrifice réel,
    // mais 30% de gain seulement pour celui qui vient de jouer : toujours perdant.
    expect(isBrilliantSacrifice({ foundBest: true, winPercentLoss: 0, winPercentAfter: 30, secondBestWinPercent: null }, board, nxf7)).toBe(false);
  });

  it("ne surclasse pas quand winPercentAfter n'a pas pu être mesuré", () => {
    expect(isBrilliantSacrifice({ foundBest: true, winPercentLoss: 0, winPercentAfter: null, secondBestWinPercent: null }, board, nxf7)).toBe(false);
  });

  it("surclasse un vrai retournement : position perdante avant, gagnante après grâce au sacrifice", () => {
    // Le cas canonique du Brillant — le score AVANT (winPercentLoss/foundBest,
    // relatifs à ce que le moteur pensait faisable) n'entre pas ici en jeu :
    // seul compte que ce coup précis est le meilleur ET que APRÈS lui, la
    // position est gagnante.
    expect(isBrilliantSacrifice({ foundBest: true, winPercentLoss: 0, winPercentAfter: 60, secondBestWinPercent: null }, board, nxf7)).toBe(true);
  });

  it("ne surclasse pas quand un autre coup gagnait déjà tout seul", () => {
    const input = { foundBest: true, winPercentLoss: 0, winPercentAfter: 98 };
    expect(isBrilliantSacrifice({ ...input, secondBestWinPercent: 96 }, board, nxf7)).toBe(false);
    expect(isBrilliantSacrifice({ ...input, secondBestWinPercent: 90 }, board, nxf7)).toBe(true);
  });

  it("ne surclasse pas un meilleur coup qui n'est pas un sacrifice", () => {
    // Nd3 : case non atteinte par une pièce noire (voir tests isSacrifice ci-dessus).
    const quiet = "4k3/8/8/4N3/8/8/8/4K3 w - - 0 20";
    const quietBoard = new Chess(quiet);
    const nd3 = new Chess(quiet).move("Nd3");
    expect(isBrilliantSacrifice({ foundBest: true, winPercentLoss: 0, winPercentAfter: 55, secondBestWinPercent: null }, quietBoard, nd3)).toBe(false);
  });
});

describe("classifyMove", () => {
  it("prendre une pièce laissée en prise n'est jamais critique", () => {
    const input = { foundBest: true, onlyLegalMove: false, winPercentLoss: 0, secondBestGap: 40, secondBestWinPercent: 30, alternativeAllowsImmediateMate: false, isObviousRecapture: false };
    expect(classifyMove({ ...input, isFreeCapture: true })).toBe("best");
    expect(classifyMove({ ...input, isFreeCapture: false })).toBe("critical");
  });

  it("joue le meilleur coup dans une position ordinaire → meilleur coup", () => {
    expect(
      classifyMove({
        foundBest: true,
        onlyLegalMove: false,
        winPercentLoss: 0,
        secondBestGap: null,
        secondBestWinPercent: null,
        alternativeAllowsImmediateMate: false,
        isObviousRecapture: false,
        isFreeCapture: false,
      }),
    ).toBe("best");
  });

  it("un seul coup légal → meilleur coup, jamais critique (reprise évidente, bug utilisateur corrigé)", () => {
    // Cahier des charges explicite (2026-09-03) : un coup forcé (recapture,
    // seul coup légal) n'a rien de « critique » — le joueur n'a fait aucune
    // trouvaille, il n'avait pas le choix.
    expect(
      classifyMove({
        foundBest: true,
        onlyLegalMove: true,
        winPercentLoss: 0,
        secondBestGap: null,
        secondBestWinPercent: null,
        alternativeAllowsImmediateMate: false,
        isObviousRecapture: false,
        isFreeCapture: false,
      }),
    ).toBe("best");
  });

  it("l'alternative se fait mater en une réponse → meilleur coup, jamais critique (reprise évidente)", () => {
    expect(
      classifyMove({
        foundBest: true,
        onlyLegalMove: false,
        winPercentLoss: 0,
        secondBestGap: 40,
        secondBestWinPercent: 0,
        alternativeAllowsImmediateMate: true,
        isObviousRecapture: false,
        isFreeCapture: false,
      }),
    ).toBe("best");
  });

  it("recapture évidente sur la case où l'adversaire vient de prendre → meilleur coup, jamais critique (bug utilisateur : « une reprise évidente n'est pas un coup critique »)", () => {
    // Même signature qu'un vrai « Critique » côté moteur (gros écart, alternative
    // qui s'effondre sans pour autant mater) : c'est justement ce que ce
    // garde-fou doit intercepter avant le calcul du gap, pas après.
    expect(
      classifyMove({
        foundBest: true,
        onlyLegalMove: false,
        winPercentLoss: 0,
        secondBestGap: 40,
        secondBestWinPercent: 5,
        alternativeAllowsImmediateMate: false,
        isObviousRecapture: true,
        isFreeCapture: false,
      }),
    ).toBe("best");
  });

  it("gros écart ET alternative elle-même perdante (mais pas un mat immédiat) → critique", () => {
    expect(
      classifyMove({
        foundBest: true,
        onlyLegalMove: false,
        winPercentLoss: 0,
        secondBestGap: 15,
        secondBestWinPercent: 20,
        alternativeAllowsImmediateMate: false,
        isObviousRecapture: false,
        isFreeCapture: false,
      }),
    ).toBe("critical");
  });

  it("gros écart MAIS alternative encore tenable → meilleur coup, pas critique (régression du bug « Brillant absorbé par Critique »)", () => {
    // C'est exactement la signature d'un sacrifice Brillant : le meilleur
    // coup écrase le second choix en évaluation (gros `secondBestGap`), mais
    // le second choix reste lui-même tout à fait jouable (`secondBestWinPercent`
    // au-dessus de l'égalité) — la position n'avait rien de « critique », le
    // joueur avait simplement trouvé une idée plus forte que nécessaire.
    // Avant la correction, ce cas retombait systématiquement en `critical`,
    // ce qui empêchait `isBrilliantSacrifice` de jamais se prononcer.
    expect(
      classifyMove({
        foundBest: true,
        onlyLegalMove: false,
        winPercentLoss: 0,
        secondBestGap: 25,
        secondBestWinPercent: 60,
        alternativeAllowsImmediateMate: false,
        isObviousRecapture: false,
        isFreeCapture: false,
      }),
    ).toBe("best");
  });

  it("faible écart avec le second choix → simplement meilleur coup", () => {
    expect(
      classifyMove({
        foundBest: true,
        onlyLegalMove: false,
        winPercentLoss: 0,
        secondBestGap: 5,
        secondBestWinPercent: 20,
        alternativeAllowsImmediateMate: false,
        isObviousRecapture: false,
        isFreeCapture: false,
      }),
    ).toBe("best");
  });

  it.each([
    [5, "okay"],
    [9.9, "okay"],
    [10, "inaccuracy"],
    [19.9, "inaccuracy"],
    [20, "blunder"],
    [80, "blunder"],
  ])("perte de gain de %s%% → %s", (winPercentLoss, expected) => {
    expect(
      classifyMove({
        foundBest: false,
        onlyLegalMove: false,
        winPercentLoss,
        secondBestGap: null,
        secondBestWinPercent: null,
        alternativeAllowsImmediateMate: false,
        isObviousRecapture: false,
        isFreeCapture: false,
      }),
    ).toBe(expected);
  });
});

describe("categorizeDeck", () => {
  it("fait primer le mat manqué sur la phase", () => {
    expect(
      categorizeDeck({ quality: "blunder", phase: "endgame", mateMissed: true, tactical: true }),
    ).toBe("missed_checkmates");
  });

  it("sépare tactique manquée et erreur tactique", () => {
    const base = { phase: "middlegame", mateMissed: false, tactical: true } as const;
    expect(categorizeDeck({ ...base, quality: "inaccuracy" })).toBe("missed_tactics");
    expect(categorizeDeck({ ...base, quality: "blunder" })).toBe("tactical_mistakes");
  });

  it("retombe sur le positionnel sans motif", () => {
    expect(
      categorizeDeck({
        quality: "inaccuracy",
        phase: "middlegame",
        mateMissed: false,
        tactical: false,
      }),
    ).toBe("positional_mistakes");
  });
});
