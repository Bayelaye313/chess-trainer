/**
 * Mesure la force des bots débutants (`core/chess/bot-profiles.ts`) par matchs,
 * ancrés sur Stockfish `UCI_Elo 1320`, son plancher calibré.
 *
 *   node --import tsx scripts/measure-bot-levels.mts [parties par match] [processus]
 *   node --import tsx scripts/measure-bot-levels.mts precision [parties par niveau]
 *
 * `precision` mesure la précision (`computeAccuracy`) de chaque niveau contre
 * lui-même : c'est la table d'étalonnage de `core/analysis/performance-rating.ts`.
 *
 * Chaîne : le niveau le plus fort contre 1320, puis chaque niveau contre celui
 * du dessus (un écart de 700 points ne se mesure pas directement). L'échelle
 * est celle des moteurs : ce n'est PAS un classement Lichess ou Chess.com.
 */
import { fork } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { Chess } from "chess.js";
import { evaluateMove } from "../src/core/analysis/evaluate-move";
import { computeAccuracy } from "../src/core/analysis/timeline";
import type { EngineLine, PositionAnalyser } from "../src/core/analysis/types";
import { BOT_PROFILES, WEAK_SEARCH, type BotProfile } from "../src/core/chess/bot-profiles";
import type { MoveQuality } from "../src/core/chess/types";
import { parseBestMove, parseInfoLine } from "../src/core/engine/uci";
import { chooseWeakMove } from "../src/core/engine/weak-move";

const ANCHOR = 1320;
const MAX_PLIES = 240;
/** Un peu moins que l'application (16) : la précision en dépend peu, le temps de mesure beaucoup. */
const ACCURACY_DEPTH = 12;
const weakBots = BOT_PROFILES.filter((profile) => profile.weakPlay !== null);

/** Un bot débutant, ou Stockfish bridé à cet `UCI_Elo`. */
type Side = BotProfile | number;
const sideOf = (id: string): Side => weakBots.find((bot) => bot.id === id) ?? Number(id);

/** Moteur WASM sous Node, et choix de coup de chaque camp. */
async function createPlayer() {
  const engine = await createRequire(import.meta.url)("stockfish")("lite-single");
  const search = (fen: string, go: string, options: string[]) =>
    new Promise<{ best: string | null; lines: EngineLine[] }>((resolve) => {
      const ranks = new Map<number, EngineLine>();
      const sign = fen.split(" ")[1] === "w" ? 1 : -1;
      engine.listener = (text: string) => {
        const info = parseInfoLine(text);
        if (info?.pv) {
          ranks.set(info.multipv ?? 1, {
            uci: info.pv[0],
            cp: info.scoreCp === undefined ? null : info.scoreCp * sign,
            mate: info.scoreMate === undefined ? null : info.scoreMate * sign,
          });
        }
        const best = parseBestMove(text);
        if (best) resolve({ best: best.bestMove, lines: [...ranks.values()] });
      };
      for (const option of options) engine.sendCommand(`setoption name ${option}`);
      engine.sendCommand(`position fen ${fen}`);
      engine.sendCommand(go);
    });

  async function choose(chess: Chess, side: Side): Promise<string> {
    const fen = chess.fen();
    if (typeof side === "number") {
      // Bridé, Stockfish fixe son choix à une profondeur qui dépend du niveau (moins de 10 jusqu'à 2600) : chercher plus loin n'y change rien.
      const { best } = await search(fen, `go depth ${side <= ANCHOR ? 5 : 10}`, ["MultiPV value 2", "UCI_LimitStrength value true", `UCI_Elo value ${side}`]);
      return best!;
    }
    const { lines } = await search(fen, `go depth ${WEAK_SEARCH.depth}`, ["UCI_LimitStrength value false", `MultiPV value ${WEAK_SEARCH.lines}`]);
    const last = chess.history({ verbose: true }).at(-1);
    return chooseWeakMove(fen, lines, side.weakPlay!, last?.captured ? last.to : null)!;
  }

  return { search, choose };
}

async function worker(aId: string, bId: string, games: number) {
  const { search, choose } = await createPlayer();
  let score = 0;
  for (let game = 0; game < games; game += 1) {
    const chess = new Chess();
    const aIsWhite = game % 2 === 0;
    while (!chess.isGameOver() && chess.history().length < MAX_PLIES) {
      const aToMove = (chess.turn() === "w") === aIsWhite;
      chess.move(await choose(chess, sideOf(aToMove ? aId : bId)));
    }
    let white = 0.5;
    if (chess.isCheckmate()) white = chess.turn() === "w" ? 0 : 1;
    else if (!chess.isGameOver()) {
      const { lines } = await search(chess.fen(), "go depth 10", ["UCI_LimitStrength value false", "MultiPV value 1"]);
      const cp = lines[0]?.mate ? Math.sign(lines[0].mate) * 1000 : (lines[0]?.cp ?? 0);
      white = cp > 400 ? 1 : cp < -400 ? 0 : 0.5;
    }
    score += aIsWhite ? white : 1 - white;
  }
  process.send!(score, () => process.exit(0));
}

