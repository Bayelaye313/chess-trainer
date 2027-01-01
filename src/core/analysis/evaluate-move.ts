import { Chess, type Move } from "chess.js";
import { classifyMove } from "../chess/classify";
import { categorizeDeck, type MistakeDeckId } from "../chess/decks";
import { detectMotifs } from "../chess/motifs";
import { gamePhase } from "../chess/phase";
import { isBrilliantSacrifice, isFreeCapture } from "../chess/sacrifice";
import { isReviewable, type GamePhase, type Motif, type MoveQuality } from "../chess/types";
import { computeSecondBestGap, secondBestAllowsImmediateMate, secondBestWinPercent } from "./critical-gap";
import {
  moverPovMate,
  toMoverPov,
  toWhitePovScore,
  type AnalysisLimit,
  type EngineLine,
  type PositionAnalyser,
} from "./types";
import { winPercentFromWhitePov } from "./win-percent";

export interface EvaluatedMove {
  fenBefore: string;
  fenAfter: string;
  /** Le coup joué. */
  uci: string;
  san: string;
  /** Le coup que le moteur recommandait. */
  bestUci: string | null;
  bestSan: string | null;
  /**
   * Variante principale complète du moteur depuis `fenBefore`, en UCI —
   * `evalBefore.pv` telle quelle, `bestUci` en est toujours le premier coup
   * (`[]` si le moteur n'a renvoyé aucune ligne). Sert à construire un puzzle
   * qui enchaîne plusieurs coups (`spaced-repetition.ts#extendPuzzleSolution`)
   * : la suite RÉELLEMENT jouée dans la partie diverge dès ce premier coup
   * corrigé et ne peut plus servir de continuation légale, alors que la PV du
   * moteur reste par construction une ligne jouable depuis cette position —
   * bug utilisateur corrigé ici (« puzzles à réviser limités à un seul coup »).
   */
  bestPv: string[];
  /**
   * Lignes candidates depuis `fenBefore`, meilleure d'abord — `evalBefore.lines`
   * telles quelles, aucun appel moteur supplémentaire. `[]` si l'appelant n'a
   * pas demandé de MultiPV étendu (`AnalysisLimit.lines`, voir son commentaire).
   * Sert aux flèches directionnelles du Mode Exploration, jamais persisté.
   */
  bestLines: EngineLine[];
  quality: MoveQuality;
  /** Centipions perdus par rapport au meilleur coup. `null` si non évaluable. */
  cpLoss: number | null;
  /** Évaluations brutes, POV Blancs — persistées telles quelles pour le graphe de partie. */
  cpBefore: number | null;
  mateBefore: number | null;
  /** `null` si le coup a terminé la partie : pas de position « après » à analyser. */
  cpAfter: number | null;
  mateAfter: number | null;
  phase: GamePhase;
  /** Un mat forcé était disponible et n'est plus là après le coup. */
  mateMissed: boolean;
  /** Le meilleur coup exploitait un motif tactique. */
  tactical: boolean;
  motifs: Motif[];
  /** Deck de révision, renseigné seulement si le coup mérite d'être revu. */
  deck: MistakeDeckId | null;
}

/** Notation UCI ("e2e4", "e7e8q") d'un coup chess.js. */
export function uciOf(move: Move): string {
  return move.from + move.to + (move.promotion ?? "");
}

/**
 * Décode un UCI ("e2e4", "e7e8q") vers l'entrée attendue par `Chess#move()` —
 * factorisé ici pour n'avoir qu'une seule règle de décodage (`tryMove`
 * ci-dessous, `use-puzzle-solver.ts`).
 */
export function moveInputFromUci(uci: string): { from: string; to: string; promotion?: string } {
  return { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.slice(4, 5) || undefined };
}

/** Joue un coup UCI sur une copie de la position, sans toucher à l'original. */
function tryMove(fen: string, uci: string): { move: Move; board: Chess } | null {
  const board = new Chess(fen);
  try {
    const move = board.move(moveInputFromUci(uci));
    return { move, board };
  } catch {
    return null;
  }
}

/**
 * Ce qu'il faut savoir du coup adverse qui a mené à `fenBefore` pour détecter
 * une reprise évidente (voir `isObviousRecapture` ci-dessous) — `null` quand
 * il n'y en a pas (premier coup de la partie) ou que l'appelant ne l'a pas
 * fourni (tous les appelants n'ont pas cette info sous la main, ex. Mode
 * Exploration qui rejoue un coup hors partie réelle).
 */
export interface PreviousMoveInfo {
  /** Case d'arrivée du coup adverse précédent. */
  to: string;
  /** Ce coup adverse a-t-il capturé une pièce ? */
  wasCapture: boolean;
}

/**
 * Vrai si le coup joué recapture sur la case où l'adversaire vient tout juste
 * de capturer — « il a pris en d5, je reprends en d5 ». Voir le docstring de
 * `classify.ts#ClassifyMoveInput.isObviousRecapture` pour le pourquoi.
 */
