"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleCheck, CircleX, Loader2, RotateCcw, Timer } from "lucide-react";
import { formatClock } from "@/core/chess/clock";
import { endgameCourse, type EndgameCourse, type EndgameGesture, type EndgameKind } from "@/core/training/endgame-method";
import type { EscapeReason } from "@/core/training/winning-endgame";
import type { EndgameLessons, EndgamePosition } from "@/server/queries/winning-endgames";
import { ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, LICHESS_BRUSH } from "@/client/features/board/board-theme";
import { SeriesEnd } from "@/client/features/day-session/series-end";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { GameClock } from "@/client/features/play/game-clock";
import { StartButton } from "@/client/features/training/start-button";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { RelativeDate } from "@/components/ui/relative-date";
import { ShowMore } from "@/components/ui/show-more";
import { useEndgameSession, type Escape } from "./use-endgame-session";

const ENDING: Record<EndgamePosition["ending"], string> = { draw: "nulle", loss: "perdue", timeout: "perdue au temps" };

const ESCAPE_TITLE: Record<EscapeReason, string> = {
  stalemate: "Pat : partie nulle",
  repetition: "Répétition : partie nulle",
  fifty_moves: "Cinquante coups : partie nulle",
  material: "Plus assez de pièces pour mater",
  worse: "Le gain vient de s'échapper",
  time: "Ton temps est tombé",
};

const KIND: Record<EndgameKind, string> = {
  bare_king: "roi seul à mater",
  pawns: "finale de pions",
  rooks: "finale de tours",
  opposite_bishops: "fous de couleurs opposées",
  minors: "finale de pièces mineures",
  rook_minor: "tours et pièces mineures",
  queens: "finale avec dames",
};

const GESTURE: Record<EndgameGesture, { title: string; rule: string }> = {
  hanging: { title: "Surveille tes pièces", rule: "Avant de jouer, regarde ce qu'il peut prendre." },
  take: { title: "Regarde les prises", rule: "Une de ses pièces pouvait être gagnée tout de suite." },
  king: { title: "Active ton roi", rule: "En finale, il attaque et défend comme une pièce. Amène-le vers les pions et le centre." },
  push: { title: "Pousse ton pion passé", rule: "Aucun pion ne peut plus l'arrêter : l'adversaire doit s'en occuper sans cesse." },
  stop: { title: "Arrête son pion passé", rule: "Prends-le, ou place une pièce devant lui avant qu'il soit trop près de la promotion." },
};

const CourseLink = ({ course }: { course: EndgameCourse }) => (
  <AppLink href={course.href} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground-muted hover:text-foreground">
    Cours : {course.title}
    <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
  </AppLink>
);

const San = ({ children }: { children: string }) => <span className="font-mono font-semibold">{children}</span>;
const arrow = (uci: string, color: string) => ({ startSquare: uci.slice(0, 2), endSquare: uci.slice(2, 4), color });

function EscapeText({ escape: { reason, move, chances } }: { escape: Escape }) {
  if (!move) return <p>La position était encore gagnante. Avec peu de temps, joue les coups simples : avance le pion passé, rapproche le roi.</p>;
  const course = endgameCourse(move.kind, move.gesture);
  return (
    <>
      {reason === "stalemate" && (
        <p>
          Après <San>{move.san}</San>, ton adversaire n&apos;a plus aucun coup et son roi n&apos;est pas en échec. Avant chaque coup, vérifie qu&apos;il lui en reste un.
        </p>
      )}
      {reason === "repetition" && (
        <p>
          Avec <San>{move.san}</San>, la même position arrive pour la troisième fois. Quand tu es gagnant, change de plan dès la deuxième.
        </p>
      )}
      {reason === "fifty_moves" && <p>Cinquante coups sans prise ni coup de pion. Il faut avancer un pion ou gagner du matériel avant.</p>}
      {reason === "material" && (
        <p>
          Après <San>{move.san}</San>, il ne reste plus de quoi mater. Garde un pion ou une pièce lourde.
        </p>
      )}
      {reason === "worse" && chances && (
        <p>
          <San>{move.san}</San> fait passer tes chances de gain de {Math.round(chances.before)}&nbsp;% à <strong>{Math.round(chances.after)}&nbsp;%</strong>
          {move.replySan && (
            <>
              . Il répond <San>{move.replySan}</San>
            </>
          )}
          .
        </p>
      )}
      {move.bestSan && (
        <p>
          Un coup qui garde le gain : <San>{move.bestSan}</San>.
        </p>
      )}
      {move.gesture && (
        <p>
          <strong>{GESTURE[move.gesture].title}.</strong> {GESTURE[move.gesture].rule}
        </p>
      )}
      {course && <CourseLink course={course} />}
    </>
  );
}

