"use client";

/**
 * État et logique d'une partie contre un bot (Sparring Humain Local).
 *
 * Le worker Stockfish sert deux usages qu'il ne faut pas confondre : analyser
 * objectivement le coup du joueur (pleine force, `ANALYSIS_DEPTH`) et jouer la
 * réplique du bot (force bridée sur le profil choisi, voir
 * `core/chess/bot-profiles.ts`). `createModeSwitch` évite de reconfigurer le
 * moteur quand le mode demandé est déjà actif.
 *
 * `gameEpochRef` invalide toute continuation asynchrone (réplique du bot en
 * vol) qui atterrirait APRÈS un abandon ou une nouvelle partie — sans lui, un
 * `engine.play()` déjà lancé au moment du clic sur Abandonner appliquerait
 * quand même son coup sur une partie que l'utilisateur vient de quitter.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess, DEFAULT_POSITION, type Move } from "chess.js";
import type { PieceHandlerArgs } from "react-chessboard";
import type { MoveInputArgs } from "@/client/features/board/playable-chessboard";
import { applyBookOverride, evaluateMove, uciOf, type EvaluatedMove } from "@/core/analysis/evaluate-move";
import { computeAccuracy, type TimelinePly } from "@/core/analysis/timeline";
import { estimatePerformance, type PerformanceEstimate } from "@/core/analysis/performance-rating";
import { moveSound, qualityFx } from "@/core/analysis/move-fx";
import { buildCoachMessage, type CoachMessage } from "@/core/analysis/coach-narrative";
import {
  botMoveBudgetMs,
  createClock,
  findTimeControl,
  LOW_TIME_MS,
  pauseClock,
  punchClock,
  remainingMs,
  runClock,
  timeoutOutcome,
  type ClockState,
} from "@/core/chess/clock";
import { gameOutcome, type GameOutcome } from "@/core/chess/termination";
import { getBotProfile, pickMoveLimit, WEAK_SEARCH, type BotProfile, type BotProfileId } from "@/core/chess/bot-profiles";
import { playHumanMove } from "@/client/engine/play-human-move";
import { findOpeningExit, findOpponentExit, locateInOpening, type OpeningBook, type OpeningExit } from "@/core/engine/opening-replies";
import type { OpeningGameReport } from "@/server/queries/opening-report";
import { chooseOpponentReply, type OpponentHabits, type OpponentReply } from "@/core/engine/opponent-habits";
import { BookOpponentPolicy } from "@/core/engine/opponent-policy";
import { chooseWeakMove, type WeakPlay } from "@/core/engine/weak-move";
import type { Motif, MoveQuality } from "@/core/chess/types";
import type { BotStartLine } from "@/core/training/daily-plan";
import { createReplayClock } from "@/core/training/replay-position";
import type { ReplayPosition } from "@/server/queries/replay-positions";
import type { MoveTime } from "@/core/chess/move-times";
import { createAheadAnalyser } from "@/client/engine/analyse-ahead";
import { useEngine } from "@/client/engine/engine-context";
import { loadHumanEngine } from "@/client/engine/human-engine";
import type { ChessEngine } from "@/client/engine/types";
import { useMoveFx } from "@/client/features/games/use-move-fx";
import { lastMoveSquareStyles, qualityRingColor } from "@/client/features/board/board-theme";
import { OPPONENT_MOVE_ANIMATION_MS } from "@/client/features/board/move-animation";
import {
  createGame,
  deletePlayerMove,
  finishGame,
  recordPlayerMove,
  finishOpeningGame,
  saveBotGameResult,
} from "@/server/actions/play";
import { ANALYSIS_DEPTH } from "./constants";

/** L'ouverture que le bot joue avec le joueur. */
export interface PlayedOpening {
  book: OpeningBook;
  /** Ce que jouent les vrais adversaires du joueur ; `null` : bot fidèle à l'ouverture. */
  habits: OpponentHabits | null;
  openingId: string;
  /** `null` : une variante au hasard. */
  variationKey: string | null;
  label: string;
}

export interface OpeningView {
  label: string;
  /** La partie est encore dans l'ouverture, ou l'a quittée (théorie finie, ou coup du joueur : `exit`). */
  isInside: boolean;
  /** Une variante était choisie, et la partie en suit une autre. */
  isOtherVariation: boolean;
  exit: OpeningExit | null;
  /** Le coup par lequel le bot en est sorti le premier. */
  opponentExit: string | null;
  /** Parties dont s'inspire le bot ; `null` : bot fidèle à l'ouverture. */
  gameCount: number | null;
}

/** Une fois l'ouverture posée, une partie sur deux prend une autre variante que la plus fréquente. */
const openingPolicy = new BookOpponentPolicy({ temperature: 0.35, deviationRate: 0.5 });
const DEPARTURE_SEARCH = { depth: 12, lines: 6 } as const;
const DEPARTURE_MAX_LOSS_CP = 60;
/** Un coup appris se joue vite. */
const BOOK_THINK_MS = 700;

