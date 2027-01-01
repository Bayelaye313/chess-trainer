"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowRight, CircleCheck, CircleX, Loader2, Minus, type LucideIcon } from "lucide-react";
import { drawThreats } from "@/server/actions/find-threat";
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
import { useThreatSession, type ThreatAnswerResult } from "./use-threat-session";

type Series = Awaited<ReturnType<typeof drawThreats>>;

interface Verdict {
  title: string;
  short: string;
  icon: LucideIcon;
  className: string;
}

function verdictOf({ isThreat, found, parried, isUnverified }: ThreatAnswerResult): Verdict {
  if (isUnverified) return { title: "Coup non vérifié", short: "Non compté", icon: Minus, className: "text-foreground-muted" };
  if (!isThreat) return found ? { title: "Bien vu, il ne menaçait rien", short: "Bien vu", icon: CircleCheck, className: "text-success" } : { title: "Fausse alerte", short: "Fausse alerte", icon: CircleX, className: "text-danger" };
  if (found && parried) return { title: "Menace vue, et bien parée", short: "Vue et parée", icon: CircleCheck, className: "text-success" };
  if (found) return { title: "Menace vue, mais pas parée", short: "Vue, pas parée", icon: CircleX, className: "text-warning" };
  if (parried) return { title: "Bon coup, mais menace manquée", short: "Parée sans voir", icon: CircleCheck, className: "text-warning" };
  return { title: "Menace manquée", short: "Manquée", icon: CircleX, className: "text-danger" };
}

const San = ({ children }: { children: string }) => <span className="font-mono font-semibold">{children}</span>;
const percent = (value: number) => `${Math.round(value)}\u00a0%`;

function Explanation({ result: { position, threat, parried, parade, isUnverified } }: { result: ThreatAnswerResult }) {
  // Le coup de la partie, que le moteur vient de juger bon : ne pas dire le contraire deux lignes plus bas.
  const isSameMove = parried === true && parade?.san === position.playedSan;
  return (
    <>
      {isUnverified && <p>Le moteur n&apos;a pas répondu. Cet essai ne compte pas.</p>}
      {threat ? (
        <p>
          <San>{position.quietSan}</San> menaçait <strong>{threat.text}</strong>.
        </p>
      ) : (
        <p>
          <San>{position.quietSan}</San> ne menaçait ni mat ni matériel. Tu pouvais suivre ton propre plan.
        </p>
      )}
      {parade && (
        <p>
          {parried ? (
            <>
              <San>{parade.san}</San> tient : tes chances de gain restent à {percent(parade.after)}.
            </>
          ) : (
            <>
              <San>{parade.san}</San> fait passer tes chances de gain de {percent(parade.before)} à <strong>{percent(parade.after)}</strong>
              {parade.replySan && (
                <>
                  , à cause de <San>{parade.replySan}</San>
                </>
              )}
              . {parade.why}
              {parade.bestSan && (
                <>
                  {" "}
                  Il fallait jouer <San>{parade.bestSan}</San>.
                </>
              )}
            </>
          )}
        </p>
      )}
      <p className="text-foreground-muted">
        Dans ta partie, tu avais joué <span className="font-mono">{position.playedSan}</span>
        {position.missed && !isSameMove ? " : c'était une faute" : ""}.
      </p>
    </>
  );
}

interface AgainProps {
  onAgain: () => void;
  loading: boolean;
  failed: boolean;
}

