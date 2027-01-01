import "server-only";

/**
 * Migration ponctuelle : applique aux coups déjà en base les règles Brillant
 * et Critique de `core/chess/sacrifice.ts` et `classify.ts` (toute pièce
 * donnée compte, une prise gratuite n'est plus critique).
 *
 * Repart des évaluations stockées ; le moteur n'est rappelé que pour connaître
 * le second choix des coups dont la qualité peut changer. Ne touche jamais
 * `book`, ni les imprécisions et gaffes. Relançable sans risque.
 *
 * Usage :
 *   npm run db:reclass-brilliants -- --dry-run
 *   npm run db:reclass-brilliants
 */
import { Chess } from "chess.js";
import { eq } from "drizzle-orm";
import { computeSecondBestGap, secondBestAllowsImmediateMate, secondBestWinPercent } from "@/core/analysis/critical-gap";
import { winPercentFromWhitePov } from "@/core/analysis/win-percent";
import { classifyMove } from "@/core/chess/classify";
import { isBrilliantSacrifice, isFreeCapture } from "@/core/chess/sacrifice";
import type { MoveQuality } from "@/core/chess/types";
import { db } from "@/server/db";
import { moves } from "@/server/db/schema";
import { getNodeStockfishAnalyser } from "@/server/engine/node-stockfish-analyser";

/** Même profondeur que l'import (`server/import/analyse-game.ts`). */
const DEPTH = 12;

async function main(): Promise<void> {
  const isDryRun = process.argv.includes("--dry-run");
  const analyser = getNodeStockfishAnalyser();
  const rows = await db
    .select({
      id: moves.id, gameId: moves.gameId, ply: moves.ply, side: moves.side, byPlayer: moves.byPlayer, san: moves.san, uci: moves.uci,
      bestUci: moves.bestUci, fenBefore: moves.fenBefore, quality: moves.quality,
      cpBefore: moves.cpBefore, mateBefore: moves.mateBefore, cpAfter: moves.cpAfter, mateAfter: moves.mateAfter,
    })
    .from(moves);
  const byPly = new Map(rows.map((row) => [`${row.gameId}:${row.ply}`, row]));

  const changes: { row: (typeof rows)[number]; to: MoveQuality }[] = [];
  for (const row of rows) {
    if (!["brilliant", "critical", "best", "okay"].includes(row.quality)) continue;
    if ((row.cpBefore ?? row.mateBefore) === null || (row.cpAfter ?? row.mateAfter) === null) continue;
    const isWhite = row.side === "w";
    const before = new Chess(row.fenBefore);
    const move = new Chess(row.fenBefore).move({ from: row.uci.slice(0, 2), to: row.uci.slice(2, 4), promotion: row.uci.slice(4, 5) || undefined });
    const winPercentAfter = winPercentFromWhitePov(row.cpAfter, row.mateAfter, isWhite);
    const input = {
      foundBest: row.bestUci === row.uci,
      winPercentLoss: Math.max(0, winPercentFromWhitePov(row.cpBefore, row.mateBefore, isWhite) - winPercentAfter),
      winPercentAfter,
    };
    const isCandidate = isBrilliantSacrifice({ ...input, secondBestWinPercent: null }, before, move);

    let to: MoveQuality = row.quality;
    if (isCandidate || row.quality === "brilliant") {
      const evaluation = await analyser.analyse(row.fenBefore, { depth: DEPTH });
      const second = secondBestWinPercent(evaluation.secondBest, isWhite);
      if (isBrilliantSacrifice({ ...input, secondBestWinPercent: second }, before, move)) to = "brilliant";
      else if (row.quality === "brilliant") {
        const previous = byPly.get(`${row.gameId}:${row.ply - 1}`);
        to = classifyMove({
          foundBest: input.foundBest,
          onlyLegalMove: before.moves().length === 1,
          winPercentLoss: input.winPercentLoss,
          secondBestGap: computeSecondBestGap(evaluation, evaluation.secondBest, isWhite),
          secondBestWinPercent: second,
          alternativeAllowsImmediateMate: secondBestAllowsImmediateMate(evaluation.secondBest, isWhite),
          isObviousRecapture: Boolean(move.captured && previous?.san.includes("x") && previous.uci.slice(2, 4) === move.to),
          isFreeCapture: isFreeCapture(move),
        });
      }
    }
    if (to === "critical" && isFreeCapture(move)) to = "best";
    if (to !== row.quality) changes.push({ row, to });
  }

  if (!isDryRun) {
    db.transaction((tx) => {
      for (const { row, to } of changes) tx.update(moves).set({ quality: to }).where(eq(moves.id, row.id)).run();
    });
  }

  const count = (isPlayer: boolean, quality: MoveQuality, delta = 0) => rows.filter((row) => row.byPlayer === isPlayer && row.quality === quality).length + delta;
  for (const isPlayer of [true, false]) {
    const own = changes.filter(({ row }) => row.byPlayer === isPlayer);
    for (const quality of ["brilliant", "critical"] as const) {
      const delta = own.filter(({ to }) => to === quality).length - own.filter(({ row }) => row.quality === quality).length;
      console.log(`${isPlayer ? "Joueur" : "Adversaires"} · ${quality} : ${count(isPlayer, quality)} → ${count(isPlayer, quality, delta)}`);
    }
  }
  console.log(`${changes.length} coup(s) ${isDryRun ? "à changer (rien n'a été écrit)" : "reclassé(s)"} sur ${rows.length}.`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
