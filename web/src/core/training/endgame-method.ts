/**
 * La bonne méthode en finale : le type de finale (lu sur le matériel) et le geste
 * du coup qui gardait le gain. Un geste n'est nommé que s'il se lit sur
 * l'échiquier ; sinon rien, plutôt qu'une leçon inventée.
 */
import { Chess, type Color, type Move, type Square } from "chess.js";
import { moveInputFromUci } from "@/core/analysis/evaluate-move";
import { valueOf } from "@/core/chess/pieces";
import { patternHref } from "@/core/patterns/bridge";

export type EndgameKind = "bare_king" | "pawns" | "rooks" | "opposite_bishops" | "minors" | "rook_minor" | "queens";

/** La plus grosse pièce présente, des deux côtés, donne son nom à la finale ; sauf si l'un des camps n'a plus que son roi à mater. */
export function endgameKind(fen: string): EndgameKind {
  const pieces = new Chess(fen).board().flat().filter((piece) => piece !== null);
  const men = pieces.filter(({ type }) => type !== "k");
  const has = (type: string) => men.some((piece) => piece.type === type);
  if (new Set(men.map(({ color }) => color)).size < 2 && (!has("p") || has("q") || has("r"))) return "bare_king";
  const minors = men.filter(({ type }) => type === "n" || type === "b");
  if (has("q")) return "queens";
  if (has("r")) return minors.length > 0 ? "rook_minor" : "rooks";
  if (minors.length === 0) return "pawns";
  const isDark = (square: Square) => (square.charCodeAt(0) + Number(square[1])) % 2 === 0;
  const [first, second] = minors;
  return minors.length === 2 && first.type === "b" && second.type === "b" && first.color !== second.color && isDark(first.square) !== isDark(second.square) ? "opposite_bishops" : "minors";
}

export type EndgameGesture =
  /** Le coup joué laisse une pièce en prise. */
  | "hanging"
  /** Une pièce adverse était à prendre. */
  | "take"
  /** Rapprocher le roi des pions ou du centre. */
  | "king"
  /** Avancer son pion passé. */
  | "push"
  /** Arrêter le pion passé adverse. */
  | "stop";

const file = (square: string) => square.charCodeAt(0) - 97;
const rank = (square: string) => Number(square[1]);
/** Nombre de coups de roi entre deux cases. */
const distance = (a: string, b: string) => Math.max(Math.abs(file(a) - file(b)), Math.abs(rank(a) - rank(b)));
const other = (color: Color): Color => (color === "w" ? "b" : "w");

function isPassed(board: Chess, square: Square, color: Color): boolean {
  return !board.findPiece({ type: "p", color: other(color) }).some((pawn) => Math.abs(file(pawn) - file(square)) <= 1 && (color === "w" ? rank(pawn) > rank(square) : rank(pawn) < rank(square)));
}

/** Rangées parcourues depuis son camp : 7 pour un pion à une case de la promotion. */
const advance = (square: string, color: Color) => (color === "w" ? rank(square) : 9 - rank(square));

const toCentre = (square: string) => Math.max(Math.abs(file(square) - 3.5), Math.abs(rank(square) - 4.5));

const isPiece = (type: string | undefined) => type !== undefined && type !== "p";

/** La prise gagne du matériel : cible sans défense, ou plus chère que ce qui la prend. */
function winsMaterial(move: Move): boolean {
  const after = new Chess(move.after);
  const isDefended = after.moves({ verbose: true }).some(({ to }) => to === move.to);
  return !isDefended || valueOf({ type: move.captured! }) > valueOf({ type: move.piece });
}

export interface MissedMove {
  fen: string;
  playedUci: string;
  bestUci: string | null;
  /** La réponse qui punit le coup joué. */
  replyUci: string | null;
}

