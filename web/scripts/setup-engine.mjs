/**
 * Copie les binaires Stockfish WASM du package npm vers public/engine/, et y
 * installe le réseau des bots humains (Maia-3) avec son moteur d'exécution.
 *
 * Le glue JS de Stockfish se charge directement comme Worker classique
 * (`new Worker('/engine/stockfish-18-lite.js')`) et résout son .wasm par
 * convention de nom, à côté de lui. Le passer par le bundler casserait cette
 * résolution — d'où la copie en statique.
 *
 * Idempotent : relance à volonté (hook postinstall).
 */
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "node_modules", "stockfish", "bin");
const dest = join(root, "public", "engine");

// Builds "lite" uniquement : ~7 Mo contre ~113 Mo pour les complètes, et déjà
// très au-dessus du niveau humain. multi-thread + repli single-thread.
const FILES = [
  "stockfish-18-lite.js",
  "stockfish-18-lite.wasm",
  "stockfish-18-lite-single.js",
  "stockfish-18-lite-single.wasm",
];

const exists = (p) =>
  stat(p).then(
    () => true,
    () => false,
  );

if (!(await exists(src))) {
  console.error(
    "[setup-engine] package 'stockfish' introuvable — lance `npm install` d'abord.",
  );
  process.exit(1);
}

await mkdir(dest, { recursive: true });

for (const file of FILES) {
  await copyFile(join(src, file), join(dest, file));
}

console.log(`[setup-engine] ${FILES.length} fichiers copiés vers public/engine/`);

/**
 * Bots humains : onnxruntime depuis npm, le worker depuis ce dossier, et le
 * modèle Maia-3 (45 Mo, AGPL-3.0, CSSLab, université de Toronto) téléchargé une
 * fois à une version figée. Il n'entre pas dans le dépôt.
 */
const MODEL_URL =
  "https://raw.githubusercontent.com/CSSLab/maia-platform-frontend/391ba4f25f25a2bd3f9ba253f24a1a1c33eee96d/public/maia3/maia3_simplified.onnx";
const MODEL_SHA256 = "47172964fecdc8ee8018e15059dc679baef550766bc7adacec227ada1288624b";

const maia = join(dest, "maia");
const model = join(maia, "maia3.onnx");
const isModel = (bytes) => createHash("sha256").update(bytes).digest("hex") === MODEL_SHA256;

// Une panne ici ne doit pas faire échouer `npm install` : les bots gardent leur jeu de secours.
try {
  await mkdir(maia, { recursive: true });
  const ort = join(root, "node_modules", "onnxruntime-web", "dist");
  for (const file of ["ort.wasm.min.js", "ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm"]) {
    await copyFile(join(ort, file), join(maia, file));
  }
  await copyFile(join(root, "scripts", "human-worker.js"), join(maia, "human-worker.js"));

  if (!(await exists(model)) || !isModel(await readFile(model))) {
    console.log("[setup-engine] téléchargement du réseau des bots (45 Mo)…");
    const response = await fetch(MODEL_URL, { signal: AbortSignal.timeout(300_000) });
    if (!response.ok) throw new Error(`réponse ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!isModel(bytes)) throw new Error("fichier reçu différent de celui attendu");
    await writeFile(`${model}.tmp`, bytes);
    await rename(`${model}.tmp`, model);
  }
  console.log("[setup-engine] réseau des bots prêt dans public/engine/maia/");
} catch (cause) {
  console.warn(
    `[setup-engine] réseau des bots non installé (${cause.message}) : ils joueront en mode de secours. Relance \`npm run setup:engine\`.`,
  );
}
