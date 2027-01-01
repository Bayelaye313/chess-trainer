/**
 * Mesure la force des bots (`core/chess/bot-profiles.ts`) par matchs. Sans
 * mode : les bots débutants de SECOURS, ancrés sur Stockfish `UCI_Elo 1320`, son plancher calibré.
 *
 *   node --import tsx scripts/measure-bot-levels.mts [parties par match] [processus]
 *   node --import tsx scripts/measure-bot-levels.mts precision [parties par niveau]
 *   node --import tsx scripts/measure-bot-levels.mts humain [parties par niveau] [processus] [id:rating:vigilance …]
 *
 * `humain` mesure les bots tels qu'on les affronte (réseau Maia-3), chacun
 * contre le même réseau imitant tel quel un joueur Lichess de son niveau, Expert contre Champion. Les triplets essaient d'autres réglages.
 *
 * `precision` mesure la précision (`computeAccuracy`) de joueurs Lichess imités,
 * chacun contre lui-même : c'est la table d'étalonnage de `core/analysis/performance-rating.ts`.
 *
 * Chaîne : le niveau le plus fort contre 1320, puis chaque niveau contre celui
 * du dessus (un écart de 700 points ne se mesure pas directement). L'échelle
 * de ce mode est celle des moteurs, pas un classement Lichess ou Chess.com.
 */
import { fork } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { Chess } from "chess.js";
import { evaluateMove } from "../src/core/analysis/evaluate-move";
import { computeAccuracy } from "../src/core/analysis/timeline";
import type { EngineLine, PositionAnalyser } from "../src/core/analysis/types";
import { BOT_PROFILES, HUMAN_SEARCH, WEAK_SEARCH, type BotProfile } from "../src/core/chess/bot-profiles";
import type { MoveQuality } from "../src/core/chess/types";
import { BOARD_TOKENS, chooseHumanMove, encodeBoard, type HumanPlay } from "../src/core/engine/human-move";
import { parseBestMove, parseInfoLine } from "../src/core/engine/uci";
import { chooseWeakMove } from "../src/core/engine/weak-move";

const ANCHOR = 1320;
const MAX_PLIES = 240;
/** Un peu moins que l'application (16) : la précision en dépend peu, le temps de mesure beaucoup. */
const ACCURACY_DEPTH = 12;
const weakBots = BOT_PROFILES.filter((profile) => profile.weakPlay !== null);

/** Un bot débutant de secours, un bot humain (« humain:id[:rating:vigilance] »), un joueur Lichess imité tel quel, gaffes comprises (« joueur:classement »), ou Stockfish bridé à cet `UCI_Elo`. */
type Side = BotProfile | HumanPlay | number;
function sideOf(spec: string): Side {
  const [kind, id, rating, vigilance] = spec.split(":");
  if (kind === "joueur") return { rating: Number(id), temperature: 1, topP: 1, vigilance: 0 };
  if (kind !== "humain") return weakBots.find((bot) => bot.id === kind) ?? Number(kind);
  const human = BOT_PROFILES.find((bot) => bot.id === id)!.human!;
  return rating ? { ...human, rating: Number(rating), vigilance: Number(vigilance) } : human;
}

async function loadNetwork() {
  const ort = await import("onnxruntime-web");
  ort.env.wasm.numThreads = 1;
  const session = await ort.InferenceSession.create(new Uint8Array(readFileSync(new URL("../public/engine/maia/maia3.onnx", import.meta.url))));
  return async (fen: string, rating: number) => {
    const elo = () => new ort.Tensor("float32", [rating], [1]);
    const output = await session.run({ tokens: new ort.Tensor("float32", encodeBoard(fen), [1, 64, BOARD_TOKENS / 64]), elo_self: elo(), elo_oppo: elo() });
    return output.logits_move.data as Float32Array;
  };
}

/** Moteur WASM sous Node, et choix de coup de chaque camp. */
async function createPlayer(withNetwork = false) {
  // Le réseau d'abord : Stockfish neutralise `fetch` sous Node, dont onnxruntime a besoin pour se charger.
  const network = withNetwork ? await loadNetwork() : null;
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
    const scan = "vigilance" in side ? HUMAN_SEARCH : WEAK_SEARCH;
    const { lines } = await search(fen, `go depth ${scan.depth}`, ["UCI_LimitStrength value false", `MultiPV value ${scan.lines}`]);
    if ("vigilance" in side) return chooseHumanMove(fen, await network!(fen, side.rating), lines, side)!;
    const last = chess.history({ verbose: true }).at(-1);
    return chooseWeakMove(fen, lines, side.weakPlay!, last?.captured ? last.to : null)!;
  }

  return { search, choose };
}

async function worker(aId: string, bId: string, games: number) {
  const { search, choose } = await createPlayer(/humain|joueur/.test(aId + bId));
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
  const { search, choose } = await createPlayer(id.startsWith("joueur"));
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
  const levels = [600, 850, 1150, 1500, 2000, 2300].map((elo) => ({ id: `joueur:${elo}`, elo }));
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
else if (mode === "humain") {
  const [games = "60", processes = "5", ...tries] = args;
  const bots = tries.length > 0 ? tries : BOT_PROFILES.filter((bot) => bot.human).map((bot) => bot.id);
  const perMatch = Math.max(1, Math.floor(Number(processes) / bots.length));
  await Promise.all(
    bots.map(async (spec) => {
      const profile = BOT_PROFILES.find((bot) => bot.id === spec.split(":")[0])!;
      const played = Math.max(2, Math.round(Number(games) / perMatch / 2) * 2) * perMatch;
      // Au-dessus de Champion, le réseau resserre les écarts : ses joueurs imités ne servent plus de repère.
      const champion = BOT_PROFILES.find((bot) => bot.id === "champion")!;
      const aboveChampion = profile.nominalElo > champion.nominalElo;
      const anchorElo = aboveChampion ? champion.nominalElo : profile.nominalElo;
      const score = await match(`humain:${spec}`, aboveChampion ? "humain:champion" : `joueur:${anchorElo}`, Number(games), perMatch);
      const s = Math.min(1 - 0.5 / played, Math.max(0.5 / played, score));
      const margin = (1.96 * 400) / Math.LN10 / Math.sqrt(played * s * (1 - s));
      console.log(`${spec.padEnd(18)} ${(score * 100).toFixed(1).padStart(5)} % contre ${aboveChampion ? "Champion" : "un joueur"} ${anchorElo} (${played} parties)  →  ${Math.round(anchorElo + 400 * Math.log10(s / (1 - s)))} ± ${Math.round(margin)}`);
    }),
  );
} else if (mode === "precision") await measureAccuracy(Number(args[0] ?? 10));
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
