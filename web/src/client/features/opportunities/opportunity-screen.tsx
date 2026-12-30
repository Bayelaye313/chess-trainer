"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { AppLink } from "@/components/ui/app-link";
import { ArrowRight, CircleCheck, CircleX, Eye, Loader2, Minus, RotateCcw, Siren, type LucideIcon } from "lucide-react";
import { SIGNAL, type SignalId } from "@/core/training/alarm-signal";
import { ANSWER_SECONDS, type AnswerOutcome } from "@/core/training/opportunities";
import type { OpportunityReport } from "@/core/training/opportunity-report";
import { drawOpportunities, loadOpportunityReport } from "@/server/actions/opportunities";
import type { OpportunityPosition } from "@/server/queries/opportunities";
import { ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, LICHESS_BRUSH, SquareCircle } from "@/client/features/board/board-theme";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { SeriesEnd } from "@/client/features/day-session/series-end";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { Countdown } from "@/client/features/training/countdown";
import { StartButton } from "@/client/features/training/start-button";
import { useSeriesSummary } from "@/client/features/training/use-series-summary";
import { ReturnLink } from "@/components/ui/back-link";
import { Button, ButtonLink } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { RelativeDate } from "@/components/ui/relative-date";
import { OpportunityReportPanel } from "./opportunity-report-panel";
import { useOpportunitySession, type AnswerResult } from "./use-opportunity-session";

const OUTCOME: Record<AnswerOutcome | "unverified", { title: string; short: string; icon: LucideIcon; className: string }> = {
  found: { title: "Bien vu, tu l'as puni", short: "Punie", icon: CircleCheck, className: "text-success" },
  seen: { title: "Tu l'as vue, mais pas punie", short: "Vue, pas punie", icon: Eye, className: "text-warning" },
  missed: { title: "Il y avait quelque chose", short: "Manquée", icon: CircleX, className: "text-danger" },
  calm: { title: "Exact, rien de spécial", short: "Calme reconnu", icon: CircleCheck, className: "text-success" },
  false_alarm: { title: "Fausse alerte", short: "Fausse alerte", icon: CircleX, className: "text-danger" },
  slow: { title: "Temps écoulé", short: "Trop lent", icon: Minus, className: "text-foreground-muted" },
  unverified: { title: "Coup non vérifié", short: "Non compté", icon: Minus, className: "text-foreground-muted" },
};

/** Ce qui devait sauter aux yeux, avant de parler du coup. */
function SignalPanel({ position: { signal } }: { position: OpportunityPosition }) {
  if (!signal) return <p className="text-sm text-foreground-muted">Pas de signal évident ici : cette occasion demandait du calcul.</p>;
  const { title, question } = SIGNAL[signal.id];
  return (
    <div className="rounded-lg border border-l-4 border-border border-l-accent bg-surface-muted p-4">
      <p className="flex items-center gap-2 text-sm font-medium text-accent">
        <Siren aria-hidden="true" className="size-4 shrink-0" />
        Le signal
      </p>
      <p className="mt-1 font-display text-lg font-bold tracking-tight">{title}</p>
      <p className="mt-1">{signal.cue}</p>
      <p className="mt-2 text-sm">
        Le réflexe : <strong>« {question} »</strong>
      </p>
    </div>
  );
}

/** Le signal le plus souvent laissé passer dans la série, à emporter en partie. */
function SignalToWatch({ results }: { results: readonly AnswerResult[] }) {
  const missed = results.flatMap(({ position, outcome }): SignalId[] => (position.signal && (outcome === "missed" || outcome === "seen") ? [position.signal.id] : []));
  if (missed.length === 0) return null;
  const [id, group] = [...Map.groupBy(missed, (signal) => signal)].sort((a, b) => b[1].length - a[1].length)[0];
  return (
    <div className="rounded-lg border border-l-4 border-border border-l-accent bg-surface-muted p-4">
      <p className="flex items-center gap-2 text-sm font-medium text-accent">
        <Siren aria-hidden="true" className="size-4 shrink-0" />À guetter dans ta prochaine partie
      </p>
      <p className="mt-1 font-display text-lg font-bold tracking-tight">{SIGNAL[id].title}</p>
      <p className="mt-1 text-sm">
        Laissé passer {group.length} fois dans cette série. Après chaque coup adverse, demande-toi : <strong>« {SIGNAL[id].question} »</strong>
      </p>
    </div>
  );
}

