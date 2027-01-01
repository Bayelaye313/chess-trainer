/**
 * Compare les coups des bots à ceux de vrais joueurs du même niveau, sur les
 * mêmes positions : le bot rate-t-il plus de prises et donne-t-il plus de
 * pièces qu'un humain ?
 *
 *   node --import tsx scripts/measure-bot-naturalness.mts <positions.jsonl> <modele.onnx> [positions par niveau]
 *
 * Une position par ligne : { band, fen, human, recapture } — `band` le niveau
 * des joueurs, `human` le coup joué (UCI), `recapture` la case de la dernière
 * prise. À tirer d'un fichier de https://database.lichess.org.
 */
import { fork } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { Chess } from "chess.js";
import type { EngineLine } from "../src/core/analysis/types";
import { BOT_PROFILES, HUMAN_SEARCH, WEAK_SEARCH } from "../src/core/chess/bot-profiles";
import { BOARD_TOKENS, chooseHumanMove, encodeBoard, type HumanPlay } from "../src/core/engine/human-move";
import { parseBestMove, parseInfoLine } from "../src/core/engine/uci";
import { chooseWeakMove } from "../src/core/engine/weak-move";

interface Sample {
  band: number;
  fen: string;
  human: string;
  recapture: string | null;
}

const DEPTH = 10;
/** Au-delà, la partie est jouée : une « erreur » n'y dit plus rien. */
const DECIDED_CP = 700;
const PIECE_CP = 200;
const [positions, model, count = "250", band] = process.argv.slice(2);