/** Précision et nombre de coups de chaque camp, le niveau `id` jouant contre lui-même. */
async function accuracyWorker(id: string, games: number) {
  const { search, choose } = await createPlayer();
  const analyser: PositionAnalyser = {
    async analyse(fen) {
      const { best, lines } = await search(fen, `go depth ${ACCURACY_DEPTH}`, ["UCI_LimitStrength value false", "MultiPV value 2"]);
      const [first, second] = lines;
      return { cp: first?.cp ?? null, mate: first?.mate ?? null, bestMoveUci: best, pv: [], depth: ACCURACY_DEPTH, lines, secondBest: second ? { cp: second.cp, mate: second.mate } : null };
    },
  };
  const samples: [accuracy: number, moves: number][] = [];
  for (let game = 0; game < games; game += 1) {
    const chess = new Chess();
    const qualities = { w: [] as { quality: MoveQuality }[], b: [] as { quality: MoveQuality }[] };
    while (!chess.isGameOver() && chess.history().length < 120) {
      const fen = chess.fen();
      const last = chess.history({ verbose: true }).at(-1);
      const uci = await choose(chess, sideOf(id));
      qualities[chess.turn()].push(await evaluateMove(analyser, fen, uci, {}, last ? { to: last.to, wasCapture: Boolean(last.captured) } : null));
      chess.move(uci);
    }
    for (const side of [qualities.w, qualities.b]) samples.push([computeAccuracy(side)!, side.length]);
  }
  process.send!(samples, () => process.exit(0));
}

function runWorker<T>(args: string[]): Promise<T> {
  return new Promise((resolve, reject) => {
    const child = fork(fileURLToPath(import.meta.url), args, { stdio: ["ignore", "ignore", "inherit", "ipc"] });
    child.on("message", (message) => resolve(message as T));
    child.on("exit", (code) => code && reject(new Error(`Processus terminé avec le code ${code}`)));
  });
}

async function measureAccuracy(games: number) {
  const levels = [...weakBots.map((bot) => ({ id: bot.id as string, elo: bot.nominalElo })), ...[1500, 1750, 2000, 2300, 2600].map((elo) => ({ id: String(elo), elo }))];
  await Promise.all(
    levels.map(async ({ id, elo }) => {
      const samples = await runWorker<[number, number][]>(["accuracy", id, String(games)]);
      const mean = samples.reduce((sum, [accuracy]) => sum + accuracy, 0) / samples.length;
      const deviation = Math.sqrt(samples.reduce((sum, [accuracy]) => sum + (accuracy - mean) ** 2, 0) / (samples.length - 1));
      const moves = samples.reduce((sum, [, count]) => sum + count, 0) / samples.length;
      console.log(`${String(elo).padStart(4)}  précision ${mean.toFixed(1)} % (écart-type ${deviation.toFixed(1)}, ${Math.round(moves)} coups, ${samples.length} mesures)`);
    }),
  );
}

function match(aId: string, bId: string, games: number, processes: number): Promise<number> {
  const share = Math.max(2, Math.round(games / processes / 2) * 2);
  const runs = Array.from({ length: processes }, () => runWorker<number>(["match", aId, bId, String(share)]));
  return Promise.all(runs).then((scores) => scores.reduce((sum, score) => sum + score, 0) / (share * processes));
}

const [mode, ...args] = process.argv.slice(2);
if (mode === "match") await worker(args[0], args[1], Number(args[2]));
else if (mode === "accuracy") await accuracyWorker(args[0], Number(args[1]));
else if (mode === "precision") await measureAccuracy(Number(args[0] ?? 10));
else {
  const games = Number(mode ?? 200);
  const processes = Number(args[0] ?? 9);
  const ladder = [...weakBots].reverse().map((bot) => bot.id as string);
  const perMatch = Math.max(1, Math.floor(processes / ladder.length));
  const started = Date.now();
  // Les matchs sont indépendants : tous en parallèle.
  const scores = await Promise.all(ladder.map((id, i) => match(id, i === 0 ? String(ANCHOR) : ladder[i - 1], games, perMatch)));
  let elo = ANCHOR;
  let variance = 0;
  ladder.forEach((id, i) => {
    const s = Math.min(1 - 0.5 / games, Math.max(0.5 / games, scores[i]));
    const slope = 400 / Math.LN10 / (s * (1 - s));
    elo += 400 * Math.log10(s / (1 - s));
    variance += (slope * slope * s * (1 - s)) / games;
    console.log(`${id.padEnd(10)} contre ${(i === 0 ? "sf1320" : ladder[i - 1]).padEnd(10)} ${(scores[i] * 100).toFixed(1)} %  →  ${Math.round(elo)} ± ${Math.round(1.96 * Math.sqrt(variance))}`);
  });
  console.log(`${Math.round((Date.now() - started) / 1000)} s`);
}
