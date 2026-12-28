"use client";

import { useEffect, useState } from "react";
import { cx } from "@/components/ui/cx";
import { formatClock, LOW_TIME_MS, remainingMs, type ClockState } from "@/core/chess/clock";

/** Temps restant d'un camp. L'affichage bat seul ; la chute au drapeau est décidée par `use-play-game.ts`. */
export function GameClock({ clock, color, label }: { clock: ClockState; color: "w" | "b"; label: string }) {
  const running = clock.running === color;
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(timer);
  }, [running]);

  const remaining = remainingMs(clock, color, Math.max(now, clock.since));
  const low = remaining < LOW_TIME_MS;
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-sm">
      <span className="text-foreground-muted">{label}</span>
      <span
        role="timer"
        data-low-time={low || undefined}
        aria-label={`Temps restant, ${label}`}
        className={cx(
          "rounded-md border px-3 py-1 font-mono text-lg tabular-nums",
          low
            ? "border-blunder bg-blunder font-semibold text-white"
            : running
              ? "border-accent bg-surface-raised text-foreground"
              : "border-border bg-surface text-foreground-muted",
          low && running && "animate-clock-low",
        )}
      >
        {formatClock(remaining)}
      </span>
    </div>
  );
}
