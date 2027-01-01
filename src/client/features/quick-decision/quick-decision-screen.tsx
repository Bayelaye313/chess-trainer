"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { AppLink } from "@/components/ui/app-link";
import { ArrowRight, CircleCheck, CircleX, Loader2, Minus, TimerOff, type LucideIcon } from "lucide-react";
import { QUICK_SECONDS, type QuickOutcome } from "@/core/training/quick-decision";
import { drawQuickDecisions, loadQuickReport } from "@/server/actions/quick-decision";
import type { QuickPosition, QuickReport } from "@/server/queries/quick-decision";
import { ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, LICHESS_BRUSH } from "@/client/features/board/board-theme";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { displayOpeningName } from "@/client/features/openings/opening-display";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { Countdown } from "@/client/features/training/countdown";
import { StartButton } from "@/client/features/training/start-button";
import { useSeriesSummary } from "@/client/features/training/use-series-summary";
import { ReturnLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { inSeconds } from "./format";
import { QuickReportPanel } from "./quick-report-panel";
import { useQuickSession, type QuickResult } from "./use-quick-session";

const OUTCOME: Record<QuickOutcome | "unverified", { title: string; short: string; icon: LucideIcon; className: string }> = {
  sound: { title: "Correct, et à temps", short: "Correct", icon: CircleCheck, className: "text-success" },
  poor: { title: "À temps, mais ce coup t'affaiblit", short: "Affaiblit", icon: CircleX, className: "text-danger" },
  late: { title: "Temps écoulé", short: "Trop tard", icon: TimerOff, className: "text-warning" },
  unverified: { title: "Coup non vérifié", short: "Non compté", icon: Minus, className: "text-foreground-muted" },
};

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

function Explanation({ result: { position, outcome, playedSan, seconds } }: { result: QuickResult }) {
  const { bestSan, playedSan: gameSan, thinkSeconds, playedSound } = position;
  const isBest = playedSan === bestSan;
  return (
    <>
      <p>
        {outcome === null && `Le moteur n'a pas pu vérifier ${playedSan}. Cet essai ne compte pas. `}
        {(outcome === "sound" || outcome === "poor") && `${playedSan} en ${inSeconds(seconds)}. `}
        {outcome === "sound" && isBest ? "C'est même le meilleur coup." : <>Le meilleur coup était <span className="font-mono font-semibold">{bestSan}</span>.</>}
        {outcome === "sound" && !isBest && " Le tien suffit : inutile de chercher plus longtemps."}
      </p>
      <p className="text-foreground-muted">
        Dans ta partie, tu avais réfléchi {inSeconds(Math.round(thinkSeconds))} pour jouer {gameSan}
        {playedSound === false && playedSan !== gameSan ? ", qui t'affaiblissait." : "."}
      </p>
    </>
  );
}

function Summary({ results, report, onAgain, loading, failed }: { results: readonly QuickResult[]; report: ReactNode; onAgain: () => void; loading: boolean; failed: boolean }) {
  const counted = results.filter(({ outcome }) => outcome !== null);
  const late = counted.filter(({ outcome }) => outcome === "late").length;
  return (
    <section aria-labelledby="bilan-titre" className="mx-auto max-w-[720px] space-y-5">
      <h2 id="bilan-titre" className="font-display text-xl font-bold tracking-tight">
        Bilan de la série
      </h2>
      {counted.length > 0 && (
        <dl className="grid grid-cols-2 gap-4 border-y border-border py-4">
          <div>
            <dt className="text-sm text-foreground-muted">Coups corrects, à temps</dt>
            <dd className="font-mono text-2xl font-medium">
              {counted.filter(({ outcome }) => outcome === "sound").length} sur {counted.length}
            </dd>
            {late > 0 && <dd className="text-xs text-foreground-muted">{late} fois, le temps a manqué</dd>}
          </div>
          <div>
            <dt className="text-sm text-foreground-muted">Ton temps par coup</dt>
            <dd className="font-mono text-2xl font-medium">{inSeconds(mean(counted.map(({ seconds }) => seconds)))}</dd>
            <dd className="text-xs text-foreground-muted">{inSeconds(mean(counted.map(({ position }) => position.thinkSeconds)))} dans tes parties</dd>
          </div>
        </dl>
      )}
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
                    Coup {Math.ceil(position.ply / 2)} · {inSeconds(Math.round(position.thinkSeconds))} en partie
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
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={onAgain} disabled={loading}>
          {loading && <Loader2 aria-hidden="true" className="animate-spin" />}
          Nouvelle série
        </Button>
        <ReturnLink href="/entrainer">Réviser</ReturnLink>
      </div>
      <div className="border-t border-border pt-6">{report}</div>
    </section>
  );
}

interface SessionProps {
  positions: readonly QuickPosition[];
  /** Bilan cumulé, affiché avant et après la série. */
  report: ReactNode;
  onFinish: (results: readonly QuickResult[]) => void;
  onAgain: () => void;
  loading: boolean;
  failed: boolean;
}

function Session({ positions, report, onFinish, onAgain, loading, failed }: SessionProps) {
  const session = useQuickSession(positions);
  const { phase, position, index, fen, results } = session;
  const topRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Au clavier, « Suivant » est la seule action possible après la réponse.
  useEffect(() => {
    if (phase === "feedback") nextRef.current?.focus({ preventScroll: true });
  }, [phase]);

  if (phase === "summary") return <Summary results={results} report={report} onAgain={onAgain} loading={loading} failed={failed} />;

  const result = phase === "feedback" ? results[results.length - 1] : null;
  const verdict = result && OUTCOME[result.outcome ?? "unverified"];
  const isLast = index + 1 === positions.length;
  const { opponentUci, bestUci, playerColor } = position;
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
            id: "quick-decision-board",
            position: fen,
            boardOrientation: playerColor === "w" ? "white" : "black",
            animationDurationInMs: phase === "looking" ? SETUP_MOVE_ANIMATION_MS : ESPORT_BOARD_OPTIONS.animationDurationInMs,
            allowDragging: phase === "deciding",
            canDragPiece: ({ piece }) => phase === "deciding" && piece.pieceType.startsWith(playerColor),
            onPieceDrop: session.onPieceDrop,
            squareStyles: phase !== "start" && fen !== position.fenStart ? lastMoveSquareStyles(opponentUci.slice(0, 2), opponentUci.slice(2, 4)) : {},
            arrows: result && result.outcome !== "sound" ? [{ startSquare: bestUci.slice(0, 2), endSquare: bestUci.slice(2, 4), color: LICHESS_BRUSH.green }] : [],
          }}
        />
      </section>

      <div className="space-y-4">
        {phase === "start" ? (
          <>
            <h2 className="font-display text-xl font-bold tracking-tight">Un coup correct, en {QUICK_SECONDS} secondes</h2>
            <p className="text-sm text-foreground-muted">
              {positions.length} position{positions.length > 1 ? "s" : ""} d&apos;ouverture où tu avais longuement réfléchi. Rien d&apos;urgent ne s&apos;y passait : développe une pièce, mets ton roi à l&apos;abri, garde tes
              pièces défendues. Pas besoin du meilleur coup.
            </p>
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
              {phase === "deciding" && <Countdown key={position.id} deadline={session.deadline} seconds={QUICK_SECONDS} alertAt={3} />}
            </div>
            <div aria-live="polite" className="space-y-3">
              {phase === "looking" && <p className="font-display text-xl font-bold tracking-tight">Regarde la position…</p>}
              {phase === "deciding" && <p className="font-display text-xl font-bold tracking-tight">{position.opponentSan}. À toi, vite !</p>}
              {phase === "checking" && (
                <p className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
                  <Loader2 aria-hidden="true" className="size-5 animate-spin" />
                  Je vérifie ton coup…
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
      {phase === "start" && <div className="max-w-[720px] border-t border-border pt-6 lg:col-span-2">{report}</div>}
    </div>
  );
}

/** « Décide vite » (`/entrainer/decide-vite`). */
export function QuickDecisionScreen({ initialPositions, initialReport }: { initialPositions: QuickPosition[]; initialReport: QuickReport }) {
  // Copie : un rafraîchissement de la page ne doit pas changer la série en cours.
  const [series, setSeries] = useState({ id: 0, positions: initialPositions });
  const [loading, startLoading] = useTransition();
  const [failed, setFailed] = useState(false);
  const [report, setReport] = useState<QuickReport | "loading" | "failed">(initialReport);

  const { saved, keep, forget } = useSeriesSummary<QuickResult>("decide-vite");

  // Les actions serveur partent l'une après l'autre : la dernière réponse est déjà enregistrée.
  function finish(results: readonly QuickResult[]) {
    keep(results);
    setReport("loading");
    loadQuickReport().then(setReport, () => setReport("failed"));
  }

  function again() {
    startLoading(async () => {
      try {
        const positions = await drawQuickDecisions();
        setFailed(positions.length === 0);
        if (positions.length === 0) return;
        setSeries(({ id }) => ({ id: id + 1, positions }));
        forget();
      } catch {
        setFailed(true);
      }
    });
  }

  const reportPanel =
    typeof report === "object" ? (
      <QuickReportPanel report={report} />
    ) : (
      <p role="status" className="text-sm text-foreground-muted">
        {report === "loading" ? "Mise à jour de ton bilan…" : "Ton bilan n'a pas pu être mis à jour. Tes réponses ne sont pas perdues : recharge la page."}
      </p>
    );
  if (saved === "loading") return null;
  if (saved) return <Summary results={saved} report={reportPanel} onAgain={again} loading={loading} failed={failed} />;
  return <Session key={series.id} positions={series.positions} report={reportPanel} onFinish={finish} onAgain={again} loading={loading} failed={failed} />;
}
