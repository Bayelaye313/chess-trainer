"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowRight, CircleCheck, CircleX, Loader2, Minus, ShieldCheck, TimerOff, TriangleAlert, type LucideIcon } from "lucide-react";
import { SAFE_SECONDS, type SafeOutcome } from "@/core/training/safe-move";
import { drawSafeMoves } from "@/server/actions/safe-move";
import type { SafePosition } from "@/server/queries/safe-move";
import { ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, LICHESS_BRUSH } from "@/client/features/board/board-theme";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { SeriesEnd } from "@/client/features/day-session/series-end";
import { displayOpeningName } from "@/client/features/openings/opening-display";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { Countdown } from "@/client/features/training/countdown";
import { StartButton } from "@/client/features/training/start-button";
import { useSeriesSummary } from "@/client/features/training/use-series-summary";
import { AppLink } from "@/components/ui/app-link";
import { ReturnLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { useSafeSession, type SafeResult } from "./use-safe-session";

const OUTCOME: Record<SafeOutcome | "unverified", { short: string; icon: LucideIcon; className: string }> = {
  right: { short: "Juste", icon: CircleCheck, className: "text-success" },
  half: { short: "À moitié", icon: Minus, className: "text-warning" },
  wrong: { short: "Raté", icon: CircleX, className: "text-danger" },
  late: { short: "Trop tard", icon: TimerOff, className: "text-warning" },
  unverified: { short: "Non compté", icon: Minus, className: "text-foreground-muted" },
};

function titleOf({ outcome, position: { refutation } }: SafeResult): string {
  if (outcome === null) return "Réponse non vérifiée";
  if (outcome === "late") return "Temps écoulé";
  if (outcome === "half") return "Danger bien vu, mais pas la bonne réponse";
  if (outcome === "right") return refutation ? "Oui, tu as vu la punition" : "Oui, ce coup est sûr";
  return refutation ? "Non, ce coup se fait punir" : "Non, ce coup était sûr";
}

/** « 3 points de matériel » : un pion vaut 1, une dame 9. */
const materialText = (points: number) => (points === 1 ? "un pion" : `${points} points de matériel`);

function Explanation({ result: { position, outcome, replySan } }: { result: SafeResult }) {
  const { san, bestSan, refutation } = position;
  if (!refutation) {
    return (
      <p>
        <span className="font-mono font-semibold">{san}</span> ne perdait rien. {outcome === "wrong" && "Se méfier est une bonne habitude, mais il faut trouver une vraie réponse adverse avant de renoncer à un coup."}
      </p>
    );
  }
  const [punishment, ...rest] = refutation.line;
  return (
    <>
      {outcome === null && <p>Le moteur n&apos;a pas pu vérifier {replySan}. Cet essai ne compte pas.</p>}
      {outcome === "half" && <p>{replySan} ne suffisait pas à te punir.</p>}
      <p>
        Après {san}, ton adversaire joue <span className="font-mono font-semibold">{punishment}</span>
        {refutation.isMate ? " et va te mater." : ` et te prend ${materialText(refutation.material)}.`}
        {rest.length > 0 && <> La suite : {rest.join(" ")}.</>}
      </p>
      <p className="text-foreground-muted">
        Dans ta partie, tu l&apos;avais joué. Il fallait préférer <span className="font-mono">{bestSan}</span>.
      </p>
    </>
  );
}

function Summary({ results, onAgain, loading, failed }: { results: readonly SafeResult[]; onAgain: () => void; loading: boolean; failed: boolean }) {
  const counted = results.filter(({ outcome }) => outcome !== null);
  const groups = [
    { label: "Pièges évités", detail: "avec la punition trouvée", of: counted.filter(({ position }) => position.refutation) },
    { label: "Coups sûrs reconnus", detail: "sans fausse alerte", of: counted.filter(({ position }) => !position.refutation) },
  ];
  return (
    <section aria-labelledby="bilan-titre" className="mx-auto max-w-[720px] space-y-5">
      <h2 id="bilan-titre" className="font-display text-xl font-bold tracking-tight">
        Bilan de la série
      </h2>
      <dl className="grid grid-cols-2 gap-4 border-y border-border py-4">
        {groups.map(({ label, detail, of }) => (
          <div key={label}>
            <dt className="text-sm text-foreground-muted">{label}</dt>
            <dd className="font-mono text-2xl font-medium">
              {of.filter(({ outcome }) => outcome === "right").length} sur {of.length}
            </dd>
            <dd className="text-xs text-foreground-muted">{detail}</dd>
          </div>
        ))}
      </dl>
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {results.map(({ position, outcome }) => {
          const { short, icon: Icon, className } = OUTCOME[outcome ?? "unverified"];
          return (
            <li key={position.id}>
              <AppLink href={`/analyse/${position.gameId}?reviewPly=${position.ply}`} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted">
                <span className={cx("inline-flex w-28 shrink-0 items-center gap-1.5 font-medium", className)}>
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {short}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{position.openingName ? displayOpeningName(position.openingName) : displayOpponentName(position.opponentName)}</span>
                  <span className="block text-xs text-foreground-muted">
                    Coup {Math.ceil(position.ply / 2)}, <span className="font-mono">{position.san}</span> · {position.refutation ? "piège" : "coup sûr"}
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

function Session({ positions, onFinish, onAgain, loading, failed }: { positions: readonly SafePosition[]; onFinish: (results: readonly SafeResult[]) => void; onAgain: () => void; loading: boolean; failed: boolean }) {
  const session = useSafeSession(positions);
  const { phase, position, index, fen, results } = session;
  const topRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Au clavier, « Suivant » est la seule action possible après la réponse.
  useEffect(() => {
    if (phase === "feedback") nextRef.current?.focus({ preventScroll: true });
  }, [phase]);

  if (phase === "summary") return <Summary results={results} onAgain={onAgain} loading={loading} failed={failed} />;

  const result = phase === "feedback" ? results[results.length - 1] : null;
  const verdict = result && OUTCOME[result.outcome ?? "unverified"];
  const { playerColor, uci, san, replyUci, previousUci, refutation } = position;
  const isPlayed = fen !== position.fen;
  const highlighted = isPlayed ? uci : previousUci;
  // Le temps est compté : sur mobile, l'échiquier doit être entier à l'écran.
  const showBoard = () => {
    if (window.matchMedia("(max-width: 1023px)").matches) topRef.current?.scrollIntoView();
  };

  return (
    <div ref={topRef} className="grid scroll-mt-20 gap-6 lg:grid-cols-[minmax(0,592px)_minmax(300px,1fr)] lg:items-start">
      <section aria-label="Position" className="on-brand brand-panel board-stage mx-auto w-full max-w-[592px]">
        <PlayableChessboard
          options={{
            ...ESPORT_BOARD_OPTIONS,
            id: "safe-move-board",
            position: fen,
            boardOrientation: playerColor === "w" ? "white" : "black",
            allowDragging: phase === "replying",
            // C'est la réponse ADVERSE que le joueur montre.
            canDragPiece: ({ piece }) => phase === "replying" && !piece.pieceType.startsWith(playerColor),
            onPieceDrop: session.onPieceDrop,
            squareStyles: phase !== "start" && highlighted ? lastMoveSquareStyles(highlighted.slice(0, 2), highlighted.slice(2, 4)) : {},
            arrows: phase === "judging" || (result && !refutation) ? [arrow(uci, LICHESS_BRUSH.blue)] : result && replyUci ? [arrow(replyUci, LICHESS_BRUSH.red)] : [],
          }}
        />
      </section>

      <div className="space-y-4">
        {phase === "start" ? (
          <>
            <h2 className="font-display text-xl font-bold tracking-tight">Vérifie avant de jouer</h2>
            <p className="text-sm text-foreground-muted">
              {positions.length} coups que tu as joués. La moitié étaient sûrs, les autres t&apos;ont coûté du matériel ou la partie. Tu as {SAFE_SECONDS} secondes pour juger chaque coup.
            </p>
            <p className="text-sm">Imagine le coup joué, puis cherche dans l&apos;ordre : quels échecs, quelles prises, quelles menaces ton adversaire a-t-il ?</p>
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
                Coup {index + 1} sur {positions.length} · tu as les {playerColor === "w" ? "Blancs" : "Noirs"}
              </p>
              {phase === "judging" && <Countdown key={position.id} deadline={session.deadline} seconds={SAFE_SECONDS} />}
            </div>
            <div aria-live="polite" className="space-y-3">
              {phase === "judging" && (
                <p className="font-display text-xl font-bold tracking-tight">
                  Tu penses jouer <span className="font-mono">{san}</span>. Est-ce sûr ?
                </p>
              )}
              {phase === "replying" && (
                <>
                  <p className="font-display text-xl font-bold tracking-tight">Montre la punition</p>
                  <p className="text-sm text-foreground-muted">{san} est joué. Joue la réponse des {playerColor === "w" ? "Noirs" : "Blancs"} ; tu n&apos;as plus de limite de temps.</p>
                </>
              )}
              {phase === "checking" && (
                <p className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
                  <Loader2 aria-hidden="true" className="size-5 animate-spin" />
                  Je vérifie ta réponse…
                </p>
              )}
              {result && verdict && (
                <>
                  <p className={cx("flex items-center gap-2 font-display text-xl font-bold tracking-tight", verdict.className)}>
                    <verdict.icon aria-hidden="true" className="size-6 shrink-0" />
                    {titleOf(result)}
                  </p>
                  <div className="space-y-2 text-sm">
                    <Explanation result={result} />
                  </div>
                </>
              )}
            </div>
            {phase === "judging" && (
              <div className="grid grid-cols-2 gap-3">
                <Button onClick={() => session.judge(true)} className="min-h-14">
                  <ShieldCheck aria-hidden="true" />
                  C&apos;est sûr
                </Button>
                <Button onClick={() => session.judge(false)} className="min-h-14">
                  <TriangleAlert aria-hidden="true" />
                  Il y a un problème
                </Button>
              </div>
            )}
            {result && (
              <Button
                ref={nextRef}
                variant="primary"
                onClick={() => {
                  if (index + 1 < positions.length) showBoard();
                  else onFinish(results);
                  session.next();
                }}
              >
                {index + 1 === positions.length ? "Voir le bilan" : "Suivant"}
                <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** « Ce coup est-il sûr ? » (`/entrainer/coup-sur`). */
export function SafeMoveScreen({ initialPositions }: { initialPositions: SafePosition[] }) {
  // Copie : un rafraîchissement de la page ne doit pas changer la série en cours.
  const [series, setSeries] = useState({ id: 0, positions: initialPositions });
  const [loading, startLoading] = useTransition();
  const [failed, setFailed] = useState(false);
  const { saved, keep, forget } = useSeriesSummary<SafeResult>("coup-sur");

  function again() {
    startLoading(async () => {
      try {
        const positions = await drawSafeMoves();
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
