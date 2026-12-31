"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeftRight, ArrowRight, CircleCheck, CircleX, Loader2, Minus, Shield, type LucideIcon } from "lucide-react";
import type { TradeChoice, TradeOutcome } from "@/core/training/trade-choice";
import { drawTrades } from "@/server/actions/trade-choice";
import type { TradePosition } from "@/server/queries/trade-choice";
import { ESPORT_BOARD_OPTIONS, lastMoveSquareStyles, LICHESS_BRUSH } from "@/client/features/board/board-theme";
import { PlayableChessboard } from "@/client/features/board/playable-chessboard";
import { SeriesEnd } from "@/client/features/day-session/series-end";
import { displayOpeningName } from "@/client/features/openings/opening-display";
import { displayOpponentName } from "@/client/features/play/bot-display";
import { StartButton } from "@/client/features/training/start-button";
import { useSeriesSummary } from "@/client/features/training/use-series-summary";
import { AppLink } from "@/components/ui/app-link";
import { ReturnLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { useTradeSession, type TradeResult } from "./use-trade-session";

const OUTCOME: Record<TradeOutcome | "unverified", { short: string; icon: LucideIcon; className: string }> = {
  right: { short: "Juste", icon: CircleCheck, className: "text-success" },
  half: { short: "À moitié", icon: Minus, className: "text-warning" },
  wrong: { short: "Raté", icon: CircleX, className: "text-danger" },
  unverified: { short: "Non compté", icon: Minus, className: "text-foreground-muted" },
};
const CHOICE: Record<TradeChoice, string> = { trade: "Échanger", keep: "Garder" };
const other = (choice: TradeChoice): TradeChoice => (choice === "trade" ? "keep" : "trade");

function titleOf({ outcome, position: { right } }: TradeResult): string {
  if (outcome === null) return "Coup non vérifié";
  if (outcome === "half") return "Bon choix, mais pas ce coup";
  if (outcome === "right") return right === "trade" ? "Oui, il fallait échanger" : "Oui, il fallait garder";
  return right === "trade" ? "Non, il fallait échanger" : "Non, il fallait garder";
}

const San = ({ children }: { children: string }) => <span className="font-mono font-semibold">{children}</span>;
/** Un pion vaut 1, une dame 9. */
const materialText = (points: number) => (points === 1 ? "un pion" : `${points} points de matériel`);

function Reason({ position: { reason, right } }: { position: TradePosition }) {
  if (!reason) return null;
  if (reason.kind === "loses") {
    return (
      <p>
        {right === "trade" ? "Sans l'échange, même après le meilleur coup" : "Après l'échange"} <San>{reason.san}</San>, la suite commence par <San>{reason.replySan}</San> et {reason.isMate ? "mène au mat" : `coûte ${materialText(reason.material)}`}.
      </p>
    );
  }
  if (reason.kind === "their_trade") {
    return (
      <p>
        Si tu n&apos;échanges pas, c&apos;est l&apos;autre camp qui le fait, avec <San>{reason.san}</San>, et à son avantage.
      </p>
    );
  }
  if (reason.kind === "recapture") {
    return (
      <p>
        L&apos;échange améliore la pièce qui reprend : après <San>{reason.san}</San>, elle contrôle {reason.after} cases au lieu de {reason.before}.
      </p>
    );
  }
  if (reason.kind === "material") {
    return (
      <p>
        {reason.lead > 0 ? "Avantage" : "Retard"} de {materialText(Math.abs(reason.lead))}. Moins il reste de pièces, plus il pèse{reason.lead > 0 ? " : échanger aide celui qui a plus." : " : garde des pièces pour compliquer."}
      </p>
    );
  }
  return (
    <p>
      {right === "trade" ? "L'échange se débarrasse d'une pièce plus active" : "L'échange donnerait une pièce plus active"} : {Math.max(reason.own, reason.other)} cases contrôlées contre {Math.min(reason.own, reason.other)}.
    </p>
  );
}

function Explanation({ result: { position, outcome, shownSan } }: { result: TradeResult }) {
  const { right, options, playedSan, isOwn } = position;
  return (
    <>
      {outcome === null && <p>Le moteur n&apos;a pas pu vérifier {shownSan}. Cet essai ne compte pas.</p>}
      {outcome === "half" && shownSan && (
        <p>
          <San>{shownSan}</San> ne convenait pas. Le bon coup était <San>{options[right].line[0]}</San>.
        </p>
      )}
      <dl className="divide-y divide-border rounded-lg border border-border bg-surface">
        {[right, other(right)].map((choice) => (
          <div key={choice} className="px-4 py-2.5">
            <dt className="flex items-baseline justify-between gap-3 font-medium">
              {CHOICE[choice]}
              <span className={cx("font-mono", choice === right ? "text-success" : "text-danger")}>{Math.round(options[choice].chances)}&nbsp;%</span>
            </dt>
            <dd className="font-mono text-xs text-foreground-muted">{options[choice].line.slice(0, 5).join(" ")}</dd>
          </div>
        ))}
      </dl>
      <Reason position={position} />
      <p className="text-foreground-muted">
        Dans la partie, {isOwn ? "tu as" : "ton adversaire a"} joué <span className="font-mono">{playedSan}</span>.
      </p>
    </>
  );
}

function Summary({ results, onAgain, loading, failed }: { results: readonly TradeResult[]; onAgain: () => void; loading: boolean; failed: boolean }) {
  const counted = results.filter(({ outcome }) => outcome !== null);
  const groups = (["trade", "keep"] as const).map((choice) => ({ choice, of: counted.filter(({ position }) => position.right === choice) })).filter(({ of }) => of.length > 0);
  return (
    <section aria-labelledby="bilan-titre" className="mx-auto max-w-[720px] space-y-5">
      <h2 id="bilan-titre" className="font-display text-xl font-bold tracking-tight">
        Bilan de la série
      </h2>
      {groups.length > 0 && (
        <dl className="grid grid-cols-2 gap-4 border-y border-border py-4">
          {groups.map(({ choice, of }) => (
            <div key={choice}>
              <dt className="text-sm text-foreground-muted">Quand il fallait {choice === "trade" ? "échanger" : "garder"}</dt>
              <dd className="font-mono text-2xl font-medium">
                {of.filter(({ outcome }) => outcome !== "wrong").length} sur {of.length}
              </dd>
              <dd className="text-xs text-foreground-muted">bons choix</dd>
            </div>
          ))}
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
                    Coup {Math.ceil(position.ply / 2)} · {position.right === "trade" ? "échanger" : "garder"}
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

function Session({ positions, onFinish, onAgain, loading, failed }: { positions: readonly TradePosition[]; onFinish: (results: readonly TradeResult[]) => void; onAgain: () => void; loading: boolean; failed: boolean }) {
  const session = useTradeSession(positions);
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
  const { color, right, options, trades, previousUci } = position;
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
            id: "trade-choice-board",
            position: fen,
            boardOrientation: color === "w" ? "white" : "black",
            allowDragging: phase === "playing",
            canDragPiece: ({ piece }) => phase === "playing" && piece.pieceType.startsWith(color),
            onPieceDrop: session.onPieceDrop,
            squareStyles: phase !== "start" && previousUci && fen === position.fen ? lastMoveSquareStyles(previousUci.slice(0, 2), previousUci.slice(2, 4)) : {},
            arrows:
              phase === "choosing"
                ? trades.map((uci) => arrow(uci, LICHESS_BRUSH.blue))
                : result
                  ? [arrow(options[other(right)].uci, LICHESS_BRUSH.red), arrow(options[right].uci, LICHESS_BRUSH.green)]
                  : [],
          }}
        />
      </section>

      <div className="space-y-4">
        {phase === "start" ? (
          <>
            <h2 className="font-display text-xl font-bold tracking-tight">Ne prends pas par réflexe</h2>
            <p className="text-sm text-foreground-muted">
              {positions.length > 1 ? `${positions.length} positions de tes parties` : "Une position de tes parties"}, de ton côté ou de celui de ton adversaire. Une pièce peut être échangée contre une autre de même valeur, et le choix compte vraiment.
            </p>
            <p className="text-sm">Avant de choisir, demande-toi : quelle pièce est la meilleure des deux ? Qui a le plus de matériel ? Qui profite de la reprise ?</p>
            <StartButton
              onStart={() => {
                showBoard();
                session.begin();
              }}
            />
          </>
        ) : (
          <>
            <p className="text-sm text-foreground-muted">
              Position {index + 1} sur {positions.length} · tu joues les {color === "w" ? "Blancs" : "Noirs"}
            </p>
            <div aria-live="polite" className="space-y-3">
              {phase === "choosing" && (
                <>
                  <p className="font-display text-xl font-bold tracking-tight">Échanger ou garder ?</p>
                  <p className="text-sm text-foreground-muted">{trades.length > 1 ? "Les échanges possibles sont fléchés" : "L'échange possible est fléché"} en bleu.</p>
                </>
              )}
              {phase === "playing" && (
                <>
                  <p className="font-display text-xl font-bold tracking-tight">Montre ton coup</p>
                  <p className="text-sm text-foreground-muted">{right === "trade" ? "Fais l'échange qui convient." : "Bon choix. Que joues-tu à la place ?"}</p>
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
                    {titleOf(result)}
                  </p>
                  <div className="space-y-2 text-sm">
                    <Explanation result={result} />
                  </div>
                </>
              )}
            </div>
            {phase === "choosing" && (
              <div className="grid grid-cols-2 gap-3">
                <Button onClick={() => session.choose("trade")} className="min-h-14">
                  <ArrowLeftRight aria-hidden="true" />
                  J&apos;échange
                </Button>
                <Button onClick={() => session.choose("keep")} className="min-h-14">
                  <Shield aria-hidden="true" />
                  Je garde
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

/** « Échanger ou garder ? » (`/entrainer/echanger`). */
export function TradeChoiceScreen({ initialPositions }: { initialPositions: TradePosition[] }) {
  // Copie : un rafraîchissement de la page ne doit pas changer la série en cours.
  const [series, setSeries] = useState({ id: 0, positions: initialPositions });
  const [loading, startLoading] = useTransition();
  const [failed, setFailed] = useState(false);
  const { saved, keep, forget } = useSeriesSummary<TradeResult>("echanger");

  function again() {
    startLoading(async () => {
      try {
        const positions = await drawTrades();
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