function statusOf({ isWon, isWonOnTime, clockMs, attempts }: EndgamePosition): string {
  if (isWonOnTime) return "Gagnée avec ton temps";
  if (isWon) return clockMs === null ? "Gagnée" : "Gagnée sans pendule";
  return attempts > 0 ? "À refaire" : "À gagner";
}

function Picker({ positions, selectedId, onSelect }: { positions: readonly EndgamePosition[]; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <section aria-labelledby="finales-titre">
      <h2 id="finales-titre" className="mb-3 font-display text-xl font-bold tracking-tight">
        Tes finales à gagner
      </h2>
      <ShowMore limit={6} className="divide-y divide-border rounded-lg border border-border bg-surface">
        {positions.map((position) => (
          <li key={position.id}>
            <button
              type="button"
              aria-pressed={position.id === selectedId}
              onClick={() => onSelect(position.id)}
              className={cx("flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-surface-muted", position.id === selectedId && "bg-surface-muted")}
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{displayOpponentName(position.opponentName)}</span>
                <span className="block text-xs text-foreground-muted">
                  <RelativeDate date={position.playedAt} /> · {KIND[position.kind]} · {ENDING[position.ending]}
                </span>
              </span>
              <span className={cx("flex shrink-0 items-center gap-1.5 text-xs", position.isWon ? "text-success" : "text-foreground-muted")}>
                {position.isWon && <CircleCheck aria-hidden="true" className="size-4" />}
                {statusOf(position)}
              </span>
            </button>
          </li>
        ))}
      </ShowMore>
    </section>
  );
}

