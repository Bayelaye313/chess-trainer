"use client";

import { AppLink } from "@/components/ui/app-link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Loader2, Route, TriangleAlert } from "lucide-react";
import { BOT_PROFILES, type BotProfileId } from "@/core/chess/bot-profiles";
import { DEFAULT_BOT } from "@/core/chess/suggested-bot";
import { TIME_CONTROLS } from "@/core/chess/clock";
import { formatTimeControl } from "@/lib/time-control";
import type { BotStartLine } from "@/core/training/daily-plan";
import { ENGINE_FAILURE_TEXT, useEngineDisplayStatus } from "@/client/features/engine-check/use-engine-timeout";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { BOT_DISPLAY, readLastSetup, writeLastSetup } from "./bot-display";

const COLORS: readonly { value: "w" | "b"; label: string }[] = [
  { value: "w", label: "Blancs" },
  { value: "b", label: "Noirs" },
];

/**
 * Réglage minimal d'une partie : niveau du bot (7 profils), couleur,
 * « Commencer ». Le dernier choix est mémorisé (localStorage) ; sans lui, le
 * bot du niveau du joueur est proposé, et reste signalé ensuite. Avec
 * `autoStart`, la partie démarre seule dès que le moteur est prêt
 * (raccourci « Rejouer » de l'accueil : 1 clic).
 */
