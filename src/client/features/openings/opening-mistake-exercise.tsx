"use client";

/**
 * Exercice de correction du journal « Erreurs d'ouverture » (voir
 * `client/features/reviews/opening-mistakes-hub.tsx`) : rejoue en AUTOPLAY la
 * vraie partie importée du joueur depuis le tout premier coup jusqu'à la
 * position fautive, plateau retourné dès le premier rendu s'il jouait les
 * Noirs dans cette partie précise (`deviation.playerColor`, jamais
 * `opening.side` — voir `boardOrientation` ci-dessous), affiche « Dans ta
 * partie avec les Noirs/Blancs contre [Adversaire], tu as joué X. Trouve le
 * bon coup théorique. », puis soumet la correction à la même méthode Listudy
 * stricte que le Mode Entraînement du catalogue (`use-opening-drill.ts`,
 * `OpeningDrill`) — un coup faux fait revenir la pièce (tremblement + bip,
 * jamais de message) ; en plus du bouton d'indice, une flèche d'indice
 * automatique (`drill.hintArrow`, même moteur que `OpeningDrill`) trace le
 * coup théorique attendu tant qu'il n'a pas été réussi 2 fois par le joueur.
 *
 * `openingId` (le chapitre correspondant du catalogue restreint, voir
 * `server/queries/opening-mistakes.ts`) est `null` pour la majorité des
 * parties réellement importées — la base ECO globale couvre des milliers de
 * lignes, le catalogue local seulement une vingtaine de chapitres. Sans
 * correspondance, un opening SYNTHÉTIQUE minimal est construit depuis les
 * données propres à CETTE partie (`deviation.openingName`/`eco`/`playerColor`)
 * plutôt que de refuser l'exercice : seuls les commentaires pédagogiques
 * RÉDIGÉS À LA MAIN (`core/curriculum/opening-commentary.ts`, qui n'existent
 * que pour les chapitres du catalogue) restent alors indisponibles — le
 * repli heuristique (`heuristic-commentary.ts`, analyse chess.js du coup
 * lui-même) reste lui pleinement fonctionnel, aucune dépendance au
 * catalogue — l'échiquier, l'autoplay, la flèche d'indice et la méthode
 * Listudy stricte fonctionnent à l'identique.
 *
 * Volontairement plus dépouillé qu'`OpeningDrill` : un exercice ciblé n'a ni
 * chapitres à choisir, ni Test Final — juste l'échiquier, l'indice, le
 * commentaire, et un retour au journal une fois corrigé.
 */