function Summary({ results, onAgain, loading, failed }: { results: readonly ThreatAnswerResult[] } & AgainProps) {
  const counted = results.filter(({ isUnverified }) => !isUnverified);
  const threats = counted.filter(({ isThreat }) => isThreat);
  const calm = counted.filter(({ isThreat }) => !isThreat);
  const missed = threats.filter(({ found }) => !found).length;
  return (
    <section aria-labelledby="bilan-titre" className="mx-auto max-w-[720px] space-y-5">
      <h2 id="bilan-titre" className="font-display text-xl font-bold tracking-tight">
        Bilan de la série
      </h2>
      {results.length === 0 && <p className="text-sm">Le moteur n&apos;a pu confirmer aucune position. Relance une série.</p>}
      {counted.length > 0 && (
        <dl className="grid grid-cols-3 gap-4 border-y border-border py-4">
          {[
            { label: "Menaces vues", value: threats.length - missed, total: threats.length },
            { label: "Bien parées", value: threats.filter(({ parried }) => parried).length, total: threats.length },
            { label: "Sans menace, reconnus", value: calm.filter(({ found }) => found).length, total: calm.length },
          ].map(({ label, value, total }) => (
            <div key={label} className="flex flex-col justify-between">
              <dt className="text-sm text-foreground-muted">{label}</dt>
              <dd className="font-mono text-2xl font-medium">
                {value} sur {total}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {missed > 0 && <p className="text-sm">En partie, après chaque coup adverse, demande-toi : s&apos;il rejouait tout de suite, que ferait-il ?</p>}
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {results.map((result) => {
          const { position, threat } = result;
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
                    Après <span className="font-mono">{position.quietSan}</span> : {threat ? <span className="font-mono">{threat.san}</span> : "rien"}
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
    </section>
  );
}

const arrow = (uci: string, color: string) => ({ startSquare: uci.slice(0, 2), endSquare: uci.slice(2, 4), color });

function Session({ series, onFinish, ...again }: { series: Series; onFinish: (results: readonly ThreatAnswerResult[]) => void } & AgainProps) {
  const session = useThreatSession(series);
  const { phase, current, index, fen, guess, results } = session;
  const { positions } = series;
  const topRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Au clavier, « Suivant » est la seule action possible après l'essai.
  useEffect(() => {
    if (phase === "feedback") nextRef.current?.focus({ preventScroll: true });
    // Les dernières positions peuvent être écartées par le moteur : la fin se constate, elle ne se prévoit pas.
    if (phase === "summary" && results.length > 0) onFinish(results);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seulement au changement de phase
  }, [phase]);

  if (phase === "summary") return <Summary results={results} {...again} />;

  const result = phase === "feedback" ? results[results.length - 1] : null;
  const verdict = result && verdictOf(result);
  const position = current?.position ?? positions[0];
  const threat = current?.threat ?? null;
  const { playerColor, quietUci, quietSan } = position;
  const opponentColor = playerColor === "w" ? "b" : "w";
  const isPlaying = phase === "finding" || phase === "answering";
  const mover = phase === "finding" ? opponentColor : playerColor;
  const threatArrow = threat && (phase === "answering" || result) ? [arrow(threat.uci, LICHESS_BRUSH.red)] : [];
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
            id: "find-threat-board",
            position: fen,
            boardOrientation: playerColor === "w" ? "white" : "black",
            animationDurationInMs: phase === "intro" ? SETUP_MOVE_ANIMATION_MS : ESPORT_BOARD_OPTIONS.animationDurationInMs,
            allowDragging: isPlaying,
            canDragPiece: ({ piece }) => isPlaying && piece.pieceType.startsWith(mover),
            onPieceDrop: session.onPieceDrop,
            squareStyles: isPlaying || phase === "intro" || result ? lastMoveSquareStyles(quietUci.slice(0, 2), quietUci.slice(2, 4)) : {},
            arrows: [...(result?.parried ? [] : threatArrow), ...(result?.parried === false && result.parade?.bestUci ? [arrow(result.parade.bestUci, LICHESS_BRUSH.green)] : [])],
          }}
        />
      </section>

      <div className="space-y-4">
        {phase === "start" ? (
          <>
            <h2 className="font-display text-xl font-bold tracking-tight">Lis dans son jeu</h2>
            <p className="text-sm text-foreground-muted">
              {positions.length === 1 ? "Une position" : `${positions.length} positions`} de tes parties. Ton adversaire vient de jouer un coup calme, sans prise ni échec. Joue pour lui le coup qu&apos;il menace, puis trouve ta réponse. Parfois, il ne menace rien. Tu as tout ton temps.
            </p>
            <p className="text-sm">La bonne question : s&apos;il rejouait tout de suite, que ferait-il ?</p>
            <StartButton
              onStart={() => {
                showBoard();
                session.begin();
              }}
            />
          </>
        ) : phase === "preparing" ? (
          <p role="status" className="flex items-center gap-2 text-sm text-foreground-muted">
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            Je vérifie la position suivante…
          </p>
        ) : (
          <>
            <p className="flex min-h-8 items-center text-sm text-foreground-muted">
              Position {index + 1} sur {positions.length} · tu as les {playerColor === "w" ? "Blancs" : "Noirs"}
            </p>
            <div aria-live="polite" className="space-y-3">
              {(phase === "intro" || phase === "finding") && (
                <>
                  <p className="font-display text-xl font-bold tracking-tight">
                    Il joue <San>{quietSan}</San>. Que menace-t-il ?
                  </p>
                  <p className="text-sm text-foreground-muted">Joue à sa place, avec les {opponentColor === "w" ? "Blancs" : "Noirs"}, le coup qu&apos;il ferait s&apos;il pouvait rejouer.</p>
                </>
              )}
              {phase === "answering" && threat && (
                <>
                  <p className="font-display text-xl font-bold tracking-tight">{guess?.found ? "Oui. Et maintenant, que réponds-tu ?" : "Pas tout à fait. Que réponds-tu ?"}</p>
                  <p className="text-sm">
                    <San>{quietSan}</San> menace <strong>{threat.text}</strong>. À toi de jouer, avec les {playerColor === "w" ? "Blancs" : "Noirs"}.
                  </p>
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
            {phase === "finding" && <Button onClick={session.sayNothing}>Rien de concret</Button>}
            {result && (
              <Button
                ref={nextRef}
                variant="primary"
                onClick={() => {
                  showBoard();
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

/** « Que menace-t-il ? » (`/entrainer/que-menace-t-il`). */
export function FindThreatScreen({ initialSeries }: { initialSeries: Series }) {
  // Copie : un rafraîchissement de la page ne doit pas changer la série en cours.
  const [{ id, series }, setSeries] = useState({ id: 0, series: initialSeries });
  const [loading, startLoading] = useTransition();
  const [failed, setFailed] = useState(false);
  const { saved, keep, forget } = useSeriesSummary<ThreatAnswerResult>("que-menace-t-il");

  function again() {
    startLoading(async () => {
      try {
        const next = await drawThreats();
        setFailed(next.positions.length === 0);
        if (next.positions.length === 0) return;
        setSeries((last) => ({ id: last.id + 1, series: next }));
        forget();
      } catch {
        setFailed(true);
      }
    });
  }
  if (saved === "loading") return null;
  if (saved) return <Summary results={saved} onAgain={again} loading={loading} failed={failed} />;
  return <Session key={id} series={series} onFinish={keep} onAgain={again} loading={loading} failed={failed} />;
}
