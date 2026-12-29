/**
 * Le signal qui devait sauter aux yeux après un coup adverse : une chose
 * visible sur l'échiquier (une pièce sans gardien, un alignement, un roi sans
 * fuite), pas le coup à jouer. Tout se lit sur la position et la suite du
 * moteur ; si rien de simple n'explique l'occasion, `null`.
 */
import { Chess, type Color, type Move, type PieceSymbol, type Square } from "chess.js";
import { moveInputFromUci } from "@/core/analysis/evaluate-move";
import { attacksFrom, isPinned } from "@/core/chess/attacks";
import { detectMotifs } from "@/core/chess/motifs";
import { valueOf } from "@/core/chess/pieces";
import { directionBetween, rayFrom } from "@/core/chess/squares";

export type SignalId = "king" | "unguarded" | "overpowered" | "bigger" | "fork" | "line" | "promotion" | "check" | "reprieve";

export interface AlarmSignal {
  id: SignalId;
  /** Ce qu'il fallait voir, dit sur cette position. */
  cue: string;
  /** Cases à regarder, la plus importante d'abord. */
  squares: Square[];
}

/** Le nom du signal et la question qui le fait apparaître en partie. */
export const SIGNAL: Record<SignalId, { title: string; question: string }> = {
  king: { title: "Roi sans fuite", question: "Son roi a-t-il encore une case où aller ?" },
  unguarded: { title: "Pièce sans gardien", question: "Laquelle de ses pièces n'a aucun gardien ?" },
  overpowered: { title: "Pièce mal gardée", question: "Combien d'attaquants, combien de défenseurs ?" },
  bigger: { title: "Cible pour une petite pièce", question: "Une de mes petites pièces peut-elle attaquer plus gros ?" },
  fork: { title: "Deux cibles pour une pièce", question: "Quelle case attaque deux pièces à la fois ?" },
  line: { title: "Pièces alignées", question: "Qu'y a-t-il derrière, sur la même ligne ?" },
  promotion: { title: "Pion qui file à dame", question: "Qui arrête encore mon pion ?" },
  check: { title: "Roi à portée d'échec", question: "Quels échecs ai-je, et que gagnent-ils ensuite ?" },
  reprieve: { title: "Menace oubliée", question: "Qu'est-ce qu'il pouvait me prendre, et qu'il a laissé ?" },
};

