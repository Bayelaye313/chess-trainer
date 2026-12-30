"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Loader2, Minus } from "lucide-react";
import type { DebriefPosition } from "@/server/queries/debrief";
import { ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, LICHESS_BRUSH } from "@/client/features/board/board-theme";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { StartButton } from "@/client/features/training/start-button";
import { useSeriesSummary } from "@/client/features/training/use-series-summary";
import { AppLink } from "@/components/ui/app-link";
import { ReturnLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { DEBRIEF_OUTCOME } from "./outcome";
import { useDebriefSession, type DebriefResult, type DebriefTry } from "./use-debrief-session";

const UNVERIFIED = { title: "Coup non vérifié", short: "Non compté", icon: Minus, className: "text-foreground-muted" };
const verdictOf = ({ outcome }: DebriefResult) => (outcome ? DEBRIEF_OUTCOME[outcome] : UNVERIFIED);

const San = ({ children }: { children: string }) => <span className="font-mono font-semibold">{children}</span>;
const percent = (value: number) => `${Math.round(value)}\u00a0%`;

/** Ce que coûte un essai raté, et pourquoi. */
function TryLine({ attempt: { uci, san, before, after, replySan }, position }: { attempt: DebriefTry; position: DebriefPosition }) {
  return (
    <p>
      <San>{san}</San>
      {uci === position.uci && ", le coup de ta partie,"} fait passer tes chances de gain de {percent(before)} à <strong>{percent(after)}</strong>
      {replySan && (
        <>
          , à cause de <San>{replySan}</San>
        </>
      )}
      .
    </p>
  );
}

function Explanation({ result: { position, outcome, failed, otherSan } }: { result: DebriefResult }) {
  const { san, uci, before, after, replySan, bestSan, line } = position;
  const isFound = outcome === "found" || outcome === "second";
  return (
    <>
      {outcome === null && <p>Le moteur n&apos;a pas répondu. Cet essai ne compte pas.</p>}
      {!isFound && failed.map((attempt, index) => <TryLine key={index} attempt={attempt} position={position} />)}
      {!failed.some((attempt) => attempt.uci === uci) && (
        <p>
          Dans ta partie, tu avais joué <San>{san}</San> : de {percent(before)} à <strong>{percent(after)}</strong> de chances de gain
          {replySan && (
            <>
              , à cause de <San>{replySan}</San>
            </>
          )}
          .
        </p>
      )}
      <p>
        {isFound ? otherSan ? <><San>{otherSan}</San> est bon aussi. Le moteur préférait </> : "C'était bien " : "Il fallait jouer "}
        <San>{bestSan}</San>.{line.length > 1 && <span className="text-foreground-muted"> La suite : {line.slice(1).join(" ")}.</span>}
      </p>
    </>
  );
}

function Summary({ results, isRecall }: { results: readonly DebriefResult[]; isRecall: boolean }) {
  const counted = results.filter(({ outcome }) => outcome !== null);
  const count = (outcome: DebriefResult["outcome"]) => counted.filter((result) => result.outcome === outcome).length;
  return (
    <section aria-labelledby="bilan-titre" className="mx-auto max-w-[720px] space-y-5">
      <h2 id="bilan-titre" className="font-display text-xl font-bold tracking-tight">
        {isRecall ? "Bilan des rappels" : "Bilan du débrief"}
      </h2>
      <dl className="grid grid-cols-2 gap-4 border-y border-border py-4">
        {[
          { label: "Retrouvés", detail: "du premier coup", value: count("found") },
          { label: "Au second essai", detail: "après une erreur", value: count("second") },
        ].map(({ label, detail, value }) => (
          <div key={label}>
            <dt className="text-sm text-foreground-muted">{label}</dt>
            <dd className="font-mono text-2xl font-medium">
              {value} sur {counted.length}
            </dd>
            <dd className="text-xs text-foreground-muted">{detail}</dd>
          </div>
        ))}
      </dl>
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {results.map((result) => {
          const { position } = result;
          const { short, icon: Icon, className } = verdictOf(result);
          return (
            <li key={position.id}>
              <AppLink href={`/analyse/${position.gameId}?reviewPly=${position.ply}`} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted">
                <span className={cx("inline-flex w-28 shrink-0 items-center gap-1.5 font-medium", className)}>
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {short}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{displayOpponentName(position.opponentName)}</span>
                  <span className="block text-xs text-foreground-muted">
                    Coup {Math.ceil(position.ply / 2)} : <span className="font-mono">{position.bestSan}</span> plutôt que <span className="font-mono">{position.san}</span>
                  </span>
                </span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
              </AppLink>
            </li>
          );
        })}
      </ul>
      {counted.some(({ outcome }) => outcome !== "found") && <p className="text-sm text-foreground-muted">Ce que tu n&apos;as pas trouvé du premier coup reviendra dans quelques jours, ici ou dans ta séance du jour.</p>}
      <ReturnLink href="/">Aujourd&apos;hui</ReturnLink>
    </section>
  );
}

const arrow = (uci: string, color: string) => ({ startSquare: uci.slice(0, 2), endSquare: uci.slice(2, 4), color });

function Session({ positions, isRecall, onFinish }: { positions: readonly DebriefPosition[]; isRecall: boolean; onFinish: (results: readonly DebriefResult[]) => void }) {
  const session = useDebriefSession(positions);
  const { phase, position, index, fen, failed, results } = session;
  const topRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Au clavier, « Suivant » est la seule action possible après l'essai.
  useEffect(() => {
    if (phase === "feedback") nextRef.current?.focus({ preventScroll: true });
  }, [phase]);

  if (phase === "summary") return <Summary results={results} isRecall={isRecall} />;

  const result = phase === "feedback" ? results[results.length - 1] : null;
  const verdict = result && verdictOf(result);
  const isFound = result?.outcome === "found" || result?.outcome === "second";
  const { playerColor, previousUci, uci, bestUci, ply, opponentName } = position;
  const isLast = index + 1 === positions.length;
  const lastTry = failed.at(-1);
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
            id: "debrief-board",
            position: fen,
            boardOrientation: playerColor === "w" ? "white" : "black",
            animationDurationInMs: phase === "intro" ? SETUP_MOVE_ANIMATION_MS : ESPORT_BOARD_OPTIONS.animationDurationInMs,
            allowDragging: phase === "playing",
            canDragPiece: ({ piece }) => phase === "playing" && piece.pieceType.startsWith(playerColor),
            onPieceDrop: session.onPieceDrop,
            squareStyles: fen === position.fen && phase !== "start" && previousUci ? lastMoveSquareStyles(previousUci.slice(0, 2), previousUci.slice(2, 4)) : {},
            arrows: result
              ? isFound ? [] : [arrow(uci, LICHESS_BRUSH.red), arrow(bestUci, LICHESS_BRUSH.green)]
              : phase === "playing" && lastTry ? [arrow(lastTry.uci, LICHESS_BRUSH.red)] : [],
          }}
        />
      </section>

      <div className="space-y-4">
        {phase === "start" ? (
          <>
            <h2 className="font-display text-xl font-bold tracking-tight">{isRecall ? "T'en souviens-tu ?" : "Trouve mieux que dans ta partie"}</h2>
            <p className="text-sm text-foreground-muted">
              {positions.length === 1 ? "Une position" : `${positions.length} positions`} {isRecall ? `que tu n'avais pas ${positions.length === 1 ? "trouvée" : "trouvées"} du premier coup au débrief.` : "de ta dernière session. À chaque fois, tu t'étais trompé à ce moment-là."} Cherche un meilleur coup : tu as deux essais, et tout ton temps.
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
            <p className="flex min-h-8 items-center text-sm text-foreground-muted">
              Moment {index + 1} sur {positions.length} · {displayOpponentName(opponentName)}, coup {Math.ceil(ply / 2)} · tu as les {playerColor === "w" ? "Blancs" : "Noirs"}
            </p>
            <div aria-live="polite" className="space-y-3">
              {(phase === "intro" || (phase === "playing" && !lastTry)) && <p className="font-display text-xl font-bold tracking-tight">Que joues-tu ici ?</p>}
              {phase === "playing" && lastTry && (
                <>
                  <p className="font-display text-xl font-bold tracking-tight">Pas celui-là. Encore un essai.</p>
                  <div className="text-sm">
                    <TryLine attempt={lastTry} position={position} />
                  </div>
                </>
              )}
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
            {phase === "playing" && <Button onClick={session.reveal}>Voir la solution</Button>}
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

/** Le débrief de la dernière session (`/debrief`), ou ses positions ratées quelques jours après (`/debrief/rappels`). */
export function DebriefScreen({ initialPositions, isRecall = false, empty }: { initialPositions: DebriefPosition[]; isRecall?: boolean; empty: ReactNode }) {
  // Copie : un rafraîchissement de la page ne doit pas changer la série en cours.
  const [positions] = useState(initialPositions);
  const { saved, keep } = useSeriesSummary<DebriefResult>(isRecall ? "debrief-rappels" : "debrief");
  if (saved === "loading") return null;
  if (saved) return <Summary results={saved} isRecall={isRecall} />;
  if (positions.length === 0) return empty;
  return <Session positions={positions} isRecall={isRecall} onFinish={keep} />;
}
