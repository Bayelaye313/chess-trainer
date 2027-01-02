"use client";

/**
 * État de la synchronisation des comptes liés, partagé par toute l'app :
 * sondage de `/api/sync` (au chargement, au retour sur l'onglet, puis à
 * intervalle régulier, voir `check-timing.ts`), parties en cours d'analyse,
 * toast des nouvelles parties, pastille d'en-tête et erreurs par plateforme (Réglages).
 *
 * Remplace le `catch` silencieux d'origine : un échec réseau ou une
 * plateforme en erreur reste désormais visible (pastille + Réglages).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { isCheckDue, isListOutdated } from "@/core/sync/check-timing";
import { syncMessage, type SyncNotification } from "./sync-message";
import type { PendingGame } from "@/server/import/pending-games";
import type { FreshDebrief } from "@/server/queries/debrief";

/** À quelle fréquence l'horloge regarde s'il est temps de vérifier (`isCheckDue`). */
const CLOCK_MS = 1_000;
/** Suivi d'une synchro en cours : lecture en mémoire côté serveur, sans appel aux plateformes. */
const PROGRESS_MS = 1_500;

export interface PendingGames {
  waiting: number;
  games: readonly (Omit<PendingGame, "playedAt"> & { playedAt: string })[];
}

const NOTHING_PENDING: PendingGames = { waiting: 0, games: [] };

export interface PlatformSyncError {
  source: "chesscom" | "lichess";
  username: string;
  error: string;
}

export type SyncState =
  /** Premier sondage en cours (ou pas encore lancé). */
  | { status: "idle" }
  | { status: "ok"; at: Date }
  | { status: "error"; at: Date; message: string };

interface SyncApiResponse {
  skipped?: boolean;
  totalGamesImported: number;
  debrief?: FreshDebrief | null;
  results?: { source: "chesscom" | "lichess"; username: string; error?: string }[];
}

interface SyncContextValue {
  state: SyncState;
  platformErrors: readonly PlatformSyncError[];
  notification: SyncNotification | null;
  /** Parties trouvées, pas encore analysées. */
  pending: PendingGames;
  /** Une vérification demandée par le joueur est en cours. Celles de fond, toutes les dix secondes, restent discrètes. */
  isChecking: boolean;
  /** Aucun compte lié : rien à vérifier. `null` tant qu'on ne sait pas. */
  hasLinks: boolean | null;
  /** Augmente à chaque partie analysée : les listes de parties sont à relire. */
  gamesVersion: number;
  dismiss: () => void;
  syncNow: () => void;
}

const SyncContext = createContext<SyncContextValue | null>(null);

/** `hasLinks` : connu du serveur dès l'affichage, avant la première vérification. */
export function SyncProvider({ hasLinks: initialHasLinks = null, children }: { hasLinks?: boolean | null; children: ReactNode }) {
  const [state, setState] = useState<SyncState>({ status: "idle" });
  const [platformErrors, setPlatformErrors] = useState<PlatformSyncError[]>([]);
  const [notification, setNotification] = useState<SyncNotification | null>(null);
  const [pending, setPending] = useState<PendingGames>(NOTHING_PENDING);
  const [isChecking, setIsChecking] = useState(false);
  const [hasLinks, setHasLinks] = useState<boolean | null>(initialHasLinks);
  const [gamesVersion, setGamesVersion] = useState(0);
  const mounted = useRef(true);
  const inFlight = useRef(false);
  const lastCheck = useRef(0);
  const lastFailed = useRef(false);
  const waiting = useRef(0);

  const showPending = useCallback((next: PendingGames) => {
    if (!mounted.current) return;
    if (isListOutdated(waiting.current, next.waiting)) setGamesVersion((version) => version + 1);
    waiting.current = next.waiting;
    setPending(next);
  }, []);

  /** Suit la synchro du serveur jusqu'à ce que `isDone` (réponse arrivée) ou qu'elle s'arrête. */
  const follow = useCallback(
    async (isDone: () => boolean) => {
      while (mounted.current && !isDone()) {
        await new Promise((resolve) => setTimeout(resolve, PROGRESS_MS));
        if (!mounted.current || isDone()) return;
        const progress = await fetch("/api/sync").then((response) => (response.ok ? (response.json() as Promise<PendingGames & { running: boolean }>) : null), () => null);
        if (!progress || isDone()) return;
        showPending(progress);
        if (!progress.running) return;
      }
    },
    [showPending],
  );

  const poll = useCallback(() => {
    if (inFlight.current) return;
    inFlight.current = true;
    lastCheck.current = Date.now();
    let answered = false;
    void follow(() => answered);
    fetch("/api/sync", { method: "POST" })
      .then((response) => {
        // 429 : une synchro de ce compte vient de passer ou tourne encore.
        // Rien à signaler, le prochain sondage réessaiera.
        if (response.status === 429) return null;
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<SyncApiResponse>;
      })
      .then(async (summary) => {
        lastFailed.current = summary?.results?.some((result) => result.error) ?? false;
        if (!mounted.current || !summary) return;
        if (summary.skipped) {
          // Déjà lancée ailleurs (autre onglet, liaison d'un compte) : on la suit jusqu'au bout.
          answered = true;
          await follow(() => false);
          showPending(NOTHING_PENDING);
          return;
        }
        answered = true;
        showPending(NOTHING_PENDING);
        setHasLinks((summary.results ?? []).length > 0);
        const errors = (summary.results ?? [])
          .filter((result): result is PlatformSyncError => typeof result.error === "string")
          .map(({ source, username, error }) => ({ source, username, error }));
        setPlatformErrors(errors);
        setState(
          errors.length > 0
            ? { status: "error", at: new Date(), message: "Une plateforme n'a pas pu être synchronisée." }
            : { status: "ok", at: new Date() },
        );
        if (summary.totalGamesImported > 0) {
          setNotification(syncMessage(summary.totalGamesImported, summary.debrief ?? null));
        }
      })
      .catch(() => {
        lastFailed.current = true;
        if (!mounted.current) return;
        setState({ status: "error", at: new Date(), message: "Synchronisation impossible : serveur ou réseau indisponible." });
      })
      .finally(() => {
        answered = true;
        inFlight.current = false;
        lastCheck.current = Date.now();
        if (mounted.current) setIsChecking(false);
      });
  }, [follow, showPending]);

  useEffect(() => {
    mounted.current = true;
    poll();
    const check = (justReturned: boolean) => {
      const visible = document.visibilityState === "visible";
      if (isCheckDue({ sinceLastMs: Date.now() - lastCheck.current, visible, justReturned, lastFailed: lastFailed.current })) poll();
    };
    const onReturn = () => check(true);
    const clock = setInterval(() => check(false), CLOCK_MS);
    // `focus` : passer d'une fenêtre à l'autre ne change pas la visibilité de l'onglet.
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("focus", onReturn);
    return () => {
      mounted.current = false;
      clearInterval(clock);
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("focus", onReturn);
    };
  }, [poll]);

  const syncNow = useCallback(() => {
    // Si une vérification de fond est déjà partie, sa réponse vaut pour la demande.
    setIsChecking(true);
    poll();
  }, [poll]);

  const value = useMemo<SyncContextValue>(
    () => ({ state, platformErrors, notification, pending, isChecking, hasLinks, gamesVersion, dismiss: () => setNotification(null), syncNow }),
    [state, platformErrors, notification, pending, isChecking, hasLinks, gamesVersion, syncNow],
  );

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}

export function useSync(): SyncContextValue {
  const context = useContext(SyncContext);
  if (!context) throw new Error("useSync() doit être utilisé dans un <SyncProvider>.");
  return context;
}
