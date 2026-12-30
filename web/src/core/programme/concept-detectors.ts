/**
 * Ce concept est-il vraiment dans cette position ? Une position est une ligne
 * de jeu : la FEN et la meilleure suite (`line`, coup du joueur d'abord). Sert à
 * choisir la démonstration du coach et à retrouver le concept du jour dans les
 * parties du joueur.
 *
 * Volontairement strict : mieux vaut aucun exemple qu'un exemple hors sujet.
 */
import { Chess, type Color, type Move, type PieceSymbol, type Square } from "chess.js";
import { attacksFrom, isPinned, isUndefended } from "../chess/attacks";
import { gamePhase } from "../chess/phase";
import { valueOf } from "../chess/pieces";
import { fileOf, rankOf } from "../chess/squares";
import {
  hasBadBishop,
  hasBlockadedPasser,
  hasDoubledPawns,
  hasHangingPawns,
  hasIsolani,
  hasOppositeBishops,
  hasSpaceAdvantage,
  isMinorityAttack,
  isPawnEndgame,
  isRookEndgame,
  parsePosition,
  type ParsedPosition,
} from "../chess/structures";
import { isSacrifice } from "../chess/sacrifice";
import type { GamePhase, Motif } from "../chess/types";

export interface ConceptLine {
  fen: string;
  /** Meilleure suite en UCI, coup du joueur d'abord. */
  line: readonly string[];
  /** Motifs déjà détectés du meilleur coup. */
  motifs?: readonly Motif[];
  /** Coup adverse qui précède, en UCI, et position d'avant. */
  previous?: { fenBefore: string; uci: string };
  /** Coup joué en partie à la place, en UCI. */
  played?: string;
  /** Chances de gain du joueur avant le coup, et après le sien, en %. */
  win?: { before: number; after: number };
}

interface Context {
  before: Chess;
  after: Chess;
  moves: Move[];
  best: Move;
  me: Color;
  them: Color;
  phase: GamePhase;
  position: ParsedPosition;
  motifs: readonly Motif[];
  source: ConceptLine;
}

const moveInput = (uci: string) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined });

function tryMove(fen: string, uci: string): Move | null {
  try {
    return new Chess(fen).move(moveInput(uci));
  } catch {
    return null;
  }
}