const playedUci = (chess: Chess) => chess.history({ verbose: true }).map(uciOf);

export type PlayStatus = "setup" | "loading" | "playing" | "evaluating" | "thinking" | "over";

export interface FeedEntry {
  by: "player" | "ai";
  san: string;
  quality?: MoveQuality;
  cpLoss?: number | null;
  bestSan?: string | null;
  motifs?: Motif[];
}

interface MoveHighlight {
  from: string;
  to: string;
  /** Cercle de qualité sur la case d'arrivée — `null` pour un coup adverse (voile seul). */
  ring: string | null;
}

/** Qualité du dernier coup du joueur, posée sur sa case d'arrivée. */
export interface MoveMark {
  square: string;
  quality: MoveQuality;
  /** Demi-coup : remonte l'animation à chaque nouveau coup. */
  ply: number;
}

/** Mode de force actuellement configuré sur le moteur partagé. */
type EngineMode = "full" | number;

function engineModeFor(profile: BotProfile): EngineMode {
  return profile.elo === null ? "full" : profile.elo;
}

/** Ne reconfigure le moteur que si le mode demandé n'est pas déjà actif. */
function createModeSwitch(engine: ChessEngine | null) {
  let active: EngineMode | null = null;
  return {
    async ensure(mode: EngineMode): Promise<void> {
      if (!engine || active === mode) return;
      await engine.configure(mode === "full" ? {} : { elo: mode });
      active = mode;
    },
    forget(): void {
      active = null;
    },
  };
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));

/**
 * Coup d'un bot débutant de secours : tous les coups sont notés à pleine force, puis
 * `chooseWeakMove` en tire un. La recherche est quasi instantanée ;
 * `thinkTimeMs` complète l'attente pour garder un rythme humain.
 */
async function playWeakMove(engine: ChessEngine, chess: Chess, play: WeakPlay, thinkTimeMs: number): Promise<string | null> {
  const startedAt = Date.now();
  const fen = chess.fen();
  const last = chess.history({ verbose: true }).at(-1);
  const { lines } = await engine.analyse(fen, WEAK_SEARCH);
  const uci = chooseWeakMove(fen, lines, play, last?.captured ? last.to : null);
  await wait(thinkTimeMs - (Date.now() - startedAt));
  return uci;
}

function chooseOpeningReply({ book, habits, variationKey }: PlayedOpening, chess: Chess): OpponentReply | null {
  const played = playedUci(chess);
  if (habits) return chooseOpponentReply({ book, habits, isPreciseLine: variationKey !== null }, chess.fen(), played);
  const uci = openingPolicy.choose(locateInOpening(book, played).replies);
  return uci ? { uci, avoid: null } : null;
}

/** Un bot sans jeu humain sort de la théorie par le meilleur autre coup, s'il ne coûte presque rien ; sinon il y reste. */
async function playEngineDeparture(engine: ChessEngine, fen: string, avoid: readonly string[], learned: string): Promise<string> {
  const { lines } = await engine.analyse(fen, DEPARTURE_SEARCH);
  const sign = fen.split(" ")[1] === "w" ? 1 : -1;
  const score = ({ cp }: { cp: number | null }) => (cp === null ? null : cp * sign);
  const other = lines.find(({ uci }) => !avoid.includes(uci));
  const best = lines[0] && score(lines[0]);
  const found = other && score(other);
  return other && best !== null && best !== undefined && found !== null && found !== undefined && best - found <= DEPARTURE_MAX_LOSS_CP ? other.uci : learned;
}

function playMoveUci(chess: Chess, uci: string): Move {
  return chess.move({
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci.slice(4, 5) || undefined,
  });
}

/**
 * Bulle du Coach pour CE coup — reconstitue le `TimelinePly` minimal que
 * `buildCoachMessage` (`core/analysis/coach-narrative.ts`) attend, à partir de
 * l'évaluation déjà calculée (même profondeur, `ANALYSIS_DEPTH`) : aucun appel
 * moteur supplémentaire. Pas de suivi de déviation de répertoire ici (onglet
 * Ouvertures, hors sujet du Sparring Local), d'où `null`.
 */
