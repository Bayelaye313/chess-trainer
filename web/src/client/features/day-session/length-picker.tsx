"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { cx } from "@/components/ui/cx";
import type { SessionLength } from "@/core/training/day-session";
import { chooseSessionLength } from "@/server/actions/day-session";

/** « Combien de temps as-tu ? » : la durée choisie est retenue pour les jours suivants. `selected` indéfini : aucune n'est en cours. */
export function LengthPicker({ title, lengths, selected }: { title: string; lengths: readonly Exclude<SessionLength, null>[]; selected?: SessionLength }) {
  const [pending, startTransition] = useTransition();
  const [clicked, setClicked] = useState<SessionLength>(null);
  const [failed, setFailed] = useState(false);

  function choose(length: SessionLength) {
    setClicked(length);
    startTransition(async () => {
      try {
        await chooseSessionLength(length);
        setFailed(false);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <div role="group" aria-labelledby="duree-titre" className="mt-4">
      <p id="duree-titre" className="text-sm text-foreground-muted">
        {title}
      </p>
      <div className="mt-1.5 grid max-w-md auto-cols-fr grid-flow-col gap-2">
        {[...lengths, null].map((length) => (
          <button
            key={length}
            type="button"
            aria-pressed={selected === length}
            disabled={pending}
            onClick={() => choose(length)}
            className={cx(
              "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border px-2 text-sm font-semibold transition-colors",
              selected === length ? "border-transparent bg-accent text-accent-foreground" : "border-border-strong text-foreground hover:bg-surface-muted",
            )}
          >
            {pending && clicked === length && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
            {length ? `${length} min` : "Tout"}
          </button>
        ))}
      </div>
      {failed && (
        <p role="alert" className="mt-1.5 text-sm text-foreground">
          Ton choix n&apos;a pas pu être enregistré. Réessaie.
        </p>
      )}
    </div>
  );
}
