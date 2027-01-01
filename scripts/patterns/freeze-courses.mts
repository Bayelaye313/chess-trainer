/**
 * Fige la matière des cours rédigés : les suites des pièges et des défenses
 * (`lines.json`) et les parties complètes (`games.json`).
 *
 *   node --import tsx scripts/patterns/freeze-courses.mts <dossier course-material> <dossier course-defenses>
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PATTERN_COURSES } from "../../src/core/patterns/courses";

type Game = { blancs: string; noirs: string; lieu?: string; annee: string; resultat: string; moves: string[]; turning: { i: number; best: string[] }[] };
type Material = Record<string, { games: Game[] }>;
type Lines = Record<string, { defenses: { puzzle: string; bon: string[] }[]; traps: { puzzle: string; faux: string; suite: string[] }[] }>;

/** La partie retenue quand ce n'est pas la première de la liste. */
const CHOSEN: Record<string, number> = {
  decouverte: 1, "echec-double": 1, "piece-en-prise": 1, "eliminer-defenseur": 1, interference: 1, intermezzo: 1, degagement: 1, "coup-tranquille": 1,
  "faible-f7": 1, "sacrifice-grec": 1, "mat-anastasia": 1, "mat-morphy": 1, "mat-deux-fous": 1, "mat-vukovic": 1, "mat-cochons": 1, "mat-coin": 1, "mat-boite": 1,
};
/** Demi-coups gardés après la faute dans les variantes des pièges. */
const TRAP_LENGTH = 5;

const [materialFolder, linesFolder] = process.argv.slice(2);
const readAll = <T extends object>(folder: string): T => Object.assign({}, ...readdirSync(folder).map((file) => JSON.parse(readFileSync(join(folder, file), "utf8")))) as T;
const material = readAll<Material>(materialFolder);
const lines = readAll<Lines>(linesFolder);
const target = join(import.meta.dirname, "../../src/core/patterns/courses");

const games: Record<string, object> = {};
const pieges: Record<string, string> = {};
const defenses: Record<string, string> = {};
const missing: string[] = [];
for (const [id, chapters] of Object.entries(PATTERN_COURSES)) {
  for (const chapter of chapters) {
    if (chapter.kind === "game") {
      const { blancs, noirs, lieu = "", annee, resultat, moves, turning } = material[id].games[CHOSEN[id] ?? 0];
      games[id] = { blancs, noirs, lieu, annee, resultat, coups: moves.join(" "), tournants: turning.map(({ i, best }) => ({ ply: i, mieux: best.slice(0, 5).join(" ") })) };
    } else if (chapter.kind === "trap") {
      const found = lines[id].traps.find(({ puzzle, faux }) => puzzle === chapter.puzzle && faux === chapter.wrong);
      if (found) pieges[`${id}:${chapter.puzzle}:${chapter.wrong}`] = found.suite.slice(0, TRAP_LENGTH).join(" ");
      else missing.push(`piège ${id}:${chapter.puzzle}:${chapter.wrong}`);
    } else if (chapter.kind === "defense") {
      const found = lines[id].defenses.find(({ puzzle }) => puzzle === chapter.puzzle);
      if (found) defenses[`${id}:${chapter.puzzle}`] = found.bon.join(" ");
      else missing.push(`défense ${id}:${chapter.puzzle}`);
    }
  }
}
writeFileSync(join(target, "games.json"), `${JSON.stringify(games, null, 1)}\n`);
writeFileSync(join(target, "lines.json"), `${JSON.stringify({ pieges, defenses }, null, 1)}\n`);
console.log(`${Object.keys(games).length} parties, ${Object.keys(pieges).length} pièges, ${Object.keys(defenses).length} défenses`);
if (missing.length) throw new Error(`Introuvables : ${missing.join(", ")}`);