const PIECE: Record<PieceSymbol, { his: string; he: string; past: string }> = {
  p: { his: "son pion", he: "il", past: "" },
  n: { his: "son cavalier", he: "il", past: "" },
  b: { his: "son fou", he: "il", past: "" },
  r: { his: "sa tour", he: "elle", past: "e" },
  q: { his: "sa dame", he: "elle", past: "e" },
  k: { his: "son roi", he: "il", past: "" },
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const guards = (board: Chess, square: Square, owner: Color) => board.attackers(square, owner).filter((from) => !isPinned(board, owner, from));

export interface SignalInput {
  /** Position avant le coup adverse, puis ce coup. */
  fenStart: string;
  opponentUci: string;
  /** Position du joueur et meilleure suite, son coup d'abord. */
  fen: string;
  line: readonly string[];
}

export function findAlarmSignal({ fenStart, opponentUci, fen, line }: SignalInput): AlarmSignal | null {
  const past = new Chess(fenStart);
  const now = new Chess(fen);
  const replay = new Chess(fen);
  const moves: Move[] = [];
  try {
    for (const uci of line) moves.push(replay.move(moveInputFromUci(uci)));
  } catch {
    // Suite illisible : on garde les coups déjà lus.
  }
  const best = moves[0];
  if (!best) return null;
  const me = best.color;
  const him: Color = me === "w" ? "b" : "w";
  const after = new Chess(best.after);
  const [origin, landing] = [opponentUci.slice(0, 2) as Square, opponentUci.slice(2, 4) as Square];
  const king = now.findPiece({ type: "k", color: him })[0];
  const name = (square: Square, board = now) => `${PIECE[board.get(square)!.type].his} en ${square}`;

  // 1. Mat dans la suite : c'est le roi qu'il fallait regarder.
  const mate = moves.findIndex(({ san }) => san.endsWith("#"));
  if (mate >= 0) {
    const flights = now.moves({ square: king, verbose: true }).length;
    const boxed = attacksFrom(now, king).filter((square) => now.get(square)?.color === him);
    return {
      id: "king",
      cue: boxed.length >= 3 && flights === 0 ? `Son roi en ${king} est enfermé par ses propres pièces.` : `Son roi en ${king} n'a presque plus d'abri : un échec bien choisi finit la partie.`,
      squares: [king],
    };
  }

  if (best.captured) {
    const target = best.to;
    const victim = now.get(target)!;
    const { he } = PIECE[victim.type];
    if (guards(now, target, him).length === 0 && !best.isEnPassant()) return { id: "unguarded", cue: unguardedCue(), squares: [target] };
    if (valueOf(victim) > valueOf({ type: best.piece })) {
      return {
        id: "bigger",
        cue: target === landing ? `Il vient de poser ${name(target)}, à portée d'une pièce qui vaut moins.` : `${capital(name(target))} est à portée d'une pièce qui vaut moins qu'${he === "elle" ? "elle" : "lui"}.`,
        squares: [target, best.from],
      };
    }

    function unguardedCue(): string {
      if (target === landing) return `Il vient de poser ${name(target)}, et personne ne ${he === "elle" ? "la" : "le"} garde.`;
      const before = past.get(target)?.color === him ? guards(past, target, him) : [];
      if (before.includes(origin)) return `${capital(name(target))} n'a plus de gardien : la pièce qui vient de bouger ${he === "elle" ? "la" : "le"} protégeait.`;
      if (before.length > 0) return `${capital(name(target))} n'a plus de gardien : son dernier coup a coupé la défense.`;
      return past.attackers(target, me).length > 0
        ? `${capital(name(target))} était déjà attaqué${PIECE[victim.type].past} sans gardien, et il ne l'a pas vu.`
        : `Personne ne garde ${name(target)}, et son dernier coup t'ouvre le chemin.`;
    }
  }

  // Cibles nouvelles du coup : plus grosses que la pièce qui attaque, ou sans gardien.
  const mover = best.promotion ?? best.piece;
  const targets = attacksFrom(after, best.to).filter((square) => {
    const piece = after.get(square);
    return piece?.color === him && piece.type !== "p" && (piece.type === "k" || valueOf(piece) > valueOf({ type: mover }) || guards(after, square, him).length === 0);
  });
  const isLine = (a: Square, b: Square) => {
    const direction = directionBetween(a, b);
    return direction !== null && rayFrom(a, direction).includes(b);
  };

  const motifs = detectMotifs(now, best, after);
  const gained = moves[2]?.captured && moves[2].captured !== "p" ? moves[2] : null;
  // La pièce gagnée au coup suivant, là où elle est maintenant.
  const prize = gained ? (gained.to === moves[1].to ? moves[1].from : gained.to) : null;
  const prizeNow = prize && now.get(prize)?.color === him ? prize : null;

  if (targets.length >= 2 && (motifs.includes("fork") || (prizeNow && targets.includes(prizeNow)))) {
    const pair = [...targets].sort((a, b) => Number(b === prizeNow) - Number(a === prizeNow) || valueOf(after.get(b)!) - valueOf(after.get(a)!)).slice(0, 2);
    return { id: "fork", cue: `${capital(name(pair[0], after))} et ${name(pair[1], after)} s'attaquent depuis la même case : ${best.to}.`, squares: pair };
  }

  // Une pièce derrière une autre, sur la ligne de la pièce qui joue.
  if (prizeNow && ["b", "r", "q"].includes(best.piece) && moves[1].from !== prizeNow && isLine(best.to, moves[1].from) && isLine(moves[1].from, prizeNow) && directionBetween(best.to, moves[1].from)?.join() === directionBetween(moves[1].from, prizeNow)?.join()) {
    return { id: "line", cue: `${capital(name(moves[1].from))} cache ${name(prizeNow)} : même ligne, l'un${PIECE[now.get(moves[1].from)!.type].past} derrière l'autre.`, squares: [moves[1].from, prizeNow] };
  }
  if (motifs.includes("discovered_attack")) {
    const opened = attacked(after, me).filter((square) => !attacked(now, me).includes(square) && !attacksFrom(after, best.to).includes(square) && after.get(square)?.color === him && after.get(square)?.type !== "p");
    const seen = prizeNow && opened.includes(prizeNow) ? prizeNow : opened.sort((a, b) => valueOf(after.get(b)!) - valueOf(after.get(a)!))[0];
    if (seen && (seen === prizeNow || guards(after, seen, him).length === 0)) return { id: "line", cue: `${capital(name(seen, after))} est dans la ligne d'une de tes pièces : il suffit d'écarter celle qui bouche.`, squares: [seen, best.from] };
  }

  if (best.captured && best.captured !== "p") {
    const [attackers, defenders] = [now.attackers(best.to, me).length, guards(now, best.to, him).length];
    if (attackers > defenders) {
      return { id: "overpowered", cue: `${capital(name(best.to))} est attaqué${PIECE[best.captured].past} ${attackers} fois et gardé${PIECE[best.captured].past} ${defenders} fois.`, squares: [best.to] };
    }
  }

  const pawn = moves.find(({ color, promotion, from }) => color === me && promotion && now.get(from)?.color === me) ?? (best.promotion ? best : undefined);
  const runner = pawn?.from ?? (moves.some(({ color, promotion }) => color === me && promotion) && best.piece === "p" ? best.from : null);
  if (runner) return { id: "promotion", cue: `Ton pion en ${runner} peut aller à dame : plus rien ne l'arrête à temps.`, squares: [runner] };

  if (/\+/.test(best.san)) {
    return prizeNow
      ? { id: "check", cue: `Son roi en ${king} peut recevoir un échec, et ${name(prizeNow)} tombe ensuite.`, squares: [king, prizeNow] }
      : { id: "check", cue: `Son roi en ${king} peut recevoir un échec depuis ${best.to} : il doit répondre, et tu gardes la main.`, squares: [king, best.to] };
  }

  // Une seule cible, mais il doit s'en occuper.
  const fresh = targets.filter((square) => !attacksFrom(now, best.from).includes(square) && now.get(square)?.type === after.get(square)?.type);
  const loose = fresh.find((square) => guards(now, square, him).length === 0);
  if (loose) return { id: "unguarded", cue: `Personne ne garde ${name(loose)} : une attaque dessus gagne du temps.`, squares: [loose] };
  if (fresh.length > 0) return { id: "bigger", cue: `${capital(name(fresh[0]))} peut être attaqué${PIECE[now.get(fresh[0])!.type].past} par une pièce qui vaut moins.`, squares: [fresh[0], best.from] };

  // Il pouvait prendre cette pièce, il ne l'a pas fait : elle se sauve.
  const threatened = past.attackers(best.from, him).length > 0 && now.attackers(best.from, him).length > 0;
  if (threatened && best.piece !== "p" && best.piece !== "k" && guards(now, best.from, me).length === 0) {
    return { id: "reprieve", cue: `${MINE[best.piece]} en ${best.from} était en prise, et il ne l'a pas vu : c'est le moment de t'en occuper.`, squares: [best.from] };
  }
  return null;
}

const MINE: Record<PieceSymbol, string> = { p: "Ton pion", n: "Ton cavalier", b: "Ton fou", r: "Ta tour", q: "Ta dame", k: "Ton roi" };
const attacked = (board: Chess, color: Color): Square[] => [...new Set(board.board().flat().flatMap((piece) => (piece?.color === color ? attacksFrom(board, piece.square) : [])))];