/** Rangée vue du camp `color` : 0 = sa première rangée. */
const relativeRank = (square: Square, color: Color) => (color === "w" ? rankOf(square) : 7 - rankOf(square));
const isCheck = (move: Move) => /[+#]/.test(move.san);
const isQuiet = (move: Move) => !move.captured && !move.promotion && !isCheck(move);
const HEAVY: readonly PieceSymbol[] = ["r", "q"];

const pieces = (board: Chess, color: Color) => board.board().flatMap((row) => row.filter((p) => p !== null && p.color === color)) as { square: Square; type: PieceSymbol; color: Color }[];
const count = ({ counts }: ParsedPosition, letters: string) => [...letters].reduce((sum, letter) => sum + (counts[letter] ?? 0), 0);
const kingOf = (board: Chess, color: Color) => board.findPiece({ type: "k", color })[0];

function fileState({ position, me, them }: Context, square: Square): "open" | "half" | "closed" {
  const file = fileOf(square);
  if (position.pawns[me][file].length > 0) return "closed";
  return position.pawns[them][file].length > 0 ? "half" : "open";
}

function isPassed({ pawns }: ParsedPosition, square: Square, color: Color): boolean {
  const enemy = pawns[color === "w" ? "b" : "w"];
  const rank = rankOf(square);
  return [-1, 0, 1].every((shift) => (enemy[fileOf(square) + shift] ?? []).every((r) => (color === "w" ? r <= rank : r >= rank)));
}

/** Le deuxième coup du joueur profite-t-il du départ forcé d'un défenseur ? */
function deflects({ before, moves, them }: Context): boolean {
  const [first, reply, second] = moves;
  if (!reply || !second?.captured || reply.to === second.to) return false;
  return !isQuiet(first) && before.attackers(second.to, them).includes(reply.from);
}

/** Pièce adverse attaquée après le meilleur coup, sans case sûre, et prise au coup suivant. */
function trapsPiece({ after, best, moves, me }: Context): boolean {
  if (isCheck(best) || best.captured) return false;
  const gained = moves[2]?.captured;
  if (!gained || gained === "p") return false;
  const target = after.get(moves[2].to) ? moves[2].to : moves[1]?.to === moves[2].to ? moves[1].from : null;
  const victim = target && after.get(target);
  if (!target || !victim || victim.color === me || valueOf(victim) < 3 || after.attackers(target, me).length === 0) return false;
  return after.moves({ square: target, verbose: true }).every((escape) => new Chess(escape.after).attackers(escape.to, me).length > 0);
}

function opensLine({ before, best, moves }: Context): boolean {
  const next = moves[2];
  if (!next || next.from === best.to || !["b", "r", "q"].includes(next.piece)) return false;
  if (!before.get(next.from)) return false;
  return attacksFrom(before, next.from).includes(best.from) && !attacksFrom(before, next.from).includes(next.to) && isBetween(next.from, best.from, next.to);
}

function isBetween(from: Square, middle: Square, to: Square): boolean {
  const [ax, ay] = [fileOf(middle) - fileOf(from), rankOf(middle) - rankOf(from)];
  const [bx, by] = [fileOf(to) - fileOf(from), rankOf(to) - rankOf(from)];
  return ax * by === ay * bx && Math.sign(ax) === Math.sign(bx) && Math.sign(ay) === Math.sign(by) && Math.max(Math.abs(ax), Math.abs(ay)) < Math.max(Math.abs(bx), Math.abs(by));
}

function interferes({ before, after, best, moves, them }: Context): boolean {
  const target = moves[2]?.to;
  if (!target || target === best.to) return false;
  return before.attackers(target, them).some((from) => {
    const defender = after.get(from);
    return defender?.color === them && ["b", "r", "q"].includes(defender.type) && !after.attackers(target, them).includes(from) && isBetween(from, best.to, target);
  });
}

function hangingSquares(board: Chess, color: Color): Square[] {
  const enemy: Color = color === "w" ? "b" : "w";
  return pieces(board, color)
    .filter(({ square, type }) => type !== "k" && type !== "p" && board.attackers(square, enemy).length > 0 && isUndefended(board, square, color))
    .map(({ square }) => square);
}

/** Un pion adverse peut-il un jour attaquer cette case ? */
function pawnsCanChallenge({ position, them }: Context, square: Square): boolean {
  const rank = rankOf(square);
  return [-1, 1].some((shift) => (position.pawns[them][fileOf(square) + shift] ?? []).some((r) => (them === "w" ? r < rank : r > rank)));
}

const endgame = (c: Context) => c.phase === "endgame";
const pawnEnding = (c: Context) => isPawnEndgame(c.position);
const rookEnding = (c: Context) => isRookEndgame(c.position);
const usesHeavy = (c: Context) => HEAVY.includes(c.best.piece);
const lost = ({ source }: Context) => (source.win ? source.win.before - source.win.after : 0);
const played = ({ source }: Context) => (source.played ? tryMove(source.fen, source.played) : null);
const matesAt = ({ moves }: Context) => moves.findIndex(({ san }) => san.endsWith("#"));

type Detector = (c: Context) => boolean;
const DETECTORS: Record<string, Detector> = {
  nef: (c) => usesHeavy(c) && fileState(c, c.best.to) === "open" && (fileOf(c.best.from) !== fileOf(c.best.to) || rankOf(c.best.from) !== rankOf(c.best.to)),
  tribune: (c) => usesHeavy(c) && relativeRank(c.best.to, c.me) === 6,
  canon: (c) =>
    usesHeavy(c) &&
    attacksFrom(c.after, c.best.to).some((square) => {
      const partner = c.after.get(square);
      return partner?.color === c.me && HEAVY.includes(partner.type) && (fileOf(square) === fileOf(c.best.to) || rankOf(square) === rankOf(c.best.to));
    }),
  crypte: (c) => c.motifs.includes("back_rank_mate") || c.moves.some((move) => move.color === c.me && HEAVY.includes(move.piece) && relativeRank(move.to, c.me) === 7 && isCheck(move)),
  "bas-cote": (c) => usesHeavy(c) && fileState(c, c.best.to) === "half",
  "pierre-descellee": (c) => c.motifs.includes("hanging_piece") || (Boolean(c.best.captured) && c.best.captured !== "p" && isUndefended(c.before, c.best.to, c.them)),
  muraille: (c) => c.best.piece === "p" && !endgame(c) && attacksFrom(c.after, c.best.to).some((square) => c.after.get(square)?.type === "p" && c.after.get(square)?.color === c.them),
  phare: (c) => hasIsolani(c.position),
  "colonnes-jumelles": (c) => hasDoubledPawns(c.position, c.them) && attacksFrom(c.after, c.best.to).concat(c.best.to).some((square) => c.before.get(square)?.type === "p" && c.before.get(square)?.color === c.them && c.position.pawns[c.them][fileOf(square)].length > 1),
  escalier: (c) => c.best.piece === "p" && !c.best.captured && isPassed(c.position, c.best.from, c.me),
  "cour-carree": (c) => pawnEnding(c) && c.moves.some((move) => move.piece === "p" && isPassed(c.position, move.from, move.color)),
  "vis-a-vis": (c) => {
    if (!pawnEnding(c) || c.best.piece !== "k") return false;
    const other = kingOf(c.after, c.them);
    const [files, ranks] = [Math.abs(fileOf(c.best.to) - fileOf(other)), Math.abs(rankOf(c.best.to) - rankOf(other))];
    return (files === 0 && ranks === 2) || (ranks === 0 && files === 2);
  },
  "triangle-or": (c) => pawnEnding(c) && c.best.piece === "k" && c.moves.filter(({ color, piece }) => color === c.me && piece === "k").length >= 2,
  "roi-jardinier": (c) => endgame(c) && c.best.piece === "k" && !c.before.inCheck(),
  "allee-eloignee": (c) => endgame(c) && c.moves.some(({ color, piece, from }) => color === c.me && piece === "p" && [0, 1, 6, 7].includes(fileOf(from)) && c.before.get(from)?.type === "p" && isPassed(c.position, from, c.me)),
  breche: (c) => endgame(c) && c.best.piece === "p" && Boolean(c.moves[1]?.captured) && c.moves[1].to === c.best.to,
  "porte-tournante": (c) => endgame(c) && isQuiet(c.best) && count(c.position, "PpNnBbRrQq") <= 10,
  epingle: (c) =>
    c.motifs.includes("pin") ||
    pieces(c.before, c.them).some(({ square }) => isPinned(c.before, c.them, square) && (square === c.best.to || attacksFrom(c.after, c.best.to).includes(square))) ||
    pieces(c.after, c.them).some(({ square }) => isPinned(c.after, c.them, square) && !isPinned(c.before, c.them, square)),
  broche: (c) => c.motifs.includes("skewer"),
  carrefour: (c) => c.motifs.includes("fork") || attacksFrom(c.after, c.best.to).filter((square) => isTarget(c, square)).length >= 2,
  "porte-derobee": (c) =>
    c.motifs.includes("discovered_attack") ||
    (isCheck(c.best) && c.after.attackers(kingOf(c.after, c.them), c.me).some((from) => from !== c.best.to)),
  cage: trapsPiece,
  "pilier-surcharge": deflects,
  sanctuaire: (c) => c.best.piece === "n" && relativeRank(c.best.to, c.me) >= 4 && relativeRank(c.best.to, c.me) <= 6 && !pawnsCanChallenge(c, c.best.to),
  "tour-de-guet": (c) => ["b", "q"].includes(c.best.piece) && fileOf(c.best.from) !== fileOf(c.best.to) && rankOf(c.best.from) !== rankOf(c.best.to) && onLongDiagonal(c.best.to) && onLongDiagonal(c.best.from),
  vitrail: (c) => !endgame(c) && c.best.piece === "b" && hasBadBishop(c.position),
  "deux-vitraux": (c) => c.best.piece === "b" && pieces(c.before, c.me).filter(({ type }) => type === "b").length === 2 && pieces(c.before, c.them).filter(({ type }) => type === "b").length < 2,
  "donjon-eventre": (c) => !endgame(c) && isCheck(c.best) && shieldPawns(c, c.them) <= 1,
  belier: (c) => !endgame(c) && c.best.piece === "p" && Math.abs(fileOf(c.best.to) - fileOf(kingOf(c.before, c.them))) <= 1 && relativeRank(c.best.to, c.me) >= 3,
  "chambre-close": (c) => matesAt(c) >= 0,
  // Le calcul du sacrifice coûte cher : en dernier.
  "pont-levis": (c) => (c.moves[1]?.piece === "k" || c.moves[1]?.piece === "q") && c.moves[1].to === c.best.to && isSacrifice(c.before, c.best),
  "tour-sentinelle": (c) => rookEnding(c) && c.best.piece === "r",
  "pont-lucena": (c) => rookEnding(c) && pieces(c.before, c.me).some(({ type, square }) => type === "p" && isPassed(c.position, square, c.me)),
  "rempart-philidor": (c) => rookEnding(c) && c.best.piece === "r" && pieces(c.before, c.them).filter(({ type }) => type === "p").length >= pieces(c.before, c.me).filter(({ type }) => type === "p").length,
  fosse: (c) => {
    if (!rookEnding(c) || c.best.piece !== "r" || !isQuiet(c.best)) return false;
    const king = kingOf(c.before, c.them);
    return Math.abs(fileOf(c.best.to) - fileOf(king)) === 1 || Math.abs(rankOf(c.best.to) - rankOf(king)) === 1;
  },
  enclume: (c) => c.moves.length >= 3 && !isQuiet(c.best) && !isQuiet(c.moves[2]),
  soufflet: (c) => {
    const last = c.source.previous && tryMove(c.source.previous.fenBefore, c.source.previous.uci);
    return Boolean(last?.captured) && c.best.to !== last!.to && !isQuiet(c.best) && c.before.attackers(last!.to, c.me).length > 0;
  },
  trempe: (c) => !endgame(c) && isQuiet(c.best) && c.best.piece !== "k" && (c.moves.length < 3 || !isQuiet(c.moves[2])),
  ramonage: opensLine,
  vanne: interferes,
  poterne: (c) => !c.source.win || (c.source.win.before <= 65 && lost(c) >= 25),
  ronde: (c) => (c.source.win ? c.source.win.before >= 35 && c.source.win.before <= 60 && lost(c) >= 15 : true) && isCheck(c.best) && materialOf(c, c.me) < materialOf(c, c.them),
  "contre-mine": (c) => !c.before.inCheck() && !isQuiet(c.best) && hangingSquares(c.before, c.me).some((square) => square !== c.best.from),
  jetee: (c) => endgame(c) && c.best.piece === "n",
  fanal: (c) => endgame(c) && c.best.piece === "b",
  "deux-fanaux": (c) => hasOppositeBishops(c.position),
  ecluse: (c) => hasBlockadedPasser(c.position) || (c.best.piece !== "p" && pieces(c.before, c.them).some(({ type, square }) => type === "p" && isPassed(c.position, square, c.them) && fileOf(square) === fileOf(c.best.to) && rankOf(c.best.to) - rankOf(square) === (c.them === "w" ? 1 : -1))),
  cabestan: (c) => c.moves.some(({ color, promotion }) => color === c.me && Boolean(promotion)),
  poudriere: (c) => count(c.position, "Q") >= 1 && count(c.position, "q") >= 1 && count(c.position, "RrBbNn") === 0,
  mortier: (c) => usesHeavy(c) && ["r", "q"].every((type) => pieces(c.before, c.me).some((piece) => piece.type === type)) && relativeKingDistance(c) <= 2,
  "pont-suspendu": (c) => hasHangingPawns(c.position),
  sape: (c) => isMinorityAttack(c.position),
  herse: (c) => {
    const [mine, theirs] = [fileOf(kingOf(c.before, c.me)), fileOf(kingOf(c.before, c.them))];
    return !endgame(c) && ((mine <= 2 && theirs >= 6) || (mine >= 6 && theirs <= 2));
  },
  trebuchet: (c) => c.best.piece === "r" && ["n", "b"].includes(c.best.captured ?? "") && c.moves[1]?.to === c.best.to,
  lunette: (c) => !endgame(c) && imbalance(c),
  balance: (c) => count(c.position, "R") !== count(c.position, "r") && count(c.position, "NB") !== count(c.position, "nb"),
  girouette: (c) => c.phase === "middlegame" && isQuiet(c.best) && c.best.piece !== "p" && c.best.piece !== "k" && attacksFrom(c.after, c.best.to).length > attacksFrom(c.before, c.best.from).length,
  registre: (c) => hasSpaceAdvantage(c.position),
  echafaudage: (c) => !endgame(c) && isQuiet(c.best) && !c.before.inCheck() && lost(c) >= 15,
  "fil-ariane": (c) => c.moves.length >= 5 && !isQuiet(c.best),
  impasse: (c) => {
    const mine = played(c);
    return mine ? !isQuiet(mine) && isQuiet(c.best) : c.moves.length >= 5;
  },
  bascule: (c) => Boolean(c.best.captured) && valueOf({ type: c.best.captured! }) === valueOf({ type: c.best.piece }) && c.best.piece !== "p" && c.moves[1]?.to === c.best.to,
  coulisses: (c) => !c.source.win || lost(c) >= 30,
  sablier: (c) => {
    const mine = played(c);
    return mine ? hangingSquares(new Chess(mine.after), c.me).some((square) => !hangingSquares(c.before, c.me).includes(square)) : true;
  },
  masque: (c) => {
    const mine = played(c);
    return mine ? !isQuiet(mine) && lost(c) >= 15 : true;
  },
};

function isTarget(c: Context, square: Square): boolean {
  const piece = c.after.get(square);
  if (!piece || piece.color !== c.them || piece.type === "p") return false;
  return piece.type === "k" || isUndefended(c.after, square, c.them) || valueOf(piece) > valueOf({ type: c.best.piece });
}

const onLongDiagonal = (square: Square) => fileOf(square) === rankOf(square) || fileOf(square) + rankOf(square) === 7;

function shieldPawns({ position }: Context, color: Color): number {
  const letter = color === "w" ? "P" : "p";
  const row = position.board.findIndex((rank) => rank.includes(color === "w" ? "K" : "k"));
  const file = position.board[row].indexOf(color === "w" ? "K" : "k");
  const forward = color === "w" ? 1 : -1;
  let shield = 0;
  for (const df of [-1, 0, 1]) for (const dr of [1, 2]) if (position.board[row + forward * dr]?.[file + df] === letter) shield += 1;
  return shield;
}

function relativeKingDistance({ after, best, them }: Context): number {
  const king = kingOf(after, them);
  return Math.min(Math.abs(fileOf(king) - fileOf(best.to)), Math.abs(rankOf(king) - rankOf(best.to)));
}

const materialOf = ({ before }: Context, color: Color) => pieces(before, color).reduce((sum, piece) => sum + (piece.type === "k" ? 0 : valueOf(piece)), 0);

const imbalance = ({ position }: Context) => count(position, "N") !== count(position, "n") || count(position, "R") !== count(position, "r") || count(position, "Q") !== count(position, "q");

export const DETECTED_CONCEPTS: readonly string[] = Object.keys(DETECTORS);

/** Lecture de la position, partagée entre les concepts : c'est elle qui coûte. `null` si elle est illisible. */
function readContext(source: ConceptLine): Context | null {
  const position = parsePosition(source.fen);
  if (!position || source.line.length === 0) return null;
  const before = new Chess(source.fen);
  const replay = new Chess(source.fen);
  const moves: Move[] = [];
  try {
    for (const uci of source.line) moves.push(replay.move(moveInput(uci)));
  } catch {
    if (moves.length === 0) return null;
  }
  const [best] = moves;
  const me = before.turn();
  return {
    before,
    after: new Chess(best.after),
    moves,
    best,
    me,
    them: me === "w" ? "b" : "w",
    phase: gamePhase(before),
    position,
    motifs: source.motifs ?? [],
    source,
  };
}

/** La position illustre-t-elle ce concept ? `false` si elle est illisible. */
export function showsConcept(metaphorId: string, source: ConceptLine): boolean {
  const detect: Detector | undefined = DETECTORS[metaphorId];
  if (!detect) return false;
  const context = readContext(source);
  return context !== null && detect(context);
}

/**
 * Concepts où c'est le bon coup lui-même qui applique l'idée. Les autres
 * décrivent la structure ou une façon de réfléchir : les trouver dans une
 * erreur ne dit pas que c'est ce qui a manqué.
 */
export const PLAYED_CONCEPTS = [
  "nef", "tribune", "canon", "crypte", "bas-cote", "pierre-descellee", "escalier", "roi-jardinier", "breche", "epingle", "broche", "carrefour",
  "porte-derobee", "cage", "pilier-surcharge", "sanctuaire", "donjon-eventre", "belier", "chambre-close", "pont-levis", "soufflet", "ramonage",
  "vanne", "contre-mine", "cabestan", "mortier", "trebuchet",
] as const;

/** Les idées que le meilleur coup de cette position mettait en œuvre. `among` : n'en chercher que quelques-unes, plus vite. */
export function conceptsPlayed(source: ConceptLine, among: readonly string[] = PLAYED_CONCEPTS): string[] {
  const context = readContext(source);
  return context ? among.filter((id) => DETECTORS[id](context)) : [];
}
