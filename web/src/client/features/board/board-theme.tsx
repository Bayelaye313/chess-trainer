/**
 * Habillage e-sport COMMUN à tous les échiquiers de l'application — à étaler
 * en tête des `options` de chaque `<Chessboard>` (`{ ...ESPORT_BOARD_OPTIONS,
 * id, position, … }`) : une option posée après l'écrase (ex. la durée
 * d'animation du coup adverse, `OPPONENT_MOVE_ANIMATION_MS`).
 *
 * Échiquier de Total Chess (relevé sur totalchess.com) : crème et terre cuite,
 * cadre bordeaux très sombre, dernier coup en jaune. Mêmes valeurs que
 * `--board-light`/`--board-dark`/`--board-frame` (globals.css).
 *
 * Marquage des cases façon Lichess, commun lui aussi : voile jaune sur
 * le dernier coup, CERCLES (qualité du coup, indices) — jamais une case
 * pleine teintée qui masque la pièce. Voir `lastMoveSquareStyles`.
 */
import type { CSSProperties } from "react";
import { defaultArrowOptions } from "react-chessboard";
import type { MoveQuality } from "@/core/chess/types";

/** Durée d'animation par défaut de TOUT déplacement de pièce — fluide, jamais un saut sec. L'easing ease-in-out est forcé dans `globals.css`. */
export const BOARD_MOVE_ANIMATION_MS = 200;

export const LIGHT_SQUARE = "#f5dbc3";
export const DARK_SQUARE = "#bb5746";

export const ESPORT_BOARD_OPTIONS = {
  lightSquareStyle: { backgroundColor: LIGHT_SQUARE },
  darkSquareStyle: { backgroundColor: DARK_SQUARE },
  lightSquareNotationStyle: { color: "#8f3527", fontWeight: 700 },
  darkSquareNotationStyle: { color: "#ffffff", fontWeight: 700 },
  boardStyle: {
    borderRadius: "4px",
    boxShadow: "0 0 0 3px var(--board-frame)",
  } satisfies CSSProperties,
  dropSquareStyle: { boxShadow: "inset 0 0 0 3px rgb(255 255 255 / .9)" },
  // Plus opaques que par défaut : une flèche rouge translucide se perd sur la terre cuite.
  arrowOptions: { ...defaultArrowOptions, opacity: 0.85, activeOpacity: 0.7 },
  animationDurationInMs: BOARD_MOVE_ANIMATION_MS,
  showAnimations: true,
} as const;

/**
 * Pinceaux des annotations façon Lichess (`[%csl]`/`[%cal]` et clic droit) :
 * vert, rouge, bleu, jaune — teintes de lichess.org, le rouge assombri
 * pour rester lisible sur les cases terre cuite.
 */
export const LICHESS_BRUSH = {
  green: "#15781b",
  red: "#7a0012",
  blue: "#003088",
  yellow: "#e68f00",
} as const;

/** Voile du dernier coup joué — jaune Total Chess, lisible sur les deux teintes de case. */
export const LAST_MOVE_TINT = "rgb(242 193 78 / .6)";

/**
 * Qualités ordinaires : badge seul, PAS de cercle sur la pièce — un cercle
 * vert sur chaque bon coup attendu (puzzle, coup correct) surcharge le plateau.
 */
const UNRINGED_QUALITIES: ReadonlySet<MoveQuality> = new Set(["best", "okay", "book"]);

/**
 * Couleur du cercle de qualité d'un coup (mêmes jetons `--quality-*` que les
 * pastilles), ou `null` pour une qualité ordinaire — le cercle est réservé
 * aux coups remarquables : Brillant, Critique, Imprécision, Gaffe.
 */
export function qualityRingColor(quality: MoveQuality): string | null {
  return UNRINGED_QUALITIES.has(quality) ? null : `var(--quality-${quality})`;
}

/** Anneau dessiné en fond de case (`squareStyles`), bordé de blanc : un rouge ou un vert seul se perd sur la terre cuite. */
function ringImage(color: string): string {
  return `radial-gradient(circle closest-side, transparent 79%, #fff 80%, #fff 83%, ${color} 84%, ${color} 95%, #fff 96%, #fff 99%, transparent 100%)`;
}

/**
 * `squareStyles` du dernier coup : voile sur les deux cases, et un cercle
 * `ringColor` sur la case d'arrivée pour un coup qualifié (`null` : coup
 * adverse, jamais noté).
 */
export function lastMoveSquareStyles(from: string, to: string, ringColor: string | null = null): Record<string, CSSProperties> {
  return {
    [from]: { backgroundColor: LAST_MOVE_TINT },
    [to]: { backgroundColor: LAST_MOVE_TINT, ...(ringColor ? { backgroundImage: ringImage(ringColor) } : {}) },
  };
}

/** `squareStyles` d'indice : un cercle (vert par défaut) autour de chaque case. */
export function circledSquareStyles(squares: readonly string[], color: string = LICHESS_BRUSH.green): Record<string, CSSProperties> {
  return Object.fromEntries(squares.map((square) => [square, { backgroundImage: ringImage(color) }]));
}

/**
 * Cercle d'annotation Lichess posé SUR une case (au-dessus de la pièce,
 * jamais un fond plein) — à rendre depuis un `squareRenderer`, dans une case
 * en `position: relative` (celle de `react-chessboard` l'est déjà).
 */
export function SquareCircle({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 2 }}>
      <circle cx="50" cy="50" r="44" fill="none" stroke="#fff" strokeWidth="11" opacity="0.9" />
      <circle cx="50" cy="50" r="44" fill="none" stroke={color} strokeWidth="6" />
    </svg>
  );
}