function isObviousRecapture(move: Move, previousMove: PreviousMoveInfo | null | undefined): boolean {
  if (!previousMove || !previousMove.wasCapture) return false;
  return Boolean(move.captured) && move.to === previousMove.to;
}

/**
 * Analyse un coup joué dans la position `fenBefore`.
 *
 * Coûte deux appels moteur : la position avant (pour le meilleur coup et la
 * référence) et la position après (pour ce que le coup a réellement coûté).
 *
 * Ne modifie aucun état : l'appelant reste maître de sa partie.
 */
export async function evaluateMove(
  analyser: PositionAnalyser,
  fenBefore: string,
  playedUci: string,
  limit: AnalysisLimit,
  /** Voir `PreviousMoveInfo` — omis (`undefined`) quand l'appelant ne l'a pas sous la main. */
  previousMove?: PreviousMoveInfo | null,
): Promise<EvaluatedMove> {
  const played = tryMove(fenBefore, playedUci);
  if (!played) {
    throw new Error(`Coup illégal ${playedUci} dans la position ${fenBefore}`);
  }

  const before = new Chess(fenBefore);
  const moverIsWhite = before.turn() === "w";
  const phase = gamePhase(before);

  const evalBefore = await analyser.analyse(fenBefore, limit);
  const scoreBefore = toWhitePovScore(evalBefore);
  const mateBefore = moverPovMate(evalBefore, moverIsWhite);
  const hadForcedMate = mateBefore !== null && mateBefore > 0;

  // Les motifs qualifient l'occasion à saisir, donc le MEILLEUR coup — pas le
  // coup joué. C'est ce qui permet d'étiqueter « tactique manquée ».
  const best = evalBefore.bestMoveUci ? tryMove(fenBefore, evalBefore.bestMoveUci) : null;
  const motifs = best ? detectMotifs(before, best.move, best.board) : [];

  const foundBest = evalBefore.bestMoveUci !== null && evalBefore.bestMoveUci === playedUci;
  const onlyLegalMove = before.moves().length === 1;

  // Écart (%) entre le meilleur coup et le second, POV du joueur — ne sert
  // qu'à distinguer « Critique » de « Meilleur coup » quand `foundBest`, voir
  // classify.ts et critical-gap.ts.
  const secondBestGap = computeSecondBestGap(evalBefore, evalBefore.secondBest, moverIsWhite);
  // Probabilité de gain (%) du second choix DANS L'ABSOLU — le garde-fou qui
  // manquait pour que « Critique » ne phagocyte plus « Brillant », voir
  // classify.ts#CRITICAL_SECOND_BEST_MAX_WIN.
  const secondBestWinPct = secondBestWinPercent(evalBefore.secondBest, moverIsWhite);
  // L'alternative se fait-elle mater en une seule réponse ? Reprise évidente,
  // pas une trouvaille — voir classify.ts et critical-gap.ts.
  const alternativeAllowsImmediateMate = secondBestAllowsImmediateMate(evalBefore.secondBest, moverIsWhite);

  const after = played.board;
  const fenAfter = after.fen();

  let quality: MoveQuality;
  let cpLoss: number | null = null;
  let mateMissed = false;
  let cpAfter: number | null = null;
  let mateAfter: number | null = null;
  // Perte de gain (%) par rapport au meilleur coup — `null` quand elle n'a pas
  // pu être mesurée (fin de partie, ou raté d'analyse). Remontée hors du bloc
  // ci-dessous pour servir de marge de tolérance à isBrilliantSacrifice.
  let winPercentLoss: number | null = null;
  // Probabilité de gain (%) sur la position qui suit IMMÉDIATEMENT le coup,
  // POV du joueur qui vient de jouer — c'est la confirmation moteur que
  // « la position qui suit reste gagnante », l'autre moitié de la définition
  // du Brillant (voir isBrilliantSacrifice). 100 sur mat délivré : un mat
  // reste le résultat le plus gagnant possible, par définition.
  let winAfterMover: number | null = null;

  if (after.isGameOver()) {
    // Terminer la partie n'a pas de « coup d'après » à comparer. Mater est
    // toujours objectivement le meilleur résultat possible, qu'il corresponde
    // ou non à la première variante retenue par le moteur.
    quality = after.isCheckmate() ? "best" : "okay";
    mateMissed = hadForcedMate && !after.isCheckmate();
    if (after.isCheckmate()) winAfterMover = 100;
  } else {
    const evalAfter = await analyser.analyse(fenAfter, limit);
    const scoreAfter = toWhitePovScore(evalAfter);
    cpAfter = evalAfter.cp;
    mateAfter = evalAfter.mate;

    if (scoreBefore !== null && scoreAfter !== null) {
      const loss =
        toMoverPov(scoreBefore, moverIsWhite) - toMoverPov(scoreAfter, moverIsWhite);
      cpLoss = Math.max(0, loss);

      const winBeforeMover = winPercentFromWhitePov(evalBefore.cp, evalBefore.mate, moverIsWhite);
      winAfterMover = winPercentFromWhitePov(evalAfter.cp, evalAfter.mate, moverIsWhite);
      winPercentLoss = Math.max(0, winBeforeMover - winAfterMover);

      quality = classifyMove({
        foundBest,
        onlyLegalMove,
        winPercentLoss,
        secondBestGap,
        secondBestWinPercent: secondBestWinPct,
        alternativeAllowsImmediateMate,
        isObviousRecapture: isObviousRecapture(played.move, previousMove),
        isFreeCapture: isFreeCapture(played.move),
      });
    } else {
      // Le moteur n'a renvoyé ni centipions ni mat pour l'une des deux
      // positions — un raté d'analyse, pas de la théorie. `book` ne doit
      // JAMAIS sortir d'ici : c'est un statut qui ne peut venir que d'une
      // vraie vérification en base ECO (voir `server/import/openings.ts` et
      // `applyBookOverride` ci-dessous), sans quoi le badge 📖 mentirait sur
      // une partie qui n'a jamais quitté la théorie. `okay` reste le même
      // choix neutre que la branche fin de partie ci-dessus quand il n'y a
      // rien à reprocher au coup faute de mesure. `winAfterMover` reste
      // `null` : sans donnée fiable, aucun coup de cette branche ne doit
      // pouvoir passer le garde-fou « reste gagnante » de isBrilliantSacrifice.
      quality = "okay";
    }

    // Le mat n'est manqué que s'il a réellement disparu. Jouer le premier coup
    // correct d'un mat en 3 conserve le mat : ce n'est pas un mat manqué.
    // (Le prototype Python le comptait comme manqué — faux positif corrigé.)
    const mateAfterMoverPov = moverPovMate(evalAfter, moverIsWhite);
    mateMissed = hadForcedMate && !(mateAfterMoverPov !== null && mateAfterMoverPov > 0);
  }

  // Voir isBrilliantSacrifice : un sacrifice devient « Brillant » dès que le
  // coup reste proche du sommet (le meilleur coup exact, ou à une marge de
  // tolérance près) ET que la position qui suit reste confirmée gagnante —
  // appelée EN DERNIER, après classifyMove, pour lui laisser la priorité
  // absolue et pouvoir surclasser un `critical` tout comme un `best` (cahier
  // des charges explicite : Brillant prime sur Critique, quel que soit
  // l'écart avec le second choix moteur).
  if (isBrilliantSacrifice({ foundBest, winPercentLoss, winPercentAfter: winAfterMover, secondBestWinPercent: secondBestWinPct }, before, played.move)) {
    quality = "brilliant";
  }

  return {
    fenBefore,
    fenAfter,
    uci: uciOf(played.move),
    san: played.move.san,
    bestUci: evalBefore.bestMoveUci,
    bestSan: best?.move.san ?? null,
    bestPv: evalBefore.pv,
    bestLines: evalBefore.lines,
    quality,
    cpLoss,
    cpBefore: evalBefore.cp,
    mateBefore: evalBefore.mate,
    cpAfter,
    mateAfter,
    phase,
    mateMissed,
    tactical: motifs.length > 0,
    motifs,
    deck: isReviewable(quality)
      ? categorizeDeck({ quality, phase, mateMissed, tactical: motifs.length > 0 })
      : null,
  };
}

