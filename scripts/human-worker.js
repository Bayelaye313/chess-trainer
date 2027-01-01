/**
 * Worker du réseau Maia-3 (voir `src/client/engine/human-engine.ts`), copié
 * dans public/engine/maia/ par setup-engine.mjs, à côté d'onnxruntime et du
 * modèle : comme Stockfish, il se charge en statique, hors du bundler.
 *
 * Messages reçus : { id, tokens: Float32Array, rating } ; { id } seul = chargement.
 * Réponses : { id, logits } ou { id, error }.
 */
/* global importScripts, ort */
importScripts("ort.wasm.min.js");
ort.env.wasm.wasmPaths = new URL("./", self.location.href).href;
// onnxruntime n'utilise plusieurs threads que sur une page isolée (COOP/COEP).
ort.env.wasm.numThreads = Math.max(1, Math.min(4, (navigator.hardwareConcurrency ?? 4) - 1));

let session = null;
function load() {
  session ??= fetch("maia3.onnx")
    .then((response) => {
      if (!response.ok) throw new Error(`Modèle introuvable (${response.status})`);
      return response.arrayBuffer();
    })
    .then((bytes) => ort.InferenceSession.create(new Uint8Array(bytes)));
  return session;
}

self.onmessage = async ({ data: { id, tokens, rating } }) => {
  try {
    const network = await load();
    if (!tokens) return self.postMessage({ id });
    const elo = () => new ort.Tensor("float32", [rating], [1]);
    const output = await network.run({
      tokens: new ort.Tensor("float32", tokens, [1, 64, tokens.length / 64]),
      elo_self: elo(),
      elo_oppo: elo(),
    });
    self.postMessage({ id, logits: output.logits_move.data });
  } catch (cause) {
    self.postMessage({ id, error: cause instanceof Error ? cause.message : String(cause) });
  }
};
