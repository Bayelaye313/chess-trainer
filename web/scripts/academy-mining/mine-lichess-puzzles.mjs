/**
 * Étape 1 du pipeline (voir README.md) : une seule passe sur la base officielle
 * des puzzles Lichess (CC0, ~6 M lignes), chaque puzzle rejoué UNE fois par
 * chess.js puis soumis à un détecteur GÉOMÉTRIQUE par thème (`D[themeId]`) —
 * on ne se fie jamais au seul tag Lichess, la définition du thème est vérifiée
 * sur l'échiquier (sources des définitions en commentaire de chaque groupe).
 *
 *   node scripts/academy-mining/mine-lichess-puzzles.mjs <lichess_db_puzzle.csv.zst> <candidats.json>
 *
 * Options (variables d'environnement) :
 *   ONLY=th1,th2          ne lancer que ces détecteurs
 *   MINPOP / MINPLAYS     préfiltre qualité Lichess (défaut 75 / 100)
 *   MAXROWS=n             essai rapide sur les n premières lignes
 *   SHARD=i/n             ne traiter qu'une ligne sur n (n processus en parallèle, un fichier de sortie chacun)
 *   PREFILTER_GRUNFELD=1  préfiltre texte (pions d4+e4 blancs) pour accélérer
 *   PREFILTER_TAGS=<regex> préfiltre sur la colonne Themes (ex. equality), avant tout rejeu
 *   PREFILTER_MAXPIECES=n  préfiltre : au plus n pièces (rois et pions compris) dans la FEN de départ
 *                         une passe dédiée à `ps-la-structure-grunfeld`
 */
import { openSync, readSync, closeSync, fstatSync, writeFileSync } from "node:fs";
import * as zlib from "node:zlib";
import { Chess } from "chess.js";

const [csvPath, outPath] = process.argv.slice(2);
if (!csvPath || !outPath) {
  console.error("usage: node mine-lichess-puzzles.mjs <lichess_db_puzzle.csv.zst> <candidats.json>");
  process.exit(1);
}

// ── zstd tolérant (repris de scripts/convert-lichess-puzzles-csv.ts) ──────────
const MASK = 0xfffffff0, BASE = 0x184d2a50, REAL = [0x28, 0xb5, 0x2f, 0xfd], CHUNK = 65536, MARGIN = 4 * CHUNK;
function findSkipFrame(fd, size, start, end) {
  const len = Math.min(end, size) - start;
  if (len <= 0) return null;
  const buf = Buffer.alloc(len);
  readSync(fd, buf, 0, len, start);
  for (let i = 0; i + 8 <= len; i++) {
    if ((buf.readUInt32LE(i) & MASK) >>> 0 !== BASE) continue;
    const after = start + i + 8 + buf.readUInt32LE(i + 4);
    if (after === size) return after;
    if (after + 4 > size) continue;
    const c = Buffer.alloc(4);
    readSync(fd, c, 0, 4, after);
    if (c[0] === REAL[0] && c[1] === REAL[1] && c[2] === REAL[2] && c[3] === REAL[3]) return after;
  }
  return null;
}
async function eachLine(path, onLine) {
  const fd = openSync(path, "r");
  const size = fstatSync(fd).size;
  let abs = 0, leftover = "";
  while (abs < size) {
    const seg = abs;
    abs = await new Promise((resolve, reject) => {
      const d = zlib.createZstdDecompress();
      let fed = 0, settled = false;
      d.on("data", (chunk) => {
        leftover += chunk.toString("utf8");
        let i;
        while ((i = leftover.indexOf("\n")) !== -1) { const l = leftover.slice(0, i); leftover = leftover.slice(i + 1); try { onLine(l); } catch {} }
      });
      d.on("error", (err) => {
        if (settled) return;
        settled = true;
        const f = findSkipFrame(fd, size, seg, seg + fed + MARGIN);
        if (f === null) return reject(err);
        leftover = "";
        resolve(f);
      });
      d.on("close", () => { if (!settled) { settled = true; resolve(size); } });
      (function feed() {
        if (settled) return;
        if (seg + fed >= size) return d.end();
        const n = Math.min(CHUNK, size - seg - fed);
        const b = Buffer.alloc(n);
        fed += readSync(fd, b, 0, n, seg + fed);
        const ok = d.write(b);
        if (settled) return;
        if (ok) setImmediate(feed); else d.once("drain", feed);
      })();
    });
  }
  closeSync(fd);
}

// ── Géométrie ────────────────────────────────────────────────────────────────
const F = "abcdefgh";
const fileOf = (sq) => sq.charCodeAt(0) - 97;
const rankOf = (sq) => +sq[1] - 1;
const sqOf = (f, r) => (f < 0 || f > 7 || r < 0 || r > 7 ? null : F[f] + (r + 1));
const isLight = (sq) => (fileOf(sq) + rankOf(sq)) % 2 === 1;
const rel = (sq, color) => (color === "w" ? rankOf(sq) + 1 : 8 - rankOf(sq)); // rangée relative 1..8
const opp = (c) => (c === "w" ? "b" : "w");
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function between(a, b) {
  const df = fileOf(b) - fileOf(a), dr = rankOf(b) - rankOf(a);
  if (!(df === 0 || dr === 0 || Math.abs(df) === Math.abs(dr))) return null;
  const sf = Math.sign(df), sr = Math.sign(dr), out = [];
  for (let f = fileOf(a) + sf, r = rankOf(a) + sr; f !== fileOf(b) || r !== rankOf(b); f += sf, r += sr) out.push(sqOf(f, r));
  return out;
}
function around(sq) { const out = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) if (df || dr) { const s = sqOf(fileOf(sq) + df, rankOf(sq) + dr); if (s) out.push(s); } return out; }
function pieces(c, color, type) { return c.board().flat().filter((p) => p && (!color || p.color === color) && (!type || p.type === type)); }
function kingSq(c, color) { return pieces(c, color, "k")[0].square; }
function material(c, color) { return pieces(c, color).reduce((s, p) => s + VAL[p.type], 0); }
function pawnsOf(c, color) { return pieces(c, color, "p").map((p) => p.square); }
/** La case `sq` peut-elle un jour être attaquée par un pion de `byColor` ? (pion d'une colonne voisine encore « derrière » la case) */
function pawnCanAttack(c, sq, byColor) {
  const f = fileOf(sq), r = rankOf(sq);
  return pawnsOf(c, byColor).some((p) => Math.abs(fileOf(p) - f) === 1 && (byColor === "w" ? rankOf(p) < r : rankOf(p) > r));
}
function defendedByPawn(c, sq, color) {
  const back = color === "w" ? -1 : 1;
  return [-1, 1].some((df) => { const s = sqOf(fileOf(sq) + df, rankOf(sq) + back); const p = s && c.get(s); return p && p.type === "p" && p.color === color; });
}
const isDiscovered = (fenAfter, mv, defenderKing, me) => !new Chess(fenAfter).attackers(defenderKing, me).includes(mv.to);

// ── Contexte d'un puzzle (rejoué UNE fois) ───────────────────────────────────
function buildCtx(fen, uci) {
  const c = new Chess(fen);
  c.move({ from: uci[0].slice(0, 2), to: uci[0].slice(2, 4), promotion: uci[0][4] });
  const startFen = c.fen(), me = c.turn(), them = opp(me);
  const fens = [startFen], mvs = [];
  for (const u of uci.slice(1)) { mvs.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })); fens.push(c.fen()); }
  const start = new Chess(startFen);
  return { startFen, me, them, mvs, fens, final: c, start, mate: c.isCheckmate(), san: mvs.map((m) => m.san), solver: mvs.filter((_, i) => i % 2 === 0) };
}

// ── Détecteurs : thème → (ctx, tags) => info|null ────────────────────────────
const D = {};
const mateBy = (ctx, type) => ctx.mate && ctx.mvs.at(-1).piece === type && ctx.mvs.at(-1).color === ctx.me;
const decisive = (t) => /crushing|mate/.test(t);
const gain = (t) => /crushing|advantage/.test(t) && !/\bmate\b/.test(t);

// Lot 1
/** Sacrifice grec strict : Fxh7+ (Fxh2+), le roi g8 (g1) reprend, Cg5+ (Cg4+), puis la Dame du solveur arrive en h5 (h4). */
D["tm-le-sacrifice-grec"] = (x, t) => {
  const [h7, g8, g5, h5] = x.me === "w" ? ["h7", "g8", "g5", "h5"] : ["h2", "g1", "g4", "h4"];
  const k = x.start.get(g8);
  if (!decisive(t) || !k || k.type !== "k" || k.color !== x.them) return null;
  const [m1, m2, m3] = x.mvs;
  if (!m1 || m1.piece !== "b" || m1.to !== h7 || !m1.captured || !m1.san.includes("+")) return null;
  if (!m2 || m2.piece !== "k" || m2.to !== h7) return null; // le roi accepte le cadeau
  if (!m3 || m3.piece !== "n" || m3.to !== g5 || !m3.san.includes("+")) return null;
  return x.solver.some((m) => m.piece === "q" && m.to === h5) ? {} : null;
};
/** Canon d'Alekhine strict : sur une colonne sans pion du solveur, T + T + D du solveur consécutives (Dame la plus en arrière), et le 1er coup est joué par la Tour de tête le long de cette colonne. */
D["tm-le-canon-d-alekhine"] = (x, t) => {
  if (!decisive(t)) return null;
  const b = x.start.board();
  for (let f = 0; f < 8; f++) {
    const col = []; // du camp du solveur vers l'adversaire
    for (let r = 0; r < 8; r++) col.push(b[x.me === "w" ? 7 - r : r][f]);
    if (col.some((p) => p && p.type === "p" && p.color === x.me)) continue;
    const occupied = col.map((p, i) => ({ p, i })).filter((o) => o.p);
    for (let j = 0; j + 2 < occupied.length; j++) {
      const [q, r1, r2] = occupied.slice(j, j + 3);
      if (q.p.color !== x.me || q.p.type !== "q" || r1.p.color !== x.me || r1.p.type !== "r" || r2.p.color !== x.me || r2.p.type !== "r") continue;
      const sq = (o) => F[f] + (x.me === "w" ? o.i + 1 : 8 - o.i);
      const first = x.mvs[0];
      return first.from === sq(r2) && first.to[0] === F[f] ? { battery: [sq(q), sq(r1), sq(r2)] } : null;
    }
  }
  return null;
};
/** Mat de l'Opéra strict : mat par une Tour du solveur, défendue par un Fou, roi adverse sur sa dernière rangée. */
D["cm-mat-de-l-opera"] = (x, t) => {
  if (!/operaMate/.test(t) || !mateBy(x, "r")) return null;
  const k = kingSq(x.final, x.them), rook = x.mvs.at(-1).to;
  if (rel(k, x.them) !== 1) return null;
  const bishop = x.final.attackers(rook, x.me).find((s) => x.final.get(s).type === "b");
  return bishop ? { king: k, rook, bishop } : null;
};

