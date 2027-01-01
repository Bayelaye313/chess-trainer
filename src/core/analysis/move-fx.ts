/**
 * Classification « son + micro-animation » d'un demi-coup de la Revue de
 * partie (cahier des charges §11b) — pur, sans dépendance React : ne lit que
 * des champs déjà présents sur `TimelinePly`/`AnalysedPly` (`core/analysis/timeline.ts`),
 * aucun nouveau calcul moteur.
 *
 * Deux familles de déclencheurs, jamais combinées :
 *  - la qualité du coup (brillant/critique/meilleur coup/imprécision/gaffe), quand une
 *    analyse est disponible — c'est elle qui prime, un coup remarquable
 *    l'est indépendamment de sa forme ;
 *  - à défaut, la FORME du coup (roque > capture > développement > neutre),
 *    lisible depuis le SAN/UCI seuls — fonctionne même sans analyse (coup
 *    adverse non encore évalué en partie live, par exemple).
 */
import type { TimelinePly } from "@/core/analysis/timeline";
import type { MoveQuality } from "@/core/chess/types";

export type MoveFxKind =
  | "brilliant"
  | "critical"
  | "excellent"
  | "inaccuracy"
  | "blunder"
  | "castle"
  | "capture"
  | "development"
  | "neutral";

/** Sons sans animation de case : ils ne qualifient pas un coup. */
export type GameSound = MoveFxKind | "check" | "checkmate" | "lowTime";

/** Effet d'une qualité remarquable ; `null` pour un coup ordinaire (correct, théorique). */
export function qualityFx(quality: MoveQuality | undefined): MoveFxKind | null {
  switch (quality) {
    case "brilliant":
    case "critical":
    case "inaccuracy":
    case "blunder":
      return quality;
    case "best":
      return "excellent";
    default:
      return null;
  }
}

/** Son immédiat d'un coup joué en direct, avant toute analyse : mat > échec > roque > prise. */
export function moveSound(san: string): GameSound {
  if (san.endsWith("#")) return "checkmate";
  if (san.endsWith("+")) return "check";
  if (san.startsWith("O-O")) return "castle";
  return san.includes("x") ? "capture" : "neutral";
}

const BACK_RANK: Record<"w" | "b", string> = { w: "1", b: "8" };

/** Rangée de départ du coup (2e caractère de l'UCI, ex. `"1"` pour `g1f3`). */
function fromRank(uci: string): string {
  return uci[1];
}

export function classifyMoveFx(entry: TimelinePly): MoveFxKind {
  const fromQuality = qualityFx(entry.analysis?.quality);
  if (fromQuality) return fromQuality;

  if (entry.san.startsWith("O-O")) return "castle";
  if (entry.san.includes("x")) return "capture";

  // Développement : une pièce mineure (Cavalier/Fou) qui quitte sa rangée de
  // départ — un pion ou une pièce lourde/le roi ne « développe » rien au sens
  // classique de l'ouverture.
  const isMinorPiece = entry.san[0] === "N" || entry.san[0] === "B";
  if (isMinorPiece && fromRank(entry.uci) === BACK_RANK[entry.side]) return "development";

  return "neutral";
}
