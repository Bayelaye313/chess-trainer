"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProgrammeSessionPayload } from "@/core/programme/dto";
import { CoachSays } from "./coach-stage";

/** Jour 7 : le coach interroge sur chaque leçon de la semaine avant de montrer la réponse. */
export function RecallStep({ lessons, onDone }: { lessons: ProgrammeSessionPayload["recall"]; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);
  const { brief } = lessons[index];
  const isLast = index + 1 === lessons.length;
  return (
    <div className="mx-auto max-w-[640px] space-y-4">
      <p className="text-sm text-foreground-muted">
        Leçon {index + 1} sur {lessons.length}
      </p>
      <CoachSays tone={shown ? "success" : "neutral"} title={`${brief.titre} : quel était le réflexe ?`}>
        <p>{shown ? brief.reflexe : "Dis-le à voix haute avant de regarder la réponse."}</p>
      </CoachSays>
      {shown ? (
        <Button
          variant="primary"
          onClick={() => {
            if (isLast) return onDone();
            setIndex(index + 1);
            setShown(false);
          }}
        >
          {isLast ? "Passer au test" : "Leçon suivante"}
          <ArrowRight aria-hidden="true" />
        </Button>
      ) : (
        <Button variant="primary" onClick={() => setShown(true)}>
          Voir la réponse
        </Button>
      )}
    </div>
  );
}
