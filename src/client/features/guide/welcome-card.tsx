"use client";

import { useEffect, useState } from "react";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { scopedGet, scopedSet } from "@/client/storage/user-storage";
import { GuideSheet } from "./guide-sheet";

const DISMISSED_KEY = "chess-trainer:welcome-dismissed";

const STEPS = [
  { title: "Fais ta séance", detail: "Des exercices tirés de tes parties." },
  { title: "Joue une partie", detail: "Contre un bot, ou sur Chess.com / Lichess." },
  { title: "Relis-la", detail: "Tes erreurs alimentent la séance suivante." },
] as const;

/** Mode d'emploi en trois étapes, sur l'accueil jusqu'à « J'ai compris ». Le guide reste dans l'en-tête. */
export function WelcomeCard() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture d'une préférence locale après montage
      setVisible(scopedGet("local", DISMISSED_KEY) === null);
    } catch {
      // Stockage indisponible : le guide de l'en-tête suffit.
    }
  }, []);
  if (!visible) return null;

  function dismiss() {
    setVisible(false);
    try {
      scopedSet("local", DISMISSED_KEY, "1");
    } catch {
      // La carte reviendra à la prochaine visite.
    }
  }

  return (
    <section aria-labelledby="bienvenue-titre" className="rounded-lg bg-surface-muted p-4 sm:p-5">
      <h2 id="bienvenue-titre" className="font-display text-lg font-bold">
        Comment ça marche
      </h2>
      <ol className="mt-3 grid gap-3 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-3">
            <span aria-hidden="true" className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-sm font-bold text-accent-foreground">
              {index + 1}
            </span>
            <span>
              <span className="block text-sm font-semibold">{step.title}</span>
              <span className="block text-sm text-foreground-muted">{step.detail}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={dismiss}>J&apos;ai compris</Button>
        <GuideSheet
          trigger={
            <Button variant="ghost">
              <Compass aria-hidden="true" />
              Voir tout ce que je peux faire
            </Button>
          }
        />
      </div>
    </section>
  );
}