/**
 * Surclasse un coup analysé en « Théorique » (docs/04-REGLES-ANALYSE.md, règle « Book
 * Moves ») : si la position atteinte est répertoriée en base ECO, le score
 * moteur ne compte plus — le coup est étiqueté `book`, point final, même s'il
 * a l'air d'une gaffe pour le moteur (un coup jouable en théorie mais mal vu
 * quelques coups plus tard n'en reste pas moins théorique).
 *
 * Volontairement séparé de la détection elle-même (`isBookMove`, fournie par
 * l'appelant) : `evaluate-move.ts` ne connaît que le vocabulaire du domaine
 * (coup joué, qualité), jamais la source des données d'ouverture. Aujourd'hui
 * `findBookMove` (base ECO, `server/import/openings.ts`) est `server-only` —
 * ce découplage est ce qui permet à cette fonction de rester appelable aussi
 * bien à l'import (partie complète) qu'en partie live, le jour où une source
 * compatible client existe, sans faire dépendre le domaine du serveur.
 *
 * Efface aussi `deck` : un coup théorique ne mérite pas de révision, quel que
 * soit ce que le moteur en pensait.
 */
export function applyBookOverride(evaluated: EvaluatedMove, isBookMove: boolean): EvaluatedMove {
  if (!isBookMove) return evaluated;
  return { ...evaluated, quality: "book", deck: null };
}