async function worker(level: number) {
  // Le réseau d'abord : Stockfish neutralise `fetch` sous Node, dont onnxruntime a besoin pour se charger.
  const ort = await import("onnxruntime-web");
  ort.env.wasm.numThreads = 1;
  const session = await ort.InferenceSession.create(new Uint8Array(readFileSync(model)));
  const engine = await createRequire(import.meta.url)("stockfish")("lite-single");
  const search = (fen: string, go: string, options: string[]) =>
    new Promise<{ best: string; lines: EngineLine[] }>((resolve) => {
      const ranks = new Map<number, EngineLine>();
      const sign = fen.split(" ")[1] === "w" ? 1 : -1;
      engine.listener = (text: string) => {
        const info = parseInfoLine(text);
        if (info?.pv) ranks.set(info.multipv ?? 1, { uci: info.pv[0], cp: info.scoreCp === undefined ? null : info.scoreCp * sign, mate: info.scoreMate === undefined ? null : info.scoreMate * sign });
        const best = parseBestMove(text);
        if (best) resolve({ best: best.bestMove ?? "", lines: [...ranks.values()] });
      };
      for (const option of options) engine.sendCommand(`setoption name ${option}`);
      engine.sendCommand(`position fen ${fen}`);
      engine.sendCommand(go);
    });
  const full = ["UCI_LimitStrength value false"];
  const value = (line: EngineLine | undefined, white: boolean) => (line ? (line.mate !== null ? Math.sign(line.mate) * 1500 : Math.max(-1500, Math.min(1500, line.cp ?? 0))) : 0) * (white ? 1 : -1);

  const profile = BOT_PROFILES.find((bot) => bot.nominalElo === level)!;

  const styles: Record<string, HumanPlay> = {
    "réseau brut": { ...profile.human!, rating: level, temperature: 1, topP: 1, vigilance: 0 },
    "bot": profile.human!,
  };
  const stats: Record<string, { n: number; same: number; gave: number; big: number; missed: number; loss: number }> = {};
  let free = 0;
  let inferenceMs = 0;
  const samples = readFileSync(positions, "utf8").split("\n").map((line) => JSON.parse(line) as Sample).filter((sample) => sample.band === level).slice(0, Number(count));
  for (const { fen, human, recapture } of samples) {
    const white = fen.split(" ")[1] === "w";
    const moves = new Chess(fen).moves({ verbose: true });
    if (moves.length < 2) continue;
    const top = await search(fen, `go depth ${DEPTH}`, [...full, "MultiPV value 2"]);
    const best = value(top.lines[0], white);
    if (Math.abs(best) > DECIDED_CP) continue;
    const isFree = moves.find((move) => move.lan === top.best)?.captured !== undefined && best - value(top.lines[1], white) >= PIECE_CP;
    if (isFree) free += 1;

    const played: Record<string, string> = { "vrai joueur": human };
    const { lines } = await search(fen, `go depth ${WEAK_SEARCH.depth}`, [...full, `MultiPV value ${WEAK_SEARCH.lines}`]);
    if (profile.weakPlay) played.secours = chooseWeakMove(fen, lines, profile.weakPlay, recapture)!;
    else played.secours = (await search(fen, "go depth 10", ["MultiPV value 2", "UCI_LimitStrength value true", `UCI_Elo value ${level}`])).best;
    const { lines: glance } = await search(fen, `go depth ${HUMAN_SEARCH.depth}`, [...full, `MultiPV value ${HUMAN_SEARCH.lines}`]);
    const started = performance.now();
    const logits = async (rating: number) => {
      const elo = () => new ort.Tensor("float32", [rating], [1]);
      const output = await session.run({ tokens: new ort.Tensor("float32", encodeBoard(fen), [1, 64, BOARD_TOKENS / 64]), elo_self: elo(), elo_oppo: elo() });
      return output.logits_move.data as Float32Array;
    };
    for (const [name, style] of Object.entries(styles)) played[name] = chooseHumanMove(fen, await logits(style.rating), glance, style)!;
    inferenceMs += (performance.now() - started) / 2;

    const losses = new Map<string, { loss: number; reply: boolean }>();
    const judge = async (uci: string) => {
      const known = losses.get(uci);
      if (known) return known;
      const chess = new Chess(fen);
      chess.move(uci);
      let result = { loss: 0, reply: false };
      if (uci !== top.best) {
        if (chess.isCheckmate()) result = { loss: 0, reply: false };
        else if (chess.isGameOver()) result = { loss: Math.max(0, best), reply: false };
        else {
          const after = await search(chess.fen(), `go depth ${DEPTH - 1}`, [...full, "MultiPV value 1"]);
          const reply = chess.moves({ verbose: true }).find((move) => move.lan === after.best);
          result = { loss: Math.max(0, best - value(after.lines[0], white)), reply: reply?.captured !== undefined };
        }
      }
      losses.set(uci, result);
      return result;
    };
    for (const [name, uci] of Object.entries(played)) {
      const { loss, reply } = await judge(uci);
      const row = (stats[name] ??= { n: 0, same: 0, gave: 0, big: 0, missed: 0, loss: 0 });
      row.n += 1;
      row.loss += Math.min(loss, 1000);
      if (uci === human) row.same += 1;
      if (loss >= PIECE_CP && reply) row.gave += 1;
      if (loss >= 300) row.big += 1;
      if (isFree && uci !== top.best && loss >= PIECE_CP) row.missed += 1;
    }
  }
  const percent = (part: number, whole: number) => `${((100 * part) / Math.max(1, whole)).toFixed(1)} %`.padStart(7);
  const rows = Object.entries(stats).map(([name, row]) => `  ${name.padEnd(14)} même coup ${percent(row.same, row.n)}   donne ${percent(row.gave, row.n)}   grosse erreur ${percent(row.big, row.n)}   prise ratée ${percent(row.missed, free)}   perte ${Math.round(row.loss / row.n)}`);
  process.send!(`${level} (${Object.values(stats)[0].n} positions, ${free} prises évidentes, réseau ${Math.round(inferenceMs / samples.length)} ms)\n${rows.join("\n")}`, () => process.exit(0));
}

if (band) await worker(Number(band));
else {
  const levels = BOT_PROFILES.filter((bot) => bot.searchDepth === null).map((bot) => bot.nominalElo);
  await Promise.all(levels.map((level) => new Promise<void>((resolve, reject) => {
    const child = fork(fileURLToPath(import.meta.url), [positions, model, count, String(level)], { stdio: ["ignore", "ignore", "inherit", "ipc"] });
    child.on("message", (text) => console.log(text));
    child.on("exit", (code) => (code ? reject(new Error(`Processus terminé avec le code ${code}`)) : resolve()));
  })));
}
