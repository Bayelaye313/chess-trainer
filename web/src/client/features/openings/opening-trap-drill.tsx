"use client";

/**
 * Écran de l'onglet « ⚔️ Pièges » (`app/pieges/[slug]/page.tsx`) — réutilise
 * à 100% le hook réactif `useOpeningDrill` (voir son docstring pour la
 * mécanique de jugement des coups) et l'habillage épuré façon Listudy de
 * `OpeningMistakeExercise`, dont ce composant était historiquement le clone
 * direct — un piège (`core/curriculum/traps.ts`) est structurellement une
 * correction ciblée (position de mise en place rejouée en autoplay, puis UN
 * SEUL coup exact accepté, la réfutation).
 *
 * PROTOCOLE LISTUDY EN 2 MANCHES (audit UX du 2026-09-02, `DrillSelection.kind
 * === "trap"` — voir son docstring dans `use-opening-drill.ts`) : Manche 1
 * guidée (flèche d'indice + bouton indice autorisés, `drill.hintsAllowed`) ;
 * en fin de Manche 1, le hook fige la position (`status === "round-gate"`)
 * plutôt que d'enchaîner automatiquement comme pour les Ouvertures — cet
 * écran affiche alors le bouton **« 🔒 Retenter sans guide »**
 * (`drill.beginNextRound()`) qui lance la Manche 2, indices désactivés. Le
 * piège n'est marqué maîtrisé (`markTrapSolved`, pastilles ✅ du NIVEAU 3) que
 * si cette Manche 2 est parcourue sans AUCUNE faute — sinon elle se relance,
 * en boucle, via la même porte manuelle.
 *
 * OPTION « PION POISON » (incarner la victime) : bascule qui, une fois
 * activée, rejoue `trap.trapMove` PUIS `trap.punishmentLine` entièrement en
 * autoplay (`kind: "trap-poison"`, aucune phase interactive) — l'IA « punit »
 * la victime à l'écran au lieu d'attendre la réfutation du joueur. Manche
 * unique, jamais suivie par `markTrapSolved`. Désactivée si `trap` n'a pas
 * encore de `punishmentLine` (pièges importés en base, voir son docstring).
 *
 * FLUX ENCHAÎNÉ (NIVEAU 3 de `PiegesScreen`) : `seriesTraps` est la série
 * complète (même `family` + `gambit`, triée par difficulté, voir
 * `app/pieges/[slug]/page.tsx`) — l'état `activeTrap` est interne, initialisé
 * depuis la prop `trap` mais MIS À JOUR EN PLACE par `goToNextInSeries` au lieu
 * de renvoyer à l'accueil : aucune navigation, aucun aller-retour serveur, le
 * hook `useOpeningDrill` est simplement redémarré (`start`) sur le puzzle
 * suivant de la même série.
 */
