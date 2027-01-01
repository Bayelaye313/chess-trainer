"use client";

/**
 * LE lecteur de cours de l'Académie — cahier des charges du 2026-10-09 : un
 * seul format, l'arbre façon Lichess Study, pour TOUS les thèmes (voir
 * `core/curriculum/course-tree-adapters.ts` pour l'origine des arbres : RAV
 * natif, leçon convertie, ou exercices réels du thème).
 *
 * Disposition calquée sur une étude Lichess : l'échiquier à gauche, à droite
 * la liste numérotée des chapitres, l'arbre de notation (`MoveTreeViewer`),
 * puis UN seul volet de feedback (`CoachFeedbackPanel`) — annotation, conseil
 * de GM et légende de la flèche moteur réunis. Toutes les zones ont une taille
 * fixe ou une hauteur minimale : changer de nœud ne fait jamais sauter la page.
 *
 * Deux modes (voir `course-tree-nav.ts`) : lecture libre (clic, ←/→) et
 * « Jouer les coups », le mode gamebook de Lichess où le lecteur joue
 * lui-même la ligne et où les réponses adverses sont jouées pour lui.
 *
 * Gel de lecture (`[%txt "…"]`, `ChessMoveNode.freeze`) : la présence de la
 * balise [%txt] doit impérativement FREEZER (geler) le flux du jeu.
 * L'ordinateur a interdiction de jouer son coup tant que l'utilisateur n'a
 * pas cliqué sur le bouton « Suivant » ou appuyé sur Espace pour valider la
 * lecture du commentaire. Sans la balise, la réponse part après
 * `OPPONENT_REPLY_MS` comme avant.
 *
 * Coach Virtuel (`CourseCoachBubble`, catalogue `coach-feedbacks.ts`) : en
 * mode jeu, `resolveCoachSlot` décide après chaque tentative si le coach
 * parle ; sa bulle s'affiche au-dessus du volet de feedback. Une bulle sur un
 * coup juste gèle la réponse adverse exactement comme `[%txt]` : « Suivant » /
 * Espace la referme ET fait jouer l'adversaire. Après un coup refusé, elle
 * reste jusqu'à la tentative suivante.
 *
 * Barre d'évaluation : le score posé par l'auteur (`[%eval]` →
 * `evaluationScore`, affiché si `showEvalBar`) s'affiche immédiatement ;
 * sans lui, la barre montre l'analyse Stockfish live de la position.
 *
 * Indices progressifs (`ChessMoveNode.hints`, balise `[%hint]`) : sur la
 * position où il faut punir une faute adverse, « Indice » dévoile le principe
 * violé, puis la faiblesse (cases `[%hintcsl]` allumées), puis l'action ; un
 * dernier clic montre la flèche du coup. Disponible en lecture comme en jeu.
 *
 * L'état du curseur vit dans `courseTreeNavReducer` (pur, testé). Les effets
 * du composant n'appellent jamais `setState` dans leur corps : l'un abonne le
 * clavier, un autre annule la réponse adverse programmée au démontage, et
 * `useLiveEvaluation` n'écrit qu'à l'arrivée de la réponse du moteur.
 */