function buildLiveCoachMessage(chess: Chess, evaluated: EvaluatedMove, side: "w" | "b"): CoachMessage | null {
  const ply = chess.history().length;
  const entry: TimelinePly = {
    ply,
    side,
    san: evaluated.san,
    uci: evaluated.uci,
    fenBefore: evaluated.fenBefore,
    fenAfter: evaluated.fenAfter,
    analysis: {
      ply,
      byPlayer: true,
      quality: evaluated.quality,
      cpLoss: evaluated.cpLoss,
      cpBefore: evaluated.cpBefore,
      mateBefore: evaluated.mateBefore,
      cpAfter: evaluated.cpAfter,
      mateAfter: evaluated.mateAfter,
      bestUci: evaluated.bestUci,
      bestSan: evaluated.bestSan,
      mateMissed: evaluated.mateMissed,
      motifs: evaluated.motifs,
      // Même règle que `evaluatedMoveToRow` (`server/db/mappers.ts`) : le coup
      // joué a-t-il exploité le motif détecté sur le meilleur coup ?
      motifFound: evaluated.tactical && evaluated.uci === evaluated.bestUci,
      phase: evaluated.phase,
    },
  };
  return buildCoachMessage(entry, null);
}

export function usePlayGame() {
  const { engine, status: engineStatus } = useEngine();
  const { playFx, muted, toggleMuted } = useMoveFx();

  const chessRef = useRef(new Chess());
  const botProfileRef = useRef<BotProfile>(getBotProfile("club"));
  /** Le réseau des bots humains a échoué dans cette partie : Stockfish bridé finit à sa place. */
  const networkDownRef = useRef(false);
  const [botFallback, setBotFallback] = useState(false);
  const gameIdRef = useRef<string | null>(null);
  /** Qualités des coups DU JOUEUR dans la partie en cours — sert à `computeAccuracy` au bilan, sans dépendre de `feed` (état React, sujet aux fermetures obsolètes). */
  const playerQualitiesRef = useRef<MoveQuality[]>([]);
  /** Incrémenté à chaque nouvelle partie/abandon — voir le docstring du module. */
  const gameEpochRef = useRef(0);
  /** Demi-coups imposés par la ligne du Plan du jour — jamais annulables par `handleTakeback`. */
  const bookPliesRef = useRef(0);
  /** Minutageur de la surbrillance adverse différée (Zone 2, micro-animations) — nettoyé au démontage et à chaque nouvelle partie. */
  const highlightTimerRef = useRef<number | null>(null);

  // Constante, pas une lecture de ref : chessRef démarre déjà sur cette position.
  const [fen, setFen] = useState(DEFAULT_POSITION);
  const [status, setStatus] = useState<PlayStatus>("setup");
  const [playerColor, setPlayerColor] = useState<"w" | "b">("w");
  const [feed, setFeed] = useState<FeedEntry[]>([]);
  const [outcome, setOutcome] = useState<GameOutcome | null>(null);
  const [highlight, setHighlight] = useState<MoveHighlight | null>(null);
  const [moveMark, setMoveMark] = useState<MoveMark | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Bulle 🎓 du Coach en direct — le dernier coup DU JOUEUR mis en mots, voir `buildLiveCoachMessage`. */
  const [coachMessage, setCoachMessage] = useState<CoachMessage | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [performance, setPerformance] = useState<PerformanceEstimate | null>(null);
  // Miroir React de `botProfileRef`, pour le rendu uniquement (lire un ref
  // pendant le rendu est interdit — voir la règle `react-hooks/refs`) ; les
  // callbacks internes (`finalize`, `commitPlayerMove`) continuent de lire la
  // ref, jamais soumise aux fermetures obsolètes d'un `useCallback`.
  const [botProfile, setBotProfile] = useState<BotProfile>(() => getBotProfile("club"));
  /** Ligne du Plan du jour sur laquelle la partie en cours a démarré (`null` : position initiale). */
  const [startLine, setStartLine] = useState<BotStartLine | null>(null);
  const [bookPlies, setBookPlies] = useState(0);
  /** Partie d'origine quand on « termine » une ancienne partie. */
  const [replay, setReplay] = useState<ReplayPosition | null>(null);
  const replayRef = useRef(false);
  /** Partie terminée dont le résultat est en base : elle peut être revue. */
  const [savedGameId, setSavedGameId] = useState<string | null>(null);
  /** Pendule de la partie, `null` sans cadence. La ref fait foi, l'état sert au rendu. */
  const clockRef = useRef<ClockState | null>(null);
  const [clock, setClock] = useState<ClockState | null>(null);

  const openingRef = useRef<PlayedOpening | null>(null);
  const [opening, setOpening] = useState<OpeningView | null>(null);
  /** Coups joués avant le premier écart du joueur, qu'il l'ait repris ou non. */
  const firstExitRef = useRef<number | null>(null);
  const [openingReport, setOpeningReport] = useState<OpeningGameReport | null>(null);

  /** À rappeler après chaque changement de la position. */
  const readOpening = useCallback((color: "w" | "b") => {
    if (!openingRef.current) return setOpening(null);
    const { book, habits, variationKey, label } = openingRef.current;
    const moves = playedUci(chessRef.current);
    const { where, replies } = locateInOpening(book, moves);
    const exit = findOpeningExit(book, moves, color);
    firstExitRef.current ??= exit && exit.ply;
    setOpening({
      label,
      isInside: where !== "out" && replies.length > 0,
      isOtherVariation: variationKey !== null && where === "variation",
      exit,
      opponentExit: findOpponentExit(book, moves, color),
      gameCount: habits && habits.gameCount,
    });
  }, []);

  /** L'alerte de temps ne sonne qu'une fois par partie, même si l'incrément fait repasser au-dessus du seuil. */
  const lowTimeAlertedRef = useRef(false);

  const updateClock = useCallback((change: (clock: ClockState, now: number) => ClockState) => {
    if (!clockRef.current) return;
    clockRef.current = change(clockRef.current, Date.now());
    setClock(clockRef.current);
  }, []);

  const appendFeed = useCallback((entry: FeedEntry) => {
    setFeed((prev) => [...prev, entry]);
  }, []);

  const engineMode = useMemo(() => createModeSwitch(engine), [engine]);

  const ahead = useMemo(
    () =>
      createAheadAnalyser(
        async (position) => {
          if (!engine) throw new Error("Moteur indisponible.");
          await engineMode.ensure("full");
          return engine.analyse(position, { depth: ANALYSIS_DEPTH });
        },
        () => engine?.stop(),
      ),
    [engine, engineMode],
  );

  // Le moteur est partagé : l'écran quitté, il doit être libre pour le suivant.
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      ahead.cancel();
    };
  }, [ahead]);

  /**
   * Bilan de fin de partie — Mat/Pat (issue naturelle) ou Abandon
   * (`handleResign`). Calcule précision et performance côté client (déjà
   * toutes les données en main) puis persiste : un échec de sauvegarde ne
   * doit pas priver l'utilisateur de l'écran de bilan qu'il vient de gagner.
   */
  const finalize = useCallback(
    async (chess: Chess, gameId: string, result: GameOutcome, color: "w" | "b") => {
      updateClock(pauseClock);
      const acc = computeAccuracy(playerQualitiesRef.current.map((quality) => ({ quality })));
      const profile = botProfileRef.current;
      // Des coups appris ne disent rien du niveau.
      const found = playerQualitiesRef.current.filter((quality) => quality !== "book");
      const perf = estimatePerformance({
        botElo: profile.nominalElo,
        accuracy: computeAccuracy(found.map((quality) => ({ quality }))),
        moveCount: found.length,
        result: result.result,
        playerColor: color,
      });

      setAccuracy(acc);
      setPerformance(perf);
      setOutcome(result);
      setStatus("over");

      try {
        await finishGame({ gameId, finalFen: chess.fen(), pgn: chess.pgn(), outcome: result });
        // Une nouvelle partie a pu commencer pendant l'enregistrement.
        if (gameIdRef.current === gameId) setSavedGameId(gameId);
        if (openingRef.current) {
          // Un bilan manquant ne doit ni retarder ni cacher celui de la partie.
          void finishOpeningGame(gameId, firstExitRef.current)
            .then((report) => gameIdRef.current === gameId && setOpeningReport(report))
            .catch((cause) => console.warn("Bilan de l'ouverture indisponible :", cause));
        }
        // Une reprise part d'une position gagnante : sa performance ne voudrait rien dire.
        if (replayRef.current) return;
        await saveBotGameResult({
          gameId,
          botProfile: profile.id,
          botElo: profile.nominalElo,
          accuracy: acc,
          // Colonne obligatoire : sans coup analysé (`accuracy` nul), le niveau du bot sert de repère.
          performanceElo: perf?.elo ?? profile.nominalElo,
          outcome: result,
        });
      } catch (cause) {
        // Le bilan reste affiché (déjà calculé ci-dessus) : seule la
        // persistance a échoué, pas la partie elle-même.
        setError(cause instanceof Error ? cause.message : String(cause));
      }
    },
    [updateClock],
  );

  // Le réseau met plusieurs secondes à charger : autant commencer pendant le choix des réglages.
  // Un échec est traité au premier coup du bot, qui réessaie.
  useEffect(() => {
    void loadHumanEngine().catch(() => undefined);
  }, []);

  const reportNetworkDown = useCallback((cause: unknown) => {
    console.warn("Réseau des bots indisponible, jeu de secours :", cause);
    networkDownRef.current = true;
    setBotFallback(true);
    return null;
  }, []);

  /** Coup du bot : sa pendule tourne pendant qu'il cherche, et borne son temps de réflexion. */
  const playBotMove = useCallback(
    async (botEngine: ChessEngine, fenToPlay: string, botColor: "w" | "b", epoch: number): Promise<string | null> => {
      const profile = botProfileRef.current;
      const learned = openingRef.current && chooseOpeningReply(openingRef.current, chessRef.current);
      if (learned && !learned.avoid) {
        updateClock((current, now) => runClock(current, botColor, now));
        await wait(BOOK_THINK_MS);
        if (gameEpochRef.current === epoch) updateClock((current, now) => punchClock(current, botColor, now));
        return learned.uci;
      }
      if (profile.human && !networkDownRef.current) {
        // Chargement (première partie seulement) hors pendule.
        await loadHumanEngine().catch(reportNetworkDown);
        if (gameEpochRef.current !== epoch) return null;
      }
      const human = networkDownRef.current ? null : profile.human;
      await engineMode.ensure(human ? "full" : engineModeFor(profile));
      if (gameEpochRef.current !== epoch) return null;
      updateClock((current, now) => runClock(current, botColor, now));
      const limit = pickMoveLimit(profile);
      if (clockRef.current) {
        limit.movetimeMs = Math.min(limit.movetimeMs ?? Infinity, botMoveBudgetMs(clockRef.current, botColor, Date.now()));
      }
      let uci: string | null = null;
      if (human) {
        const startedAt = Date.now();
        uci = await playHumanMove(botEngine, fenToPlay, human, learned?.avoid).catch(reportNetworkDown);
        // Aucune sortie crédible : il reste dans la théorie.
        if (!networkDownRef.current) uci ??= learned?.uci ?? null;
        await wait((limit.movetimeMs ?? 0) - (Date.now() - startedAt));
      }
      if (!uci && learned?.avoid && gameEpochRef.current === epoch) uci = await playEngineDeparture(botEngine, fenToPlay, learned.avoid, learned.uci);
      if (!uci && gameEpochRef.current === epoch) {
        await engineMode.ensure(engineModeFor(profile));
        uci = profile.weakPlay
          ? await playWeakMove(botEngine, chessRef.current, profile.weakPlay, limit.movetimeMs ?? 0)
          : await botEngine.play(fenToPlay, limit);
      }
      if (gameEpochRef.current === epoch) updateClock((current, now) => punchClock(current, botColor, now));
      return uci;
    },
    [engineMode, reportNetworkDown, updateClock],
  );

  /** Rend la main au joueur ; sa pendule repart. */
  const handOver = useCallback(
    (color: "w" | "b") => {
      if (chessRef.current.turn() === color) {
        updateClock((current, now) => runClock(current, color, now));
        if (mountedRef.current) ahead.prepare(chessRef.current.fen());
      }
      setStatus("playing");
    },
    [ahead, updateClock],
  );

  /** Drapeau tombé : même coupure que l'abandon (recherche arrêtée, suites en vol invalidées). */
  const handleFlag = useCallback(
    (flagged: "w" | "b", color: "w" | "b") => {
      const gameId = gameIdRef.current;
      if (!gameId || !clockRef.current || clockRef.current.running !== flagged) return;
      engine?.stop();
      gameEpochRef.current += 1;
      void finalize(chessRef.current, gameId, timeoutOutcome(chessRef.current, flagged), color);
    },
    [engine, finalize],
  );

  // Un seul minuteur, armé pour l'instant exact où le camp qui réfléchit tombe.
  useEffect(() => {
    const running = clock?.running;
    if (!clock || !running) return;
    const timer = window.setTimeout(() => handleFlag(running, playerColor), remainingMs(clock, running, Date.now()));
    return () => window.clearTimeout(timer);
  }, [clock, playerColor, handleFlag]);

  // Alerte sonore quand le JOUEUR passe sous le seuil (celle du bot serait un bruit inutile).
  useEffect(() => {
    if (!clock || clock.running !== playerColor || lowTimeAlertedRef.current) return;
    const delay = Math.max(0, remainingMs(clock, playerColor, Date.now()) - LOW_TIME_MS);
    const timer = window.setTimeout(() => {
      lowTimeAlertedRef.current = true;
      playFx("lowTime");
    }, delay);
    return () => window.clearTimeout(timer);
  }, [clock, playerColor, playFx]);

  /**
   * Surbrillance du dernier coup du bot DIFFÉRÉE jusqu'à la fin de
   * l'animation de la pièce (feuille de route Zone 2, micro-animations) :
   * `fen` (donc le transform de la pièce vers sa case) part immédiatement, le
   * STATUT visuel des cases n'attend que l'animation de 180 ms
   * (`move-animation.ts`). `epoch` empêche un minuteur d'une partie
   * antérieure de s'appliquer après un abandon ou une nouvelle partie.
   * Minutageur tracké par ref et nettoyé au démontage — jamais de `setState`
   * synchrone en tête d'effet (`react-hooks/set-state-in-effect`).
   */
  const scheduleOpponentHighlight = useCallback((next: MoveHighlight, san: string, epoch: number) => {
    if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => {
      highlightTimerRef.current = null;
      if (gameEpochRef.current !== epoch) return;
      setHighlight(next);
      // La pastille du joueur reste visible, sauf si le bot vient de prendre sur cette case.
      setMoveMark((mark) => (mark?.square === next.to ? null : mark));
      playFx(moveSound(san));
    }, OPPONENT_MOVE_ANIMATION_MS);
  }, [playFx]);

  // Cleanup exclusif (aucun setState en tête d'effet) : le minuteur de
  // surbrillance différée ne doit jamais survivre au démontage du hook.
  useEffect(
    () => () => {
      if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
    },
    [],
  );

  /**
   * `line` (Plan du jour, voir `pickBotStartLine`) : ses coups SAN sont
   * rejoués depuis la position initiale AVANT de rendre la main — la partie
   * garde ainsi un historique et un PGN complets (`initialFen` reste la
   * position de départ standard), les coups imposés apparaissent dans le
   * journal comme coups de théorie (`book`) et ne sont jamais évalués.
   *
   * `replay` (« Termine ta partie ») : même mécanique avec les coups de la
   * partie d'origine, absents du journal, et ses pendules à cet instant.
   *
   * `opening` : ni coups imposés ni départ avancé, le bot joue l'ouverture
   * avec le joueur tant qu'il la suit (voir `playBotMove`).
   */
  const startNewGame = useCallback(
    async (color: "w" | "b", profileId: BotProfileId, line: BotStartLine | null = null, timeControlId: string | null = null, replay: ReplayPosition | null = null, opening: PlayedOpening | null = null) => {
      if (!engine) return;
      const epoch = ++gameEpochRef.current;
      ahead.reset();
      const profile = getBotProfile(profileId);
      botProfileRef.current = profile;
      setBotProfile(profile);
      playerQualitiesRef.current = [];
      networkDownRef.current = false;
      setBotFallback(false);

      setError(null);
      setOutcome(null);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
        highlightTimerRef.current = null;
      }
      setHighlight(null);
      setMoveMark(null);
      lowTimeAlertedRef.current = false;
      setCoachMessage(null);
      setAccuracy(null);
      setPerformance(null);
      setPlayerColor(color);
      setSavedGameId(null);
      setReplay(replay);
      replayRef.current = replay !== null;
      openingRef.current = opening;
      firstExitRef.current = null;
      setOpeningReport(null);
      const timeControl = findTimeControl(timeControlId);
      if (replay) clockRef.current = replay.clock && createReplayClock(replay.clock, color);
      else clockRef.current = timeControl ? createClock(timeControl) : null;
      setClock(clockRef.current);

      const chess = chessRef.current;
      chess.reset();
      const initialFen = chess.fen();
      const bookFeed: FeedEntry[] = [];
      if (replay) {
        try {
          for (const san of replay.moves) chess.move(san);
        } catch {
          setError("Cette partie n'a pas pu être relue : choisis une autre position.");
          setStatus("setup");
          return;
        }
        const last = chess.history({ verbose: true }).at(-1);
        if (last) setHighlight({ from: last.from, to: last.to, ring: null });
      } else if (line) {
        try {
          for (const san of line.moves) {
            const move = chess.move(san);
            bookFeed.push({ by: move.color === color ? "player" : "ai", san: move.san, quality: "book" });
          }
        } catch {
          // Ligne illégale (donnée corrompue) : on retombe sur un départ classique
          // plutôt que de lancer une partie sur une position incohérente.
          chess.reset();
          bookFeed.length = 0;
        }
      }
      const appliedLine = bookFeed.length > 0 ? line : null;
      bookPliesRef.current = replay ? replay.moves.length : bookFeed.length;
      setBookPlies(bookFeed.length);
      setStartLine(appliedLine);
      setFeed(bookFeed);
      setFen(chess.fen());
      readOpening(color);
      setStatus("loading");

      try {
        const { gameId } = await createGame({
          playerColor: color,
          engineElo: profile.nominalElo,
          initialFen,
          opponentName: profile.label,
          timeControl: replay ? replay.clock && replay.timeControl : (timeControl?.id ?? null),
          replayOf: replay?.gameId,
          opening: opening ? { openingId: opening.openingId, variationKey: opening.variationKey, isReal: opening.habits !== null } : undefined,
        });
        if (gameEpochRef.current !== epoch) return;
        gameIdRef.current = gameId;

        await engine.newGame();
        engineMode.forget();

        // Le bot a le trait : couleur Noirs depuis la position initiale, ou
        // ligne imposée qui s'arrête sur un coup du joueur.
        if (chess.turn() !== color) {
          setStatus("thinking");
          const aiUci = await playBotMove(engine, chess.fen(), chess.turn(), epoch);
          if (gameEpochRef.current !== epoch) return;
          if (aiUci) {
            const move = playMoveUci(chess, aiUci);
            setFen(chess.fen());
            readOpening(color);
            appendFeed({ by: "ai", san: move.san });
            // Surbrillance différée : la pièce anime d'abord (Zone 2), le
            // statut des cases la suit à la fin de la transition.
            scheduleOpponentHighlight({ from: move.from, to: move.to, ring: null }, move.san, epoch);
          }
        }

        handOver(color);
      } catch (cause) {
        if (gameEpochRef.current !== epoch) return;
        // Repasser par "setup" plutôt que de rester bloqué sur "loading"/"thinking" :
        // l'utilisateur peut relancer une partie sans recharger la page.
        setError(cause instanceof Error ? cause.message : String(cause));
        updateClock(pauseClock);
        setStatus("setup");
      }
    },
    [engine, engineMode, ahead, appendFeed, playBotMove, handOver, updateClock, scheduleOpponentHighlight, readOpening],
  );

  /**
   * Suite complète après le dépôt d'un coup joueur, déjà joué sur `chessRef` :
   * évaluation, bulle du Coach, persistance, puis réplique du bot si la
   * partie continue.
   */
  const commitPlayerMove = useCallback(
    async (fenBeforeMove: string, move: Move, time: MoveTime | null) => {
      const chess = chessRef.current;
      const gameId = gameIdRef.current;
      const epoch = gameEpochRef.current;
      if (!engine || !gameId) return;

      try {
        setStatus("evaluating");
        // Le coup adverse (IA) qui a mené à `fenBeforeMove` — l'avant-dernier
        // de l'historique puisque le coup du joueur est déjà joué sur `chess`
        // (voir `onPieceDrop`). Sert à `evaluateMove` pour reconnaître une
        // reprise évidente (`isObviousRecapture`, `evaluate-move.ts`).
        const verboseHistory = chess.history({ verbose: true });
        const previous = verboseHistory.length >= 2 ? verboseHistory[verboseHistory.length - 2] : null;
        const previousMove = previous ? { to: previous.to, wasCapture: Boolean(previous.captured) } : null;

        const isLearned = openingRef.current !== null && locateInOpening(openingRef.current.book, playedUci(chess)).where !== "out";
        const evaluated: EvaluatedMove = applyBookOverride(
          await evaluateMove(ahead, fenBeforeMove, uciOf(move), { depth: ANALYSIS_DEPTH }, previousMove),
          isLearned,
        );
        if (gameEpochRef.current !== epoch) return;

        playerQualitiesRef.current.push(evaluated.quality);

        appendFeed({
          by: "player",
          san: evaluated.san,
          quality: evaluated.quality,
          cpLoss: evaluated.cpLoss,
          bestSan: evaluated.bestSan,
          motifs: evaluated.motifs,
        });
        setHighlight({ from: move.from, to: move.to, ring: qualityRingColor(evaluated.quality) });
        setMoveMark({ square: move.to, quality: evaluated.quality, ply: chess.history().length });
        // Le mat a déjà son propre son, joué au dépôt du coup.
        const fx = qualityFx(evaluated.quality);
        if (fx && !chess.isCheckmate()) playFx(fx);
        setCoachMessage(buildLiveCoachMessage(chess, evaluated, playerColor));

        await recordPlayerMove({
          gameId,
          ply: chess.history().length,
          side: playerColor,
          evaluated,
          time,
        });

        const afterPlayer = gameOutcome(chess);
        if (afterPlayer) {
          await finalize(chess, gameId, afterPlayer, playerColor);
          return;
        }

        setStatus("thinking");
        const aiUci = await playBotMove(engine, chess.fen(), chess.turn(), epoch);
        if (gameEpochRef.current !== epoch) return;
        if (!aiUci) {
          setError("Le moteur n'a proposé aucun coup.");
          handOver(playerColor);
          return;
        }

        const aiMove = playMoveUci(chess, aiUci);
        setFen(chess.fen());
        readOpening(playerColor);
        appendFeed({ by: "ai", san: aiMove.san });
        // Même différé que le coup d'ouverture du bot : animation de la pièce
        // d'abord, surbrillance des cases ensuite (Zone 2).
        scheduleOpponentHighlight({ from: aiMove.from, to: aiMove.to, ring: null }, aiMove.san, epoch);

        const afterAi = gameOutcome(chess);
        if (afterAi) {
          await finalize(chess, gameId, afterAi, playerColor);
          return;
        }

        handOver(playerColor);
      } catch (cause) {
        if (gameEpochRef.current !== epoch) return;
        setError(cause instanceof Error ? cause.message : String(cause));
        updateClock(pauseClock);
        handOver(playerColor);
      }
    },
    [engine, ahead, playerColor, appendFeed, playBotMove, handOver, updateClock, finalize, scheduleOpponentHighlight, playFx, readOpening],
  );

  const onPieceDrop = useCallback(
    ({ sourceSquare, targetSquare, promotion }: MoveInputArgs): boolean => {
      if (status !== "playing" || !targetSquare) return false;
      // Minuteur ralenti (onglet en arrière-plan) : le temps réel fait foi.
      if (clockRef.current && remainingMs(clockRef.current, playerColor, Date.now()) <= 0) {
        handleFlag(playerColor, playerColor);
        return false;
      }

      const chess = chessRef.current;
      const fenBeforeMove = chess.fen();
      let move: Move;
      try {
        move = chess.move({ from: sourceSquare, to: targetSquare, promotion });
      } catch {
        return false;
      }

      setFen(chess.fen());
      readOpening(playerColor);
      setMoveMark(null);
      playFx(moveSound(move.san));
      const thinking = clockRef.current;
      updateClock((current, now) => punchClock(current, playerColor, now));
      const punched = clockRef.current;
      const time = thinking && punched && {
        clockMs: Math.round(punched[playerColor]),
        // Incrément déjà ajouté par `punchClock` : on le retire pour retrouver la réflexion.
        thinkSeconds: Math.round((thinking[playerColor] + punched.incrementMs - punched[playerColor]) / 100) / 10,
      };
      void commitPlayerMove(fenBeforeMove, move, time);
      return true;
    },
    [status, playerColor, commitPlayerMove, handleFlag, updateClock, playFx, readOpening],
  );

  const canDragPiece = useCallback(
    ({ piece }: PieceHandlerArgs): boolean => {
      if (status !== "playing") return false;
      const pieceColor = piece.pieceType.startsWith("w") ? "w" : "b";
      return pieceColor === playerColor && chessRef.current.turn() === playerColor;
    },
    [status, playerColor],
  );

  /**
   * Retire les deux derniers demi-coups (la réplique du bot puis le coup
   * raté du joueur) et redonne la main — n'a de sens que quand c'est
   * effectivement au joueur de jouer (`status === "playing"`) et qu'un tour
   * complet a bien eu lieu (sinon il n'y a rien à annuler côté joueur).
   */
  const handleTakeback = useCallback(() => {
    const chess = chessRef.current;
    const gameId = gameIdRef.current;
    if (status !== "playing" || !gameId || clockRef.current || chess.history().length < bookPliesRef.current + 2) return;

    // Le coup du joueur enregistré en base est celui juste avant la réplique
    // du bot qu'on annule aussi — voir `recordPlayerMove` dans `commitPlayerMove`,
    // qui utilise exactement ce même calcul de ply.
    const playerPly = chess.history().length - 1;

    chess.undo();
    chess.undo();

    ahead.prepare(chess.fen());
    setFen(chess.fen());
    readOpening(playerColor);
    setHighlight(null);
    setMoveMark(null);
    setCoachMessage(null);
    setError(null);
    setFeed((prev) => prev.slice(0, -2));
    playerQualitiesRef.current = playerQualitiesRef.current.slice(0, -1);

    void deletePlayerMove({ gameId, ply: playerPly }).catch((cause) => {
      setError(cause instanceof Error ? cause.message : String(cause));
    });
  }, [status, ahead, playerColor, readOpening]);

  /**
   * Capitule : coupe toute recherche moteur en cours (`engine.stop()`),
   * invalide les continuations en vol (`gameEpochRef`) et affiche
   * immédiatement le bilan — jamais `engine.dispose()`, le worker est partagé
   * par toute l'application (`EngineProvider`), pas propre à cette partie.
   */
  const handleResign = useCallback(() => {
    const chess = chessRef.current;
    const gameId = gameIdRef.current;
    if (status === "setup" || status === "loading" || status === "over" || !gameId) return;

    engine?.stop();
    gameEpochRef.current += 1;

    const result = playerColor === "w" ? "0-1" : "1-0";
    void finalize(chess, gameId, { result, termination: "resignation" }, playerColor);
  }, [status, engine, playerColor, finalize]);

  const squareStyles = highlight ? lastMoveSquareStyles(highlight.from, highlight.to, highlight.ring) : {};

  return {
    engineReady: engineStatus === "ready",
    status,
    fen,
    playerColor,
    feed,
    outcome,
    error,
    coachMessage,
    accuracy,
    performance,
    botProfile,
    botFallback,
    startLine,
    opening,
    openingReport,
    bookPlies,
    replay,
    saved: savedGameId !== null,
    savedGameId,
    clock,
    squareStyles,
    moveMark,
    muted,
    toggleMuted,
    startNewGame,
    onPieceDrop,
    canDragPiece,
    handleTakeback,
    handleResign,
  };
}