function Explanation({ result: { position, outcome, playedSan } }: { result: AnswerResult }) {
  const { kind, opponentSan, winBefore, winAfter, bestSan, line, playedSan: gameSan, missed } = position;
  if (outcome === null) return <p>Le moteur n&apos;a pas pu vérifier {playedSan}. Cet essai ne compte pas. Le meilleur coup était {bestSan}.</p>;
  if (kind === "quiet") {
    return (
      <p>
        Après {opponentSan}, tes chances de gain ne bougent presque pas : {winAfter}&nbsp;%. {outcome === "false_alarm" ? "Il ne s'était pas trompé." : ""} Le meilleur coup était{" "}
        <span className="font-mono">{bestSan}</span>.
      </p>
    );
  }
  return (
    <>
      <p>
        Son coup {opponentSan} faisait passer tes chances de gain de {winBefore}&nbsp;% à <strong>{winAfter}&nbsp;%</strong>.
      </p>
      <p>
        {outcome === "seen" && playedSan && `${playedSan} laisse filer cet avantage. `}
        {outcome === "found" && playedSan !== bestSan ? `${playedSan} punit aussi. Le plus fort était` : "Le coup qui punit :"} <span className="font-mono font-semibold">{bestSan}</span>
        {line.length > 1 && (
          <>
            , avec l&apos;idée <span className="font-mono">{line.join(" ")}</span>
          </>
        )}
        .
      </p>
      <p className="text-foreground-muted">{missed ? `Dans ta partie, tu l'avais laissé passer en jouant ${gameSan}.` : `Dans ta partie, tu l'avais puni avec ${gameSan}.`}</p>
    </>
  );
}

