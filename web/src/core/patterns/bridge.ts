/** Du vocabulaire du reste de l'application vers le cours de l'Académie qui l'enseigne. */
import type { Motif } from "../chess/types";
import type { CurriculumCategory } from "@/server/db/schema/curriculum";
import { CURRICULUM_THEMES } from "../curriculum/catalog";
import { findPattern, type Pattern } from "./catalog";
import { patternMoveIndex } from "./detect";
import { LICHESS_TAG } from "./lichess-tags";

const MOTIF_PATTERN: Record<Motif, string> = {
  fork: "fourchette-cavalier",
  pin: "clouage",
  skewer: "enfilade",
  discovered_attack: "decouverte",
  back_rank_mate: "mat-couloir",
  hanging_piece: "piece-en-prise",
};

export const patternForMotif = (motif: Motif): Pattern => findPattern(MOTIF_PATTERN[motif])!;

/** `line` départage les patterns qui partagent une étiquette (les trois fourchettes). `null` si l'Académie ne l'enseigne pas. */
export function patternForLichessTag(tag: string, line?: { fen: string; line: readonly string[] }): Pattern | null {
  const candidates = Object.keys(LICHESS_TAG).filter((id) => LICHESS_TAG[id] === tag);
  const match = line && candidates.length > 1 ? candidates.find((id) => (patternMoveIndex(id, line) ?? -1) >= 0) : undefined;
  return findPattern(match ?? candidates[0] ?? "");
}

export const patternHref = (patternId: string) => `/apprendre?pattern=${patternId}`;

/**
 * Anciennes catégories remplacées par la collection : mêmes motifs en double,
 * sans cours, et des « tournois » faits de puzzles sans rapport. Leurs données
 * restent en base, elles ne sont plus proposées.
 */
const REPLACED_CATEGORIES: ReadonlySet<CurriculumCategory> = new Set([
  "tactical_motifs", "checkmate_patterns", "sparring_positions",
  "lichess_motifs", "lichess_advanced", "lichess_mate_in", "lichess_mate_themes", "lichess_special_moves", "lichess_goals_origin",
]);

export const isReplacedCategory = (id: CurriculumCategory) => REPLACED_CATEGORIES.has(id);

/** Un ancien lien vers un thème retiré mène au pattern équivalent, sinon à l'accueil. `null` : le thème existe toujours. */
export function redirectOfTheme(themeId: string): string | null {
  const theme = CURRICULUM_THEMES.find(({ id }) => id === themeId);
  if (!theme || !isReplacedCategory(theme.category)) return null;
  const pattern = theme.lichessThemes?.map((tag) => patternForLichessTag(tag)).find((found) => found !== null);
  return pattern ? patternHref(pattern.id) : "/apprendre";
}
