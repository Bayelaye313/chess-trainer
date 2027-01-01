import { expect, it } from "vitest";
import { CURRICULUM_THEMES } from "@/core/curriculum/catalog";
import { findPattern } from "@/core/patterns/catalog";
import { countGestures, ENDGAME_COURSES, endgameCourse, endgameKind, missedGesture } from "./endgame-method";

const kindOf = (board: string) => endgameKind(`${board} w - - 0 1`);

it("nomme la finale d'après le matériel des deux camps", () => {
  expect(kindOf("8/8/1k5p/1P2p1p1/1K1p2P1/7P/5P2/8")).toBe("pawns");
  expect(kindOf("5R2/2k5/4p3/p3P3/P6P/1p4P1/5P1K/3r4")).toBe("rooks");
  expect(kindOf("8/8/1k6/6Rp/p1P2n2/P1K5/2P5/8")).toBe("rook_minor");
  expect(kindOf("8/p2b2p1/7k/2P4P/1PP5/8/P4K2/8")).toBe("minors");
  expect(kindOf("8/p2b2p1/7k/2P4P/1PP5/8/P2B1K2/8")).toBe("opposite_bishops");
  expect(kindOf("8/p2b2p1/7k/2P4P/1PP5/8/P1B2K2/8")).toBe("minors");
  expect(kindOf("8/p3QR2/k7/1p4p1/8/8/1PP5/1K6")).toBe("queens");
  // Un camp n'a plus que son roi : il reste à mater, sauf s'il faut d'abord promouvoir.
  expect(kindOf("4k3/8/8/8/8/8/4P3/4K2R")).toBe("bare_king");
  expect(kindOf("4k3/8/8/8/8/8/8/3BKB2")).toBe("bare_king");
  expect(kindOf("4k3/8/8/8/8/8/4P3/4K3")).toBe("pawns");
});

const missed = (fen: string, playedUci: string, bestUci: string | null, replyUci: string | null = null) => missedGesture({ fen: `${fen} - - 0 1`, playedUci, bestUci, replyUci });

it("nomme le geste manqué quand il se lit sur l'échiquier", () => {
  // Positions des parties du joueur.
  expect(missed("8/8/1k5p/1P2p1p1/1K1p2P1/7P/5P2/8 b", "e5e4", "b6c7", "b4c4")).toBe("king");
  expect(missed("8/2p5/2nk4/pK4N1/P5p1/8/8/8 b", "g4g3", "d6d5", "g5e4")).toBe("king");
  expect(missed("8/8/5k1p/5Pp1/4p1P1/3p3P/5K2/8 b", "f6e5", "d3d2", "f2e3")).toBe("push");
  expect(missed("8/5k2/4p1p1/pp2P2p/3K1P1P/1P4B1/P7/4b3 b", "e1b4", "e1g3", "a2a4")).toBe("take");
  expect(missed("8/5k2/4p1p1/pp2P2p/1b3P1P/1P1K2B1/P7/8 b", "b4e1", "f7e7", "g3e1")).toBe("hanging");
  // La tour passe devant le pion adverse.
  expect(missed("8/2k5/8/8/8/1p6/7K/5R2 w", "h2g2", "f1b1", "c7b6")).toBe("stop");
});

it("se tait quand le geste n'est pas clair", () => {
  // Le roi a bougé, mais sur la mauvaise case.
  expect(missed("8/2p2kp1/2Rb3p/p2P3P/1p2K3/1P6/P7/8 w", "e4d4", "e4f5", "g7g6")).toBeNull();
  // Un pion de b4 peut encore arrêter le pion a.
  expect(missed("8/p2b2p1/7k/2P4P/1PP5/8/P4K2/8 b", "h6h5", "a7a6", "a2a4")).toBeNull();
  // En échec, bouger le roi n'est pas un choix.
  expect(missed("4r3/8/8/8/p7/2k5/8/R3K3 w", "e1f1", "e1d1")).toBeNull();
  // Le même coup, ou aucun meilleur coup connu.
  expect(missed("8/8/1k5p/1P2p1p1/1K1p2P1/7P/5P2/8 b", "b6c7", "b6c7")).toBeNull();
  expect(missed("8/8/1k5p/1P2p1p1/1K1p2P1/7P/5P2/8 b", "e5e4", null)).toBeNull();
});

it("compte par partie et ignore un geste vu une seule fois", () => {
  const king = { gameId: "a", gesture: "king" as const };
  expect(countGestures([king, king, king, { gameId: "a", gesture: "push" }, { gameId: "b", gesture: "push" }, { gameId: "c", gesture: null }])).toEqual([{ gesture: "push", games: 2 }]);
});

it("ne renvoie que vers des cours qui existent", () => {
  for (const { href } of Object.values(ENDGAME_COURSES)) {
    const params = new URLSearchParams(href.split("?")[1]);
    const pattern = params.get("pattern");
    expect(pattern ? findPattern(pattern) : CURRICULUM_THEMES.find(({ id }) => id === params.get("themeId")), href).toBeTruthy();
  }
  expect(endgameCourse("pawns", "king")).toBe(ENDGAME_COURSES.pawns);
  expect(endgameCourse("minors", "king")).toBe(ENDGAME_COURSES.king);
  expect(endgameCourse("rooks", "push")).toBe(ENDGAME_COURSES.rooks);
  expect(endgameCourse("minors", "push")).toBeNull();
});