// Lot 4
/** La pièce `type` glisse-t-elle sur la ligne a→b ? (Tour : colonne/rangée, Fou : diagonale, Dame : les deux) */
function slidesAlong(type, a, b) {
  const orth = fileOf(a) === fileOf(b) || rankOf(a) === rankOf(b);
  return type === "q" || (type === "r" && orth) || (type === "b" && !orth && between(a, b) !== null);
}
const occupiedBetween = (c, a, b) => (between(a, b) ?? []).filter((s) => c.get(s));
/**
 * Attaques DÉCOUVERTES par le coup `mv` : une pièce à longue portée du camp `me`
 * dont la ligne vers une cible adverse n'était masquée QUE par `mv.from`.
 */
function discoveries(before, after, mv, me) {
  const out = [];
  for (const s of pieces(after, me).filter((p) => "brq".includes(p.type) && p.square !== mv.to)) {
    for (const t of pieces(after, opp(me))) {
      const line = between(s.square, t.square);
      if (!line || !line.includes(mv.from) || !slidesAlong(s.type, s.square, t.square)) continue;
      if (occupiedBetween(after, s.square, t.square).length) continue; // ligne ouverte APRÈS le coup
      const masked = occupiedBetween(before, s.square, t.square);
      if (masked.length === 1 && masked[0] === mv.from) out.push({ slider: s.square, target: t.square, type: t.type });
    }
  }
  return out;
}
/**
 * Attaque à la découverte : le 1er coup du solveur démasque une attaque sur une
 * pièce adverse ≥ 3 (le roi relève de `tm-l-echec-a-la-decouverte`), et la
 * suite gagne du matériel. `preferred` = double attaque : la pièce démasquante
 * fait sa propre menace (échec, capture ou attaque d'une autre pièce ≥ 3).
 */