import { ArrowRight, MapPin, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Chess } from "chess.js";
import type { PieceHandlerArgs, SquareRenderer } from "react-chessboard";
import { PlayableChessboard, type MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { ESPORT_BOARD_OPTIONS, LICHESS_BRUSH, SquareCircle } from "@/client/features/board/board-theme";
import { findNode, pathTo, plyOffsetOf, type ChessMoveNode } from "@/core/chess/move-tree";
import { buildCoachFeedback } from "@/core/curriculum/coach-feedback";
import { pickCoachMessage, resolveCoachSlot } from "@/core/curriculum/coach-feedbacks";
import type { CourseTree } from "@/core/curriculum/course-tree";
import { moveNumberLabel, positionKey, type CoursePositionNote } from "@/core/curriculum/course-game-match";
import { AppLink } from "@/components/ui/app-link";
import { useEngine } from "@/client/engine/engine-context";
import { EvaluationBar, type EvalScore } from "@/client/features/board/evaluation-bar";
import { QUALITY_LABEL, QUALITY_TEXT_CLASS, REVEAL_ARROW_COLOR } from "@/lib/labels";
import { CoachFeedbackPanel } from "./coach-feedback-panel";
import { CourseCoachBubble } from "./course-coach-bubble";
import {
  childForDrop,
  courseTreeNavReducer,
  initialCourseTreeNav,
  isPlayerTurn,
  moveArrowRevealed,
  opponentAwaitsReader,
  playedCoachContext,
  turnOfFen,
  type PlayedMove,
} from "./course-tree-nav";
import { MoveTreeViewer } from "./move-tree-viewer";
import { TOUCH_HIT_AREA } from "@/components/ui/touch-target";

/** Flèches et cercles de l'auteur : pinceaux Lichess, comme dans l'étude d'origine. */
const GREEN = LICHESS_BRUSH.green;
const RED = LICHESS_BRUSH.red;
/** Délai avant la réponse adverse automatique en mode jeu — le temps de voir son propre coup arriver. */
const OPPONENT_REPLY_MS = 450;

/** Profondeur de la jauge live — la même que l'analyse pli à pli après un puzzle (`use-post-solve-analysis.ts`). */
const LIVE_EVAL_DEPTH = 16;
/** Attente avant d'interroger le moteur : défiler vite avec ←/→ n'empile pas une analyse par position survolée. */
const LIVE_EVAL_DEBOUNCE_MS = 150;

/**
 * Évaluation Stockfish RÉELLE de la position affichée, pour la barre
 * d'évaluation. Compteur de requête : une réponse tardive ne s'applique jamais
 * à une position déjà quittée ; la dernière valeur connue reste affichée en
 * attendant (ou en cas d'échec) plutôt qu'une barre qui clignote.
 */
function useLiveEvaluation(fen: string): EvalScore | null {
  const { engine } = useEngine();
  const [score, setScore] = useState<EvalScore | null>(null);
  const requestId = useRef(0);
  useEffect(() => {
    if (!engine) return;
    const id = ++requestId.current;
    let searching = false;
    const timer = setTimeout(() => {
      searching = true;
      engine
        .analyse(fen, { depth: LIVE_EVAL_DEPTH })
        .then((evaluation) => {
          if (requestId.current === id) setScore({ cp: evaluation.cp, mate: evaluation.mate });
        })
        .catch(() => {})
        .finally(() => {
          searching = false;
        });
    }, LIVE_EVAL_DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      // Position quittée : sans cet arrêt, les analyses s'empilaient à chaque coup.
      if (searching) engine.stop();
    };
  }, [engine, fen]);
  return score;
}

/** SAN d'un glisser-déposer hors de l'arbre, pour que le coach le cite — `null` si le coup est illégal. */
function sanOfDrop(fen: string, from: string, to: string, promotion: MoveInputArgs["promotion"]): string | null {
  try {
    return new Chess(fen).move({ from, to, promotion }).san;
  } catch {
    return null;
  }
}

function sideLabel(color: "w" | "b"): string {
  return color === "w" ? "Blancs" : "Noirs";
}

/** Position d'ouverture du lecteur (`?chapitre=&noeud=` du cours d'ouverture) — ignorée si le nœud n'existe pas dans ce chapitre. */
export interface CourseTreeFocus {
  chapterIndex: number;
  nodeId: string;
}

function initialNavFor(tree: CourseTree, focus: CourseTreeFocus | undefined) {
  const chapter = focus ? tree.chapters[focus.chapterIndex] : undefined;
  if (focus && chapter && findNode(chapter.root, focus.nodeId)) {
    return { ...initialCourseTreeNav(chapter.root.id), chapterIndex: focus.chapterIndex, currentId: focus.nodeId };
  }
  return initialCourseTreeNav(tree.chapters[0].root.id);
}

export function CourseTreeViewer({
  tree,
  onComplete,
  initialFocus,
  positionNotes = [],
  onPositionChange,
  onFinish,
  playerSide,
}: {
  tree: CourseTree;
  /** Camp du lecteur : échiquier vu de son côté, et c'est lui qu'il joue. Absent : le camp au trait au début du chapitre. */
  playerSide?: "white" | "black";
  onComplete?: () => void;
  /** À la fin du dernier chapitre : un bouton « Continuer » vers la suite de la leçon. */
  onFinish?: () => void;
  /** Appelé à chaque changement de chapitre ou de nœud (mémorisation de la position de lecture). */
  onPositionChange?: (focus: CourseTreeFocus) => void;
  initialFocus?: CourseTreeFocus;
  /** Tes sorties du cours dans tes parties (`listCoursePositionNotes`) — encart « Dans tes parties » sur la position concernée. */
  positionNotes?: readonly CoursePositionNote[];
}) {
  const [state, dispatch] = useReducer(courseTreeNavReducer, initialFocus, (focus) => initialNavFor(tree, focus));
  const chapter = tree.chapters[state.chapterIndex];
  const root = chapter.root;
  const playerColor = playerSide ? (playerSide === "white" ? "w" : "b") : turnOfFen(root.fen);
  const playing = state.mode === "play";

  const currentNode = useMemo(() => findNode(root, state.currentId) ?? root, [root, state.currentId]);
  const path = useMemo(() => pathTo(root, currentNode.id), [root, currentNode.id]);
  const parentNode: ChessMoveNode | null = path.length >= 2 ? path[path.length - 2] : null;
  const plyOffset = plyOffsetOf(root.fen);
  const feedback = useMemo(() => buildCoachFeedback(currentNode, plyOffset), [currentNode, plyOffset]);
  const playerToMove = playing && isPlayerTurn(currentNode, playerColor);
  const lineFinished = currentNode.children.length === 0;
  // Coach Virtuel : le slot se dérive du dernier coup tenté (rangé par le reducer).
  const coachSlot = playing && state.coach ? resolveCoachSlot(state.coach.ctx) : null;
  const coachMessage =
    coachSlot && state.coach
      ? pickCoachMessage(coachSlot, state.coach.ctx.ply, {
          coup: Math.ceil(state.coach.ctx.ply / 2),
          san: state.coach.san ?? undefined,
          precision: state.coach.ctx.accuracy ?? undefined,
        })
      : null;
  // Gel `[%txt]` ou bulle du coach : le coup qui vient d'être joué porte un
  // texte à lire, et la réponse adverse attend « Suivant » / Espace.
  const awaitingRead = playing && opponentAwaitsReader(currentNode, playerColor, { atRoot: parentNode === null, coachSpeaks: coachSlot !== null });
  const liveScore = useLiveEvaluation(currentNode.fen);
  // `[%eval #0]` : la position est un mat, le camp au trait est maté.
  const checkmatedBy = currentNode.showEvalBar && currentNode.evaluationMate === 0 ? (turnOfFen(currentNode.fen) === "w" ? "b" : "w") : null;
  const evalScore: EvalScore | null = !currentNode.showEvalBar
    ? liveScore
    : currentNode.evaluationMate !== null
      ? { cp: null, mate: currentNode.evaluationMate }
      : currentNode.evaluationScore !== null
        ? { cp: Math.round(currentNode.evaluationScore * 100), mate: null }
        : liveScore;

  // Réponse adverse programmée (mode jeu) — annulée à chaque nouvelle action
  // et au démontage, pour ne jamais jouer un coup sur un chapitre déjà quitté.
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelReply = useCallback(() => {
    if (replyTimer.current !== null) clearTimeout(replyTimer.current);
    replyTimer.current = null;
  }, []);
  useEffect(() => cancelReply, [cancelReply]);

  const select = useCallback(
    (id: string) => {
      cancelReply();
      dispatch({ type: "select", id });
    },
    [cancelReply],
  );

  /**
   * Joue `child` pour le lecteur, puis programme la réponse adverse s'il y en
   * a une — sauf gel `[%txt]` ou bulle du coach, où elle attend `playReply`.
   * Le slot du coach est évalué ICI, avant le dispatch, avec le même contexte
   * que le reducer : la décision de geler ne dépend pas d'un rendu à venir.
   */
  const playForPlayer = useCallback(
    (child: ChessMoveNode, revealed = false) => {
      cancelReply();
      const move: PlayedMove = {
        id: child.id,
        ply: child.ply + plyOffset,
        san: child.san,
        punishesBlunder: currentNode.hints.length > 0,
        revealed,
      };
      dispatch({ type: "played", move });
      const coachSpeaks = !revealed && resolveCoachSlot(playedCoachContext(state, move)) !== null;
      const reply = child.children[0];
      if (reply && turnOfFen(child.fen) !== playerColor && !child.freeze && !coachSpeaks) {
        replyTimer.current = setTimeout(() => {
          replyTimer.current = null;
          dispatch({ type: "select", id: reply.id });
        }, OPPONENT_REPLY_MS);
      }
    },
    [cancelReply, currentNode, plyOffset, state, playerColor],
  );

  /** « Suivant » / Espace pendant un gel : l'adversaire joue enfin sa réponse (ligne principale). */
  const playReply = useCallback(() => {
    if (currentNode.children.length > 0) select(currentNode.children[0].id);
  }, [currentNode, select]);

  const topRef = useRef<HTMLDivElement>(null);
  const goToChapter = useCallback(
    (index: number) => {
      cancelReply();
      dispatch({ type: "chapter", index, rootId: tree.chapters[index].root.id });
    },
    [cancelReply, tree],
  );
  const isLastChapter = state.chapterIndex === tree.chapters.length - 1;
  /** Au bout d'une ligne : chapitre suivant (échiquier ramené à l'écran, surtout au téléphone), ou la suite de la leçon. */
  const goOn = () => {
    if (isLastChapter) return onFinish?.();
    goToChapter(state.chapterIndex + 1);
    topRef.current?.scrollIntoView({ block: "start" });
  };
  const goOnButton = lineFinished && (!isLastChapter || onFinish) && (
    <Button variant="primary" onClick={goOn}>
      {isLastChapter ? "Continuer" : "Chapitre suivant"}
      <ArrowRight aria-hidden="true" />
    </Button>
  );
  /** Saute à une position notée (chapitre + nœud), en lecture : c'est là que l'encart « Dans tes parties » s'affiche. */
  const goToNote = useCallback(
    (note: CoursePositionNote) => {
      cancelReply();
      if (state.mode !== "read") dispatch({ type: "mode", mode: "read", rootId: root.id });
      if (note.chapterIndex !== state.chapterIndex) dispatch({ type: "chapter", index: note.chapterIndex, rootId: tree.chapters[note.chapterIndex].root.id });
      dispatch({ type: "select", id: note.nodeId });
    },
    [cancelReply, state.mode, state.chapterIndex, root.id, tree],
  );
  const currentKey = positionKey(currentNode.fen);
  const notesHere = positionNotes.filter((note) => note.positionKey === currentKey);

  const setMode = useCallback(
    (mode: "read" | "play") => {
      cancelReply();
      dispatch({ type: "mode", mode, rootId: root.id });
    },
    [cancelReply, root.id],
  );

  const goPrev = useCallback(() => {
    if (parentNode) select(parentNode.id);
  }, [parentNode, select]);
  const goNext = useCallback(() => {
    if (currentNode.children.length > 0) select(currentNode.children[0].id);
  }, [currentNode, select]);

  // Abonnement clavier : un écouteur d'évènement, `dispatch` n'est appelé
  // qu'à la frappe d'une vraie touche — jamais dans le corps de l'effet.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (event.key === "ArrowLeft") goPrev();
      if (event.key === "ArrowRight") goNext();
      // Espace = « Suivant » pendant un gel `[%txt]`. Un bouton qui a le focus
      // reçoit déjà Espace comme un clic : on ne le double pas.
      if (event.key === " " && awaitingRead && target?.tagName !== "BUTTON") {
        event.preventDefault();
        playReply();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goPrev, goNext, awaitingRead, playReply]);

  useEffect(() => {
    onPositionChange?.({ chapterIndex: state.chapterIndex, nodeId: state.currentId });
  }, [state.chapterIndex, state.currentId, onPositionChange]);

  // Dernier chapitre ouvert au moins une fois = cours terminé (navigation
  // libre : rien à « finir » dans un arbre qu'on explore dans tous les sens).
  useEffect(() => {
    if (isLastChapter) onComplete?.();
  }, [isLastChapter, onComplete]);

  function canDragPiece({ piece }: PieceHandlerArgs): boolean {
    return playerToMove && piece.pieceType.startsWith(playerColor);
  }

  function onPieceDrop({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean {
    if (!playerToMove || !targetSquare) return false;
    const child = childForDrop(currentNode, sourceSquare, targetSquare, promotion);
    if (!child) {
      dispatch({ type: "wrong", ply: currentNode.ply + 1 + plyOffset, san: sanOfDrop(currentNode.fen, sourceSquare, targetSquare, promotion) });
      return false;
    }
    playForPlayer(child);
    return true;
  }

  // En mode jeu, tant que c'est au lecteur de trouver le coup, les flèches et
  // cases de l'auteur restent cachées (elles donneraient la réponse) — sauf
  // flèche du coup attendu dévoilée, après les indices textuels du nœud.
  const arrowRevealed = state.feedback === "hint" && moveArrowRevealed(currentNode, state.hintLevel);
  const hideAnnotations = playerToMove && !arrowRevealed;
  const shownHints = currentNode.hints.slice(0, state.hintLevel);
  const dataArrows = hideAnnotations
    ? []
    : currentNode.arrows.map((arrow) => ({ startSquare: arrow.from, endSquare: arrow.to, color: arrow.color === "red" ? RED : GREEN }));
  const engineArrow =
    currentNode.engineSuggestion && !playing
      ? [{ startSquare: currentNode.engineSuggestion.uci.slice(0, 2), endSquare: currentNode.engineSuggestion.uci.slice(2, 4), color: REVEAL_ARROW_COLOR }]
      : [];
  const hintArrow =
    playerToMove && arrowRevealed
      ? [{ startSquare: currentNode.children[0].uci!.slice(0, 2), endSquare: currentNode.children[0].uci!.slice(2, 4), color: GREEN }]
      : [];
  const arrows = [...dataArrows, ...engineArrow, ...hintArrow];

  // `[%csl]` : un CERCLE autour de la case, comme sur Lichess — jamais un fond coloré plein.
  const circles = new Map<string, string>();
  if (!hideAnnotations) {
    for (const highlight of currentNode.highlights) circles.set(highlight.square, highlight.color === "red" ? RED : GREEN);
  }
  // À partir du 2e indice, la faiblesse à viser s'allume (`[%hintcsl]`).
  if (shownHints.length >= 2) {
    for (const highlight of currentNode.hintHighlights) circles.set(highlight.square, highlight.color === "red" ? RED : GREEN);
  }
  const squareRenderer: SquareRenderer = ({ square, children }) => {
    const circle = circles.get(square);
    return (
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        {children}
        {circle && <SquareCircle color={circle} />}
      </div>
    );
  };

  const playPrompt = playing ? (
    playerToMove ? (
      <div className="flex items-center justify-between gap-2">
        <p className={state.feedback === "wrong" ? "font-medium text-inaccuracy" : "font-medium text-foreground"}>
          {state.feedback === "wrong" ? "Ce n'est pas le coup de l'étude — réessaie." : `À toi de jouer : trouve le coup des ${sideLabel(playerColor)}.`}
        </p>
        <div className="flex shrink-0 gap-1.5">
          <Button onClick={() => dispatch({ type: "hint" })}>
            <Lightbulb aria-hidden="true" />
            {hintButtonLabel(currentNode, state.hintLevel)}
          </Button>
          <Button variant="ghost" onClick={() => playForPlayer(currentNode.children[0], true)}>
            Voir le coup
          </Button>
        </div>
      </div>
    ) : lineFinished ? (
      <div className="flex items-center justify-between gap-2">
        <p role="status" className="flex items-center gap-1.5 font-medium text-success">
          <CircleCheck aria-hidden="true" className="size-4" />
          Ligne terminée.
        </p>
        {goOnButton}
      </div>
    ) : awaitingRead ? (
      <div className="flex items-center justify-between gap-2">
        <p className="font-medium text-foreground">{parentNode ? "Lis le commentaire, puis passe à la réponse adverse." : `Lis l'introduction : les ${sideLabel(turnOfFen(root.fen))} commencent.`}</p>
        <Button variant="primary" onClick={playReply} className="shrink-0">
          Suivant (Espace)
        </Button>
      </div>
    ) : (
      <p className="text-foreground-muted">Réponse adverse…</p>
    )
  ) : null;

  // Lecture libre : les indices se dévoilent aussi, sans flèche (l'arbre montre déjà la suite).
  const readHintButton =
    !playing && currentNode.hints.length > 0 && state.hintLevel < currentNode.hints.length ? (
      <Button onClick={() => dispatch({ type: "hint" })} className="shrink-0">
        <Lightbulb aria-hidden="true" />
        {hintButtonLabel(currentNode, state.hintLevel)}
      </Button>
    ) : null;
  const hintLadder =
    shownHints.length > 0 || readHintButton ? (
      <div className="space-y-1.5">
        {readHintButton && (
          <div className="flex items-center justify-between gap-2">
            <p className="font-medium text-foreground">Trouve la punition : des indices sont disponibles.</p>
            {readHintButton}
          </div>
        )}
        {shownHints.length > 0 && (
          <ol className="space-y-1">
            {shownHints.map((hint, index) => (
              <li key={index} className="rounded-md bg-surface-muted px-3 py-2 text-sm text-foreground">
                <span className="font-semibold">Indice {index + 1} : </span>
                {hint}
              </li>
            ))}
          </ol>
        )}
      </div>
    ) : null;
  const prompt =
    playPrompt || hintLadder ? (
      <div className="space-y-2">
        {playPrompt}
        {hintLadder}
      </div>
    ) : null;

  return (
    <div ref={topRef} className="mx-auto w-full max-w-[1240px] scroll-mt-20">
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        <div className="w-full shrink-0 md:w-[480px] lg:w-[600px]">
          <div className="flex gap-2">
            <EvaluationBar score={evalScore} size="lg" checkmatedBy={checkmatedBy} />
            <div className="min-w-0 flex-1">
              <PlayableChessboard
                options={{ ...ESPORT_BOARD_OPTIONS,
                  id: "course-tree-board",
                  position: currentNode.fen,
                  boardOrientation: playerColor === "b" ? "black" : "white",
                  canDragPiece,
                  onPieceDrop,
                  arrows,
                  squareRenderer,
                }}
              />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 pl-9 sm:pl-11">
            <div className="inline-flex rounded-lg border border-border bg-surface p-1 text-sm" role="radiogroup" aria-label="Mode de lecture">
              {(["read", "play"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={state.mode === mode}
                  onClick={() => setMode(mode)}
                  className={`${TOUCH_HIT_AREA} inline-flex min-h-10 items-center rounded-md px-3 font-medium transition-colors ${
                    state.mode === mode ? "bg-accent text-accent-foreground" : "text-foreground-muted hover:text-foreground"
                  }`}
                >
                  {mode === "read" ? "Lecture" : "Jouer les coups"}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                disabled={!parentNode}
                aria-label="Coup précédent"
                className="inline-flex size-11 items-center justify-center rounded-md border border-border-strong bg-surface-muted text-foreground hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={lineFinished}
                aria-label="Coup suivant"
                className="inline-flex size-11 items-center justify-center rounded-md border border-border-strong bg-surface-muted text-foreground hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight aria-hidden="true" className="size-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          {tree.chapters.length > 1 ? (
            <details className="group rounded-lg border border-border bg-surface">
              <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-3 [&::-webkit-details-marker]:hidden">
                <span className="shrink-0 font-mono text-xs text-foreground-subtle">
                  {state.chapterIndex + 1}/{tree.chapters.length}
                </span>
                <span className="min-w-0 flex-1 py-1.5 font-medium">{chapter.title}</span>
                <span className="shrink-0 text-xs text-foreground-muted">Chapitres</span>
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle transition-transform group-open:rotate-180" />
              </summary>
            <nav aria-label="Chapitres" className="max-h-72 overflow-y-auto border-t border-border">
              <ol>
                {tree.chapters.map((c, index) => (
                  <li key={index}>
                    <button
                      type="button"
                      aria-current={index === state.chapterIndex ? "true" : undefined}
                      onClick={() => goToChapter(index)}
                      className={`flex min-h-11 w-full items-center gap-2 px-3 py-1.5 text-left text-sm transition-colors ${
                        index === state.chapterIndex ? "bg-surface-raised font-medium text-foreground" : "text-foreground-muted hover:bg-surface-muted hover:text-foreground"
                      }`}
                    >
                      <span className="w-5 shrink-0 text-right font-mono text-xs text-foreground-subtle">{index + 1}</span>
                      <span className="min-w-0">{c.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
            </details>
          ) : (
            <p className="text-sm font-semibold text-foreground">{chapter.title}</p>
          )}
          {/* L'explication d'abord, juste sous l'échiquier au téléphone ; la liste des coups ensuite. */}
          {!playing && notesHere.length > 0 && <PositionNotesBox notes={notesHere} />}
          {coachMessage && <CourseCoachBubble message={coachMessage} />}
          <CoachFeedbackPanel feedback={feedback} chapterTitle={chapter.title} prompt={prompt} hideEngine={playing} />
          {!playing && goOnButton}
          {playing ? (
            // Mode jeu : l'arbre complet donnerait la solution — on n'affiche que les coups déjà joués, comme le gamebook Lichess.
            <p className="paper-surface min-h-[3rem] rounded-lg border border-border px-5 py-3 font-mono text-sm text-foreground">
              {path.length > 1 ? path.slice(1).map((node) => node.san).join(" ") : "—"}
            </p>
          ) : (
            <MoveTreeViewer root={root} currentId={currentNode.id} onSelect={select} />
          )}
          {positionNotes.length > 0 && <PositionNotesIndex notes={positionNotes} chapters={tree.chapters} onSelect={goToNote} />}
        </div>
      </div>
    </div>
  );
}

/** « Dans tes parties » : ce que tu as joué à CETTE position du cours, au lieu du coup prévu. */
function PositionNotesBox({ notes }: { notes: readonly CoursePositionNote[] }) {
  return (
    <div className="rounded-lg border border-inaccuracy/40 bg-inaccuracy/10 px-4 py-3 text-sm">
      <p className="flex items-center gap-1.5 font-medium text-foreground"><MapPin aria-hidden="true" className="size-4 text-warning" />Dans tes parties, ici :</p>
      <ul className="mt-1 space-y-1">
        {notes.map((note) => (
          <li key={note.playedSan}>
            tu as joué{" "}
            <span className="font-mono font-semibold">
              {moveNumberLabel(note.ply)}
              {note.playedSan}
            </span>{" "}
            {note.count > 1 ? `${note.count} fois` : "une fois"} ({QUALITY_LABEL[note.quality].toLowerCase()}) au lieu de{" "}
            <span className="font-mono">{note.expectedSan.join(" ou ")}</span> —{" "}
            {note.gameIds.map((gameId, index) => (
              <AppLink key={gameId} href={`/analyse/${gameId}?course=${note.openingId}&reviewPly=${note.ply}`} className="text-accent hover:underline">
                {index > 0 ? ", " : ""}partie {index + 1}
              </AppLink>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Toutes tes sorties du cours, de la plus répétée à la plus rare — un clic ouvre la position dans le lecteur. */
function PositionNotesIndex({
  notes,
  chapters,
  onSelect,
}: {
  notes: readonly CoursePositionNote[];
  chapters: CourseTree["chapters"];
  onSelect: (note: CoursePositionNote) => void;
}) {
  return (
    <details className="rounded-md border border-border" open={notes.some((note) => note.count >= 2)}>
      <summary className="cursor-pointer px-3 py-2 text-xs font-semibold text-foreground">
        Tes écarts au cours dans tes parties ({notes.length})
      </summary>
      <ol className="border-t border-border">
        {notes.map((note) => (
          <li key={`${note.positionKey}|${note.playedSan}`}>
            <button
              type="button"
              onClick={() => onSelect(note)}
              className={`${TOUCH_HIT_AREA} flex w-full items-baseline justify-between gap-2 px-3 py-1.5 text-left text-xs text-foreground-muted hover:bg-surface-muted hover:text-foreground`}
            >
              <span className="min-w-0 truncate">
                <span className="font-mono text-foreground">
                  {moveNumberLabel(note.ply)}
                  {note.playedSan}
                </span>{" "}
                au lieu de <span className="font-mono">{note.expectedSan.join(" ou ")}</span>
                <span className="text-xs"> · {chapters[note.chapterIndex]?.title}</span>
              </span>
              <span className={`shrink-0 font-mono text-xs ${QUALITY_TEXT_CLASS[note.quality]}`}>{note.count}×</span>
            </button>
          </li>
        ))}
      </ol>
    </details>
  );
}

/** Libellé du bouton d'indice : « Indice 2/3 » tant qu'il reste des indices textuels, puis « Montrer le coup ». */
function hintButtonLabel(node: ChessMoveNode, hintLevel: number): string {
  if (hintLevel < node.hints.length) return `Indice ${hintLevel + 1}/${node.hints.length}`;
  return node.hints.length > 0 ? "Montrer le coup" : "Indice";
}
