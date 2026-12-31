"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

const EVERY_MS = 4000;

/** Première visite : le serveur cherche encore les bonnes positions, la page se met à jour seule. */
export function PreparingTrades() {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), EVERY_MS);
    return () => window.clearInterval(timer);
  }, [router]);
  return (
    <div role="status" className="space-y-2">
      <p className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
        <Loader2 aria-hidden="true" className="size-5 animate-spin" />
        Je cherche les échanges qui comptaient dans tes parties
      </p>
      <p className="text-sm text-foreground-muted">Seulement la première fois, une à deux minutes. Tu peux revenir plus tard : la recherche continue sans toi.</p>
    </div>
  );
}
