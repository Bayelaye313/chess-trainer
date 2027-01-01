import { describe, expect, it } from "vitest";
import { mainLine, parseMoveTree } from "@/core/chess/move-tree";
import { resolveCoachSlot } from "@/core/curriculum/coach-feedbacks";
import {
  childForDrop,
  courseTreeNavReducer,
  initialCourseTreeNav,
  isPlayerTurn,
  moveArrowRevealed,
  opponentAwaitsReader,
  sessionAccuracy,
  turnOfFen,
  type CourseTreeNavState,
  type PlayedMove,
} from "./course-tree-nav";

describe("courseTreeNavReducer", () => {
  it("sélectionne un nœud et efface le feedback", () => {
    const state = { ...initialCourseTreeNav("0"), feedback: "wrong" as const };
    expect(courseTreeNavReducer(state, { type: "select", id: "0.0" })).toMatchObject({ currentId: "0.0", feedback: "idle" });
  });

  it("changer de chapitre repart de sa racine", () => {
    const state = { ...initialCourseTreeNav("0"), currentId: "0.0.0" };
    expect(courseTreeNavReducer(state, { type: "chapter", index: 2, rootId: "0" })).toMatchObject({ chapterIndex: 2, currentId: "0" });
  });

  it("entrer en mode jeu ramène à la racine, revenir en lecture garde la position", () => {
    const reading = { ...initialCourseTreeNav("0"), currentId: "0.0.0" };
    const playing = courseTreeNavReducer(reading, { type: "mode", mode: "play", rootId: "0" });
    expect(playing).toMatchObject({ mode: "play", currentId: "0" });
    const moved = { ...playing, currentId: "0.0" };
    expect(courseTreeNavReducer(moved, { type: "mode", mode: "read", rootId: "0" })).toMatchObject({ mode: "read", currentId: "0.0" });
  });

  it("wrong / hint posent le feedback sans bouger le curseur", () => {
    const state = initialCourseTreeNav("0");
    expect(courseTreeNavReducer(state, { type: "wrong", ply: 1, san: null })).toMatchObject({ currentId: "0", feedback: "wrong" });
    expect(courseTreeNavReducer(state, { type: "hint" })).toMatchObject({ currentId: "0", feedback: "hint" });
  });
});

describe("indices progressifs", () => {
  it("chaque « Indice » monte d'un cran, et changer de nœud remet le compteur à zéro", () => {
    const once = courseTreeNavReducer(initialCourseTreeNav("0"), { type: "hint" });
    const twice = courseTreeNavReducer(once, { type: "hint" });
    expect(twice.hintLevel).toBe(2);
    expect(courseTreeNavReducer(twice, { type: "select", id: "0.0" }).hintLevel).toBe(0);
  });

  it("la flèche du coup n'arrive qu'après tous les indices textuels du nœud", () => {
    const [, f6] = mainLine(parseMoveTree('1. e4 f6 { [%hint "Un."] [%hint "Deux."] [%hint "Trois."] }'));
    expect(moveArrowRevealed(f6, 3)).toBe(false);
    expect(moveArrowRevealed(f6, 4)).toBe(true);
    const [e4] = mainLine(parseMoveTree("1. e4 e5"));
    expect(moveArrowRevealed(e4, 1)).toBe(true);
  });
});

describe("childForDrop / isPlayerTurn", () => {
  const root = parseMoveTree("1. e4 e5 (1... c5) 2. Nf3");

  it("trouve le coup de la ligne principale et celui d'une variante, null sinon", () => {
    const e4 = root.children[0];
    expect(childForDrop(root, "e2", "e4")?.san).toBe("e4");
    expect(childForDrop(e4, "e7", "e5")?.san).toBe("e5");
    expect(childForDrop(e4, "c7", "c5")?.san).toBe("c5");
    expect(childForDrop(e4, "d7", "d5")).toBeNull();
  });

  it("distingue la pièce de promotion choisie", () => {
    const fen = "8/P6k/8/8/8/8/8/K7 w - - 0 1";
    const queen = parseMoveTree("1. a8=Q", fen);
    expect(childForDrop(queen, "a7", "a8", "q")?.san).toBe("a8=Q");
    expect(childForDrop(queen, "a7", "a8", "n")).toBeNull();
    const knight = parseMoveTree("1. a8=N", fen);
    expect(childForDrop(knight, "a7", "a8", "n")?.san).toBe("a8=N");
    expect(childForDrop(knight, "a7", "a8", "q")).toBeNull();
  });

  it("le lecteur joue seulement quand il a le trait et qu'il reste un coup", () => {
    const [e4, e5, nf3] = mainLine(root);
    expect(turnOfFen(e4.fen)).toBe("b");
    expect(isPlayerTurn(root, "w")).toBe(true);
    expect(isPlayerTurn(e4, "w")).toBe(false);
    expect(isPlayerTurn(e5, "w")).toBe(true);
    expect(isPlayerTurn(nf3, "b")).toBe(false); // fin de ligne
  });

  it("cours avec les Noirs : le premier coup blanc attend « Suivant », puis c'est au lecteur", () => {
    const quiet = { atRoot: false, coachSpeaks: false };
    const e4 = root.children[0];
    expect(opponentAwaitsReader(root, "b", { ...quiet, atRoot: true })).toBe(true);
    expect(opponentAwaitsReader(root, "w", { ...quiet, atRoot: true })).toBe(false);
    expect(isPlayerTurn(e4, "b")).toBe(true);
    expect(opponentAwaitsReader(e4, "w", quiet)).toBe(false); // sans texte, la réponse part seule
    expect(opponentAwaitsReader(e4, "w", { ...quiet, coachSpeaks: true })).toBe(true);
    expect(opponentAwaitsReader({ ...e4, freeze: true }, "w", quiet)).toBe(true);
  });
});

