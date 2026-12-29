/**
 * Finales élémentaires absentes de la base Lichess (on n'y joue presque jamais
 * contre un roi seul) : positions COMPOSÉES, annoncées comme telles dans leur
 * source, au format du mineur — `fill-themes.mts` contrôle ensuite l'unicité.
 *
 *  - Dame, Tour ou deux Fous contre roi : mat en 2 ou 3, ligne de Stockfish ;
 *  - Pion contre roi : un seul coup gagne, le deuxième meilleur annule.
 *
 *   node --import tsx scripts/academy-mining/compose-endgames.mts <candidats.json>
 *
 * Tirage déterministe : relancer le script redonne les mêmes positions.
 */
import { writeFileSync } from "node:fs";
import { Chess, type PieceSymbol, type Square } from "chess.js";
import { StockfishProcess } from "../../src/server/engine/stockfish-process";

const [outPath] = process.argv.slice(2);
if (!outPath) throw new Error("usage : compose-endgames.mts <candidats.json>");
const PER_KIND = 40;

const KINDS = [
  { theme: "cm-mat-roi-et-dame-contre-roi", pieces: ["q"], label: "roi et dame contre roi" },
  { theme: "eg-mats-de-force-ecrasante", pieces: ["r"], label: "roi et tour contre roi" },
  { theme: "eg-mats-de-force-ecrasante", pieces: ["b", "b"], label: "roi et deux fous contre roi" },
  { theme: "eg-face-au-roi-seul", pieces: ["p"], label: "roi et pion contre roi" },
] as const;

let seed = 20261228;
const random = (n: number) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return Math.floor((seed / 2 ** 32) * n); };
const square = (file: number, rank: number) => `${"abcdefgh"[file]}${rank + 1}` as Square;
const distance = (a: Square, b: Square) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(+a[1] - +b[1]));

function drawPosition(pieces: readonly PieceSymbol[]): string | null {
  const board = new Chess();
  board.clear();
  const pawn = pieces[0] === "p";
  // Mats : roi noir au bord. Pion : partout devant lui.
  const black = pawn ? square(random(8), 3 + random(5)) : square(random(8), 7);
  const white = square(random(8), random(8));
  if (distance(white, black) < 2 || distance(white, black) > 3) return null;
  board.put({ type: "k", color: "b" }, black);
  board.put({ type: "k", color: "w" }, white);
  const used = new Set<Square>([black, white]);
  for (const type of pieces) {
    const at = square(random(8), pawn ? 1 + random(5) : random(8));
    if (used.has(at) || !board.put({ type, color: "w" }, at)) return null;
    if (pawn && (distance(at, white) > 2 || distance(at, black) > 3)) return null;
    used.add(at);
  }
  const placement = board.fen().split(" ")[0];
  try {
    if (new Chess(`${placement} b - - 0 1`).inCheck() || new Chess(`${placement} w - - 0 1`).isGameOver()) return null;
  } catch {
    return null;
  }
  return `${placement} w - - 0 1`;
}

const engine = await StockfishProcess.start();
const out: Record<string, object[]> = {};
for (const { theme, pieces, label } of KINDS) {
  const seen = new Set<string>();
  for (let tries = 0; seen.size < PER_KIND && tries < 200_000; tries += 1) {
    const fen = drawPosition(pieces);
    if (!fen || seen.has(fen)) continue;
    const [best, second] = await engine.analyse(fen, 12, 2);
    const pawn = pieces[0] === "p";
    if (pawn ? !(best && second && (best.kind === "mate" ? best.v > 0 : best.v > 400) && second.kind === "cp" && Math.abs(second.v) < 60) : !(best?.kind === "mate" && (best.v === 2 || best.v === 3))) continue;
    const board = new Chess(fen);
    const plies = pawn ? 3 : best.v * 2 - 1;
    if (best.pv.length < plies) continue;
    const solutionSan = best.pv.slice(0, plies).map((uci) => board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san);
    if (!pawn && !board.isCheckmate()) continue;
    seen.add(fen);
    const id = `composee-${label.replace(/\W+/g, "-")}-${seen.size}`;
    (out[theme] ??= []).push({
      id, rating: pawn ? 1200 : 700 + 200 * best.v, popularity: 100, themes: "", gameUrl: id, startFen: fen, solutionSan,
      source: `Position composée (${label}) — ${pawn ? "un seul coup gagne, vérifié par Stockfish" : `mat en ${best.v}, vérifié par Stockfish`}`,
    });
  }
  console.log(label, seen.size);
}
engine.quit();
writeFileSync(outPath, JSON.stringify({ out }));