export function SetupPanel({
  engineReady,
  loading,
  startLines = [],
  autoStart = false,
  suggestedBot = null,
  initialColor,
  openingPicker,
  onStart,
}: {
  engineReady: boolean;
  loading: boolean;
  startLines?: readonly BotStartLine[];
  autoStart?: boolean;
  suggestedBot?: BotProfileId | null;
  /** Couleur demandée par le lien d'arrivée : passe devant le dernier réglage. */
  initialColor?: "w" | "b";
  /** Choix de l'ouverture, selon la couleur. */
  openingPicker?: (color: "w" | "b") => ReactNode;
  onStart: (color: "w" | "b", profileId: BotProfileId, timeControl: string | null) => void;
}) {
  const [color, setColor] = useState<"w" | "b">(initialColor ?? "w");
  const [profileId, setProfileId] = useState<BotProfileId>(suggestedBot ?? DEFAULT_BOT);
  const [timeControl, setTimeControl] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const autoStarted = useRef(false);
  const { status: engineStatus } = useEngineDisplayStatus();
  const side = color === "w" ? "white" : "black";
  const linesForColor = startLines.filter((line) => line.side === side);

  // Lecture après montage : localStorage n'existe pas au rendu serveur.
  useEffect(() => {
    const last = readLastSetup();
    /* eslint-disable react-hooks/set-state-in-effect -- restauration unique d'une préférence locale */
    if (last) {
      setProfileId(last.profileId);
      if (!initialColor) setColor(last.color);
      setTimeControl(last.timeControl);
    }
    setRestored(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [initialColor]);

  function start() {
    writeLastSetup({ profileId, color, timeControl });
    onStart(color, profileId, timeControl);
  }

  useEffect(() => {
    if (!autoStart || autoStarted.current || !restored || !engineReady || loading) return;
    autoStarted.current = true;
    writeLastSetup({ profileId, color, timeControl });
    onStart(color, profileId, timeControl);
  }, [autoStart, restored, engineReady, loading, color, profileId, timeControl, onStart]);

  const selected = BOT_DISPLAY[profileId];

  return (
    <section aria-labelledby="nouvelle-partie" className="space-y-5">
      <h2 id="nouvelle-partie" className="font-display text-xl font-bold tracking-tight">
        Nouvelle partie
      </h2>

      <fieldset>
        <legend className="mb-2 text-sm text-foreground-muted">Niveau du bot</legend>
        <div role="radiogroup" aria-label="Niveau du bot" className="grid grid-cols-2 gap-2">
          {BOT_PROFILES.map((profile) => {
            const display = BOT_DISPLAY[profile.id];
            const Icon = display.icon;
            const active = profileId === profile.id;
            return (
              <button
                key={profile.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setProfileId(profile.id)}
                className={cx(
                  "flex min-h-14 items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors last:odd:col-span-2",
                  active ? "border-accent bg-accent/6 ring-1 ring-accent" : "border-border bg-surface hover:bg-surface-muted",
                )}
              >
                <Icon aria-hidden="true" className={cx("size-5 shrink-0", active ? "text-accent" : "text-foreground-subtle")} />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-foreground">{display.name}</span>
                  {profile.id === suggestedBot && <span className="block text-xs font-medium text-accent">Conseillé</span>}
                  <span className="block text-xs text-foreground-muted">
                    {display.level} · <span className="font-mono whitespace-nowrap">{profile.id === "stockfish" ? "Max" : `≈ ${profile.nominalElo}`}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-foreground-muted">{selected.blurb} Niveau estimé sur l&apos;échelle Lichess (blitz), pas celle de Chess.com.</p>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm text-foreground-muted">Tu joues</legend>
        <div role="radiogroup" aria-label="Couleur" className="inline-flex rounded-lg border border-border bg-surface p-1">
          {COLORS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={color === option.value}
              onClick={() => setColor(option.value)}
              className={cx(
                "inline-flex min-h-10 min-w-24 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium",
                color === option.value ? "bg-accent text-accent-foreground" : "text-foreground-muted hover:text-foreground",
              )}
            >
              <span aria-hidden="true" className={cx("size-3 rounded-full border border-border-strong", option.value === "w" ? "bg-[#f4f1ea]" : "bg-[#1b1b1b]")} />
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm text-foreground-muted">Pendule</legend>
        <div role="radiogroup" aria-label="Pendule" className="flex flex-wrap gap-2">
          {[null, ...TIME_CONTROLS.map((control) => control.id)].map((id) => (
            <button
              key={id ?? "sans"}
              type="button"
              role="radio"
              aria-checked={timeControl === id}
              onClick={() => setTimeControl(id)}
              className={cx(
                "inline-flex min-h-11 items-center rounded-md border px-3 text-sm font-medium transition-colors",
                timeControl === id ? "border-accent bg-accent/6 ring-1 ring-accent text-foreground" : "border-border bg-surface text-foreground-muted hover:text-foreground",
              )}
            >
              {id === null ? "Sans" : formatTimeControl(id)}
            </button>
          ))}
        </div>
        {timeControl !== null && (
          <p className="mt-2 text-xs text-foreground-muted">La pendule s&apos;arrête pendant l&apos;analyse de ton coup. Pas de reprise de coup.</p>
        )}
      </fieldset>

      {openingPicker?.(color)}

      {startLines.length > 0 && (
        <div className="flex gap-2 rounded-lg border border-border bg-surface-muted px-3 py-2.5 text-sm">
          <Route aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-book" />
          <div>
            <p className="font-medium">Plan du jour actif : le bot testera ton répertoire</p>
            <p className="mt-0.5 text-foreground-muted">
              {linesForColor.length > 0
                ? `Avec les ${color === "w" ? "Blancs" : "Noirs"}, départ tiré parmi : ${[...new Set(linesForColor.map((line) => line.label))].join(", ")}.`
                : `Aucune ligne de ton répertoire avec les ${color === "w" ? "Blancs" : "Noirs"} : départ classique.`}
            </p>
            <AppLink href="/plus#plan" className="inline-flex min-h-11 items-center font-medium text-accent hover:underline">
              Changer le plan
            </AppLink>
          </div>
        </div>
      )}

      <Button variant="primary" data-primary-action className="w-full sm:w-auto sm:min-w-48" disabled={!engineReady || loading} onClick={start}>
        {loading || (!engineReady && engineStatus === "loading") ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
        {loading ? "Préparation…" : engineReady ? "Commencer" : "Chargement du moteur…"}
      </Button>

      {(engineStatus === "timeout" || engineStatus === "error") && (
        <p role="alert" className="flex items-start gap-1.5 text-sm text-danger">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {engineStatus === "timeout" ? ENGINE_FAILURE_TEXT.timeout : ENGINE_FAILURE_TEXT.error}
        </p>
      )}
    </section>
  );
}
