"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowRight, CircleCheck, CircleX, Loader2, Minus, type LucideIcon } from "lucide-react";
import { HOLD_MOVES } from "@/core/training/limit-damage";
import { drawHoldPositions } from "@/server/actions/limit-damage";
import type { HoldPosition } from "@/server/queries/limit-damage";
import { ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, LICHESS_BRUSH } from "@/client/features/board/board-theme";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { SeriesEnd } from "@/client/features/day-session/series-end";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { StartButton } from "@/client/features/training/start-button";
import { useSeriesSummary } from "@/client/features/training/use-series-summary";
import { AppLink } from "@/components/ui/app-link";
import { ReturnLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { RelativeDate } from "@/components/ui/relative-date";
import { useHoldSession, type HoldResult } from "./use-hold-session";

interface Verdict {
  title: string;
  short: string;
  icon: LucideIcon;
  className: string;
}

function verdictOf({ held }: HoldResult): Verdict {
  if (held === null) return { title: "Coup non vérifié", short: "Non compté", icon: Minus, className: "text-foreground-muted" };
  if (held === HOLD_MOVES) return { title: "Tu as tenu", short: "Tenu", icon: CircleCheck, className: "text-success" };
  return { title: "Encore une faute", short: `Faute au ${held === 0 ? "1er" : `${held + 1}e`} coup`, icon: CircleX, className: "text-danger" };
}

const San = ({ children }: { children: string }) => <span className="font-mono font-semibold">{children}</span>;

function Explanation({ result: { position, held, mistake, chances } }: { result: HoldResult }) {
  if (held === null) return <p>Le moteur n&apos;a pas répondu. Cet essai ne compte pas.</p>;
  return (
    <>
      {mistake ? (
        <p>
          <San>{mistake.san}</San> fait passer tes chances de gain de {Math.round(mistake.before)}&nbsp;% à <strong>{Math.round(mistake.after)}&nbsp;%</strong>
          {mistake.replySan && (
            <>
              , à cause de <San>{mistake.replySan}</San>
            </>
          )}
          .
          {mistake.bestSan && (
            <>
              {" "}
              Il fallait jouer <San>{mistake.bestSan}</San>.
            </>
          )}
        </p>
      ) : (
        chances && (
          <p>
            Tes chances de gain : {Math.round(chances.start)}&nbsp;% juste après la faute, <strong>{Math.round(chances.end)}&nbsp;%</strong> maintenant.
          </p>
        )
      )}
      <p className="text-foreground-muted">
        Dans ta partie, tu avais joué <span className="font-mono">{position.playedSan}</span> juste après ta faute{position.isChained ? " : c'en était encore une" : ", sans en refaire une"}.
      </p>
    </>
  );
}

function Summary({ results, onAgain, loading, failed }: { results: readonly HoldResult[]; onAgain: () => void; loading: boolean; failed: boolean }) {
  const counted = results.flatMap(({ held }) => (held === null ? [] : [held]));
  const atOnce = counted.filter((held) => held === 0).length;
  return (
    <section aria-labelledby="bilan-titre" className="mx-auto max-w-[720px] space-y-5">
      <h2 id="bilan-titre" className="font-display text-xl font-bold tracking-tight">
        Bilan de la série
      </h2>
      <dl className="grid grid-cols-2 gap-4 border-y border-border py-4">
        <div>
          <dt className="text-sm text-foreground-muted">Positions tenues</dt>
          <dd className="font-mono text-2xl font-medium">
            {counted.filter((held) => held === HOLD_MOVES).length} sur {counted.length}
          </dd>
          <dd className="text-xs text-foreground-muted">{HOLD_MOVES} coups sans refaire de faute</dd>
        </div>
        <div>
          <dt className="text-sm text-foreground-muted">Fautes enchaînées</dt>
          <dd className="font-mono text-2xl font-medium">
            {atOnce} sur {counted.length}
          </dd>
          <dd className="text-xs text-foreground-muted">dès le premier coup</dd>
        </div>
      </dl>
      {atOnce > 0 && <p className="text-sm">Le premier coup après une faute est le plus risqué. En partie, arrête-toi là : que menace-t-il, et quelle pièce n&apos;est plus défendue ?</p>}
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {results.map((result) => {
          const { position } = result;
          const { short, icon: Icon, className } = verdictOf(result);
          return (
            <li key={position.id}>
              <AppLink href={`/analyse/${position.gameId}?reviewPly=${position.ply}`} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted">
                <span className={cx("inline-flex w-36 shrink-0 items-center gap-1.5 font-medium", className)}>
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {short}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{displayOpponentName(position.opponentName)}</span>
                  <span className="block text-xs text-foreground-muted">
                    Après {position.mistakeSan} · <RelativeDate date={position.playedAt} />
                  </span>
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

const arrow = (uci: string, color: string) => ({ startSquare: uci.slice(0, 2), endSquare: uci.slice(2, 4), color });

interface SessionProps {
  positions: readonly HoldPosition[];
  onFinish: (results: readonly HoldResult[]) => void;
  onAgain: () => void;
  loading: boolean;
  failed: boolean;
}

function Session({ positions, onFinish, onAgain, loading, failed }: SessionProps) {
  const session = useHoldSession(positions);
  const { phase, position, index, fen, lastUci, held, results } = session;
  const topRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Au clavier, « Suivant » est la seule action possible après l'essai.
  useEffect(() => {
    if (phase === "feedback") nextRef.current?.focus({ preventScroll: true });
  }, [phase]);

  if (phase === "summary") return <Summary results={results} onAgain={onAgain} loading={loading} failed={failed} />;

  const result = phase === "feedback" ? results[results.length - 1] : null;
  const verdict = result && verdictOf(result);
  const { playerColor, mistakeSan, replySan, cost } = position;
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
            id: "limit-damage-board",
            position: fen,
            boardOrientation: playerColor === "w" ? "white" : "black",
            animationDurationInMs: phase === "intro" ? SETUP_MOVE_ANIMATION_MS : ESPORT_BOARD_OPTIONS.animationDurationInMs,
            allowDragging: phase === "playing",
            canDragPiece: ({ piece }) => phase === "playing" && piece.pieceType.startsWith(playerColor),
            onPieceDrop: session.onPieceDrop,
            squareStyles: phase !== "start" && lastUci ? lastMoveSquareStyles(lastUci.slice(0, 2), lastUci.slice(2, 4)) : {},
            arrows: result?.mistake
              ? [arrow(result.mistake.uci, LICHESS_BRUSH.red), ...(result.mistake.bestUci ? [arrow(result.mistake.bestUci, LICHESS_BRUSH.green)] : [])]
              : [],
          }}
        />
      </section>

      <div className="space-y-4">
        {phase === "start" ? (
          <>
            <h2 className="font-display text-xl font-bold tracking-tight">Tiens {HOLD_MOVES} coups</h2>
            <p className="text-sm text-foreground-muted">
              {positions.length === 1 ? "Une position" : `${positions.length} positions`} de tes parties, juste après une de tes fautes. Le moteur joue l&apos;adversaire. Joue {HOLD_MOVES} coups de suite sans refaire de faute. Tu n&apos;as pas besoin du meilleur coup, et tu as tout ton temps.
            </p>
            <p className="text-sm">Avant chaque coup, la même question : qu&apos;est-ce qui a changé, et que menace-t-il maintenant ?</p>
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
                Position {index + 1} sur {positions.length} · tu as les {playerColor === "w" ? "Blancs" : "Noirs"}
              </p>
              {!result && (
                <p className="text-sm">
                  Coups tenus : <span className="font-mono font-bold">{held}</span> sur {HOLD_MOVES}
                </p>
              )}
            </div>
            <div aria-live="polite" className="space-y-3">
              {phase === "intro" && (
                <p className="font-display text-xl font-bold tracking-tight">
                  Tu viens de jouer <San>{mistakeSan}</San>, une faute.
                </p>
              )}
              {phase === "playing" && (
                <>
                  <p className="font-display text-xl font-bold tracking-tight">{held === 0 ? "Qu'est-ce qui a changé ?" : "Ça tient. Et maintenant ?"}</p>
                  {held === 0 && (
                    <p className="text-sm text-foreground-muted">
                      Tu as joué {mistakeSan}, qui t&apos;a coûté {cost} points de chances de gain. Il a répondu {replySan}. À toi de limiter la casse.
                    </p>
                  )}
                </>
              )}
              {phase === "thinking" && (
                <p className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
                  <Loader2 aria-hidden="true" className="size-5 animate-spin" />
                  Il réfléchit…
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
                {isLast ? "Voir le bilan" : "Suivant"}
                <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** « Limite la casse » (`/entrainer/limite-la-casse`). */
export function LimitDamageScreen({ initialPositions }: { initialPositions: HoldPosition[] }) {
  // Copie : un rafraîchissement de la page ne doit pas changer la série en cours.
  const [series, setSeries] = useState({ id: 0, positions: initialPositions });
  const [loading, startLoading] = useTransition();
  const [failed, setFailed] = useState(false);
  const { saved, keep, forget } = useSeriesSummary<HoldResult>("limite-la-casse");

  function again() {
    startLoading(async () => {
      try {
        const positions = await drawHoldPositions();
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
