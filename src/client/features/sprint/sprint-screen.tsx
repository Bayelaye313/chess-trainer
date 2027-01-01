"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowRight, CircleCheck, CircleX, Loader2, Minus, type LucideIcon } from "lucide-react";
import { countGestures } from "@/core/training/endgame-method";
import { longestThink, QUICK_MS, reflexesOf, SPRINT_MOVES, SPRINT_MS, type SprintReflex } from "@/core/training/sprint";
import { drawSprintPositions } from "@/server/actions/sprint";
import type { SprintPosition } from "@/server/queries/sprint";
import { ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, LICHESS_BRUSH } from "@/client/features/board/board-theme";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { SeriesEnd } from "@/client/features/day-session/series-end";
import { CourseLink, GESTURE, moveArrow } from "@/client/features/endgames/gesture-guide";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { GameClock } from "@/client/features/play/game-clock";
import { StartButton } from "@/client/features/training/start-button";
import { useSeriesSummary } from "@/client/features/training/use-series-summary";
import { AppLink } from "@/components/ui/app-link";
import { ReturnLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { RelativeDate } from "@/components/ui/relative-date";
import type { SprintTurning } from "./find-turning";
import { useSprintSession, type SprintResult } from "./use-sprint-session";

const SECONDS = SPRINT_MS / 1000;

interface Verdict {
  title: string;
  short: string;
  icon: LucideIcon;
  className: string;
}

/** Chances de gain à partir desquelles on parle d'avantage. */
const ADVANTAGE = 60;

function verdictOf({ isKept, ending, chances }: SprintResult): Verdict {
  if (isKept === null) return { title: "Sprint non vérifié", short: "Non compté", icon: Minus, className: "text-foreground-muted" };
  if (ending === "mate") return { title: "Mat", short: "Mat", icon: CircleCheck, className: "text-success" };
  if (isKept) return { title: "Tu as tenu", short: "Tenu", icon: CircleCheck, className: "text-success" };
  if (ending === "time") return { title: "Ton temps est tombé", short: "Temps tombé", icon: CircleX, className: "text-danger" };
  if (ending === "mated") return { title: "Tu es mat", short: "Mat subi", icon: CircleX, className: "text-danger" };
  if (ending === "draw") return { title: "Partie nulle", short: "Nulle", icon: CircleX, className: "text-danger" };
  return { title: chances && chances.start < ADVANTAGE ? "L'égalité a filé" : "L'avantage a filé", short: "Perdu", icon: CircleX, className: "text-danger" };
}

const San = ({ children }: { children: string }) => <span className="font-mono font-semibold">{children}</span>;
/** Arrondi comme la pendule. */
const seconds = (ms: number) => `${Math.floor(ms / 1000)} s`;
const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

const REFLEX: Record<SprintReflex, { title: string; rule: string }> = {
  ...GESTURE,
  quick: { title: "Regarde sa réponse avant de jouer", rule: "Prends une seconde de plus pour voir ce qu'il menace." },
};

/** `null` tant que rien n'est trouvé, et pour un bilan gardé avant cette recherche. */
const turningOf = ({ turning }: SprintResult): SprintTurning | null => (typeof turning === "object" ? turning : null);

function LongestThink({ moves }: Pick<SprintResult, "moves">) {
  const { san, spentMs } = longestThink(moves);
  return (
    <p>
      {san ? (
        <>
          Ton coup le plus long : <San>{san}</San>, {seconds(spentMs)}.
        </>
      ) : (
        `Tu as passé ${seconds(spentMs)} sur le dernier coup, sans le jouer.`
      )}
    </p>
  );
}

function TurningText({ result }: { result: SprintResult }) {
  const { isKept, ending, turning } = result;
  if (turning === "searching") {
    return (
      <p className="flex items-center gap-2 text-foreground-muted">
        <Loader2 aria-hidden="true" className="size-4 shrink-0 animate-spin" />
        On cherche le coup qui a coûté le plus cher…
      </p>
    );
  }
  if (turning === "none") {
    if (isKept) return <p>Aucune grosse faute dans ton sprint.</p>;
    if (ending === "time") return <p>Aucun de tes coups n&apos;était une grosse faute : seule la pendule t&apos;a battu.</p>;
    if (ending === "moves") return <p>Aucun coup n&apos;a tout changé : la position s&apos;est abîmée petit à petit.</p>;
    return null;
  }
  const found = turningOf(result);
  if (!found) return null;
  const { san, spentMs, before, after, bestSan, replySan, gesture, course } = found;
  const [reflex] = reflexesOf(found);
  return (
    <div className="space-y-2 border-t border-border pt-3">
      <p>
        {isKept ? "Ton coup le plus cher" : "Le coup qui a coûté le plus cher"} : <San>{san}</San>
        {spentMs < QUICK_MS && ", joué en moins de deux secondes"}. Tes chances de gain passent de {Math.round(before)}&nbsp;% à <strong>{Math.round(after)}&nbsp;%</strong>
        {replySan && (
          <>
            {" "}
            s&apos;il répond <San>{replySan}</San>
          </>
        )}
        .
      </p>
      {bestSan && (
        <p>
          Le coup à jouer : <San>{bestSan}</San>, en vert sur l&apos;échiquier.
        </p>
      )}
      {reflex && (
        <p>
          <strong>{REFLEX[reflex].title}.</strong> {REFLEX[reflex].rule}
        </p>
      )}
      {gesture && course && <CourseLink course={course} />}
    </div>
  );
}

function Explanation({ result }: { result: SprintResult }) {
  const { position, isKept, ending, moves, leftMs, chances } = result;
  if (isKept === null) return <p>Le moteur n&apos;a pas répondu. Cet essai ne compte pas.</p>;
  return (
    <>
      {ending === "time" && (
        <>
          <p>{moves.length === 0 ? "Tu n'as pas joué." : `${plural(moves.length, "coup")} sur ${SPRINT_MOVES}.`} Vise trois secondes par coup : un coup simple et sûr vaut mieux que le meilleur, trouvé trop tard.</p>
          {moves.length > 0 && <LongestThink moves={moves} />}
        </>
      )}
      {ending !== "time" && chances && (
        <p>
          Tes chances de gain : {Math.round(chances.start)}&nbsp;% au départ, <strong>{Math.round(chances.end)}&nbsp;%</strong> à l&apos;arrivée. Il te restait {seconds(leftMs)}.
        </p>
      )}
      <TurningText result={result} />
      <p className="text-foreground-muted">
        {position.slip ? (
          <>
            Dans ta partie, ta grosse faute était venue {position.slip.after === 0 ? "dès ce coup" : `${plural(position.slip.after, "coup")} plus loin`}, avec <span className="font-mono">{position.slip.san}</span>.
          </>
        ) : (
          "Dans ta partie, tu n'avais pas fait de grosse faute à partir d'ici."
        )}
      </p>
    </>
  );
}

function Summary({ results, onAgain, loading, failed }: { results: readonly SprintResult[]; onAgain: () => void; loading: boolean; failed: boolean }) {
  const counted = results.filter(({ isKept }) => isKept !== null);
  const [habit] = countGestures(
    results.flatMap((result) => {
      const turning = turningOf(result);
      return turning ? reflexesOf(turning).map((gesture) => ({ gameId: result.position.id, gesture })) : [];
    }),
  );
  const flags = counted.filter(({ ending }) => ending === "time").length;
  return (
    <section aria-labelledby="bilan-titre" className="mx-auto max-w-[720px] space-y-5">
      <h2 id="bilan-titre" className="font-display text-xl font-bold tracking-tight">
        Bilan de la série
      </h2>
      <dl className="grid grid-cols-2 gap-4 border-y border-border py-4">
        <div>
          <dt className="text-sm text-foreground-muted">Positions tenues</dt>
          <dd className="font-mono text-2xl font-medium">
            {counted.filter(({ isKept }) => isKept).length} sur {counted.length}
          </dd>
          <dd className="text-xs text-foreground-muted">{SPRINT_MOVES} coups en {SECONDS} secondes</dd>
        </div>
        <div>
          <dt className="text-sm text-foreground-muted">Temps tombé</dt>
          <dd className="font-mono text-2xl font-medium">
            {flags} sur {counted.length}
          </dd>
          <dd className="text-xs text-foreground-muted">avant la fin du sprint</dd>
        </div>
      </dl>
      {habit && (
        <div className="text-sm">
          <p className="font-medium">{REFLEX[habit.gesture].title}</p>
          <p className="mt-0.5 text-foreground-muted">
            {habit.gesture === "quick" ? "Coup le plus cher joué en moins de deux secondes" : "C'est ce qui a manqué"} dans {habit.games} sprints. {REFLEX[habit.gesture].rule}
          </p>
        </div>
      )}
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {results.map((result) => {
          const { position } = result;
          const turning = turningOf(result);
          const { short, icon: Icon, className } = verdictOf(result);
          return (
            <li key={position.id}>
              <AppLink href={`/analyse/${position.gameId}?reviewPly=${position.ply}`} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted">
                <span className={cx("inline-flex w-32 shrink-0 items-center gap-1.5 font-medium", className)}>
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {short}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{displayOpponentName(position.opponentName)}</span>
                  <span className="block text-xs text-foreground-muted">
                    Coup {Math.ceil(position.ply / 2)} · <RelativeDate date={position.playedAt} />
                  </span>
                  {turning && (
                    <span className="block text-xs text-foreground-muted">
                      <span className="font-mono">{turning.san}</span> t&apos;a coûté {Math.round(turning.before - turning.after)} points
                      {turning.bestSan && (
                        <>
                          , <span className="font-mono">{turning.bestSan}</span> était mieux
                        </>
                      )}
                    </span>
                  )}
                </span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
              </AppLink>
            </li>
          );
        })}
      </ul>
      {failed && (
        <p role="alert" className="text-sm text-danger">
          La série suivante n&apos;a pas pu être préparée. Réessaie.
        </p>
      )}
      <SeriesEnd>
        <Button variant="primary" onClick={onAgain} disabled={loading}>
          {loading && <Loader2 aria-hidden="true" className="animate-spin" />}
          Nouvelle série
        </Button>
        <ReturnLink href="/entrainer">Réviser</ReturnLink>
      </SeriesEnd>
    </section>
  );
}

interface SessionProps {
  positions: readonly SprintPosition[];
  onFinish: (results: readonly SprintResult[]) => void;
  onAgain: () => void;
  loading: boolean;
  failed: boolean;
}

function Session({ positions, onFinish, onAgain, loading, failed }: SessionProps) {
  const session = useSprintSession(positions);
  const { phase, position, index, fen, lastUci, moveCount, clock, results } = session;
  const topRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Au clavier, « Suivant » est la seule action possible après le sprint.
  useEffect(() => {
    if (phase === "feedback") nextRef.current?.focus({ preventScroll: true });
  }, [phase]);

  if (phase === "summary") return <Summary results={results} onAgain={onAgain} loading={loading} failed={failed} />;

  const result = phase === "feedback" ? results[results.length - 1] : null;
  const verdict = result && verdictOf(result);
  const turning = result && turningOf(result);
  const { playerColor } = position;
  const isLast = index + 1 === positions.length;
  // Sur mobile, l'échiquier doit être entier à l'écran.
  const showBoard = () => {
    if (window.matchMedia("(max-width: 1023px)").matches) topRef.current?.scrollIntoView();
  };

  return (
    <div ref={topRef} className="grid scroll-mt-20 gap-6 lg:grid-cols-[minmax(0,592px)_minmax(300px,1fr)] lg:items-start">
      <section aria-label="Position" className="on-brand brand-panel board-stage mx-auto w-full max-w-[592px]">
        <PlayableChessboard
          options={{
            ...ESPORT_BOARD_OPTIONS,
            id: "sprint-board",
            position: turning?.fen ?? fen,
            boardOrientation: playerColor === "w" ? "white" : "black",
            animationDurationInMs: phase === "intro" ? SETUP_MOVE_ANIMATION_MS : ESPORT_BOARD_OPTIONS.animationDurationInMs,
            allowDragging: phase === "playing",
            canDragPiece: ({ piece }) => phase === "playing" && piece.pieceType.startsWith(playerColor),
            onPieceDrop: session.onPieceDrop,
            arrows: turning ? [moveArrow(turning.uci, LICHESS_BRUSH.red), ...(turning.bestUci ? [moveArrow(turning.bestUci, LICHESS_BRUSH.green)] : [])] : [],
            squareStyles: lastUci && !turning ? lastMoveSquareStyles(lastUci.slice(0, 2), lastUci.slice(2, 4)) : {},
          }}
        />
        <GameClock clock={clock} color={playerColor} label="Ton temps" />
      </section>

      <div className="space-y-4">
        {phase === "start" ? (
          <>
            <h2 className="font-display text-xl font-bold tracking-tight">
              {SPRINT_MOVES} coups, {SECONDS} secondes
            </h2>
            <p className="text-sm text-foreground-muted">
              {positions.length === 1 ? "Une fin" : `${positions.length} fins`} de tes parties, contre un bot du niveau de ton adversaire. Garde ton avantage, ou l&apos;égalité, pendant {SPRINT_MOVES} coups. La pendule ne tourne qu&apos;à ton tour.
            </p>
            <p className="text-sm">Trois secondes par coup : regarde ce qu&apos;il menace, puis joue simple et sûr.</p>
            <StartButton
              onStart={() => {
                showBoard();
                session.begin();
              }}
            />
          </>
        ) : (
          <>
            <div className="flex min-h-8 items-center justify-between gap-3">
              <p className="text-sm text-foreground-muted">
                Sprint {index + 1} sur {positions.length} · tu as les {playerColor === "w" ? "Blancs" : "Noirs"}
              </p>
              {!result && (
                <p className="text-sm">
                  Coups : <span className="font-mono font-bold">{moveCount}</span> sur {SPRINT_MOVES}
                </p>
              )}
            </div>
            <div aria-live="polite" className="space-y-3">
              {phase === "intro" && (
                <>
                  <p className="font-display text-xl font-bold tracking-tight">Prépare-toi</p>
                  <p className="text-sm text-foreground-muted">
                    Il vient de jouer <San>{position.previousSan}</San>. Lis la position, la pendule va partir.
                  </p>
                </>
              )}
              {(phase === "playing" || phase === "thinking") && <p className="font-display text-xl font-bold tracking-tight">{moveCount === 0 ? "À toi, ne lâche rien" : "Continue"}</p>}
              {phase === "judging" && (
                <p className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
                  <Loader2 aria-hidden="true" className="size-5 animate-spin" />
                  Verdict…
                </p>
              )}
              {result && verdict && (
                <>
                  <p className={cx("flex items-center gap-2 font-display text-xl font-bold tracking-tight", verdict.className)}>
                    <verdict.icon aria-hidden="true" className="size-6 shrink-0" />
                    {verdict.title}
                  </p>
                  <div className="space-y-2 text-sm">
                    <Explanation result={result} />
                  </div>
                </>
              )}
            </div>
            {result && (
              <Button
                ref={nextRef}
                variant="primary"
                onClick={() => {
                  if (isLast) onFinish(results);
                  else showBoard();
                  session.next();
                }}
              >
                {isLast ? "Voir le bilan" : "Sprint suivant"}
                <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** « Le sprint » (`/entrainer/sprint`). */
export function SprintScreen({ initialPositions }: { initialPositions: SprintPosition[] }) {
  // Copie : un rafraîchissement de la page ne doit pas changer la série en cours.
  const [series, setSeries] = useState({ id: 0, positions: initialPositions });
  const [loading, startLoading] = useTransition();
  const [failed, setFailed] = useState(false);
  const { saved, keep, forget } = useSeriesSummary<SprintResult>("sprint");

  function again() {
    startLoading(async () => {
      try {
        const positions = await drawSprintPositions();
        setFailed(positions.length === 0);
        if (positions.length === 0) return;
        setSeries(({ id }) => ({ id: id + 1, positions }));
        forget();
      } catch {
        setFailed(true);
      }
    });
  }
  if (saved === "loading") return null;
  if (saved) return <Summary results={saved} onAgain={again} loading={loading} failed={failed} />;
  return <Session key={series.id} positions={series.positions} onFinish={keep} onAgain={again} loading={loading} failed={failed} />;
}