/** Sans `report` : échauffement, la suite est d'aller jouer. */
function Summary({ results, report, onAgain, loading, failed }: { results: readonly AnswerResult[]; report: ReactNode; onAgain: () => void; loading: boolean; failed: boolean }) {
  const count = (...outcomes: AnswerOutcome[]) => results.filter(({ outcome }) => outcome !== null && outcomes.includes(outcome)).length;
  const mistakes = count("found", "seen", "missed");
  const quiet = count("calm", "false_alarm", "slow");
  return (
    <section aria-labelledby="bilan-titre" className="mx-auto max-w-[720px] space-y-5">
      <h2 id="bilan-titre" className="font-display text-xl font-bold tracking-tight">
        {report ? "Bilan de la série" : "Tu es échauffé, va jouer"}
      </h2>
      <dl className="grid grid-cols-2 gap-4 border-y border-border py-4">
        <div>
          <dt className="text-sm text-foreground-muted">Erreurs adverses punies</dt>
          <dd className="font-mono text-2xl font-medium">
            {count("found")} sur {mistakes}
          </dd>
          {count("seen") > 0 && <dd className="text-xs text-foreground-muted">et {count("seen")} vue{count("seen") > 1 ? "s" : ""} sans trouver le coup</dd>}
        </div>
        <div>
          <dt className="text-sm text-foreground-muted">Fausses alertes</dt>
          <dd className="font-mono text-2xl font-medium">
            {count("false_alarm")} sur {quiet}
          </dd>
          <dd className="text-xs text-foreground-muted">positions calmes</dd>
        </div>
      </dl>
      <SignalToWatch results={results} />
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {results.map(({ position, outcome }) => {
          const { short, icon: Icon, className } = OUTCOME[outcome ?? "unverified"];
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
        {!report && (
          <ButtonLink href="/jouer" variant="primary">
            Jouer contre un bot
          </ButtonLink>
        )}
        <Button variant={report ? "primary" : undefined} onClick={onAgain} disabled={loading}>
          {loading && <Loader2 aria-hidden="true" className="animate-spin" />}
          {report ? "Nouvelle série" : "Encore une série"}
        </Button>
        {report && <ReturnLink href="/entrainer">Réviser</ReturnLink>}
      </SeriesEnd>
      {report ? <div className="border-t border-border pt-6">{report}</div> : <p className="text-sm text-foreground-muted">Tu joues sur Chess.com ou Lichess ? Lance ta partie là-bas, elle sera importée ici.</p>}
    </section>
  );
}

interface SessionProps {
  positions: readonly OpportunityPosition[];
  /** Bilan cumulé, affiché avant et après la série ; `null` à l'échauffement. */
  report: ReactNode;
  onFinish: (results: readonly AnswerResult[]) => void;
  onAgain: () => void;
  loading: boolean;
  failed: boolean;
}

function Session({ positions, report, onFinish, onAgain, loading, failed }: SessionProps) {
  const session = useOpportunitySession(positions);
  const { phase, position, index, fen, results, correction } = session;
  const topRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Le temps est compté : sur mobile, l'échiquier et les réponses, puis le signal, doivent tenir ensemble à l'écran.
  const showBoard = () => {
    if (window.matchMedia("(max-width: 1023px)").matches) topRef.current?.scrollIntoView();
  };

  // Au clavier, « Suivant » est la seule action possible après la réponse.
  useEffect(() => {
    if (phase !== "feedback") return;
    nextRef.current?.focus({ preventScroll: true });
    showBoard();
  }, [phase]);

  if (phase === "summary") return <Summary results={results} report={report} onAgain={onAgain} loading={loading} failed={failed} />;

  const result = phase === "feedback" ? results[results.length - 1] : null;
  const verdict = result && OUTCOME[result.outcome ?? "unverified"];
  const moved = phase !== "start" && fen !== position.fenStart;
  const isLast = index + 1 === positions.length;
  const { opponentUci, bestUci, playerColor, signal } = position;
  const lastMove = moved ? lastMoveSquareStyles(opponentUci.slice(0, 2), opponentUci.slice(2, 4)) : {};
  const signalSquares: readonly string[] = result && signal && correction !== "replay" ? signal.squares : [];

  return (
    <div ref={topRef} className="grid scroll-mt-20 gap-6 lg:grid-cols-[minmax(0,592px)_minmax(300px,1fr)] lg:items-start">
      <section aria-label="Position" className="on-brand brand-panel board-stage mx-auto w-full max-w-[592px]">
        <PlayableChessboard
          options={{
            ...ESPORT_BOARD_OPTIONS,
            id: "opportunity-board",
            position: fen,
            boardOrientation: playerColor === "w" ? "white" : "black",
            animationDurationInMs: phase === "intro" || (result && correction === "replay") ? SETUP_MOVE_ANIMATION_MS : ESPORT_BOARD_OPTIONS.animationDurationInMs,
            allowDragging: phase === "moving",
            canDragPiece: ({ piece }) => phase === "moving" && piece.pieceType.startsWith(playerColor),
            onPieceDrop: session.onPieceDrop,
            squareRenderer: ({ square, children }) => (
              <div style={{ width: "100%", height: "100%", ...lastMove[square] }}>
                {children}
                {signalSquares.includes(square) && (
                  <span data-signal className={cx(correction === "signal" && "motion-safe:animate-pulse")}>
                    {/* Bleu : le rouge se perdrait sur les cases de l'échiquier. */}
                    <SquareCircle color={LICHESS_BRUSH.blue} />
                  </span>
                )}
              </div>
            ),
            arrows: result && correction === "move" ? [{ startSquare: bestUci.slice(0, 2), endSquare: bestUci.slice(2, 4), color: LICHESS_BRUSH.green }] : [],
          }}
        />
      </section>

      <div className="space-y-4">
        {phase === "start" ? (
          <>
            <h2 className="font-display text-xl font-bold tracking-tight">Ton adversaire vient de jouer. S&apos;est-il trompé ?</h2>
            <p className="text-sm text-foreground-muted">
              {positions.length} positions tirées de tes parties. Dans certaines, il a fait une grosse erreur : trouve le coup qui la punit. Dans les autres, il n&apos;y a rien : ne te laisse pas
              piéger. Tu as {ANSWER_SECONDS} secondes par position.
            </p>
            <p className="text-sm">À chaque correction, je te montre le signal qui devait te sauter aux yeux.</p>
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
              {(phase === "deciding" || phase === "moving") && <Countdown key={position.id} deadline={session.deadline} seconds={ANSWER_SECONDS} />}
            </div>

            <div aria-live="polite" className="space-y-3">
              {phase === "intro" && <p className="font-display text-xl font-bold tracking-tight">Ton adversaire joue…</p>}
              {phase === "deciding" && <p className="font-display text-xl font-bold tracking-tight">Il vient de jouer {position.opponentSan}. S&apos;est-il trompé ?</p>}
              {phase === "moving" && <p className="font-display text-xl font-bold tracking-tight">Joue le coup qui le punit.</p>}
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
                  {result.position.kind === "opportunity" && <SignalPanel position={result.position} />}
                  <div className="space-y-2 text-sm">
                    <Explanation result={result} />
                  </div>
                </>
              )}
            </div>

            {(phase === "intro" || phase === "deciding") && (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="primary" disabled={phase === "intro"} onClick={session.answerYes}>
                  Oui, je punis
                </Button>
                <Button disabled={phase === "intro"} onClick={session.answerNo}>
                  Non, rien
                </Button>
              </div>
            )}
            {result && (
              <div className="flex flex-wrap gap-2">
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
                {signal && (
                  <Button onClick={session.replay} disabled={correction === "replay"}>
                    <RotateCcw aria-hidden="true" />
                    Revoir son coup
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </div>
      {phase === "start" && report && <div className="max-w-[720px] border-t border-border pt-6 lg:col-span-2">{report}</div>}
    </div>
  );
}

/** « Y a-t-il quelque chose ? » (`/entrainer/occasions`). Sans `initialReport` : échauffement (`/jouer/echauffement`). */
export function OpportunityScreen({ initialPositions, initialReport }: { initialPositions: OpportunityPosition[]; initialReport?: OpportunityReport }) {
  // Copie : un rafraîchissement de la page ne doit pas changer la série en cours.
  const [series, setSeries] = useState({ id: 0, positions: initialPositions });
  const [loading, startLoading] = useTransition();
  const [failed, setFailed] = useState(false);
  const isWarmUp = initialReport === undefined;
  const [report, setReport] = useState<OpportunityReport | "loading" | "failed" | undefined>(initialReport);

  const { saved, keep, forget } = useSeriesSummary<AnswerResult>(isWarmUp ? "echauffement" : "occasions");

  // Les actions serveur partent l'une après l'autre : la dernière réponse est déjà enregistrée.
  function finish(results: readonly AnswerResult[]) {
    keep(results);
    if (isWarmUp) return;
    setReport("loading");
    loadOpportunityReport().then(setReport, () => setReport("failed"));
  }

  function again() {
    startLoading(async () => {
      try {
        const positions = await drawOpportunities(isWarmUp);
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
    report === undefined ? null : typeof report === "object" ? (
      <OpportunityReportPanel report={report} />
    ) : (
      <p role="status" className="text-sm text-foreground-muted">
        {report === "loading" ? "Mise à jour de ton bilan…" : "Ton bilan n'a pas pu être mis à jour. Tes réponses ne sont pas perdues : recharge la page."}
      </p>
    );
  if (saved === "loading") return null;
  if (saved) return <Summary results={saved} report={reportPanel} onAgain={again} loading={loading} failed={failed} />;
  return <Session key={series.id} positions={series.positions} report={reportPanel} onFinish={finish} onAgain={again} loading={loading} failed={failed} />;
}