describe("courseTreeNavReducer — Coach Virtuel", () => {
  const move = (id: string, ply: number, extra: Partial<PlayedMove> = {}): PlayedMove => ({
    id,
    ply,
    san: "Nf3",
    punishesBlunder: false,
    revealed: false,
    ...extra,
  });
  const playing = (): CourseTreeNavState => courseTreeNavReducer(initialCourseTreeNav("0"), { type: "mode", mode: "play", rootId: "0" });

  it("une erreur précoce ouvre l'amnésie, la correction la félicite", () => {
    const wrong = courseTreeNavReducer(playing(), { type: "wrong", ply: 3, san: "h4" });
    expect(wrong.coach?.ctx).toMatchObject({ outcome: "echec", isFirstError: true, ply: 3 });
    expect(resolveCoachSlot(wrong.coach!.ctx)).toEqual({ profile: "amnesiePrecoce", situation: "echecHorsRepertoire" });
    const fixed = courseTreeNavReducer(wrong, { type: "played", move: move("0.0", 3) });
    expect(fixed.coach?.ctx.afterFailure).toBe(true);
    expect(resolveCoachSlot(fixed.coach!.ctx)).toEqual({ profile: "amnesiePrecoce", situation: "succesCorrection" });
    expect(fixed.session).toEqual({ played: 1, clean: 0, errors: 1 });
  });

  it("seule la toute première erreur de la manche est isFirstError", () => {
    const once = courseTreeNavReducer(playing(), { type: "wrong", ply: 25, san: null });
    const twice = courseTreeNavReducer(once, { type: "wrong", ply: 25, san: null });
    expect(once.coach?.ctx.isFirstError).toBe(true);
    expect(twice.coach?.ctx.isFirstError).toBe(false);
  });

  it("réfutation du premier coup = surprise, mais pas après un indice", () => {
    const found = courseTreeNavReducer(playing(), { type: "played", move: move("0.0", 21, { punishesBlunder: true }) });
    expect(found.coach?.ctx.isSurprise).toBe(true);
    const hinted = courseTreeNavReducer(courseTreeNavReducer(playing(), { type: "hint" }), { type: "played", move: move("0.0", 21, { punishesBlunder: true }) });
    expect(hinted.coach?.ctx.isSurprise).toBe(false);
    expect(hinted.session.clean).toBe(0);
  });

  it("précision cumulée : coups propres / coups joués, « Voir le coup » jamais commenté", () => {
    const shown = courseTreeNavReducer(playing(), { type: "played", move: move("0.0", 1, { revealed: true }) });
    expect(shown.coach).toBeNull();
    const clean = courseTreeNavReducer(shown, { type: "played", move: move("0.0.0.0", 3) });
    expect(sessionAccuracy(clean.session)).toBe(50);
    expect(clean.coach?.ctx).toMatchObject({ userMovesPlayed: 2, accuracy: 50 });
  });

  it("select ferme la bulle, chapitre et entrée en jeu remettent la manche à zéro", () => {
    const wrong = courseTreeNavReducer(playing(), { type: "wrong", ply: 3, san: null });
    expect(courseTreeNavReducer(wrong, { type: "select", id: "0.0" })).toMatchObject({ coach: null, wrongOnNode: 0, session: { errors: 1 } });
    expect(courseTreeNavReducer(wrong, { type: "chapter", index: 1, rootId: "0" })).toMatchObject({ coach: null, session: { played: 0, clean: 0, errors: 0 } });
  });
});
