"use client";

import { useRef, useState, type ReactNode } from "react";
import { Chessboard } from "react-chessboard";
import { BookOpen, ListOrdered, Route } from "lucide-react";
import { pickBotStartLine, type BotStartLine } from "@/core/training/daily-plan";
import { ESPORT_BOARD_OPTIONS } from "@/client/features/board/board-theme";
import { OpeningExitNote, OpponentExitNote } from "@/client/features/openings/opening-exit-note";
import { displayOpeningName } from "@/client/features/openings/opening-display";
import { MAIN_LINE_VARIATION_KEY } from "@/core/curriculum/opening-variation-key";
import type { BotProfileId } from "@/core/chess/bot-profiles";
import { loadOpeningBook, loadRealOpening } from "@/server/actions/openings";
import { OpeningPicker, type NamedVariation, type OpeningChoice, type OpeningOpponent, type PlayableOpening } from "./opening-picker";
import { BoardPanel } from "./board-panel";
import { BOT_DISPLAY } from "./bot-display";
import { PlayCoachBubble } from "./coach-bubble";
import { GameResultPanel } from "./game-result-panel";
import { MoveFeed } from "./move-feed";
import { OpeningReportCard } from "./opening-report-card";
import { SetupPanel } from "./setup-panel";
import { usePlayGame, type OpeningView, type PlayedOpening } from "./use-play-game";

const OPENING_ERROR = "L'ouverture n'a pas pu être chargée. Réessaie, ou choisis « Libre ».";

/** En dessous, les parties du joueur pèsent peu : le bot suit surtout la théorie. */
const FEW_GAMES = 10;

function describeGames(gameCount: number): string {
  if (gameCount === 0) return "Aucune de tes parties en ligne n'est passée par cette ouverture : le bot s'appuie sur la théorie.";
  const games = `${gameCount} de tes parties en ligne`;
  return gameCount < FEW_GAMES ? `Seulement ${games} dans cette ouverture : le bot s'appuie surtout sur la théorie.` : `Adversaire inspiré de ${games} dans cette ouverture.`;
}

/** L'ouverture jouée, et si la partie y est encore. */
function OpeningStatus({ opening: { label, isInside, isOtherVariation, exit, opponentExit, gameCount } }: { opening: OpeningView }) {
  return (
    <div aria-live="polite" className="space-y-1.5 rounded-lg border border-border bg-surface-muted px-3 py-2.5 text-sm">
      <p className="flex gap-2">
        <BookOpen aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-book" />
        <span>
          <span className="font-medium">{label}</span>
          {!exit && !opponentExit && <span className="text-foreground-muted"> · {isInside ? (isOtherVariation ? "dans une autre variante de l'ouverture" : "dans l'ouverture") : "la théorie est finie, à toi de jouer"}</span>}
        </span>
      </p>
      {exit && <OpeningExitNote exit={exit} />}
      {opponentExit && <OpponentExitNote san={opponentExit} />}
      {gameCount !== null && <p className="text-xs text-foreground-muted">{describeGames(gameCount)}</p>}
    </div>
  );
}

/**
 * Lancement et partie en cours contre le bot (`/jouer`). La logique de jeu
 * reste dans `usePlayGame` ; seul l'agencement change : l'échiquier à
 * gauche (en premier sur mobile pendant la partie), le réglage ou le fil
 * de la partie à droite.
 *
 * `startLines` : lignes imposées par le Plan du jour appliqué (voir
 * `server/queries/daily-plan.ts#listBotStartLines`), tirées au lancement
 * selon la couleur. `autoStart` : lancement immédiat avec le dernier réglage.
 */