import { useEffect, useRef, useState } from "react";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { ESPORT_BOARD_OPTIONS } from "@/client/features/board/board-theme";
import type { OpeningTrap } from "@/core/curriculum/traps";
import { useErrorShake } from "./error-feedback";
import { ArrowLeft, ArrowRight, CircleCheck, Lightbulb, Lock, RotateCcw, Skull, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { displayOpeningName } from "./opening-display";
import { markTrapSolved } from "./trap-progress";
import { buildPoisonPawnRound, buildTrapRound } from "./trap-round";
import { useOpeningDrill } from "./use-opening-drill";
import { logTrainingEvent } from "@/server/actions/training";

/** Repli minimal pour `useOpeningDrill` (n'exploite `opening` que pour `side`/`name`/`id`, jamais `moves` — voir `syntheticOpening` dans `opening-mistake-exercise.tsx`, même schéma). */
function syntheticOpening(trap: OpeningTrap) {
  return {
    id: trap.id,
    name: trap.name,
    eco: trap.eco,
    side: trap.victimSide,
    description: trap.summary,
    moves: [],
  };
}

export function OpeningTrapDrill({
  trap,
  seriesTraps,
  onExit,
}: {
  trap: OpeningTrap;
  /** Série complète (même `family` + `gambit`, triée par difficulté) contenant `trap` — sert au flux enchaîné, voir le docstring du fichier. */
  seriesTraps: readonly OpeningTrap[];
  onExit: () => void;
}) {
  // État interne : le puzzle affiché « maintenant », initialisé depuis `trap` mais avancé sans jamais quitter cet
  // écran via `goToNextInSeries`. Resynchronisé si `trap` change (navigation directe vers un AUTRE slug depuis le
  // NIVEAU 3, pas le flux enchaîné — voir l'effet plus bas).
  const [activeTrap, setActiveTrap] = useState(trap);
  useEffect(() => {
    // `setState` déféré au prochain tick (jamais synchrone dans le corps de l'effet, react-hooks/set-state-in-effect)
    // — même convention que `use-opening-drill.ts`/`error-feedback.ts`.
    const timer = setTimeout(() => setActiveTrap(trap), 0);
    return () => clearTimeout(timer);
  }, [trap]);

  const seriesIndex = seriesTraps.findIndex((candidate) => candidate.id === activeTrap.id);
  const nextInSeries = seriesIndex >= 0 ? (seriesTraps[seriesIndex + 1] ?? null) : null;

  // Bascule « Incarner la victime » — voir le docstring du fichier. Remise à
  // `false` en changeant de puzzle (`goToNextInSeries`) : chaque nouveau piège
  // démarre en mode normal, jamais en Pion Poison par surprise.
  const [poisonMode, setPoisonMode] = useState(false);
  const canPoisonPawn = activeTrap.punishmentLine !== undefined;

  const opening = syntheticOpening(activeTrap);
  // `plies` n'est utilisé par `useOpeningDrill` que pour `kind: "main-line"`, jamais démarré ici.
  const drill = useOpeningDrill({ opening, plies: [] });
  const shaking = useErrorShake(drill.errorPulse);

  // Bouton « Show hints for this move! » — même invariant que `OpeningMistakeExercise`/`OpeningDrill`.
  const [hintRevealed, setHintRevealed] = useState(false);

  /** Démarre `trap` dans le mode demandé — normal (`kind: "trap"`, protocole 2 manches) ou Pion Poison (`kind: "trap-poison"`, autoplay pur). Repli silencieux sur le mode normal si `poison` est demandé sans `punishmentLine` (le bouton reste de toute façon désactivé dans ce cas, voir `canPoisonPawn`). */
  function startDrill(nextTrap: OpeningTrap, poison: boolean) {
    if (poison) {
      const poisonRound = buildPoisonPawnRound(nextTrap);
      if (poisonRound) {
        drill.start({ kind: "trap-poison", startFen: poisonRound.startFen, leadInUci: poisonRound.leadInUci });
        return;
      }
    }
    const { round, leadInUci } = buildTrapRound(nextTrap);
    drill.start({ kind: "trap", round, leadInUci, actualSan: nextTrap.trapMove });
  }

  // Redémarre si `activeTrap.id`/`poisonMode` changent (puzzle suivant de la série, navigation directe, ou bascule
  // Pion Poison) — sinon une seule fois au montage.
  const startedKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const key = `${activeTrap.id}:${poisonMode}`;
    if (startedKeyRef.current === key) return;
    startedKeyRef.current = key;
    startDrill(activeTrap, poisonMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTrap.id, poisonMode]);

  const loggedFinishRef = useRef<string | null>(null);

  // Coche la pastille NIVEAU 3 (« maîtrisé ») dès que la Manche 2, à l'aveugle, est parcourue sans faute — voir
  // `use-opening-drill.ts` (`nextLearningRoundOutcome`) : `status === "finished"` sur `kind: "trap"` ne peut, par
  // construction du protocole, signifier autre chose (toute manche imparfaite repasse par `"round-gate"`, jamais
  // `"finished"`). JAMAIS pour `kind: "trap-poison"` — manche unique, non suivie (voir le docstring du fichier).
  useEffect(() => {
    if (drill.status !== "finished" || drill.selection?.kind !== "trap") return;
    markTrapSolved(activeTrap.id);
    if (loggedFinishRef.current === activeTrap.id) return;
    loggedFinishRef.current = activeTrap.id;
    void logTrainingEvent({
      kind: "trap",
      entityId: activeTrap.id,
      score: 1,
      hintsUsed: hintRevealed ? 1 : 0,
    }).catch(() => {
      loggedFinishRef.current = null;
    });
  }, [drill.status, drill.selection, activeTrap.id, hintRevealed]);

  function retry() {
    loggedFinishRef.current = null;
    setHintRevealed(false);
    startDrill(activeTrap, poisonMode);
  }

  function goToNextInSeries() {
    if (!nextInSeries) return;
    setHintRevealed(false);
    setPoisonMode(false);
    loggedFinishRef.current = null;
    setActiveTrap(nextInSeries);
  }

  // Repère "le piège tente X ici" — uniquement tant que la réfutation n'a pas encore été jouée (`plyIndex === 0`),
  // jamais un message d'erreur. `null` en Pion Poison (`status` n'est jamais "playing" dans ce mode).
  const trapAlert = drill.status === "playing" && drill.plyIndex === 0 ? activeTrap.trapMove : null;
  const isPoisonRun = drill.selection?.kind === "trap-poison";

  return (
    <div>
      <div>
        <button type="button" onClick={onExit} className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm text-foreground-muted hover:text-foreground">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Pièges
        </button>
        <h1 className="font-display text-[26px] leading-tight font-extrabold tracking-tight sm:text-[34px]">
          {displayOpeningName(activeTrap.family)} <span className="font-normal text-foreground-muted">· {activeTrap.gambit}</span>
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          {seriesIndex >= 0 && <span className="font-mono">Piège {seriesIndex + 1}/{seriesTraps.length} · </span>}
          {activeTrap.name} · tu joues {activeTrap.victimSide === "white" ? "les Blancs" : "les Noirs"}.
          {!isPoisonRun && drill.selection?.kind === "trap" && (
            <span> Manche {drill.learningRound}/2{drill.learningRound === 1 ? " (guidée)" : " (sans aide)"}.</span>
          )}
        </p>
      </div>

      <div className="mt-3 flex justify-center">
        <button
          type="button"
          disabled={!canPoisonPawn}
          onClick={() => setPoisonMode((current) => !current)}
          title={canPoisonPawn ? undefined : "Pas encore disponible pour ce piège"}
          className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors ${
            poisonMode
              ? "border-blunder/40 bg-blunder/10 text-danger"
              : "border-border text-foreground-muted hover:bg-surface-muted"
          } ${canPoisonPawn ? "" : "cursor-not-allowed opacity-50"}`}
        >
          <Skull aria-hidden="true" className="size-4" />
          {poisonMode ? "Revenir au rôle du défenseur" : "Jouer la victime : tomber dans le piège"}
        </button>
      </div>

      <div className="mt-5 flex flex-col items-center">
        <div className={`w-full max-w-[600px] ${shaking ? "animate-shake-error" : ""}`}>
          <PlayableChessboard
            options={{ ...ESPORT_BOARD_OPTIONS,
              id: "opening-trap-board",
              position: drill.fen,
              boardOrientation: activeTrap.victimSide === "white" ? "white" : "black",
              onPieceDrop: drill.onPieceDrop,
              canDragPiece: drill.canDragPiece,
              arrows: drill.hintArrow
                ? [{ startSquare: drill.hintArrow.from, endSquare: drill.hintArrow.to, color: "var(--quality-best)" }]
                : [],
            }}
          />
        </div>

        <div className="mt-3 min-h-6 w-full max-w-[600px] text-center text-sm">
          {drill.status === "autoplaying" ? (
            <p className="text-foreground-muted">{isPoisonRun ? "L'ordinateur amène le piège…" : "Mise en place du piège…"}</p>
          ) : drill.status === "finished" ? (
            <p role="status" className="inline-flex items-center gap-1.5 font-medium text-foreground">
              {isPoisonRun ? <Skull aria-hidden="true" className="size-4 text-danger" /> : <CircleCheck aria-hidden="true" className="size-4 text-success" />}
              {isPoisonRun ? "Tu es tombé dans le piège." : "Piège maîtrisé !"}
            </p>
          ) : null}
        </div>

        {drill.status === "round-gate" && (
          <div className="mt-3 w-full max-w-[600px] rounded-md bg-surface-muted p-4 text-center">
            <p className="text-sm font-medium text-foreground">
              {drill.learningRound === 1
                ? "Manche 1 réussie. Manche 2 : retrouve la réfutation sans indice."
                : "Presque — la Manche 2 doit être parcourue sans AUCUNE faute pour maîtriser ce piège."}
            </p>
            <Button variant="primary" onClick={drill.beginNextRound} className="mt-3">
              <Lock aria-hidden="true" />
              Rejouer sans aide
            </Button>
          </div>
        )}

        {trapAlert && (
          <div className="mt-3 w-full max-w-[600px] rounded-md bg-surface-muted p-3 text-center text-sm text-foreground">
            Le piège classique tente <span className="font-mono font-semibold">{trapAlert}</span> ici.{" "}
            {activeTrap.trapExplanation}
          </div>
        )}

        {!hintRevealed && drill.status === "playing" && drill.hintsAllowed && (
          <div className="mt-3 flex justify-center">
            <Button onClick={() => setHintRevealed(true)}>
              <Lightbulb aria-hidden="true" />
              Afficher l&apos;indice de ce coup
            </Button>
          </div>
        )}
        {hintRevealed && drill.status === "playing" && drill.hintsAllowed && (
          <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-sm text-foreground-muted">
            <Lightbulb aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {activeTrap.hint}
          </p>
        )}

        {drill.status === "finished" && (
          <>
            <p className="mt-3 max-w-[600px] text-center text-sm text-foreground-muted">
              {isPoisonRun ? activeTrap.trapExplanation : activeTrap.outcome}
            </p>
            <p className="mt-3 max-w-[600px] rounded-md bg-surface-muted p-3 text-center text-sm text-foreground-muted">{activeTrap.comments}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Button onClick={retry}>
                <RotateCcw aria-hidden="true" />
                Rejouer
              </Button>
              {nextInSeries ? (
                <Button variant="primary" onClick={goToNextInSeries}>
                  Piège suivant
                  <ArrowRight aria-hidden="true" />
                </Button>
              ) : (
                <Button variant="primary" onClick={onExit}>
                  <Trophy aria-hidden="true" />
                  Série terminée : retour aux pièges
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
