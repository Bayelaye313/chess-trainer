/**
 * L'écriture d'un cours : l'auteur rédige, les positions et les suites
 * viennent des données vérifiées (puzzles de `content/`, `lines.json`,
 * `games.json`). Aucune position n'est recopiée à la main.
 */
export type Notes = Readonly<Record<string, string>>;

export type CourseChapterSource =
  /** Un puzzle ; `notes` : commentaire par rang de coup (1 = le premier). */
  | { kind: "example"; title: string; text: string; puzzle: string; notes: Notes }
  /** Le coup tentant qui échoue, en variante de la bonne suite. */
  | { kind: "trap"; title: string; text: string; puzzle: string; wrong: string; why: string }
  /** La position juste avant l'erreur : à toi de l'éviter. */
  | { kind: "defense"; title: string; text: string; puzzle: string; good: string }
  /** Une partie complète ; `notes` : par numéro de coup, « 12 » pour les Blancs, « 12b » pour les Noirs. */
  | { kind: "game"; title: string; text: string; game: string; notes: Notes }
  | { kind: "recap"; title: string; text: string; puzzle: string };

export const example = (title: string, puzzle: string, text: string, notes: Notes = {}): CourseChapterSource => ({ kind: "example", title, puzzle, text, notes });
export const trap = (title: string, puzzle: string, wrong: string, text: string, why: string): CourseChapterSource => ({ kind: "trap", title, puzzle, wrong, text, why });
export const defense = (title: string, puzzle: string, text: string, good: string): CourseChapterSource => ({ kind: "defense", title, puzzle, text, good });
export const game = (title: string, id: string, text: string, notes: Notes): CourseChapterSource => ({ kind: "game", title, game: id, text, notes });
export const recap = (puzzle: string, text: string): CourseChapterSource => ({ kind: "recap", title: "À retenir", puzzle, text });

export type PatternCourses = Readonly<Record<string, readonly CourseChapterSource[]>>;
