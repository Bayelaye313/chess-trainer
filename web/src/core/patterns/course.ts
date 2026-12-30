/**
 * Le cours complet d'un pattern : les chapitres rédigés (`courses/`) deviennent
 * un `CourseTree`, le format de tous les cours de l'Académie. Un coup sans
 * commentaire d'auteur est décrit par ce qu'on lit sur l'échiquier ; le dernier
 * explique le mat ou fait le bilan.
 */
import { Chess, type Move } from "chess.js";
import { parseMoveTree } from "../chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../curriculum/course-tree";
import { narrateMove } from "../programme/coach-narration";
import { findPattern, type Pattern } from "./catalog";
import { PATTERN_CONTENT } from "./content";
import { PATTERN_COURSES } from "./courses";
import type { CourseChapterSource, Notes } from "./courses/authoring";
import GAMES from "./courses/games.json";
import LINES from "./courses/lines.json";
import { explainMate, summarizeGain } from "./explain";

interface CourseGame {
  blancs: string;
  noirs: string;
  lieu: string;
  annee: string;
  resultat: string;
  coups: string;
  /** Les fautes qui ont décidé la partie : demi-coup, meilleure suite. */
  tournants: { ply: number; mieux: string }[];
}
const games = GAMES as Record<string, CourseGame>;
const { pieges, defenses } = LINES as { pieges: Record<string, string>; defenses: Record<string, string> };

const uciInput = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4) || undefined });
const sideName = (turn: string) => (turn === "w" ? "Blancs" : "Noirs");
/** Une accolade fermerait le commentaire du PGN. */
const braces = (text: string) => (text ? `{${text.replace(/[{}]/g, "")}}` : "");

function playSans(fen: string, sans: string): Move[] {
  const board = new Chess(fen);
  return sans.split(" ").filter(Boolean).map((san) => board.move(san));
}

/** Les coups et leurs commentaires, en PGN. `lead` : ce que l'auteur ajoute au premier coup. */
function annotate(moves: readonly Move[], hero: "w" | "b", notes: Notes = {}, lead = ""): string[] {
  return moves.map((move, index) => {
    const parts = [index === 0 ? lead : "", notes[index + 1] ?? narrateMove(move.before, move.lan, move.color === hero)];
    let marks = "";
    if (index === moves.length - 1) {
      const mate = explainMate(move.after);
      if (mate) marks = `[%csl ${mate.highlights.map(({ square, color }) => (color === "red" ? "R" : "G") + square).join(",")}]`;
      parts.push(mate?.text ?? (moves.length > 1 || move.captured ? summarizeGain(moves, hero) : null) ?? "");
    }
    return `${move.san} ${braces([marks, ...parts].filter(Boolean).join(" "))}`;
  });
}

const chapterOf = (title: string, fen: string, comment: string, pgn: string): CourseChapterTree => {
  const root = parseMoveTree(pgn, fen);
  root.comment = comment;
  return { title, root };
};

function puzzleOf(patternId: string, id: string) {
  const puzzle = PATTERN_CONTENT[patternId].puzzles.find((candidate) => candidate.id === id);
  if (!puzzle) throw new Error(`cours ${patternId} : puzzle ${id} introuvable`);
  const board = new Chess(puzzle.fen);
  const [setup, ...solution] = puzzle.uci.split(" ").map((uci) => board.move(uciInput(uci)));
  return { fen: puzzle.fen, setup, solution };
}

function stored(lines: Record<string, string>, key: string): string {
  const line = lines[key];
  if (line === undefined) throw new Error(`cours : suite « ${key} » absente de lines.json`);
  return line;
}

const turnLine = (fen: string) => `Aux ${sideName(fen.split(" ")[1])} de jouer.`;

function buildGame({ title, text, game: id, notes }: Extract<CourseChapterSource, { kind: "game" }>): CourseChapterTree {
  const { blancs, noirs, lieu, annee, resultat, coups, tournants } = games[id];
  const start = new Chess().fen();
  const moves = playSans(start, coups);
  const pgn = moves.map((move, ply) => {
    const turning = tournants.find((entry) => entry.ply === ply);
    const last = ply === moves.length - 1;
    const mate = last ? explainMate(move.after) : null;
    const note = [notes[`${Math.floor(ply / 2) + 1}${ply % 2 ? "b" : ""}`], mate?.text, last && !mate ? `${resultat === "1-0" ? noirs : blancs} abandonne.` : ""].filter(Boolean).join(" ");
    if (!turning) return `${move.san} ${braces(note)}`;
    const better = playSans(move.before, turning.mieux);
    const variation = better.map((other, index) => `${other.san} ${index === 0 ? braces("Il fallait jouer ceci.") : ""}`).join(" ");
    return `${move.san} ${braces(note || "Il y avait mieux : regarde la variante.")} (${variation})`;
  });
  return chapterOf(title, start, `${blancs} – ${noirs}${[lieu, annee].filter(Boolean).length ? `, ${[lieu, annee].filter(Boolean).join(", ")}` : ""}.\n${text}`, pgn.join(" "));
}

function recapText({ signal, question, reflexe, piege }: Pattern, text: string): string {
  return [text, `Le signal : ${signal}`, `La question : ${question}`, `Le réflexe : ${reflexe}`, `Le piège : ${piege}`, "Dernière position : passe en « Jouer les coups » et trouve la suite sans aide."].join("\n");
}

function buildChapter(pattern: Pattern, source: CourseChapterSource): CourseChapterTree {
  if (source.kind === "game") return buildGame(source);
  const { fen, setup, solution } = puzzleOf(pattern.id, source.puzzle);
  const hero = solution[0].color;
  const position = setup.after;
  if (source.kind === "recap") return chapterOf(source.title, position, recapText(pattern, source.text), annotate(solution, hero).join(" "));
  if (source.kind === "example") {
    return chapterOf(source.title, position, `${source.text}\n${turnLine(position)}`, annotate(solution, hero, source.notes).join(" "));
  }
  const [main, ...rest] =
    source.kind === "trap" ? annotate(solution, hero) : annotate(playSans(fen, stored(defenses, `${pattern.id}:${source.puzzle}`)), setup.color, { 1: source.good });
  const wrong =
    source.kind === "trap"
      ? annotate(playSans(position, `${source.wrong} ${stored(pieges, `${pattern.id}:${source.puzzle}:${source.wrong}`)}`), hero, {}, source.why)
      : annotate([setup, ...solution], setup.color, {}, "Voilà l'erreur.");
  return chapterOf(source.title, source.kind === "trap" ? position : fen, `${source.text}\n${turnLine(source.kind === "trap" ? position : fen)}`, `${main} (${wrong.join(" ")}) ${rest.join(" ")}`);
}

/** Les positions déjà vues dans le cours : la série en propose d'autres. */
export const coursePuzzles = (patternId: string): ReadonlySet<string> => new Set(PATTERN_COURSES[patternId].flatMap((source) => ("puzzle" in source ? [source.puzzle] : [])));

const built = new Map<string, CourseTree>();

export function patternCourse(patternId: string): CourseTree {
  const known = built.get(patternId);
  if (known) return known;
  const pattern = findPattern(patternId);
  const sources = PATTERN_COURSES[patternId];
  if (!pattern || !sources) throw new Error(`cours introuvable : ${patternId}`);
  const [first, ...rest] = sources.map((source) => buildChapter(pattern, source));
  const tree: CourseTree = { chapters: [first, ...rest] };
  built.set(patternId, tree);
  return tree;
}