import { ArrowLeft, CircleCheck, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { displayOpeningName } from "./opening-display";
import { useEffect, useRef, useState } from "react";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { ESPORT_BOARD_OPTIONS } from "@/client/features/board/board-theme";
import { getMoveCommentary } from "@/core/curriculum/opening-commentary";
import { computeHeuristicCommentary } from "@/core/curriculum/heuristic-commentary";
import { findOpening, type OpeningLine } from "@/core/curriculum/openings";
import { markOpeningMistakeReviewed } from "@/server/actions/opening-mistake-review";
import { useErrorShake } from "./error-feedback";
import { MoveCommentary } from "./move-commentary";
import { buildMistakeRound, type MistakeExerciseSource } from "./opening-mistake-round";
import { useOpeningDrill } from "./use-opening-drill";

/** Repli minimal quand `openingId` ne correspond à aucun chapitre du catalogue — voir le docstring du fichier. */
function syntheticOpening(deviation: MistakeExerciseSource): OpeningLine {
  return {
    id: "hors-catalogue",
    name: deviation.openingName,
    eco: "",
    side: deviation.playerColor === "w" ? "white" : "black",
    description: "",
    moves: [],
  };
}

export function OpeningMistakeExercise({
  openingId,
  deviation,
  onExit,
}: {
  openingId: string | null;
  deviation: MistakeExerciseSource;
  onExit: () => void;
}) {
  // `plies` n'est utilisé par `useOpeningDrill` que pour `kind: "main-line"`,
  // jamais démarré ici (voir `start()` ci-dessous) — un tableau vide suffit.
  const opening = (openingId ? findOpening(openingId) : null) ?? syntheticOpening(deviation);
  const drill = useOpeningDrill({ opening, plies: [] });
  const shaking = useErrorShake(drill.errorPulse);

  // Bouton « Show hints for this move! » — même invariant que `OpeningDrill` :
  // le SEUL moyen d'obtenir de l'aide, jamais révélé de lui-même.
  const [hintRevealed, setHintRevealed] = useState<number | null>(null);

  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const { round, leadInUci } = buildMistakeRound(deviation);
    drill.start({ kind: "mistake", round, leadInUci, actualSan: deviation.actualSan });
    // Volontairement `[]` : on ne veut démarrer qu'une seule fois au montage
    // (`startedRef`), jamais si `drill`/`deviation` changent d'identité entre
    // deux rendus (même schéma que `autoStartedKeyRef` dans `opening-drill.tsx`).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Marque la déviation comme "✅ Vue / Révisée" (badge persistant du Hub, voir
  // `opening-mistakes-hub.tsx`) dès que la manche se termine — méthode Listudy
  // stricte (voir le docstring du fichier) : `status === "finished"` ne peut
  // ici signifier qu'un succès, le seul coup accepté est la correction
  // attendue. `reviewedSentRef` évite un double envoi tant que l'écran reste
  // "finished" (l'effet se redéclenche à chaque rendu) — jamais remis à `false`
  // par `retry()` ("Rejouer") : un second envoi serait de toute façon sans
  // effet, `markOpeningMistakeReviewed` étant idempotent côté serveur.
  const reviewedSentRef = useRef(false);
  useEffect(() => {
    if (drill.status !== "finished" || reviewedSentRef.current) return;
    reviewedSentRef.current = true;
    markOpeningMistakeReviewed(deviation.fenBefore, deviation.actualUci).catch(() => {
      // Best-effort : une panne réseau/DB transitoire ne doit jamais bloquer
      // l'écran de fin déjà affiché — au pire le badge du Hub restera en
      // retard d'une correction, sans conséquence sur l'exercice lui-même.
    });
  }, [drill.status, deviation.fenBefore, deviation.actualUci]);

  // Repli sur `computeHeuristicCommentary` sans contenu rédigé dédié — voir
  // le même correctif dans `opening-drill.tsx` : sans lui, le bouton d'indice
  // ne s'affichait JAMAIS (repli `GENERIC_BOOK_COMMENT` masqué faute de coup à
  // analyser) pour la quasi-totalité des parties importées (`openingId` hors
  // des ~20 chapitres curatés, voir le docstring du fichier) — et le texte,
  // quand il s'affichait, ne dépendait jamais du coup réel à trouver.
  const hintCommentary =
    drill.status === "playing"
      ? (getMoveCommentary(opening.id, drill.nextPly) ??
        (drill.hintUci ? computeHeuristicCommentary(drill.fen, drill.hintUci) : null))
      : null;
  const mistakeAlert = drill.status === "playing" && drill.plyIndex === 0 ? deviation.actualSan : null;

  function retry() {
    const { round, leadInUci } = buildMistakeRound(deviation);
    setHintRevealed(null);
    drill.start({ kind: "mistake", round, leadInUci, actualSan: deviation.actualSan });
  }

  return (
    <div>
      <div>
        <button type="button" onClick={onExit} className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm text-foreground-muted hover:text-foreground">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Mes erreurs d&apos;ouverture
        </button>
        <div>
          <h1 className="font-display text-[26px] leading-tight font-extrabold tracking-tight sm:text-[34px]">Correction ciblée · {displayOpeningName(opening.name)}</h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Ta partie, rejouée depuis le premier coup jusqu&apos;à ta déviation.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col items-center">
        <div className={`w-full max-w-[600px] ${shaking ? "animate-shake-error" : ""}`}>
          <PlayableChessboard
            options={{ ...ESPORT_BOARD_OPTIONS,
              id: "opening-mistake-board",
              position: drill.fen,
              // Sens du plateau dérivé du camp RÉELLEMENT joué par
              // l'utilisateur dans CETTE partie précise (`deviation.playerColor`,
              // voir `listRepertoireDeviationGames`) — jamais de `opening.side`,
              // qui décrirait le camp générique de l'ouverture, pas forcément
              // celui de cette partie (transposition, ouverture au repli). Le
              // plateau est donc déjà retourné dès le tout premier rendu, avant
              // même que l'autoplay ne commence.
              boardOrientation: deviation.playerColor === "w" ? "white" : "black",
              onPieceDrop: drill.onPieceDrop,
              canDragPiece: drill.canDragPiece,
              // Flèche d'indice automatique (méthode Listudy, voir
              // `use-opening-drill.ts`) — même moteur que `OpeningDrill`,
              // désactivée de la même façon en Manche 2 (`drill.hintsAllowed`,
              // sans objet ici : les corrections ciblées restent à manche
              // unique, mais `drill.hintArrow` le respecte déjà nativement).
              arrows: drill.hintArrow
                ? [{ startSquare: drill.hintArrow.from, endSquare: drill.hintArrow.to, color: "var(--quality-best)" }]
                : [],
            }}
          />
        </div>

        <div className="mt-3 min-h-6 w-full max-w-[600px] text-center text-sm">
          {drill.status === "autoplaying" ? (
            <p className="text-foreground-muted">Relecture de ta partie…</p>
          ) : drill.status === "finished" ? (
            <p role="status" className="inline-flex items-center gap-1.5 font-medium text-foreground"><CircleCheck aria-hidden="true" className="size-4 text-success" />Corrigé !</p>
          ) : null}
        </div>

        {mistakeAlert && (
          <div className="mt-3 w-full max-w-[600px] rounded-md bg-surface-muted p-3 text-center text-sm text-foreground">
            Dans ta partie avec {deviation.playerColor === "w" ? "les Blancs" : "les Noirs"} contre{" "}
            <span className="font-medium">{deviation.opponentName ?? "ton adversaire"}</span>, tu as joué{" "}
            <span className="font-mono font-semibold">{mistakeAlert}</span>. Trouve le bon coup théorique.
          </div>
        )}

        {!mistakeAlert && drill.status === "playing" && drill.lastPly > 0 && (
          <div className="w-full max-w-[600px]">
            <MoveCommentary openingId={opening.id} ply={drill.lastPly} lastMove={drill.history.at(-1)} />
          </div>
        )}
        {drill.status === "autoplaying" && drill.history.length > 0 && (
          <div className="w-full max-w-[600px]">
            <MoveCommentary openingId={opening.id} ply={drill.history.length} lastMove={drill.history.at(-1)} />
          </div>
        )}

        {hintCommentary && drill.status === "playing" && hintRevealed !== drill.nextPly && (
          <div className="mt-3 flex justify-center">
            <Button onClick={() => setHintRevealed(drill.nextPly)}>
              <Lightbulb aria-hidden="true" />
              Afficher l&apos;indice de ce coup
            </Button>
          </div>
        )}
        {hintCommentary && drill.status === "playing" && hintRevealed === drill.nextPly && (
          <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-sm text-foreground-muted"><Lightbulb aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{hintCommentary.hint}</p>
        )}

        {drill.status === "finished" && (
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={retry}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-border px-4 text-sm hover:bg-surface-muted"
            >
              Rejouer
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground hover:bg-accent-hover"
            >
              Retour au journal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
