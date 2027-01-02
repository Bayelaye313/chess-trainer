"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameOpponent, GameOutcome } from "@/client/features/home/game-row";
import { useSync } from "./sync-context";

/**
 * Au-dessus d'une liste de parties : celles qui viennent d'être trouvées, en
 * cours d'analyse, et le bouton pour vérifier tout de suite. Recharge la page
 * quand une analyse se termine : la partie passe alors dans la liste.
 */
export function NewGames() {
  const router = useRouter();
  const { pending, isChecking, hasLinks, gamesVersion, state, syncNow } = useSync();
  const [hasAsked, setHasAsked] = useState(false);

  const shownVersion = useRef(gamesVersion);
  useEffect(() => {
    if (shownVersion.current === gamesVersion) return;
    shownVersion.current = gamesVersion;
    router.refresh();
  }, [gamesVersion, router]);

  if (hasLinks === false) return null;
  const { waiting, games } = pending;
  const others = waiting - games.length;
  let note = "";
  if (waiting === 0 && hasAsked && !isChecking) note = state.status === "error" ? "Vérification impossible pour l'instant." : "C'est à jour. Une partie tout juste finie s'affichera ici toute seule, dès que la plateforme l'aura publiée.";

  return (
    <div className="mb-3 space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button
          disabled={isChecking || waiting > 0}
          onClick={() => {
            setHasAsked(true);
            syncNow();
          }}
        >
          <RefreshCw aria-hidden="true" className={isChecking || waiting > 0 ? "animate-spin" : undefined} />
          {waiting > 0 ? "Analyse en cours" : isChecking ? "Vérification…" : "Vérifier maintenant"}
        </Button>
        <p role="status" className="min-w-0 flex-1 text-xs text-foreground-muted">
          {note}
        </p>
      </div>
      {waiting > 0 && (
        <ul aria-label="Parties en cours d'analyse" className="divide-y divide-border rounded-lg border border-dashed border-border-strong bg-surface">
          {games.map((game) => (
            <li key={game.id} className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm">
              <GameOutcome game={game} />
              <span className="min-w-0 flex-1">
                <GameOpponent game={game} />
                <span className="block text-xs text-foreground-muted">{game.progress === null ? "En attente d'analyse" : "Analyse en cours"}</span>
              </span>
              {game.progress !== null && (
                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-sm text-foreground-muted">
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  {Math.round(game.progress * 100)} %
                </span>
              )}
            </li>
          ))}
          {others > 0 && <li className="px-4 py-2.5 text-sm text-foreground-muted">{others > 1 ? `Et ${others} autres parties.` : "Et une autre partie."}</li>}
        </ul>
      )}
    </div>
  );
}
