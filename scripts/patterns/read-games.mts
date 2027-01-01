/**
 * Lit une part des parties PGN Mentor et note, pour chaque pattern, les moments
 * où le vainqueur l'a joué. La vérification au moteur vient après.
 *
 *   node --import tsx scripts/patterns/read-games.mts <dossier pgn> <sortie.jsonl> <part> <parts>
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Chess } from "chess.js";
import { patternsAtFirstMove } from "../../src/core/patterns/detect";
import { conceptsPlayed } from "../../src/core/programme/concept-detectors";

const [folder, out, part, parts] = process.argv.slice(2);
/** Parties rapides, en ligne, à l'aveugle ou simultanées : on veut des parties sérieuses. */
const CASUAL = /blitz|rapid|bullet|speed|titled|chess\.com|lichess|chess24|banter|blind|simul|online|armageddon|playchess|amber|champions tour|exhibition|casual|\bICC\b|\bINT\b|\bINTERNET\b/i;
/** Patterns sans géométrie simple : les détecteurs du Programme, stricts eux aussi. */
const CONCEPTS: Record<string, string> = { deviation: "pilier-surcharge", attraction: "pont-levis", interference: "vanne", degagement: "ramonage", "piece-piegee": "cage", intermezzo: "soufflet" };
/** Une combinaison courte dans une partie courte : la plus parlante, et la plus rapide à lire. */
const LAST_MOVES = 6;
const MAX_PLIES = 56;
const PLIES = 5;

const seen = new Set<string>();
const rows: string[] = [];
let games = 0;
const text = readdirSync(folder).filter((name) => name.endsWith(".pgn")).sort();
const all: { file: string; pgn: string }[] = [];
for (const file of text) {
  for (const pgn of readFileSync(join(folder, file), "latin1").split(/\r?\n(?=\[Event )/)) all.push({ file: file.replace(".pgn", ""), pgn });
}
all.forEach(({ file, pgn }, number) => {
  if (number % Number(parts) !== Number(part)) return;
  const tag = (name: string) => pgn.match(new RegExp(`^\\[${name} "([^"]*)"`, "m"))?.[1] ?? "";
  const result = tag("Result");
  if (result !== "1-0" && result !== "0-1") return;
  if (CASUAL.test(`${tag("Event")} ${tag("Site")}`)) return;
  const winner = result === "1-0" ? "w" : "b";
  const moves = pgn.slice(pgn.search(/\r?\n\r?\n1\./)).trim();
  if (moves.length > 1100) return;
  const name = tag(winner === "w" ? "White" : "Black");
  const isChampion = name.startsWith(file.replace("PolgarJ", "Polgar").slice(0, 5));
  const length = Number([...moves.matchAll(/(\d+)\./g)].at(-1)?.[1] ?? 0) * 2;
  // Rejouer une partie coûte cher : seulement celles qui peuvent servir.
  const maySolve = isChampion && length <= MAX_PLIES;
  if (!maySolve && !/[+#]\s+(1-0|0-1)\s*$/.test(moves)) return;
  const board = new Chess();
  try {
    board.loadPgn(moves);
  } catch {
    return;
  }
  const history = board.history({ verbose: true });
  if (history.length < 16) return;
  games += 1;
  const uci = history.map(({ lan }) => lan);
  const key = uci.join("");
  if (seen.has(key)) return;
  seen.add(key);
  const meta = { file, blancs: tag("White"), noirs: tag("Black"), lieu: tag("Event"), site: tag("Site"), annee: tag("Date").slice(0, 4), coups: history.length, winner };
  const add = (pattern: string, ply: number, plies: number) => rows.push(JSON.stringify({ pattern, ply, fenBefore: history[ply - 1].before, setup: uci[ply - 1], fen: history[ply].before, line: uci.slice(ply, ply + plies), ...meta }));

  const last = history.length - 1;
  if (board.isCheckmate()) {
    for (const mate of patternsAtFirstMove({ fen: history[last].before, line: [uci[last]] }).filter((id) => id.startsWith("mat-"))) {
      for (const back of [4, 2]) if (last - back > 0) { add(mate, last - back, back + 1); break; }
    }
  } else if (history[last].color === winner) {
    rows.push(JSON.stringify({ pattern: "abandon", ply: last, fenBefore: history[last - 1].before, setup: uci[last - 1], fen: history[last].before, line: [uci[last]], after: board.fen(), ...meta }));
  }
  if (!maySolve) return;
  for (let ply = last; ply > Math.max(12, last - LAST_MOVES * 2); ply -= 1) {
    if (history[ply].color !== winner) continue;
    const line = uci.slice(ply, ply + PLIES);
    const fen = history[ply].before;
    for (const id of patternsAtFirstMove({ fen, line })) if (id !== "coup-tranquille" && !id.startsWith("mat-")) add(id, ply, PLIES);
    const previous = { fenBefore: history[ply - 1].before, uci: uci[ply - 1] };
    const concepts = conceptsPlayed({ fen, line, previous });
    for (const [id, concept] of Object.entries(CONCEPTS)) if (concepts.includes(concept)) add(id, ply, PLIES);
  }
});
writeFileSync(out, rows.join("\n"));
console.log(part, Math.round(performance.now()), games, rows.length);
