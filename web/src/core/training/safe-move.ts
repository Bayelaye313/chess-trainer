/**
 * « Ce coup est-il sûr ? » : vérifier un coup AVANT de le jouer. Un piège est un
 * coup que le joueur a vraiment joué et que l'adversaire pouvait punir
 * concrètement (matériel ou mat) ; un coup sûr, un coup qui ne perdait rien.
 */
import { Chess, type Color } from "chess.js";
import { moveInputFromUci } from "@/core/analysis/evaluate-move";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import type { GamePhase } from "@/core/chess/types";
import { BIG_ERROR, TENABLE } from "./defeats";
import type { LastAnswer } from "./opportunities";
import { drawQuickSession } from "./quick-decision";

export const SAFE_SESSION_SIZE = 10;
export const SAFE_SECONDS = 20;
/** Chances de gain qu'une autre réponse que celle du moteur peut rendre : elle punit quand même. */
export const REPLY_MAX_LOSS = 10;

/** Avant le 6e coup, le joueur récite encore son ouverture. */
export const FIRST_SAFE_PLY = 11;
const SAFE_MAX_LOSS = 3;
/** Au-delà, la partie est gagnée : presque tout est sûr. */
const MAX_BEFORE = 90;
/** Au-dessus, le joueur a seulement manqué mieux : son coup n'avait rien de dangereux. */
const MAX_AFTER_TRAP = 40;
const LINE_PLIES = 6;
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 } as const;

export interface Refutation {
  /** La punition, puis la suite, en notation courte. */
  line: string[];
  /** Matériel perdu au bout de la suite, en pions ; 0 si c'est un mat qui vient. */
  material: number;
  isMate: boolean;
}

function balance(chess: Chess, color: Color): number {
  return chess.board().flat().reduce((sum, piece) => sum + (piece ? (piece.color === color ? VALUE[piece.type] : -VALUE[piece.type]) : 0), 0);
}

/** Ce que l'adversaire gagne après `uci` en suivant `reply` ; `null` si rien de concret. */
export function findRefutation(fen: string, uci: string, reply: readonly string[], isMated: boolean): Refutation | null {
  const chess = new Chess(fen);
  const mover = chess.turn();
  const start = balance(chess, mover);
  const line: string[] = [];
  let material = 0;
  try {
    chess.move(moveInputFromUci(uci));
    for (const next of reply.slice(0, LINE_PLIES)) {
      line.push(chess.move(moveInputFromUci(next)).san);
      // Seulement une fois la reprise possible jouée : un échange n'est pas une perte.
      if (chess.turn() !== mover || chess.isGameOver()) material = Math.max(material, start - balance(chess, mover));
    }
  } catch {
    // Suite illisible : on garde ce qui est déjà lu.
  }
  if (line.length === 0 || (!isMated && material < 1)) return null;
  return { line, material: isMated ? 0 : material, isMate: isMated };
}

interface Judged {
  ply: number;
  cpBefore: number | null;
  mateBefore: number | null;
  cpAfter: number | null;
  mateAfter: number | null;
}

/** `null` : ni franchement sûr, ni franchement dangereux. */
export function judgeMove({ ply, cpBefore, mateBefore, cpAfter, mateAfter }: Judged, playerColor: "w" | "b"): "safe" | "trap" | null {
  if (ply < FIRST_SAFE_PLY || (cpBefore === null && mateBefore === null) || (cpAfter === null && mateAfter === null)) return null;
  const isWhite = playerColor === "w";
  const before = winPercentFromWhitePov(cpBefore, mateBefore, isWhite);
  const after = winPercentFromWhitePov(cpAfter, mateAfter, isWhite);
  if (before < TENABLE) return null;
  if (before - after >= BIG_ERROR) return after < MAX_AFTER_TRAP ? "trap" : null;
  return before - after <= SAFE_MAX_LOSS && before <= MAX_BEFORE ? "safe" : null;
}

export interface SafeCandidate {
  id: string;
  gameId: string;
  /** Coup proposé, en notation courte. */
  san: string;
  phase: GamePhase;
  /** `null` : le coup est sûr. */
  refutation: Refutation | null;
}

const kindOf = ({ san, phase }: SafeCandidate) => `${phase}${/[+#]/.test(san) ? "échec" : san.includes("x") ? "prise" : "calme"}`;

/** Autant de pièges que de coups sûrs, chaque piège avec un coup sûr du même genre : rien d'autre que la position ne trahit la réponse. */
export function drawSafeSession<Candidate extends SafeCandidate>(candidates: readonly Candidate[], answers: ReadonlyMap<string, LastAnswer>, random: () => number = Math.random, size = SAFE_SESSION_SIZE): Candidate[] {
  const traps = drawQuickSession(candidates.filter(({ refutation }) => refutation !== null), answers, random, Math.ceil(size / 2));
  const used = new Set(traps.map(({ gameId }) => gameId));
  const session: Candidate[] = [];
  for (const trap of traps) {
    const free = candidates.filter(({ refutation, gameId }) => refutation === null && !used.has(gameId));
    const alike = free.filter((candidate) => kindOf(candidate) === kindOf(trap));
    const [safe] = drawQuickSession(alike.length > 0 ? alike : free, answers, random, 1);
    if (!safe) break;
    used.add(safe.gameId);
    session.push(trap, safe);
  }
  return session
    .map((candidate) => ({ candidate, order: random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, size)
    .map(({ candidate }) => candidate);
}

export type SafeOutcome =
  /** Coup sûr reconnu, ou piège vu avec sa punition. */
  | "right"
  /** Danger senti, mais la réponse montrée ne punit pas. */
  | "half"
  | "wrong"
  | "late";
export const SAFE_SCORE: Record<SafeOutcome, number> = { right: 1, half: 0.5, wrong: 0, late: 0 };