/** Sans dire dans quelle finale : ce serait souffler la réponse. */
function Lessons({ lessons: { games, gestures } }: { lessons: EndgameLessons }) {
  if (gestures.length === 0) return null;
  return (
    <section aria-labelledby="gestes-titre">
      <h2 id="gestes-titre" className="font-display text-xl font-bold tracking-tight">
        Ce qui t&apos;échappe en finale
      </h2>
      <p className="mt-1 mb-3 text-sm text-foreground-muted">Tes grosses fautes, sur {games} parties arrivées en finale.</p>
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {gestures.map(({ gesture, games: count }) => {
          const course = endgameCourse(null, gesture);
          return (
            <li key={gesture} className="px-4 py-3 text-sm">
              <p className="flex items-baseline justify-between gap-3">
                <span className="font-medium">{GESTURE[gesture].title}</span>
                <span className="shrink-0 text-xs text-foreground-muted tabular-nums">{count} parties</span>
              </p>
              <p className="mt-0.5 text-foreground-muted">{GESTURE[gesture].rule}</p>
              {course && <CourseLink course={course} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

interface SessionProps {
  position: EndgamePosition;
  positions: readonly EndgamePosition[];
  /** Absentes dans la séance du jour, qui ne fait refaire qu'une finale. */
  lessons?: EndgameLessons;
  onSelect: (id: string) => void;
}

function Session({ position, positions, lessons, onSelect }: SessionProps) {
  const router = useRouter();
  const { phase, fen, line, escape, escapes, clock, isTimed, moveCount, begin, resume, onPieceDrop } = useEndgameSession(position, () => router.refresh());
  const topRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const { playerColor, clockMs, escapeSan } = position;
  const lastUci = line.at(-1) ?? position.previousUci;
  const next = positions.find(({ id, isWon }) => id !== position.id && !isWon);

  // Au clavier, la suite est la seule action possible quand le jeu s'arrête.
  useEffect(() => {
    if (phase === "escaped" || phase === "won") liveRef.current?.querySelector<HTMLElement>("[data-primary-action]")?.focus({ preventScroll: true });
  }, [phase]);

  // Sur mobile, l'échiquier doit être entier à l'écran.
  const start = (withClock: boolean) => {
    if (window.matchMedia("(max-width: 1023px)").matches) topRef.current?.scrollIntoView();
    begin(withClock);
  };
  const isStopped = phase === "ready" || phase === "won";

  return (
    <div ref={topRef} className="grid scroll-mt-20 gap-6 lg:grid-cols-[minmax(0,592px)_minmax(300px,1fr)] lg:items-start">
      <section aria-label="Position" className="on-brand brand-panel board-stage mx-auto w-full max-w-[592px]">
        <PlayableChessboard
          options={{
            ...ESPORT_BOARD_OPTIONS,
            id: "endgame-board",
            position: fen,
            boardOrientation: playerColor === "w" ? "white" : "black",
            allowDragging: phase === "playing",
            canDragPiece: ({ piece }) => phase === "playing" && piece.pieceType.startsWith(playerColor),
            onPieceDrop,
            squareStyles: lastUci && phase !== "escaped" ? lastMoveSquareStyles(lastUci.slice(0, 2), lastUci.slice(2, 4)) : {},
            arrows: escape?.move ? [arrow(escape.move.uci, LICHESS_BRUSH.red), ...(escape.move.bestUci ? [arrow(escape.move.bestUci, LICHESS_BRUSH.green)] : [])] : [],
          }}
        />
        {clock && <GameClock clock={clock} color={playerColor} label="Ton temps" />}
      </section>

      <div className="space-y-6">
        <div ref={liveRef} aria-live="polite" className="space-y-3">
          {phase === "ready" && (
            <>
              <h2 className="font-display text-xl font-bold tracking-tight">Contre {displayOpponentName(position.opponentName)}, tu étais gagnant</h2>
              <p className="text-sm text-foreground-muted">
                Coup {Math.ceil(position.ply / 2)}, avec les {playerColor === "w" ? "Blancs" : "Noirs"} ({KIND[position.kind]}). Partie {ENDING[position.ending]}
                {escapeSan && (
                  <>
                    {" "}: le gain s&apos;est échappé un peu plus loin, sur <San>{escapeSan}</San>
                  </>
                )}
                .
              </p>
              <p className="text-sm">Joue jusqu&apos;au mat contre Stockfish, qui se défend du mieux possible. Si le gain s&apos;échappe, on s&apos;arrête et tu reprends juste avant.</p>
              <div className="flex flex-wrap gap-2">
                <StartButton onStart={() => start(false)} />
                {position.isWon && clockMs !== null && (
                  <Button onClick={() => start(true)}>
                    <Timer aria-hidden="true" />
                    Avec ton temps ({formatClock(clockMs)})
                  </Button>
                )}
              </div>
            </>
          )}
          {(phase === "playing" || phase === "thinking") && (
            <>
              <p className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
                {phase === "thinking" && <Loader2 aria-hidden="true" className="size-5 animate-spin" />}
                {phase === "thinking" ? "Il réfléchit…" : moveCount === 0 ? "À toi : gagne cette finale" : "Le gain est toujours là"}
              </p>
              <p className="text-sm text-foreground-muted">
                {moveCount === 0 ? (isTimed ? "Ta pendule tourne à ton tour, et s'arrête pendant qu'il répond." : "Prends ton temps pour choisir un plan.") : `${moveCount} coup${moveCount > 1 ? "s" : ""} joué${moveCount > 1 ? "s" : ""}.`}
              </p>
            </>
          )}
          {phase === "failed" && (
            <>
              <p className="font-display text-xl font-bold tracking-tight">Le moteur n&apos;a pas répondu</p>
              <Button variant="primary" onClick={resume}>
                <RotateCcw aria-hidden="true" />
                Rejouer ce coup
              </Button>
            </>
          )}
          {phase === "escaped" && escape && (
            <>
              <p className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-danger">
                <CircleX aria-hidden="true" className="size-6 shrink-0" />
                {ESCAPE_TITLE[escape.reason]}
              </p>
              <div className="space-y-2 text-sm">
                <EscapeText escape={escape} />
              </div>
              <Button data-primary-action variant="primary" onClick={resume}>
                <RotateCcw aria-hidden="true" />
                {escape.reason === "time" ? "Recommencer" : "Reprendre juste avant"}
              </Button>
            </>
          )}
          {phase === "won" && (
            <>
              <p className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-success">
                <CircleCheck aria-hidden="true" className="size-6 shrink-0" />
                Mat. Cette fois, tu l&apos;as gagnée
              </p>
              <p className="text-sm">
                {escapes === 0
                  ? `En ${moveCount} coup${moveCount > 1 ? "s" : ""}, sans laisser échapper le gain${isTimed ? ", avec le temps de ta partie" : ""}.`
                  : `Le gain s'est échappé ${escapes} fois en route. ${lessons ? "Refais-la d'une traite pour qu'elle compte comme gagnée." : "Elle reviendra dans une prochaine séance."}`}
              </p>
              <SeriesEnd>
                {escapes > 0 ? (
                  <Button data-primary-action variant="primary" onClick={() => start(isTimed)}>
                    <RotateCcw aria-hidden="true" />
                    La refaire d&apos;une traite
                  </Button>
                ) : !isTimed && clockMs !== null ? (
                  <Button data-primary-action variant="primary" onClick={() => start(true)}>
                    <Timer aria-hidden="true" />
                    La refaire avec ton temps ({formatClock(clockMs)})
                  </Button>
                ) : null}
                {next && (
                  <Button onClick={() => onSelect(next.id)}>
                    Une autre finale
                    <ArrowRight aria-hidden="true" />
                  </Button>
                )}
              </SeriesEnd>
            </>
          )}
          {!isStopped && phase !== "failed" && escapes > 0 && <p className="text-xs text-foreground-muted">Gain échappé {escapes} fois pendant cet essai.</p>}
        </div>

        {isStopped && lessons ? (
          <>
            <Picker positions={positions} selectedId={position.id} onSelect={onSelect} />
            <Lessons lessons={lessons} />
          </>
        ) : (
          <AppLink href={`/analyse/${position.gameId}?reviewPly=${position.ply}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm text-foreground-muted hover:text-foreground">
            Voir la partie
            <ArrowRight aria-hidden="true" className="size-4" />
          </AppLink>
        )}
      </div>
    </div>
  );
}

/** « Gagne ta finale » (`/entrainer/finales`), et la finale à refaire de la séance du jour, sans `lessons`. */
export function EndgameScreen({ positions, lessons }: { positions: readonly EndgamePosition[]; lessons?: EndgameLessons }) {
  // Le choix reste, même quand la liste se met à jour après un essai.
  const [selectedId, setSelectedId] = useState(positions[0].id);
  const [visit, setVisit] = useState(0);
  const position = positions.find(({ id }) => id === selectedId) ?? positions[0];
  return (
    <Session
      key={`${position.id} ${visit}`}
      position={position}
      positions={positions}
      lessons={lessons}
      onSelect={(id) => {
        setSelectedId(id);
        setVisit((count) => count + 1);
      }}
    />
  );
}