export function PlayScreen({
  startLines = [],
  autoStart = false,
  suggestedBot = null,
  openings = [],
  initialChoice = null,
  initialColor,
  links,
}: {
  startLines?: readonly BotStartLine[];
  autoStart?: boolean;
  /** Le bot du niveau du joueur ; `null` si on ne le connaît pas. */
  suggestedBot?: BotProfileId | null;
  openings?: readonly PlayableOpening[];
  /** Ouverture demandée depuis sa page. */
  initialChoice?: NamedVariation | null;
  initialColor?: "w" | "b";
  /** Accès à l'échauffement et à « Termine ta partie », au-dessus du réglage. */
  links?: ReactNode;
}) {
  const game = usePlayGame();
  // Ici plutôt que dans le réglage, démonté pendant la partie : la revanche garde l'ouverture.
  const [choice, setChoice] = useState<OpeningChoice | null>(initialChoice);
  const [opponent, setOpponent] = useState<OpeningOpponent>("faithful");
  const [color, setColor] = useState(initialColor);
  const [openingError, setOpeningError] = useState(false);
  const [isLoadingBook, setIsLoadingBook] = useState(false);
  const starting = useRef(false);

  async function start(next: "w" | "b", profileId: BotProfileId, timeControl: string | null) {
    if (starting.current) return;
    setColor(next);
    setOpeningError(false);
    if (!choice || autoStart) return void game.startNewGame(next, profileId, pickBotStartLine(startLines, next), timeControl);
    starting.current = true;
    setIsLoadingBook(true);
    const { openingId, variationKey } = choice;
    const loaded = await (opponent === "real" ? loadRealOpening(openingId, variationKey, next) : loadOpeningBook(openingId, variationKey).then((book) => book && { book, habits: null })).catch(() => null);
    starting.current = false;
    setIsLoadingBook(false);
    if (!loaded) return setOpeningError(true);
    const name = displayOpeningName(openings.find(({ id }) => id === choice.openingId)?.name ?? "Ouverture");
    const isInitial = initialChoice?.variationKey === variationKey && initialChoice.openingId === openingId;
    const variation = variationKey === MAIN_LINE_VARIATION_KEY ? "ligne principale" : isInitial && variationKey ? initialChoice.name : null;
    const opening: PlayedOpening = {
      ...loaded,
      openingId,
      variationKey,
      label: variation ? `${name} : ${variation}` : name,
    };
    void game.startNewGame(next, profileId, null, timeControl, null, opening);
  }

  const hasGame = game.status !== "setup";
  // Reste affiché après la fin d'une partie : relancer ne demande qu'un clic.
  const showSetup = game.status === "setup" || game.status === "over";
  // Les demi-coups imposés par le Plan du jour (`bookPlies`) ne s'annulent jamais.
  const canTakeback = game.clock === null && game.status === "playing" && game.feed.length >= game.bookPlies + 2;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,592px)_minmax(300px,1fr)] lg:items-start">
      <div className={hasGame ? "" : "order-last lg:order-none"}>
        {hasGame ? (
          <BoardPanel
            fen={game.fen}
            status={game.status}
            playerColor={game.playerColor}
            outcome={game.outcome}
            squareStyles={game.squareStyles}
            moveMark={game.moveMark}
            muted={game.muted}
            onToggleMuted={game.toggleMuted}
            onPieceDrop={game.onPieceDrop}
            canDragPiece={game.canDragPiece}
            onTakeback={game.handleTakeback}
            onResign={game.handleResign}
            canTakeback={canTakeback}
            clock={game.clock}
            opponentName={BOT_DISPLAY[game.botProfile.id].name}
          />
        ) : (
          // Échiquier au repos : la position de départ, sans interaction.
          <div className="on-brand brand-panel board-stage mx-auto hidden w-full max-w-[592px] sm:block" aria-hidden="true" inert>
            <Chessboard options={{ ...ESPORT_BOARD_OPTIONS, id: "play-board-idle", allowDragging: false }} />
          </div>
        )}
      </div>

      <div className="space-y-5">
        {/* Ici, pas dans BoardPanel : une erreur au lancement remet le statut à "setup". */}
        {game.error && (
          <p role="alert" className="rounded-md border border-blunder/40 bg-blunder/10 px-4 py-2 text-sm text-danger">
            {game.error}
          </p>
        )}
        {openingError && (
          <p role="alert" className="rounded-md border border-blunder/40 bg-blunder/10 px-4 py-2 text-sm text-danger">
            {OPENING_ERROR}
          </p>
        )}
        {game.botFallback && (
          <p role="status" className="rounded-md border border-border bg-surface-muted px-4 py-2 text-sm text-foreground-muted">
            Le jeu humain du bot n&apos;a pas pu être chargé : il joue en mode simplifié, moins naturel.
          </p>
        )}

        {hasGame && game.startLine && (
          <p className="flex gap-2 rounded-lg border border-border bg-surface-muted px-3 py-2.5 text-sm">
            <Route aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-book" />
            <span>
              Plan du jour · {game.startLine.kind === "trap" ? "piège" : "ouverture"} imposé(e) :{" "}
              <span className="font-medium">{game.startLine.label}</span>
              {game.startLine.kind === "trap" && " — le bot tend le piège, à toi de l'éviter."}
            </span>
          </p>
        )}

        {hasGame && game.opening && !game.openingReport && <OpeningStatus opening={game.opening} />}

        {game.status === "over" && (
          <GameResultPanel
            outcome={game.outcome}
            botProfile={game.botProfile}
            accuracy={game.accuracy}
            performance={game.performance}
            playerColor={game.playerColor}
            savedGameId={game.savedGameId}
          />
        )}

        {game.status === "over" && game.openingReport && <OpeningReportCard report={game.openingReport} />}

        {game.coachMessage && <PlayCoachBubble message={game.coachMessage} />}

        {showSetup && links && <div className="space-y-3">{links}</div>}

        {showSetup && (
          <SetupPanel
            engineReady={game.engineReady}
            loading={game.status === "loading" || isLoadingBook}
            // Une ouverture choisie remplace celle du Plan du jour.
            startLines={choice ? [] : startLines}
            autoStart={autoStart}
            suggestedBot={suggestedBot}
            initialColor={color}
            openingPicker={(side) => openings.length > 0 && <OpeningPicker openings={openings} color={side} choice={choice} variation={initialChoice} opponent={opponent} onChoose={setChoice} onChooseOpponent={setOpponent} />}
            onStart={start}
          />
        )}

        {hasGame && game.feed.length === 0 && game.status !== "over" && (
          <p className="text-sm text-foreground-muted">Le coach commente chacun de tes coups ici, et le fil de la partie s&apos;affiche dessous.</p>
        )}

        {hasGame && game.feed.length > 0 && (
          <section aria-labelledby="coups-joues">
            <h2 id="coups-joues" className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground-muted">
              <ListOrdered aria-hidden="true" className="size-4" />
              Coups
            </h2>
            <MoveFeed feed={game.feed} />
          </section>
        )}
      </div>
    </div>
  );
}
