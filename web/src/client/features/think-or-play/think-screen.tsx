"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, CircleCheck, CircleX, Hourglass, Loader2, TimerOff, Zap, type LucideIcon } from "lucide-react";
import { readPosition } from "@/core/training/calm-position";
import { THINK_SECONDS, type ThinkChoice } from "@/core/training/think-or-play";
import { drawThinkPositions } from "@/server/actions/think-or-play";
import type { ThinkPosition } from "@/server/queries/think-or-play";
import { circledSquareStyles, ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, LICHESS_BRUSH } from "@/client/features/board/board-theme";
import { SETUP_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { displayOpeningName } from "@/client/features/openings/opening-display";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { inSeconds } from "@/client/features/quick-decision/format";
import { Countdown } from "@/client/features/training/countdown";
import { Button, ButtonLink } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { whatToSee } from "./think-text";
import { isCorrect, useThinkSession, type ThinkResult } from "./use-think-session";

const CHOICE: Record<ThinkChoice, { label: string; icon: LucideIcon }> = {
  play: { label: "Je joue", icon: Zap },
  think: { label: "Je réfléchis", icon: Hourglass },
};

function verdictOf(result: ThinkResult): { title: string; icon: LucideIcon; className: string } {
  if (result.answer === null) return { title: "Temps écoulé", icon: TimerOff, className: "text-warning" };
  if (isCorrect(result)) return { title: result.answer === "play" ? "Oui, position calme" : "Oui, ça mérite ton temps", icon: CircleCheck, className: "text-success" };
  return { title: result.position.choice === "play" ? "Non, position calme" : "Non, il fallait réfléchir", icon: CircleX, className: "text-danger" };
}

function Explanation({ position }: { position: ThinkPosition }) {
  const { choice, fen, opponentSan, bestSan, playedSan, thinkSeconds } = position;
  const spent = thinkSeconds === null ? "" : ` en ${inSeconds(Math.round(thinkSeconds))}`;
  if (choice === "play") {
    return (
      <>
        <p>Il n&apos;a rien pris, tu n&apos;es pas en échec, aucune pièce n&apos;est en prise. Neuf fois sur dix, plusieurs coups se valent alors : joue un coup simple, après avoir vérifié qu&apos;il ne laisse rien en prise.</p>
        <p className="text-foreground-muted">
          Dans ta partie, tu avais joué {playedSan}
          {spent}, et ce coup suffisait.
        </p>
      </>
    );
  }
  return (
    <>
      <ul className="list-disc space-y-1 pl-5">
        {whatToSee(readPosition(fen, opponentSan), opponentSan).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p>
        Le bon coup était <span className="font-mono font-semibold">{bestSan}</span>.
      </p>
      <p className="text-foreground-muted">
        Dans ta partie, tu avais joué {playedSan}
        {spent}, et ce coup t&apos;affaiblissait.
      </p>
    </>
  );
}

function Tally({ label, results }: { label: string; results: readonly ThinkResult[] }) {
  return (
    <div>
      <dt className="text-sm text-foreground-muted">{label}</dt>
      <dd className="font-mono text-2xl font-medium">
        {results.filter(isCorrect).length} sur {results.length}
      </dd>
    </div>
  );
}

function Summary({ results, onAgain, loading, failed }: { results: readonly ThinkResult[]; onAgain: () => void; loading: boolean; failed: boolean }) {
  const of = (choice: ThinkChoice) => results.filter(({ position }) => position.choice === choice);
  const late = results.filter(({ answer }) => answer === null).length;
  return (
    <section aria-labelledby="bilan-titre" className="mx-auto max-w-[720px] space-y-5">
      <h2 id="bilan-titre" className="font-display text-xl font-bold tracking-tight">
        Bilan de la série
      </h2>
      <dl className="grid grid-cols-2 gap-4 border-y border-border py-4">
        <Tally label="Positions calmes reconnues" results={of("play")} />
        <Tally label="Positions tendues reconnues" results={of("think")} />
      </dl>
      {late > 0 && <p className="text-sm text-foreground-muted">{late} fois, le temps a manqué.</p>}
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {results.map((result) => {
          const { position } = result;
          const { icon: Icon, className } = verdictOf(result);
          return (
            <li key={position.id}>
              <Link href={`/analyse/${position.gameId}?reviewPly=${position.ply}`} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted">
                <span className={cx("inline-flex w-24 shrink-0 items-center gap-1.5 font-medium", className)}>
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {result.answer === null ? "Trop tard" : isCorrect(result) ? "Juste" : "Raté"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{position.openingName ? displayOpeningName(position.openingName) : displayOpponentName(position.opponentName)}</span>
                  <span className="block text-xs text-foreground-muted">
                    Coup {Math.ceil(position.ply / 2)} · {position.choice === "play" ? "calme" : "tendue"}
                    {position.thinkSeconds !== null && ` · ${inSeconds(Math.round(position.thinkSeconds))} en partie`}
                  </span>
                </span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
              </Link>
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
        <ButtonLink href="/entrainer">Retour à Réviser</ButtonLink>
      </div>
    </section>
  );
}

function Session({ positions, onAgain, loading, failed }: { positions: readonly ThinkPosition[]; onAgain: () => void; loading: boolean; failed: boolean }) {
  const session = useThinkSession(positions);
  const { phase, position, index, fen, results } = session;
  const topRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Au clavier, « Suivant » est la seule action possible après la réponse.
  useEffect(() => {
    if (phase === "feedback") nextRef.current?.focus({ preventScroll: true });
  }, [phase]);

  if (phase === "summary") return <Summary results={results} onAgain={onAgain} loading={loading} failed={failed} />;

  const result = phase === "feedback" ? results[results.length - 1] : null;
  const verdict = result && verdictOf(result);
  const { opponentUci, bestUci, opponentSan, playerColor, choice } = position;
  // Le temps est compté : sur mobile, l'échiquier doit être entier à l'écran.
  const showBoard = () => {
    if (window.matchMedia("(max-width: 1023px)").matches) topRef.current?.scrollIntoView();
  };
  const reading = result && choice === "think" ? readPosition(position.fen, opponentSan) : null;

  return (
    <div ref={topRef} className="grid scroll-mt-20 gap-6 lg:grid-cols-[minmax(0,592px)_minmax(300px,1fr)] lg:items-start">
      <section aria-label="Position" className="on-brand brand-panel board-stage mx-auto w-full max-w-[592px]">
        <PlayableChessboard
          options={{
            ...ESPORT_BOARD_OPTIONS,
            id: "think-or-play-board",
            position: fen,
            boardOrientation: playerColor === "w" ? "white" : "black",
            animationDurationInMs: phase === "looking" ? SETUP_MOVE_ANIMATION_MS : ESPORT_BOARD_OPTIONS.animationDurationInMs,
            allowDragging: false,
            canDragPiece: () => false,
            onPieceDrop: () => false,
            squareStyles: {
              ...(phase !== "start" && fen !== position.fenStart ? lastMoveSquareStyles(opponentUci.slice(0, 2), opponentUci.slice(2, 4)) : {}),
              ...(reading ? circledSquareStyles([...reading.mine, ...reading.theirs].map(({ square }) => square), LICHESS_BRUSH.red) : {}),
            },
            arrows: reading ? [{ startSquare: bestUci.slice(0, 2), endSquare: bestUci.slice(2, 4), color: LICHESS_BRUSH.green }] : [],
          }}
        />
      </section>

      <div className="space-y-4">
        {phase === "start" ? (
          <>
            <h2 className="font-display text-xl font-bold tracking-tight">Cette position mérite-t-elle ton temps ?</h2>
            <p className="text-sm text-foreground-muted">
              {positions.length} positions de tes parties, {THINK_SECONDS} secondes chacune. Ne cherche pas le coup : pose-toi seulement ces trois questions.
            </p>
            <ol className="list-decimal space-y-1 pl-5 text-sm">
              <li>Vient-il de prendre quelque chose ?</li>
              <li>Suis-je en échec ?</li>
              <li>Une pièce est-elle en prise, à lui ou à moi ?</li>
            </ol>
            <p className="text-sm">Trois fois non : « Je joue ». Sinon : « Je réfléchis ».</p>
            <Button
              variant="primary"
              data-primary-action
              onClick={() => {
                showBoard();
                session.begin();
              }}
            >
              Commencer
            </Button>
          </>
        ) : (
          <>
            <div className="flex min-h-8 items-center justify-between gap-3">
              <p className="text-sm text-foreground-muted">
                Position {index + 1} sur {positions.length} · tu as les {playerColor === "w" ? "Blancs" : "Noirs"}
              </p>
              {phase === "deciding" && <Countdown key={position.id} deadline={session.deadline} seconds={THINK_SECONDS} alertAt={2} />}
            </div>
            <div aria-live="polite" className="space-y-3">
              {phase === "looking" && <p className="font-display text-xl font-bold tracking-tight">Regarde la position…</p>}
              {phase === "deciding" && <p className="font-display text-xl font-bold tracking-tight">{opponentSan}. Tu réfléchis ou tu joues ?</p>}
              {result && verdict && (
                <>
                  <p className={cx("flex items-center gap-2 font-display text-xl font-bold tracking-tight", verdict.className)}>
                    <verdict.icon aria-hidden="true" className="size-6 shrink-0" />
                    {verdict.title}
                  </p>
                  <div className="space-y-2 text-sm">
                    <Explanation position={position} />
                  </div>
                </>
              )}
            </div>
            {!result && (
              <div className="grid grid-cols-2 gap-3">
                {(["play", "think"] as const).map((one) => {
                  const { label, icon: Icon } = CHOICE[one];
                  return (
                    <Button key={one} disabled={phase !== "deciding"} onClick={() => session.answer(one)} className="min-h-14">
                      <Icon aria-hidden="true" />
                      {label}
                    </Button>
                  );
                })}
              </div>
            )}
            {result && (
              <Button
                ref={nextRef}
                variant="primary"
                onClick={() => {
                  if (index + 1 < positions.length) showBoard();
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

/** « Réfléchir ou jouer ? » (`/entrainer/reflechir`). */
export function ThinkScreen({ initialPositions }: { initialPositions: ThinkPosition[] }) {
  // Copie : un rafraîchissement de la page ne doit pas changer la série en cours.
  const [series, setSeries] = useState({ id: 0, positions: initialPositions });
  const [loading, startLoading] = useTransition();
  const [failed, setFailed] = useState(false);

  function again() {
    startLoading(async () => {
      try {
        const positions = await drawThinkPositions();
        setFailed(positions.length === 0);
        if (positions.length > 0) setSeries(({ id }) => ({ id: id + 1, positions }));
      } catch {
        setFailed(true);
      }
    });
  }
  return <Session key={series.id} positions={series.positions} onAgain={again} loading={loading} failed={failed} />;
}