D["tm-l-attaque-a-la-decouverte"] = (x, t) => {
  if (!gain(t) && !decisive(t)) return null;
  const mv = x.mvs[0], after = new Chess(x.fens[1]);
  const hits = discoveries(x.start, after, mv, x.me).filter((d) => d.type !== "k" && VAL[d.type] >= 3);
  if (!hits.length) return null;
  if (!x.solver.slice(1).some((m) => m.captured && VAL[m.captured] >= 3)) return null; // l'attaque est encaissée
  const ownThreat = /[+#]/.test(mv.san) || (mv.captured && VAL[mv.captured] >= 3) ||
    pieces(after, x.them).some((p) => VAL[p.type] >= 3 && !hits.some((h) => h.target === p.square) && after.attackers(p.square, x.me).includes(mv.to));
  return { slider: hits[0].slider, target: hits[0].target, preferred: Boolean(ownThreat) };
};
/**
 * Mat du couloir (Wikipédia « Back-rank checkmate ») : mat par Tour ou Dame le
 * long de la dernière rangée du roi, à distance (pas un mat collé), les cases
 * de fuite de la 2e rangée relative toutes fermées, dont au moins deux par les
 * propres pièces du roi (en coin, il n'y en a que deux).
 */
D["cm-mat-du-couloir"] = (x) => {
  if (!x.mate) return null;
  const last = x.mvs.at(-1);
  if (last.color !== x.me || !["r", "q"].includes(last.piece)) return null;
  const k = kingSq(x.final, x.them);
  if (rel(k, x.them) !== 1 || last.to[1] !== k[1] || Math.abs(fileOf(last.to) - fileOf(k)) < 2) return null;
  const front = around(k).filter((s) => rel(s, x.them) === 2);
  const own = front.filter((s) => x.final.get(s)?.color === x.them);
  if (own.length < 2 || !front.every((s) => own.includes(s) || x.final.attackers(s, x.me).length)) return null;
  return { king: k, blockers: own };
};
/**
 * Rayons X : le solveur capture en T ; l'adversaire reprend en T avec la pièce E
 * qui masquait la ligne d'une pièce à longue portée S du solveur vers T ; S
 * reprend alors en T à travers la case libérée. Avant le 1er coup, T semblait
 * suffisamment défendu (attaquants visibles ≤ défenseurs).
 */
D["tm-l-attaque-a-rayons-x"] = (x, t) => {
  if (!gain(t) && !decisive(t)) return null;
  const [m1, m2, m3] = x.mvs;
  if (!m3 || !m1.captured || m2.to !== m1.to || !m2.captured || m3.to !== m1.to || !m3.captured) return null;
  if (!"brq".includes(m3.piece) || m3.from === m1.from || !slidesAlong(m3.piece, m3.from, m1.to)) return null;
  const T = m1.to;
  if (occupiedBetween(x.start, m3.from, T).join() !== m2.from) return null; // seule E masquait S → T
  if (x.start.attackers(T, x.me).length > x.start.attackers(T, x.them).length) return null; // T « surprotégé » en apparence
  return { slider: m3.from, through: m2.from, target: T };
};

// Mats nommés (définitions : Wikipédia « Checkmate pattern »)
D["cm-mat-de-blackburne"] = (x) => {
  if (!mateBy(x, "b") || pieces(x.final, x.me, "b").length < 2) return null;
  const k = kingSq(x.final, x.them);
  if (rel(k, x.them) !== 1) return null;
  const knightConfines = pieces(x.final, x.me, "n").some((n) => around(k).some((s) => x.final.attackers(s, x.me).includes(n.square)));
  return knightConfines ? { king: k } : null;
};
D["cm-mat-de-greco"] = (x) => {
  if (!x.mate) return null;
  const last = x.mvs.at(-1);
  if (!["q", "r"].includes(last.piece) || !"ah".includes(last.to[0])) return null;
  const k = kingSq(x.final, x.them);
  if (!["a1", "a8", "h1", "h8"].includes(k)) return null;
  const inner = k[0] === "h" ? 6 : 1, pawnSq = sqOf(inner, x.them === "b" ? 6 : 1), side = sqOf(inner, rankOf(k));
  const pawn = x.final.get(pawnSq);
  if (!pawn || pawn.type !== "p" || pawn.color !== x.them) return null;
  const bishopCovers = x.final.attackers(side, x.me).some((s) => x.final.get(s).type === "b");
  return bishopCovers ? { king: k, mateOn: last.to } : null;
};
D["cm-mat-de-lolli"] = (x) => {
  if (!mateBy(x, "q")) return null;
  const k = kingSq(x.final, x.them), q = x.mvs.at(-1).to;
  const back = x.them === "b" ? 7 : 0, dir = x.them === "b" ? -1 : 1;
  if (rankOf(k) !== back || !["g", "h"].includes(k[0])) return null;
  if (q !== sqOf(6, back + dir)) return null; // Dame en g7 / g2
  const pf = x.final.get(sqOf(5, back + 2 * dir)); // pion en f6 / f3
  const pg = x.final.get(sqOf(6, back + 2 * dir)); // pion fianchetto g6 / g3
  return pf && pf.type === "p" && pf.color === x.me && pg && pg.type === "p" && pg.color === x.them ? { king: k } : null;
};
D["cm-mat-de-reti"] = (x) => {
  if (!mateBy(x, "b")) return null;
  const k = kingSq(x.final, x.them), b = x.mvs.at(-1).to;
  const supported = x.final.attackers(b, x.me).some((s) => ["r", "q"].includes(x.final.get(s).type));
  const ownBlockers = around(k).filter((s) => { const p = x.final.get(s); return p && p.color === x.them; }).length;
  return supported && ownBlockers >= 3 ? { king: k, blockers: ownBlockers } : null;
};
D["cm-mat-de-cozio"] = (x, t) => {
  if (!/dovetailMate/.test(t) || !mateBy(x, "q")) return null;
  const k = kingSq(x.final, x.them), q = x.mvs.at(-1).to;
  if (Math.abs(fileOf(q) - fileOf(k)) !== 1 || Math.abs(rankOf(q) - rankOf(k)) !== 1) return null;
  const own = around(k).filter((s) => { const p = x.final.get(s); return p && p.color === x.them; }).length;
  return own >= 2 && x.final.attackers(q, x.me).length > 0 ? { king: k } : null;
};
D["cm-mat-de-max-lange"] = (x) => {
  if (!mateBy(x, "q")) return null;
  const k = kingSq(x.final, x.them), q = x.mvs.at(-1).to;
  if (!around(k).includes(q)) return null;
  const bishops = x.final.attackers(q, x.me).filter((s) => x.final.get(s).type === "b");
  for (const b of bishops) {
    const covers = around(k).some((s) => s !== q && !x.final.get(s) && x.final.attackers(s, x.me).includes(b));
    if (covers) return { king: k, bishop: b };
  }
  return null;
};
function discoveredBySamePiece(x) {
  let count = 0, piece = null;
  for (let i = 0; i < x.mvs.length; i += 2) {
    const mv = x.mvs[i];
    if (!mv.san.includes("+") && !mv.san.includes("#")) continue;
    const k = kingSq(new Chess(x.fens[i + 1]), x.them);
    if (!isDiscovered(x.fens[i + 1], mv, k, x.me)) continue;
    if (piece === null || piece === mv.from) { count++; piece = mv.to; }
  }
  return count;
}
D["cm-mat-du-moulin"] = (x) => (x.mate && discoveredBySamePiece(x) >= 2 ? {} : null);
D["cm-mat-du-filet"] = (x, t) => {
  const m1 = x.mvs[0];
  return x.mate && /quietMove/.test(t) && x.solver.length >= 2 && !m1.captured && !/[+#]/.test(m1.san) ? {} : null;
};
D["cm-mat-roi-et-dame-contre-roi"] = (x) => {
  const mine = pieces(x.start, x.me).map((p) => p.type).sort().join(""), theirs = pieces(x.start, x.them).map((p) => p.type).join("");
  return x.mate && mine === "kq" && theirs === "k" && x.mvs.length >= 3 ? {} : null;
};

// Motifs tactiques
D["tm-le-clouage-relatif"] = (x, t) => {
  if (!/\bpin\b/.test(t) || !gain(t)) return null;
  for (const i of [0, 1]) { // position de départ, ou après le 1er coup du solveur
    const c = new Chess(x.fens[i === 0 ? 0 : 1]);
    for (const s of pieces(c, x.me).filter((p) => ["b", "r", "q"].includes(p.type))) {
      for (const target of pieces(c, x.them).filter((p) => ["n", "b", "r"].includes(p.type))) {
        const line = between(s.square, target.square);
        if (!line || line.some((q) => c.get(q))) continue;
        const diag = fileOf(s.square) !== fileOf(target.square) && rankOf(s.square) !== rankOf(target.square);
        if ((diag && s.type === "r") || (!diag && s.type === "b")) continue;
        // pièce derrière la cible, sur la même ligne
        const sf = Math.sign(fileOf(target.square) - fileOf(s.square)), sr = Math.sign(rankOf(target.square) - rankOf(s.square));
        let f = fileOf(target.square) + sf, r = rankOf(target.square) + sr, behind = null;
        while (sqOf(f, r)) { const p = c.get(sqOf(f, r)); if (p) { behind = p; break; } f += sf; r += sr; }
        if (!behind || behind.color !== x.them || behind.type === "k" || VAL[behind.type] <= VAL[target.type]) continue;
        if (x.mvs.some((m, j) => j % 2 === 0 && m.captured && (m.to === target.square || m.to === sqOf(f, r)))) return { pinned: target.square, behind: sqOf(f, r) };
      }
    }
  }
  return null;
};
D["tm-la-surcharge"] = (x, t) => {
  if (x.mvs.length < 3 || !decisive(t) && !gain(t)) return null;
  const [m1, m2, m3] = x.mvs;
  if (!m1.captured && !/\+/.test(m1.san)) return null;
  if (m2.to !== m1.to || !m2.captured) return null;
  if (m3.to === m1.to) return null;
  const before = x.start;
  const defended = before.attackers(m3.to, x.them);
  if (!defended.includes(m2.from) || defended.length !== 1) return null; // D était le SEUL défenseur de B
  if (!before.attackers(m1.to, x.them).includes(m2.from)) return null;
  return { overloaded: m2.from, a: m1.to, b: m3.to };
};
D["tm-l-elimination-du-defenseur"] = (x, t) => (/capturingDefender/.test(t) && x.mvs[0].captured && (decisive(t) || gain(t)) ? {} : null);
D["tm-le-sacrifice-de-degagement"] = (x, t) => {
  if (!/clearance/.test(t) || !/sacrifice/.test(t) || x.mvs.length < 3) return null;
  const [m1, m2] = x.mvs;
  if (m1.piece === "p" || m2.to !== m1.to) return null;
  const used = x.mvs.some((m, i) => i >= 2 && i % 2 === 0 && (m.to === m1.from || (between(m.from, m.to) || []).includes(m1.from)));
  return used ? { cleared: m1.from } : null;
};
D["tm-le-moulin-tactique"] = (x, t) => (!x.mate && gain(t) && discoveredBySamePiece(x) >= 2 ? {} : null);
D["tm-le-desespoir-desperado"] = (x, t) => {
  if (x.mvs.length < 2 || !(gain(t) || /equality/.test(t))) return null;
  const [m1, m2] = x.mvs;
  if (!m1.captured || m1.piece === "p" || m1.piece === "k" || m2.to !== m1.to) return null;
  const attackers = x.start.attackers(m1.from, x.them);
  if (attackers.length === 0) return null;
  const cheapest = Math.min(...attackers.map((s) => VAL[x.start.get(s).type] || 100));
  const defended = x.start.attackers(m1.from, x.me).length > 0;
  return cheapest < VAL[m1.piece] || !defended ? { doomed: m1.from } : null; // la pièce était perdue de toute façon
};
D["tm-l-attraction-sur-case-fatale"] = (x, t) => {
  if (!/attraction/.test(t) || !x.mate || x.mvs.length < 3) return null;
  const [m1, m2] = x.mvs;
  return m2.piece === "k" && m2.to === m1.to ? { lure: m1.to } : null;
};
D["tm-le-blocage-tactique"] = (x) => {
  if (!x.mate || x.mvs.length < 3) return null;
  const blocker = x.mvs.at(-2), k = kingSq(x.final, x.them);
  return blocker.piece !== "k" && around(k).includes(blocker.to) ? { selfBlock: blocker.to } : null;
};
const placement = (fen) => fen.split(" ").slice(0, 2).join(" ");
D["tm-l-echec-perpetuel"] = (x, t) => {
  if (!/equality/.test(t) || x.solver.length < 2 || !x.solver.every((m) => /\+/.test(m.san))) return null;
  const seen = x.fens.map(placement), last = seen.at(-1);
  return seen.slice(0, -1).includes(last) || x.solver.length >= 3 ? {} : null;
};
D["tm-le-pat-comme-ressource"] = (x, t) => {
  if (!/equality/.test(t)) return null;
  if (x.final.isStalemate()) return {};
  const last = x.mvs.at(-1);
  if (last.color !== x.me) return null;
  for (const reply of x.final.moves({ verbose: true }).filter((m) => m.to === last.to)) {
    const c = new Chess(x.final.fen());
    c.move(reply);
    if (c.isStalemate()) return { via: reply.san };
  }
  return null;
};
D["tm-la-batterie-de-pieces"] = (x) => {
  if (!x.mate) return null;
  const last = x.mvs.at(-1);
  if (!["q", "b", "r"].includes(last.piece)) return null;
  const k = kingSq(x.final, x.them);
  const line = between(k, last.to);
  if (line === null) return null;
  const sf = Math.sign(fileOf(last.to) - fileOf(k)), sr = Math.sign(rankOf(last.to) - rankOf(k));
  const diag = sf !== 0 && sr !== 0;
  let f = fileOf(last.to) + sf, r = rankOf(last.to) + sr;
  while (sqOf(f, r)) {
    const p = x.final.get(sqOf(f, r));
    if (p) {
      const ok = p.color === x.me && (p.type === "q" || (diag ? p.type === "b" : p.type === "r")) && (last.piece === "q" || p.type === "q");
      return ok ? { front: last.to, back: sqOf(f, r) } : null;
    }
    f += sf; r += sr;
  }
  return null;
};
const exchangeSac = (x) => { const [m1, m2] = x.mvs; return m1 && m2 && m1.piece === "r" && ["n", "b"].includes(m1.captured) && m2.to === m1.to && m2.captured === "r"; };
D["tm-le-sacrifice-de-qualite"] = (x) => (x.mate && exchangeSac(x) ? {} : null);
D["tm-le-sacrifice-positionnel"] = (x, t) => {
  if (!/sacrifice/.test(t) || !gain(t) || x.mate) return null;
  const startBal = material(x.start, x.me) - material(x.start, x.them), endBal = material(x.final, x.me) - material(x.final, x.them);
  return endBal <= startBal - 2 ? { down: startBal - endBal } : null; // toujours en déficit à la fin de la ligne
};
D["tm-le-sacrifice-de-dame"] = (x, t) => {
  const [m1, m2] = x.mvs;
  return m1 && m2 && m1.piece === "q" && m2.to === m1.to && (x.mate || /crushing/.test(t)) ? {} : null;
};
function opensLine(x, sliders, onFile) {
  const m1 = x.mvs[0];
  if (m1.piece !== "p") return null;
  for (let i = 2; i < x.mvs.length; i += 2) {
    const m = x.mvs[i];
    if (!sliders.includes(m.piece)) continue;
    const straight = fileOf(m.from) === fileOf(m.to);
    const diag = Math.abs(fileOf(m.from) - fileOf(m.to)) === Math.abs(rankOf(m.from) - rankOf(m.to));
    if (onFile ? !straight : !diag) continue;
    if ((between(m.from, m.to) || []).includes(m1.from) || m.to === m1.from) return { opened: m1.from, by: m.san };
  }
  return null;
}
D["tm-l-ouverture-de-colonne"] = (x, t) => (decisive(t) || gain(t) ? opensLine(x, ["r", "q"], true) : null);
D["tm-l-ouverture-de-diagonale"] = (x, t) => (decisive(t) || gain(t) ? opensLine(x, ["b", "q"], false) : null);

// Stratégie (Positional Mastery)
// Partie entre joueurs titrés (tags Lichess) : passe en priorité à la sélection.
const masterGame = (t) => /\bmaster(VsMaster)?\b|superGM/.test(t);
/** Avant-poste : case des rangées relatives 4-6, protégée par un pion, hors d'atteinte des pions adverses. */
const isOutpost = (c, sq, color) => rel(sq, color) >= 4 && rel(sq, color) <= 6 && defendedByPawn(c, sq, color) && !pawnCanAttack(c, sq, opp(color));
// Lot 5 : un cavalier du solveur part d'un avant-poste ou s'y installe, à n'importe quel coup de la solution.
D["pm-l-avant-poste-du-cavalier"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  for (let i = 0; i < x.mvs.length; i += 2) {
    const m = x.mvs[i];
    if (m.piece !== "n") continue;
    if (isOutpost(new Chess(x.fens[i]), m.from, x.me)) return { outpost: m.from, preferred: masterGame(t) };
    if (isOutpost(new Chess(x.fens[i + 1]), m.to, x.me)) return { outpost: m.to, preferred: masterGame(t) };
  }
  return null;
};
D["pm-la-case-faible-dans-le-camp-adverse"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  for (let i = 0; i < x.mvs.length; i += 2) {
    const m = x.mvs[i];
    if (m.piece === "p" || m.piece === "k" || m.piece === "n") continue; // le cavalier relève de l'avant-poste
    if (rel(m.to, x.me) < 6) continue;
    const c = new Chess(x.fens[i]);
    if (!pawnCanAttack(c, m.to, x.them) && (i === 0 || /[+#]/.test(m.san))) return { hole: m.to };
  }
  return null;
};
/**
 * Mauvais fou (Silman, « Reassess Your Chess » : fou gêné par ses propres pions
 * fixés sur sa couleur). L'adversaire n'a qu'un fou, ≥ 4 de ses pions sont sur
 * la couleur de ce fou dont ≥ 2 bloqués par un pion du solveur. Puis, au choix :
 * le solveur capture ce fou, ou TOUS ses coups de pièce frappent l'autre couleur
 * (celle que le fou ne défendra jamais) dans le camp adverse.
 */
function badBishopOf(c, color) {
  const bs = pieces(c, color, "b");
  if (bs.length !== 1) return null;
  const b = bs[0].square, fwd = color === "w" ? 1 : -1;
  const same = pawnsOf(c, color).filter((p) => isLight(p) === isLight(b));
  const fixed = same.filter((p) => { const s = sqOf(fileOf(p), rankOf(p) + fwd); const q = s && c.get(s); return q && q.type === "p" && q.color === opp(color); });
  return same.length >= 4 && fixed.length >= 2 ? { square: b, light: isLight(b), blockers: same.length } : null;
}
D["pm-le-mauvais-fou"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  const bad = badBishopOf(x.start, x.them);
  if (!bad) return null;
  if (x.mvs.some((m, i) => i % 2 === 0 && m.captured === "b" && m.to === bad.square)) return { badBishop: bad.square, blockers: bad.blockers, preferred: masterGame(t) };
  const pieceMoves = x.solver.filter((m) => m.piece !== "p");
  if (pieceMoves.length && pieceMoves.every((m) => isLight(m.to) !== bad.light && rel(m.to, x.me) >= 5)) return { badBishop: bad.square, otherColour: true, preferred: masterGame(t) };
  return null;
};
/**
 * Cavalier contre fou qui domine : seul déséquilibre de pièces mineures = un
 * cavalier du solveur contre un fou adverse (mauvais au sens ci-dessus), pas de
 * Dame ; le cavalier joue au moins un coup de la solution gagnante.
 */
D["pm-cavalier-contre-fou-qui-domine"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  const n = (c, col) => pieces(c, col, "n").length, b = (c, col) => pieces(c, col, "b").length;
  if (n(x.start, x.me) !== 1 || b(x.start, x.me) !== 0 || n(x.start, x.them) !== 0 || b(x.start, x.them) !== 1) return null;
  if (pieces(x.start, null, "q").length) return null;
  if (!badBishopOf(x.start, x.them)) return null;
  return x.solver.some((m) => m.piece === "n") ? { preferred: masterGame(t) } : null;
};
/**
 * Pions pendants (Flores Rios, « Chess Structures », ch. 2) : pions c et d d'un
 * camp côte à côte sur la même rangée (c4-d4 / c5-d5), sans pion de ce camp sur
 * les colonnes b et e. La solution pousse l'un d'eux (camp des pions pendants)
 * ou en capture un (camp adverse).
 */
D["pm-les-pions-pendants"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  for (const color of ["w", "b"]) {
    const ps = pawnsOf(x.start, color), r = color === "w" ? "4" : "5";
    if (!ps.includes("c" + r) || !ps.includes("d" + r) || ps.some((p) => "be".includes(p[0]))) continue;
    if (ps.filter((p) => "cd".includes(p[0])).length !== 2) continue;
    const pair = ["c" + r, "d" + r];
    const push = color === x.me && x.solver.some((m) => m.piece === "p" && pair.includes(m.from));
    const hit = color === x.them && x.solver.some((m) => m.captured === "p" && pair.includes(m.to));
    if (push || hit) return { hanging: pair.join("-"), side: color, preferred: masterGame(t) };
  }
  return null;
};
/**
 * Doubler les pions adverses : un coup du solveur capture une pièce, l'adversaire
 * reprend avec un pion sur une colonne où il avait déjà un pion — la solution
 * gagne quand même (le doublement fait partie du gain).
 */
D["pm-doubler-les-pions-adverses"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  for (let i = 1; i < x.mvs.length; i += 2) {
    const m = x.mvs[i], prev = x.mvs[i - 1];
    if (m.piece !== "p" || !m.captured || m.to !== prev.to || prev.piece === "p") continue;
    const before = new Chess(x.fens[i]);
    if (pawnsOf(before, x.them).some((p) => p[0] === m.to[0])) return { doubled: m.to[0], preferred: masterGame(t) };
  }
  return null;
};
/** Pion passé protégé : le solveur en a un au départ (aucun pion adverse devant, sur sa colonne ou les voisines ; protégé par un pion) et la solution le fait avancer. */
function isPassed(c, sq, color) {
  const f = fileOf(sq), r = rankOf(sq);
  return !pawnsOf(c, opp(color)).some((p) => Math.abs(fileOf(p) - f) <= 1 && (color === "w" ? rankOf(p) > r : rankOf(p) < r));
}
D["pm-le-pion-passe-protege"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  for (const p of pawnsOf(x.start, x.me)) {
    if (!isPassed(x.start, p, x.me) || !defendedByPawn(x.start, p, x.me) || rel(p, x.me) < 4) continue;
    if (x.solver.some((m) => m.piece === "p" && m.from === p)) return { passed: p, preferred: masterGame(t) };
  }
  return null;
};
D["pm-le-pion-isole-de-la-dame"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  for (const color of ["w", "b"]) {
    const ps = pawnsOf(x.start, color), d = color === "w" ? "d4" : "d5";
    if (!ps.includes(d) || ps.some((p) => p[0] === "c" || p[0] === "e") || ps.filter((p) => p[0] === "d").length !== 1) continue;
    const brk = color === x.me && x.mvs.some((m, i) => i % 2 === 0 && m.from === d && m.piece === "p");
    const win = color === x.them && x.mvs.some((m, i) => i % 2 === 0 && m.to === d && m.captured === "p");
    if (brk || win) return { iqp: d, plan: brk ? "rupture d4-d5" : "gain du pion isolé" };
  }
  return null;
};
const pawnsOnFile = (c, f) => pieces(c, null, "p").filter((p) => p.square[0] === f);
D["pm-la-colonne-ouverte"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  const m1 = x.mvs[0];
  if (!["r", "q"].includes(m1.piece) || m1.from[0] !== m1.to[0] || pawnsOnFile(x.start, m1.from[0]).length) return null;
  return rel(m1.to, x.me) >= 7 || m1.captured ? { file: m1.from[0] } : null;
};
D["pm-la-colonne-semi-ouverte"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  const m1 = x.mvs[0];
  if (m1.piece !== "r" || m1.from[0] !== m1.to[0] || !m1.captured) return null;
  const ps = pawnsOnFile(x.start, m1.from[0]);
  return !ps.some((p) => p.color === x.me) && ps.some((p) => p.color === x.them) ? { file: m1.from[0] } : null;
};

/** Tour à la 7e rangée : le 1er coup du solveur amène une Tour sur sa 7e (ou 8e) rangée relative, avec échec ou prise. */
D["pm-la-tour-a-la-7e-rangee"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  const m1 = x.mvs[0];
  return m1.piece === "r" && rel(m1.to, x.me) >= 7 && (m1.captured || /[+#]/.test(m1.san)) ? { rank: rel(m1.to, x.me), preferred: masterGame(t) } : null;
};

// Structures de pions : structure EXACTE des colonnes c à f du cours Li-Pokamp (voir COURSE_LESSONS)
const STRUCT = {
  "ps-formation-caro-kann": ["c4,d4,e2,f2", "c6,d5,e6,f7"],
  "ps-la-structure-grunfeld": ["c3,d4,e4,f2", "c5,e7,f7"],
  "ps-la-structure-stonewall": ["c4,d4,e3,f2", "c6,d5,e6,f5"],
  "ps-formation-benoni-asymetrique": ["d5,e4,f2", "c5,d6,f7"],
  "ps-formation-benoni-symetrique": ["c4,d5,f2", "c5,d6,f5"],
  "ps-structure-est-indienne-type-i": ["d5,e4,f3", "d6,e5,f7"],
  "ps-structure-est-indienne-type-iii": ["c4,d5,e4,f3", "c7,d6,e5,f4"],
  "ps-structure-est-indienne-ouverte": ["c4,e4,f2", "c6,d6,f7"],
  "ps-structure-francaise-type-i": ["c3,d3,e4,f2", "c5,d5,e6,f7"],
};
const central = (c, color) => pawnsOf(c, color).filter((p) => "cdef".includes(p[0])).sort().join(",");
for (const [id, [w, b]] of Object.entries(STRUCT)) {
  D[id] = (x, t) => (/middlegame/.test(t) && (decisive(t) || gain(t)) && central(x.start, "w") === w && central(x.start, "b") === b ? { structure: `${w} / ${b}` } : null);
}
D["ps-la-structure-grunfeld"] = (x, t) => {
  if (!/middlegame/.test(t) || !(decisive(t) || gain(t))) return null;
  const w = pawnsOf(x.start, "w"), b = pawnsOf(x.start, "b");
  const wCentral = w.filter((p) => "cde".includes(p[0])).sort().join(",");
  if (wCentral !== "c3,d4,e4" || w.some((p) => p[0] === "b")) return null;
  if (b.some((p) => p[0] === "d") || !b.some((p) => p[0] === "c")) return null;
  return { structure: "c3-d4-e4 (sans pion b) contre majorité noire, pion d échangé" };
};
D["pw-le-pion-arriere"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  const fwd = x.them === "w" ? 1 : -1;
  for (const p of pawnsOf(x.start, x.them)) {
    const f = fileOf(p), r = rankOf(p);
    const supported = pawnsOf(x.start, x.them).some((q) => Math.abs(fileOf(q) - f) === 1 && (fwd === 1 ? rankOf(q) <= r : rankOf(q) >= r));
    if (supported) continue;
    const stop = sqOf(f, r + fwd);
    if (!stop || !defendedByPawn(x.start, stop, x.me) && !pawnsOf(x.start, x.me).some((q) => Math.abs(fileOf(q) - f) === 1 && rankOf(q) === r + 2 * fwd)) continue;
    const hit = x.mvs.some((m, i) => i % 2 === 0 && ((m.to === p && m.captured === "p") || (m.to === stop && m.piece !== "p")));
    if (hit) return { backward: p, stop };
  }
  return null;
};

// Milieu de partie (NoseKnowsAll)
D["mg-les-cavaliers"] = (x, t) => (/trappedPiece/.test(t) && x.mvs.some((m, i) => i % 2 === 0 && m.captured === "n") ? {} : null);
D["mg-les-fous"] = (x, t) => {
  if (!(decisive(t) || gain(t)) || x.solver.length < 2) return null;
  const b = x.solver.filter((m) => m.piece === "b").length;
  return x.solver[0].piece === "b" && b >= Math.ceil(x.solver.length * 0.66) ? { bishopMoves: b } : null;
};
D["mg-les-tours"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  const m = x.solver.find((s) => s.piece === "r" && rel(s.to, x.me) === 7 && (s.captured || /\+/.test(s.san)));
  return m && x.solver[0].piece === "r" ? { seventh: m.to } : null;
};
D["mg-toujours-sacrifier-la-qualite"] = (x, t) => (!x.mate && /crushing/.test(t) && exchangeSac(x) ? {} : null);
D["mg-cases-claires-et-cases-sombres"] = (x) => {
  if (!x.mate) return null;
  const last = x.mvs.at(-1);
  if (!["q", "b"].includes(last.piece)) return null;
  const colour = isLight(last.to);
  const theirBishopsOnColour = pieces(x.start, x.them, "b").filter((b) => isLight(b.square) === colour).length;
  const theirPawnsOther = pawnsOf(x.start, x.them).filter((p) => isLight(p) !== colour).length;
  return theirBishopsOnColour === 0 && theirPawnsOther >= 4 ? { complex: colour ? "cases claires" : "cases sombres" } : null;
};
D["mg-parle-a-tes-pieces"] = (x, t) => {
  const m1 = x.mvs[0];
  return /quietMove/.test(t) && gain(t) && !["p", "k"].includes(m1.piece) && !m1.captured && !/[+#]/.test(m1.san) ? {} : null;
};
D["mg-les-pions-ne-sont-pas-des-personnes"] = (x, t) => {
  const [m1, m2] = x.mvs;
  return m1 && m2 && m1.piece === "p" && !m1.promotion && m2.to === m1.to && decisive(t) ? {} : null;
};

// Finales
const material1 = (c, color) => pieces(c, color).map((p) => p.type).sort().join("");
D["eg-mats-de-force-ecrasante"] = (x) => {
  const m = material1(x.start, x.me);
  return x.mate && material1(x.start, x.them) === "k" && ["kr", "bbk", "bkn"].includes(m) && x.mvs.length >= 3 ? { material: m } : null;
};
D["eg-face-au-roi-seul"] = (x, t) => {
  const m = material1(x.start, x.me);
  return /crushing/.test(t) && material1(x.start, x.them) === "k" && /^kp{1,2}$/.test(m) && x.mvs.length >= 3 ? { material: m } : null;
};
D["eg-finales-de-pions-le-duel-des-rois"] = (x, t) => {
  const mine = material1(x.start, x.me), theirs = material1(x.start, x.them);
  return /crushing/.test(t) && /^kp+$/.test(mine) && /^kp+$/.test(theirs) && x.solver[0].piece === "k" && x.mvs.length >= 3 ? {} : null;
};

// ── Lot 6 (2026-10-13) : chapitres pm 13-30 et modules Jesper Hall ───────────
// Ces chapitres n'avaient que des vagues « devine le coup du maître », presque
// toutes à plusieurs bonnes réponses. Définitions : description du chapitre
// (catalogue) et ouvrages de `docs/` (Flores Rios « Chess Structures » pour les
// structures, Silman « Reassess Your Chess » pour les déséquilibres). Le contrôle
// d'unicité (check-uniqueness.mts) reste obligatoire derrière chaque détecteur.
const P = (t, extra = {}) => ({ ...extra, preferred: masterGame(t) });
const balance = (c, me) => material(c, me) - material(c, opp(me));
/**
 * Bilan matériel « réel » au départ : le puzzle Lichess commence juste après le
 * coup adverse, souvent une prise pas encore reprise. On prend donc le bilan
 * APRÈS le 1er coup du solveur quand celui-ci reprend sur la même case.
 */
const settled = (x) => (x.mvs[0].captured && x.fens.length > 1 ? balance(new Chess(x.fens[1]), x.me) : balance(x.start, x.me));
const nonPawn = (c) => pieces(c).filter((p) => !"kp".includes(p.type)).length;
const quiet = (m) => !m.captured && !/[+#]/.test(m.san) && !m.promotion;
const isEndgame = (t) => /endgame/.test(t);
const isMiddlegame = (t) => /middlegame/.test(t);
const count = (c, color, type) => pieces(c, color, type).length;
const hasPawns = (c, color, list) => { const ps = pawnsOf(c, color); return list.every((s) => ps.includes(s)); };
const noPawnOnFiles = (c, color, files) => !pawnsOf(c, color).some((p) => files.includes(p[0]));
/** Les deux camps n'ont que les pièces `types` (roi et pions toujours permis). */
const onlyPieces = (c, types) => pieces(c).every((p) => "kp".includes(p.type) || types.includes(p.type));
const kingWing = (sq) => (fileOf(sq) >= 5 ? "k" : fileOf(sq) <= 2 ? "q" : "c");
const doubledFiles = (c, color) => [...F].filter((f) => pawnsOf(c, color).filter((p) => p[0] === f).length >= 2);

/** Espace (Silman) : ≥ 2 pions centraux du solveur sur sa 5e rangée ou au-delà, aucun pion adverse passé la moitié de l'échiquier. */
D["pm-l-avantage-d-espace"] = (x, t) => {
  if (!isMiddlegame(t) || !gain(t)) return null;
  const adv = pawnsOf(x.start, x.me).filter((p) => "cdef".includes(p[0]) && rel(p, x.me) >= 5);
  if (adv.length < 2 || pawnsOf(x.start, x.them).some((p) => rel(p, x.them) >= 5)) return null;
  return P(t, { advanced: adv });
};
/** Prophylaxie : le seul coup calme (ni prise, ni échec) qui pare le plan adverse — tag Lichess defensiveMove, milieu de partie. */
D["pm-prophylaxie-anticiper-le-plan-adverse"] = (x, t) =>
  /defensiveMove/.test(t) && isMiddlegame(t) && quiet(x.mvs[0]) && x.mvs[0].piece !== "k" && (gain(t) || /equality/.test(t)) ? P(t) : null;
/**
 * Complexe de cases (couleur C) : l'adversaire n'a plus de fou de couleur C, le
 * solveur en a un (ou sa dame) et TOUS ses coups de pièce jouent sur la couleur C.
 *   - près du roi : ≥ 3 cases C autour du roi adverse non gardées par un pion ;
 *   - général : ≥ 4 pions adverses sur l'autre couleur (cases C abandonnées), coups dans le camp adverse.
 */
function colourComplex(x, nearKing) {
  for (const light of [true, false]) {
    if (pieces(x.start, x.them, "b").some((b) => isLight(b.square) === light)) continue;
    if (!pieces(x.start, x.me, "b").some((b) => isLight(b.square) === light) && !count(x.start, x.me, "q")) continue;
    const pm = x.solver.filter((m) => m.piece !== "p");
    if (pm.length < 1 || !pm.some((m) => m.piece === "b" || m.piece === "q") || !pm.every((m) => isLight(m.to) === light)) continue;
    if (nearKing) {
      const holes = around(kingSq(x.start, x.them)).filter((s) => isLight(s) === light && !defendedByPawn(x.start, s, x.them));
      if (holes.length >= 3) return { colour: light ? "cases claires" : "cases sombres", holes };
    } else {
      const other = pawnsOf(x.start, x.them).filter((p) => isLight(p) !== light).length;
      if (other >= 4 && pm.every((m) => rel(m.to, x.me) >= 5)) return { colour: light ? "cases claires" : "cases sombres", pawnsOnOther: other };
    }
  }
  return null;
}
D["pm-le-complexe-de-cases-faibles"] = (x, t) => (decisive(t) || gain(t) ? (r => r && P(t, r))(colourComplex(x, true)) : null);
D["pm-le-complexe-de-cases-de-couleur"] = (x, t) => (gain(t) ? (r => r && P(t, r))(colourComplex(x, false)) : null);
D["jh-module-19-les-cases-de-couleur-au-milieu-de-partie"] = (x, t) => (isMiddlegame(t) && (decisive(t) || gain(t)) ? (r => r && P(t, r))(colourComplex(x, true) ?? colourComplex(x, false)) : null);
/** Sécurité du roi : roi adverse roqué (colonnes a-c ou f-h, 1re-2e rangée) dont ≥ 2 des 3 pions du bouclier manquent ; le 1er coup vise son aile. */
D["pm-la-securite-du-roi-en-milieu-de-partie"] = (x, t) => {
  if (!isMiddlegame(t) || !decisive(t)) return null;
  const k = kingSq(x.start, x.them);
  if (kingWing(k) === "c" || rel(k, x.them) > 2) return null;
  const files = [fileOf(k) - 1, fileOf(k), fileOf(k) + 1].filter((f) => f >= 0 && f <= 7).map((f) => F[f]);
  const shield = pawnsOf(x.start, x.them).filter((p) => files.includes(p[0]) && rel(p, x.them) <= 3);
  if (files.length - new Set(shield.map((p) => p[0])).size < 2) return null;
  return kingWing(x.mvs[0].to) === kingWing(k) ? P(t, { king: k, shield }) : null;
};
/** Activité contre matériel : le solveur a ≥ 2 points de retard et gagne SANS les récupérer (toujours en retard en fin de ligne). */
D["pm-activite-des-pieces-contre-materiel"] = (x, t) =>
  isMiddlegame(t) && gain(t) && balance(x.start, x.me) <= -2 && settled(x) <= -2 && balance(x.final, x.me) <= 0 ? P(t, { deficit: settled(x) }) : null;
/** Paire de fous : 2 fous contre au plus 1 (et au moins un cavalier adverse) ; au moins la moitié des coups du solveur sont des coups de fou. */
D["pm-la-paire-de-fous"] = (x, t) => {
  if (!(decisive(t) || gain(t)) || count(x.start, x.me, "b") !== 2 || count(x.start, x.them, "b") > 1 || !count(x.start, x.them, "n")) return null;
  return x.solver.filter((m) => m.piece === "b").length * 2 >= x.solver.length && x.solver[0].piece === "b" ? P(t) : null;
};
/** Évaluer un échange : le 1er coup échange une pièce contre une pièce de même valeur (reprise immédiate) et c'est ce qui gagne. */
D["pm-evaluer-un-echange-de-pieces"] = (x, t) => {
  const [m1, m2] = x.mvs;
  if (!gain(t) || !m1 || !m2 || !m1.captured || m1.piece === "p" || m2.to !== m1.to || m2.captured !== m1.piece) return null;
  return VAL[m1.captured] === VAL[m1.piece] ? P(t, { trade: `${m1.piece}x${m1.captured}` }) : null;
};
/** Chaîne de pions adverse de ≥ 3 pions (chacun protégé par le précédent), bloquée par un pion du solveur ; un coup de pion du solveur frappe la chaîne. */
function chains(c, color) {
  const ps = new Set(pawnsOf(c, color)), back = color === "w" ? -1 : 1, out = [];
  const next = (s) => [-1, 1].map((df) => sqOf(fileOf(s) + df, rankOf(s) - back)).filter((q) => q && ps.has(q));
  const isBase = (s) => ![-1, 1].some((df) => { const q = sqOf(fileOf(s) + df, rankOf(s) + back); return q && ps.has(q); });
  const walk = (s, path) => { const n = next(s); if (!n.length) { if (path.length >= 3) out.push(path); return; } for (const q of n) walk(q, [...path, q]); };
  for (const s of ps) if (isBase(s)) walk(s, [s]);
  return out;
}
D["pm-la-chaine-de-pions"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  for (const ch of chains(x.start, x.them)) {
    const fwd = x.them === "w" ? 1 : -1;
    const locked = ch.some((s) => { const q = sqOf(fileOf(s), rankOf(s) + fwd); const p = q && x.start.get(q); return p && p.type === "p" && p.color === x.me; });
    if (!locked) continue;
    const hit = x.mvs.some((m, i) => i % 2 === 0 && m.piece === "p" && (ch.includes(m.to) || new Chess(x.fens[i + 1]).attackers(ch[0], x.me).includes(m.to)));
    if (hit) return P(t, { chain: ch });
  }
  return null;
};
/** Coup de rupture : le 1er coup est un coup de pion (pas une promotion) qui prend un pion ou entre en contact avec un pion adverse. */
D["pm-les-coups-de-rupture"] = (x, t) => {
  const m1 = x.mvs[0];
  if (!isMiddlegame(t) || !gain(t) || m1.piece !== "p" || m1.promotion) return null;
  if (m1.captured === "p") return P(t, { break: m1.san });
  const after = new Chess(x.fens[1]), fwd = x.me === "w" ? 1 : -1;
  const contact = [-1, 1].some((df) => { const s = sqOf(fileOf(m1.to) + df, rankOf(m1.to) + fwd); const p = s && after.get(s); return p && p.type === "p" && p.color === x.them; });
  return contact ? P(t, { break: m1.san }) : null;
};
/** Restriction : pièce adverse privée de cases (tag trappedPiece) par un 1er coup CALME. */
D["pm-la-restriction-des-pieces-adverses"] = (x, t) => (/trappedPiece/.test(t) && gain(t) && quiet(x.mvs[0]) ? P(t) : null);
/**
 * Surprotection (Nimzowitsch, « Mon système ») : un pion central avancé du solveur
 * (colonnes c-f, 4e rangée relative ou plus) est déjà défendu ; le 1er coup, calme,
 * lui ajoute un défenseur pour en porter le total à ≥ 3.
 */
D["pm-la-surprotection-nimzowitsch"] = (x, t) => {
  const m1 = x.mvs[0];
  if (!gain(t) || !quiet(m1) || "pk".includes(m1.piece)) return null;
  const after = new Chess(x.fens[1]);
  for (const p of pawnsOf(x.start, x.me).filter((s) => "cdef".includes(s[0]) && rel(s, x.me) >= 4)) {
    const def = after.attackers(p, x.me);
    if (def.includes(m1.to) && def.length >= 3 && x.start.attackers(p, x.me).length >= 1) return P(t, { point: p, defenders: def.length });
  }
  return null;
};
/** Blocus (Nimzowitsch) : l'adversaire a un pion passé avancé (4e rangée relative ou plus) et une pièce du solveur s'installe sur sa case d'arrêt. */
D["pm-le-blocus-du-pion-passe"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  const fwd = x.them === "w" ? 1 : -1;
  for (const p of pawnsOf(x.start, x.them)) {
    if (!isPassed(x.start, p, x.them) || rel(p, x.them) < 4) continue;
    const stop = sqOf(fileOf(p), rankOf(p) + fwd);
    if (x.mvs.some((m, i) => i % 2 === 0 && m.to === stop && !["p", "k"].includes(m.piece))) return P(t, { passed: p, blockade: stop });
  }
  return null;
};
/** Centralisation : 1er coup calme d'une pièce (cavalier, fou, dame ; roi en finale) vers d4, e4, d5 ou e5. */
D["pm-la-centralisation-des-pieces"] = (x, t) => {
  const m1 = x.mvs[0];
  if (!gain(t) || !quiet(m1) || !["d4", "e4", "d5", "e5"].includes(m1.to)) return null;
  return ["n", "b", "q"].includes(m1.piece) || (m1.piece === "k" && isEndgame(t)) ? P(t, { to: m1.to }) : null;
};
// NB : Lichess ne tire presque jamais un puzzle d'une position déjà gagnée ;
// « transformer » et « simplifier » se lisent donc sur la ligne elle-même.
const trades = (x) => { let n = 0; for (let i = 0; i + 1 < x.mvs.length; i += 2) if (x.mvs[i].captured && x.mvs[i + 1].to === x.mvs[i].to && x.mvs[i + 1].captured) n++; return n; };
/** Transformer un avantage : la ligne liquide toutes les pièces (≥ 2 au départ) et débouche sur une finale de pions gagnante. */
D["pm-transformer-un-avantage"] = (x, t) =>
  /crushing/.test(t) && !x.mate && nonPawn(x.start) >= 2 && nonPawn(x.final) === 0 && balance(x.final, x.me) >= 0 ? P(t) : null;
/** Simplification : le solveur force ≥ 2 échanges (prise reprise aussitôt) et garde l'avantage matériel en fin de ligne. */
D["pm-la-technique-de-simplification"] = (x, t) =>
  /crushing/.test(t) && !x.mate && trades(x) >= 2 && balance(x.final, x.me) >= 1 ? P(t, { trades: trades(x) }) : null;
/** Forteresse : finale, le solveur a ≥ 2 points de retard et tient la nulle (tag equality) sans échec perpétuel ni pat. */
D["pm-la-forteresse-defensive"] = (x, t) =>
  isEndgame(t) && /equality/.test(t) && balance(x.start, x.me) <= -2 && settled(x) <= -2 && !x.solver.every((m) => /\+/.test(m.san)) && !x.final.isStalemate() ? P(t) : null;
/** Fou contre pions : finale où un camp a un fou de plus (autres pièces identiques) et l'autre ≥ 2 pions de plus. */
D["pm-le-fou-contre-trois-pions"] = (x, t) => {
  if (!isEndgame(t)) return null;
  const sig = (c) => pieces(x.start, c).filter((p) => !"kpb".includes(p.type)).map((p) => p.type).sort().join("");
  if (sig("w") !== sig("b")) return null;
  for (const [a, b] of [["w", "b"], ["b", "w"]]) {
    if (count(x.start, a, "b") - count(x.start, b, "b") === 1 && count(x.start, b, "p") - count(x.start, a, "p") >= 2) return P(t, { bishopSide: a });
  }
  return null;
};
/** Majorité à l'aile dame : plus de pions du solveur sur a-c, et la solution pousse l'un d'eux (finale). */
D["pm-la-superiorite-de-l-aile-dame"] = (x, t) => {
  if (!isEndgame(t) || !(decisive(t) || gain(t))) return null;
  const qs = (c) => pawnsOf(x.start, c).filter((p) => "abc".includes(p[0])).length;
  if (qs(x.me) <= qs(x.them)) return null;
  return x.solver.some((m) => m.piece === "p" && "abc".includes(m.from[0])) ? P(t, { majority: `${qs(x.me)} contre ${qs(x.them)}` }) : null;
};

// Jesper Hall — structures (Flores Rios, « Chess Structures »)
/** Structure symétrique : ≥ 5 pions par camp, mêmes colonnes et rangées en miroir (une différence tolérée). */
D["jh-module-1-structures-de-pions-symetriques"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  const w = new Set(pawnsOf(x.start, "w").map((p) => p[0] + rel(p, "w"))), b = new Set(pawnsOf(x.start, "b").map((p) => p[0] + rel(p, "b")));
  if (w.size < 5 || b.size < 5) return null;
  const diff = [...w].filter((s) => !b.has(s)).length + [...b].filter((s) => !w.has(s)).length;
  return diff <= 2 ? P(t) : null;
};
/** Contre l'isolani : pion d isolé ADVERSE (d4 blanc / d5 noir) ; le solveur le bloque (pièce sur la case d'arrêt) ou le gagne. */
D["jh-module-2-jouer-contre-l-isolani"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  const d = x.them === "w" ? "d4" : "d5", stop = x.them === "w" ? "d5" : "d4";
  const ps = pawnsOf(x.start, x.them);
  if (!ps.includes(d) || ps.some((p) => p[0] === "c" || p[0] === "e") || ps.filter((p) => p[0] === "d").length !== 1) return null;
  const hit = x.mvs.some((m, i) => i % 2 === 0 && ((m.to === d && m.captured === "p") || (m.to === stop && m.piece !== "p")));
  return hit ? P(t, { iqp: d }) : null;
};
/** Carlsbad : Blancs d4 (+ e2/e3), sans pion c ; Noirs d5 + c6/c7, sans pion e. */
const isCarlsbad = (c) => hasPawns(c, "w", ["d4"]) && noPawnOnFiles(c, "w", ["c"]) && (hasPawns(c, "w", ["e3"]) || hasPawns(c, "w", ["e2"]))
  && hasPawns(c, "b", ["d5"]) && noPawnOnFiles(c, "b", ["e"]) && (hasPawns(c, "b", ["c6"]) || hasPawns(c, "b", ["c7"]));
D["jh-module-3-la-structure-carlsbad"] = (x, t) => (isMiddlegame(t) && (decisive(t) || gain(t)) && isCarlsbad(x.start) ? P(t) : null);
/** Attaque de minorité : Carlsbad, les Blancs (solveur) jouent b4-b5 ou frappent c6. */
D["jh-module-9-la-minorite-d-attaque"] = (x, t) => {
  if (!(decisive(t) || gain(t)) || x.me !== "w" || !isCarlsbad(x.start) || !hasPawns(x.start, "b", ["c6"])) return null;
  return x.mvs.some((m, i) => i % 2 === 0 && ((m.piece === "p" && m.from[0] === "b") || m.to === "c6")) ? P(t) : null;
};
/** Maroczy : Blancs c4 + e4 sans pion d ; Noirs d6 sans pion c. */
D["jh-module-4-la-structure-maroczy"] = (x, t) =>
  isMiddlegame(t) && (decisive(t) || gain(t)) && hasPawns(x.start, "w", ["c4", "e4"]) && noPawnOnFiles(x.start, "w", ["d"]) && hasPawns(x.start, "b", ["d6"]) && noPawnOnFiles(x.start, "b", ["c"]) ? P(t) : null;
/** Hérisson : Noirs a6 b6 d6 e6 sans pion c, contre Blancs c4 + e4 sans pion d. */
D["jh-module-5-le-herisson-hedgehog"] = (x, t) =>
  isMiddlegame(t) && (decisive(t) || gain(t)) && hasPawns(x.start, "b", ["a6", "b6", "d6", "e6"]) && noPawnOnFiles(x.start, "b", ["c"]) && hasPawns(x.start, "w", ["c4", "e4"]) && noPawnOnFiles(x.start, "w", ["d"]) ? P(t) : null;
/** Chaîne française : Blancs d4-e5, Noirs d5-e6. */
D["jh-module-6-la-chaine-de-pions-en-francais"] = (x, t) =>
  isMiddlegame(t) && (decisive(t) || gain(t)) && hasPawns(x.start, "w", ["d4", "e5"]) && hasPawns(x.start, "b", ["d5", "e6"]) ? P(t) : null;
/** Pions doublés : l'adversaire a un pion doublé et le solveur en prend un (cible statique). */
D["jh-module-7-structures-a-pions-doubles"] = (x, t) => {
  if (!gain(t)) return null;
  const files = doubledFiles(x.start, x.them);
  return files.length && x.mvs.some((m, i) => i % 2 === 0 && m.captured === "p" && files.includes(m.to[0])) ? P(t, { doubled: files }) : null;
};
/** Roques opposés : rois sur des ailes opposées, 1er coup = poussée de pion vers le roi adverse. */
D["jh-module-8-le-roque-oppose-et-l-attaque-de-pions"] = (x, t) => {
  if (!isMiddlegame(t) || !decisive(t)) return null;
  const mk = kingSq(x.start, x.me), tk = kingSq(x.start, x.them), m1 = x.mvs[0];
  if (kingWing(mk) === "c" || kingWing(tk) === "c" || kingWing(mk) === kingWing(tk) || rel(mk, x.me) > 2 || rel(tk, x.them) > 2) return null;
  return m1.piece === "p" && kingWing(m1.to) === kingWing(tk) ? P(t) : null;
};
/** Sacrifice positionnel de qualité : TxC/TxF repris, sans mat, la qualité n'est pas récupérée dans la ligne. */
D["jh-module-10-le-sacrifice-positionnel-de-qualite"] = (x, t) =>
  !x.mate && gain(t) && exchangeSac(x) && balance(x.final, x.me) < balance(x.start, x.me) ? P(t) : null;
// Jesper Hall — finales et transitions
D["jh-module-11-les-finales-de-tours-pratiques"] = (x, t) =>
  !x.mate && (gain(t) || /equality/.test(t)) && onlyPieces(x.start, "r") && count(x.start, "w", "r") >= 1 && count(x.start, "b", "r") >= 1 ? P(t) : null;
D["jh-module-12-les-finales-de-fous-de-couleurs-opposees"] = (x, t) => {
  if (x.mate || !(gain(t) || /equality/.test(t)) || !onlyPieces(x.start, "b")) return null;
  const wb = pieces(x.start, "w", "b"), bb = pieces(x.start, "b", "b");
  return wb.length === 1 && bb.length === 1 && isLight(wb[0].square) !== isLight(bb[0].square) ? P(t) : null;
};
/** Transition vers la finale : les deux dames disparaissent dans la ligne et le solveur sort gagnant. */
D["jh-module-13-transition-milieu-de-partie-vers-finale"] = (x, t) =>
  gain(t) && count(x.start, "w", "q") === 1 && count(x.start, "b", "q") === 1 && !count(x.final, null, "q") && x.mvs.some((m, i) => i % 2 === 0 && m.captured === "q") ? P(t) : null;
/** Conversion : finale gagnante (tag advancedPawn/promotion), la ligne pousse un pion passé du solveur. */
D["jh-module-14-l-art-de-la-conversion"] = (x, t) =>
  isEndgame(t) && /crushing/.test(t) && !x.mate && /advancedPawn|promotion/.test(t) && x.mvs.some((m, i) => i % 2 === 0 && m.piece === "p" && isPassed(new Chess(x.fens[i]), m.from, x.me)) ? P(t) : null;
/** Fou contre cavalier : seul déséquilibre mineur = fou du solveur contre cavalier adverse, sans dame ; le fou joue. */
D["jh-module-15-fou-contre-cavalier-mode-d-emploi"] = (x, t) => {
  if (!gain(t) || count(x.start, null, "q")) return null;
  if (count(x.start, x.me, "b") !== 1 || count(x.start, x.me, "n") !== 0 || count(x.start, x.them, "n") !== 1 || count(x.start, x.them, "b") !== 0) return null;
  return x.solver.some((m) => m.piece === "b") ? P(t) : null;
};
/** Plan à long terme : partie entre titrés, milieu de partie, 1er coup calme d'une pièce, ≥ 2 coups du solveur. */
D["jh-module-16-construire-un-plan-a-long-terme"] = (x, t) =>
  masterGame(t) && isMiddlegame(t) && gain(t) && quiet(x.mvs[0]) && x.mvs[0].piece !== "p" && x.solver.length >= 2 ? P(t) : null;
/** Calcul et intuition : ≥ 3 coups du solveur, le 1er calme ou sacrifice (tag quietMove/sacrifice), gain sans mat. */
D["jh-module-17-calcul-et-intuition-positionnelle"] = (x, t) =>
  gain(t) && x.solver.length >= 3 && (quiet(x.mvs[0]) || /sacrifice/.test(t)) ? P(t) : null;
/** Dynamique contre statique : matériel égal (±1) au départ, le solveur donne du matériel pour l'initiative et ne le reprend pas. */
D["jh-module-18-evaluation-dynamique-contre-statique"] = (x, t) =>
  isMiddlegame(t) && gain(t) && Math.abs(settled(x)) <= 1 && balance(x.final, x.me) <= settled(x) - 2 ? P(t) : null;
/** Roi actif : finale, 1er coup = coup de roi calme, et c'est le gain. */
D["jh-module-20-le-roi-actif-en-finale"] = (x, t) =>
  isEndgame(t) && (decisive(t) || gain(t)) && x.mvs[0].piece === "k" && quiet(x.mvs[0]) && count(x.start, null, "q") === 0 ? P(t) : null;
/** Structure fermée : ≥ 2 paires de pions bloqués (face à face) sur c-f, et ni la colonne d ni la colonne e ouverte. */
D["jh-module-21-jouer-les-structures-fermees"] = (x, t) => {
  if (!isMiddlegame(t) || !gain(t)) return null;
  const blocked = pawnsOf(x.start, "w").filter((p) => "cdef".includes(p[0]) && (q => q && q.type === "p" && q.color === "b")(x.start.get(sqOf(fileOf(p), rankOf(p) + 1))));
  const open = ["d", "e"].some((f) => !pieces(x.start, null, "p").some((p) => p.square[0] === f));
  return blocked.length >= 2 && !open ? P(t, { blocked }) : null;
};
/** Fianchetto adverse (Fg7+g6 / Fg2+g3 ou Fb7+b6 / Fb2+b3) : le solveur prend ce fou ou envahit les cases affaiblies voisines. */
D["jh-module-22-affronter-le-fianchetto"] = (x, t) => {
  if (!(decisive(t) || gain(t))) return null;
  const sets = x.them === "b" ? [["g7", "g6", ["f6", "h6"]], ["b7", "b6", ["a6", "c6"]]] : [["g2", "g3", ["f3", "h3"]], ["b2", "b3", ["a3", "c3"]]];
  for (const [bs, ps, holes] of sets) {
    const b = x.start.get(bs);
    if (!b || b.type !== "b" || b.color !== x.them || !hasPawns(x.start, x.them, [ps])) continue;
    if (x.mvs.some((m, i) => i % 2 === 0 && (m.to === bs || (holes.includes(m.to) && m.piece !== "p")))) return P(t, { fianchetto: bs });
  }
  return null;
};
/** Contrôle du centre : 1er coup = pion vers d4/e4/d5/e5 (poussée ou prise), milieu de partie. */
D["jh-module-23-le-controle-du-centre"] = (x, t) =>
  isMiddlegame(t) && gain(t) && x.mvs[0].piece === "p" && ["d4", "e4", "d5", "e5"].includes(x.mvs[0].to) ? P(t) : null;
D["jh-module-24-le-zugzwang-positionnel"] = (x, t) => (/zugzwang/.test(t) && (decisive(t) || gain(t)) ? P(t) : null);
/** Synthèse : partie entre titrés, milieu de partie, 1er coup calme, gain sans mat. */
D["jh-module-25-synthese-parties-commentees"] = (x, t) => (/masterVsMaster|superGM/.test(t) && isMiddlegame(t) && gain(t) && quiet(x.mvs[0]) ? P(t) : null);

// ── Lot 7 (2026-10-16) : mat du triangle ─────────────────────────────────────
// Le tag Lichess ne garantit pas la figure : le mat final doit être reconnu
// « triangle » par `core/chess/mate-patterns.ts` (lancer avec `node --import tsx`).
let describeMatePatterns = null;
try { ({ describeMatePatterns } = await import("../../src/core/chess/mate-patterns.ts")); } catch {}
if (describeMatePatterns) D["cm-mat-du-triangle"] = (x, t) => (x.mate && describeMatePatterns(x.final.fen()).includes("triangle") ? P(t) : null);

// ── Lot 8 (2026-12-28) : mats nommés restés sans détecteur ───────────────────
// Définitions : Wikipédia « Checkmate pattern ». Plus strictes que
// `mate-patterns.ts`, qui tolère des cousins (utile pour vérifier, pas pour choisir).
/** Case d'une pièce lourde du solveur qui n'est pas le coup de mat. */
const otherHeavy = (x) => pieces(x.final, x.me).filter((p) => "rq".includes(p.type) && p.square !== x.mvs.at(-1).to);
/** Escalier : deux lourdes sur deux lignes voisines, à distance du roi ; il est au bord et aucune pièce à lui ne l'enferme. */
D["cm-mat-de-l-escalier"] = (x, t) => {
  const last = x.mvs.at(-1);
  if (!x.mate || !"rq".includes(last.piece)) return null;
  const k = kingSq(x.final, x.them);
  if (around(k).includes(last.to) || around(k).some((s) => x.final.get(s)?.color === x.them)) return null;
  for (const line of [rankOf, fileOf]) {
    if (line(last.to) !== line(k) || ![0, 7].includes(line(k))) continue;
    const wall = otherHeavy(x).find((p) => Math.abs(line(p.square) - line(k)) === 1 && !around(k).includes(p.square));
    if (wall && x.solver.every((m) => "rq".includes(m.piece))) return P(t, { wall: wall.square });
  }
  return null;
};
/** Damiano : Dame en h7 (h2), soutenue par un pion g6 (g3), roi g8 (g1) ; ou le miroir côté Dame. */
D["cm-mat-de-damiano"] = (x, t) => {
  if (!mateBy(x, "q")) return null;
  const [r1, r2, r3] = x.them === "b" ? ["8", "7", "6"] : ["1", "2", "3"];
  const k = kingSq(x.final, x.them), q = x.mvs.at(-1).to;
  for (const [kf, qf] of [["g", "h"], ["b", "a"]]) {
    const pawn = x.final.get(kf + r3);
    if (k === kf + r1 && q === qf + r2 && pawn?.type === "p" && pawn.color === x.me) return P(t);
  }
  return null;
};
/** Fou de Damiano : Dame au contact du roi sur sa dernière rangée, défendue par un Fou et par rien d'autre. */
D["cm-mat-du-fou-de-damiano"] = (x, t) => {
  if (!mateBy(x, "q")) return null;
  const k = kingSq(x.final, x.them), q = x.mvs.at(-1).to;
  if (rel(k, x.them) !== 1 || rel(q, x.them) !== 2 || !around(k).includes(q)) return null;
  const support = x.final.attackers(q, x.me);
  return support.length === 1 && x.final.get(support[0]).type === "b" ? P(t, { bishop: support[0] }) : null;
};
/** Legall : sans Dame (sacrifiée), Fou en f7 (f2) et Cavalier qui mate un roi resté au centre, avec l'autre Cavalier. */
D["cm-mat-de-legall"] = (x, t) => {
  if (!mateBy(x, "n") || pieces(x.final, x.me, "q").length || pieces(x.final, x.me, "n").length !== 2) return null;
  const k = kingSq(x.final, x.them), bishop = x.final.get(x.them === "b" ? "f7" : "f2");
  return "de".includes(k[0]) && rel(k, x.them) === 2 && bishop?.type === "b" && bishop.color === x.me ? P(t) : null;
};
/** Dame et tour : elles seules mènent l'attaque (aucune pièce mineure), et celle qui ne mate pas défend l'autre ou ferme une fuite. */
D["cm-mat-dame-et-tour"] = (x, t) => {
  const last = x.mvs.at(-1);
  if (!x.mate || !"rq".includes(last.piece) || pieces(x.start, x.me).some((p) => "bn".includes(p.type))) return null;
  if (!x.solver.every((m) => "rq".includes(m.piece))) return null;
  const k = kingSq(x.final, x.them);
  const partner = otherHeavy(x).find((p) => p.type !== last.piece &&
    (x.final.attackers(last.to, x.me).includes(p.square) || around(k).some((s) => !x.final.get(s) && x.final.attackers(s, x.me).includes(p.square))));
  return partner ? P(t, { partner: partner.square }) : null;
};

// ── Préfiltres texte des thèmes rares ────────────────────────────────────────
// Rejouer une ligne coûte ~1 ms : un thème rare annonce ici ce qui l'exclut
// d'emblée, lu dans la FEN (AVANT le coup adverse), les coups UCI et les tags.
// Toujours plus large que le détecteur, jamais plus strict.
const readBoard = (fen) => {
  const at = new Map();
  fen.split(" ")[0].split("/").forEach((row, i) => { let f = 0; for (const ch of row) { if (ch >= "1" && ch <= "8") f += +ch; else at.set(F[f++] + (8 - i), ch); } });
  return at;
};
const centralText = (at, pawn) => [...at].filter(([s, p]) => p === pawn && "cdef".includes(s[0])).map(([s]) => s);
/** Le coup adverse déplace un pion et en prend au plus un : 3 cases d'écart au maximum. */
const nearStructure = ([w, b]) => ({ at, tags }) => {
  if (!/middlegame/.test(tags)) return false;
  const gap = (have, want) => have.filter((s) => !want.includes(s)).length + want.filter((s) => !have.includes(s)).length;
  return gap(centralText(at(), "P"), w.split(",")) + gap(centralText(at(), "p"), b.split(",")) <= 3;
};
const bareKing = (max) => ({ fen }) => fen.split(" ")[0].replace(/[^a-zA-Z]/g, "").length <= max;
const PRE = {
  ...Object.fromEntries(Object.entries(STRUCT).map(([id, s]) => [id, nearStructure(s)])),
  "ps-la-structure-grunfeld": ({ at, tags }) => /middlegame/.test(tags) && ["c3", "d4", "e4"].filter((s) => at().get(s) === "P").length >= 2,
  "tm-le-sacrifice-grec": ({ uci }) => /h[27]$/.test(uci[1]) && /g[45]$/.test(uci[3] ?? ""),
  "tm-le-canon-d-alekhine": ({ at, uci }) => uci[1][0] === uci[1][2] && ["RRQ", "rrq"].some((set) => {
    const file = [...at()].filter(([s]) => s[0] === uci[1][0]).map(([, p]) => p);
    return file.includes(set[2]) && file.filter((p) => p === set[0]).length >= 2;
  }),
  "tm-l-echec-perpetuel": ({ tags }) => /equality/.test(tags),
  "tm-le-pat-comme-ressource": ({ tags }) => /equality/.test(tags),
  "tm-le-moulin-tactique": ({ tags, uci }) => /discovered/.test(tags) && uci.length >= 4,
  "cm-mat-du-moulin": ({ tags, uci }) => /discovered/.test(tags) && /mate/.test(tags) && uci.length >= 4,
  "cm-mat-de-legall": ({ tags }) => /mate/.test(tags) && /opening|middlegame/.test(tags),
  "cm-mat-roi-et-dame-contre-roi": bareKing(4),
  "eg-mats-de-force-ecrasante": bareKing(5),
  "eg-face-au-roi-seul": bareKing(5),
};

// Filtre optionnel : ONLY=th1,th2  MINPOP / MINPLAYS (défaut 75 / 100)
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;
if (ONLY) for (const k of Object.keys(D)) if (!ONLY.has(k)) delete D[k];
const MINPOP = Number(process.env.MINPOP ?? 75), MINPLAYS = Number(process.env.MINPLAYS ?? 100);
const PREFILTER_TAGS = process.env.PREFILTER_TAGS ? new RegExp(process.env.PREFILTER_TAGS) : null;
const PREFILTER_MAXPIECES = Number(process.env.PREFILTER_MAXPIECES ?? 0);
const MAXROWS = Number(process.env.MAXROWS ?? 0); // essai rapide : ne rejouer que les MAXROWS premières lignes
const [SHARD, SHARDS] = (process.env.SHARD ?? "0/1").split("/").map(Number);
const detectorErrors = new Set();
// ── Passe unique ─────────────────────────────────────────────────────────────
const CAP = 2500;
const out = Object.fromEntries(Object.keys(D).map((k) => [k, []]));
const tagFreq = {};
let header = null, n = 0, replayed = 0;
await eachLine(csvPath, (line) => {
  if (!header) { header = line; return; }
  if (++n % 1000000 === 0) console.error(`${n} lignes, ${replayed} rejouées… ` + Object.entries(out).filter(([, v]) => v.length < 15).map(([k, v]) => `${k.slice(0, 18)}=${v.length}`).join(" "));
  if (n % SHARDS !== SHARD) return;
  const [id, fen, movesStr, rating, , popularity, nbPlays, themes, gameUrl] = line.split(",");
  if (!movesStr || !fen) return;
  for (const tg of themes.split(" ")) tagFreq[tg] = (tagFreq[tg] || 0) + 1;
  if (+popularity < MINPOP || +nbPlays < MINPLAYS) return;
  if (MAXROWS && n > MAXROWS) return;
  if (process.env.PREFILTER_GRUNFELD) { const rows = fen.split(" ")[0].split("/"); const r4 = rows[4].replace(/\d/g, (d) => ".".repeat(+d)); if (r4[3] !== "P" || r4[4] !== "P") return; } // préfiltre texte Grünfeld, avant tout rejeu
  if (PREFILTER_TAGS && !PREFILTER_TAGS.test(themes)) return;
  if (PREFILTER_MAXPIECES && fen.split(" ")[0].replace(/[^a-zA-Z]/g, "").length > PREFILTER_MAXPIECES) return;
  const uci = movesStr.split(" ");
  if (uci.length < 3) return; // au moins 2 plis de solution
  let board;
  const text = { fen, uci, tags: themes, at: () => (board ??= readBoard(fen)) };
  if (!Object.keys(D).some((theme) => !PRE[theme] || PRE[theme](text))) return;
  let x;
  try { x = buildCtx(fen, uci); replayed++; } catch { return; }
  for (const [theme, fn] of Object.entries(D)) {
    if (out[theme].length >= CAP * 3) continue; // au-delà de CAP, seules les parties de maîtres (`preferred`) entrent encore
    let info;
    try { info = fn(x, themes); } catch (e) { info = null; if (!detectorErrors.has(theme)) { detectorErrors.add(theme); console.error(`détecteur ${theme} : ${e.message}`); } }
    if (info && (out[theme].length < CAP || info.preferred)) out[theme].push({ id, rating: +rating, popularity: +popularity, nbPlays: +nbPlays, themes, gameUrl, startFen: x.startFen, solutionSan: x.san, mate: x.mate, info });
  }
});
writeFileSync(outPath, JSON.stringify({ out, tagFreq }));
console.error(`FIN ${n} lignes, ${replayed} rejouées`);
for (const [k, v] of Object.entries(out)) console.error(`${k}: ${v.length}`);
