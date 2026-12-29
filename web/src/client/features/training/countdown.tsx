"use client";

import { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { cx } from "@/components/ui/cx";

/** `seconds` : durée de départ ; rouge sous `alertAt`. Monter avec une `key` par position. */
export function Countdown({ deadline, seconds, alertAt = 5 }: { deadline: number; seconds: number; alertAt?: number }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, []);
  const left = now === 0 ? seconds : Math.min(seconds, Math.max(0, Math.ceil((deadline - now) / 1000)));
  return (
    <span role="timer" aria-label="Temps restant" className={cx("inline-flex items-center gap-1.5 font-mono text-lg font-bold tabular-nums", left <= alertAt && "text-danger")}>
      <Timer aria-hidden="true" className="size-4" />
      {left} s
    </span>
  );
}