/** Le geste que le joueur a manqué ; `null` quand rien de clair ne se lit. */
export function missedGesture({ fen, playedUci, bestUci, replyUci }: MissedMove): EndgameGesture | null {
  const board = new Chess(fen);
  const color = board.turn();
  const played = new Chess(fen).move(moveInputFromUci(playedUci));
  if (replyUci) {
    const reply = new Chess(played.after).move(moveInputFromUci(replyUci));
    if (isPiece(reply.captured) && !played.captured && winsMaterial(reply)) return "hanging";
  }
  if (!bestUci || bestUci === playedUci) return null;
  const best = new Chess(fen).move(moveInputFromUci(bestUci));
  if (isPiece(best.captured)) return winsMaterial(best) ? "take" : null;
  // En échec, le roi bouge parce qu'il le doit.
  if (board.inCheck()) return null;

  const threats = board.findPiece({ type: "p", color: other(color) }).filter((pawn) => advance(pawn, other(color)) >= 5 && isPassed(board, pawn, other(color)));
  const isStopping = threats.some((pawn) => best.to === pawn || (file(best.to) === file(pawn) && advance(best.to, other(color)) > advance(pawn, other(color))));
  if (isStopping && best.piece !== "p") return "stop";

  if (best.piece === "p" && isPassed(board, best.from, color) && !(played.piece === "p" && played.from === best.from)) return "push";

  if (best.piece === "k" && played.piece !== "k") {
    const pawns = [...board.findPiece({ type: "p", color: "w" }), ...board.findPiece({ type: "p", color: "b" })];
    const reach = (king: string) => pawns.reduce((sum, pawn) => sum + distance(king, pawn), 0);
    if (reach(best.to) < reach(best.from) || toCentre(best.to) < toCentre(best.from)) return "king";
  }
  return null;
}

export interface EndgameCourse {
  title: string;
  href: string;
}

const theme = (id: string, title: string): EndgameCourse => ({ title, href: `/apprendre?themeId=${id}` });

/** Cours de l'Académie sur lesquels une finale peut renvoyer. */
export const ENDGAME_COURSES = {
  mates: theme("eg-mats-de-force-ecrasante", "Mats de force écrasante"),
  pawns: theme("eg-finales-de-pions-le-duel-des-rois", "Finales de pions"),
  rooks: theme("jh-module-11-les-finales-de-tours-pratiques", "Les finales de tours pratiques"),
  king: theme("jh-module-20-le-roi-actif-en-finale", "Le roi actif en finale"),
  blockade: theme("pm-le-blocus-du-pion-passe", "Le blocus du pion passé"),
  hanging: { title: "La pièce en prise", href: patternHref("piece-en-prise") },
} satisfies Record<string, EndgameCourse>;

const KIND_COURSE: Partial<Record<EndgameKind, EndgameCourse>> = { bare_king: ENDGAME_COURSES.mates, pawns: ENDGAME_COURSES.pawns, rooks: ENDGAME_COURSES.rooks };
const GESTURE_COURSE: Partial<Record<EndgameGesture, EndgameCourse>> = { king: ENDGAME_COURSES.king, stop: ENDGAME_COURSES.blockade, hanging: ENDGAME_COURSES.hanging, take: ENDGAME_COURSES.hanging };

/** Le cours qui enseigne ce geste dans cette finale ; `null` si l'Académie n'en a pas. */
export function endgameCourse(kind: EndgameKind | null, gesture: EndgameGesture | null): EndgameCourse | null {
  // Le cours des finales de pions traite aussi le roi, le pion passé et sa défense.
  const ofGesture = gesture && kind !== "pawns" ? GESTURE_COURSE[gesture] : null;
  return ofGesture ?? (kind && KIND_COURSE[kind]) ?? null;
}

/** Perte à partir de laquelle un coup de finale est une grosse faute, en points de chances de gain. */
export const SERIOUS_LOSS = 15;
/** Un geste manqué dans une seule partie peut être un accident. */
const MIN_GAMES = 2;

export interface GestureCount<Gesture extends string = EndgameGesture> {
  gesture: Gesture;
  games: number;
}

/** Compté par partie : la même position répétée cinq fois n'est qu'une leçon. Le plus fréquent d'abord. */
export function countGestures<Gesture extends string = EndgameGesture>(mistakes: readonly { gameId: string; gesture: Gesture | null }[]): GestureCount<Gesture>[] {
  const gamesOf = new Map<Gesture, Set<string>>();
  for (const { gameId, gesture } of mistakes) {
    if (gesture) gamesOf.set(gesture, (gamesOf.get(gesture) ?? new Set()).add(gameId));
  }
  return [...gamesOf]
    .map(([gesture, ids]) => ({ gesture, games: ids.size }))
    .filter(({ games }) => games >= MIN_GAMES)
    .toSorted((a, b) => b.games - a.games);
}
