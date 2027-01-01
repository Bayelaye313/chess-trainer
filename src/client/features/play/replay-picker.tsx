"use client";

import { CircleCheck, Loader2, RotateCcw, TriangleAlert } from "lucide-react";
import { formatClock } from "@/core/chess/clock";
import { BOT_PROFILES, type BotProfileId } from "@/core/chess/bot-profiles";
import { formatTimeControl } from "@/lib/time-control";
import type { ReplayPosition } from "@/server/queries/replay-positions";
import { ENGINE_FAILURE_TEXT, useEngineDisplayStatus } from "@/client/features/engine-check/use-engine-timeout";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { RelativeDate } from "@/components/ui/relative-date";
import { ShowMore } from "@/components/ui/show-more";
import { BOT_DISPLAY, displayOpponentName } from "./bot-display";

const ENDING: Record<ReplayPosition["ending"], string> = { draw: "nulle", loss: "perdue", timeout: "perdue au temps" };

function describeAdvantage({ cp, mate }: ReplayPosition): string {
  if (mate !== null) return `mat en ${mate}`;
  return `+${((cp ?? 0) / 100).toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;
}

/** Choix de la position à reprendre et du bot. */
export function ReplayPicker({
  positions,
  selected,
  onSelect,
  profileId,
  onProfile,
  engineReady,
  retry,
  onStart,
}: {
  positions: readonly ReplayPosition[];
  selected: ReplayPosition;
  onSelect: (gameId: string) => void;
  profileId: BotProfileId;
  onProfile: (id: BotProfileId) => void;
  engineReady: boolean;
  /** La position choisie vient d'être jouée. */
  retry: boolean;
  onStart: () => void;
}) {
  const { status: engineStatus } = useEngineDisplayStatus();
  const { clock } = selected;

  return (
    <section aria-labelledby="reprise-titre" className="space-y-4">
      <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
        <h2 id="reprise-titre" className="font-display text-xl font-bold tracking-tight">
          Contre {displayOpponentName(selected.opponentName)}, tu avais {selected.mate !== null && "un "}
          {describeAdvantage(selected)}
        </h2>
        <p className="text-sm text-foreground-muted">
          Coup {Math.ceil(selected.ply / 2)}, avec les {selected.playerColor === "w" ? "Blancs" : "Noirs"}.{" "}
          {clock ? (
            <>
              Il te restait <span className="font-mono text-foreground">{formatClock(clock.playerMs)}</span>, et{" "}
              <span className="font-mono text-foreground">{formatClock(clock.opponentMs)}</span> à ton adversaire. Ta pendule part dès le lancement et
              s&apos;arrête pendant l&apos;analyse de ton coup.
            </>
          ) : (
            "Le temps de cette partie n'est pas connu : tu la reprends sans pendule."
          )}
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm text-foreground-muted">
            <span className="mb-1 block">Niveau du bot</span>
            <select
              value={profileId}
              onChange={(event) => onProfile(event.target.value as BotProfileId)}
              className="min-h-11 rounded-md border border-border-strong bg-surface-muted px-3 text-sm text-foreground"
            >
              {BOT_PROFILES.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {BOT_DISPLAY[profile.id].name} ({profile.id === "stockfish" ? "max" : `≈ ${profile.nominalElo}`})
                </option>
              ))}
            </select>
          </label>
          <Button variant="primary" data-primary-action disabled={!engineReady} onClick={onStart}>
            {!engineReady && engineStatus === "loading" ? <Loader2 aria-hidden="true" className="animate-spin" /> : retry ? <RotateCcw aria-hidden="true" /> : null}
            {!engineReady ? "Chargement du moteur…" : retry ? "Réessayer" : "Reprendre la partie"}
          </Button>
        </div>
        {(engineStatus === "timeout" || engineStatus === "error") && (
          <p role="alert" className="flex items-start gap-1.5 text-sm text-danger">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {ENGINE_FAILURE_TEXT[engineStatus]}
          </p>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium text-foreground-muted">Tes positions</h3>
        <ShowMore limit={6} className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {positions.map((position) => {
            const active = position.gameId === selected.gameId;
            return (
              <li key={position.gameId}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelect(position.gameId)}
                  className={cx("flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors", active ? "bg-surface-raised" : "hover:bg-surface-muted")}
                >
                  <span className="min-w-0 flex-1">
                    <span className={cx("block truncate font-medium", active && "text-accent")}>{displayOpponentName(position.opponentName)}</span>
                    <span className="block text-xs text-foreground-muted">
                      {formatTimeControl(position.timeControl)} · {ENDING[position.ending]} · <RelativeDate date={position.playedAt} />
                    </span>
                    {position.attempts > 0 && (
                      <span className={cx("mt-0.5 flex items-center gap-1 text-xs", position.converted ? "text-success" : "text-foreground-muted")}>
                        {position.converted && <CircleCheck aria-hidden="true" className="size-3.5" />}
                        {position.converted ? "Gagnée en reprise" : `Pas encore gagnée, ${position.attempts} essai${position.attempts > 1 ? "s" : ""}`}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-right font-mono text-sm">
                    {describeAdvantage(position)}
                    {position.clock && <span className="block text-xs text-foreground-muted">{formatClock(position.clock.playerMs)}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ShowMore>
      </div>
    </section>
  );
}
