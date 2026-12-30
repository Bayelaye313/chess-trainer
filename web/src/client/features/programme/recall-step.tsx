"use client";

import { useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import type { ProgrammeSessionPayload } from "@/core/programme/dto";
import { CoachSays } from "./coach-stage";

const CHOICES = 3;

/** Le bon réflexe parmi ceux d'autres leçons de la semaine, à une place qui change d'une question à l'autre. */
function choicesFor(lessons: ProgrammeSessionPayload["recall"], index: number) {
  const others = Array.from({ length: lessons.length - 1 }, (_, i) => lessons[(index + i + 1) % lessons.length]).slice(0, CHOICES - 1);
  const place = index % (others.length + 1);
  return [...others.slice(0, place), lessons[index], ...others.slice(place)];
}

/** Jour 7 : le coach interroge sur chaque leçon de la semaine. */
export function RecallStep({ lessons, onDone }: { lessons: ProgrammeSessionPayload["recall"]; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const lesson = lessons[index];
  const isLast = index + 1 === lessons.length;
  const isRight = picked === lesson.id;
  return (
    <div className="mx-auto max-w-[640px] space-y-4">
      <p className="text-sm text-foreground-muted">
        Leçon {index + 1} sur {lessons.length}
      </p>
      <CoachSays tone={picked === null ? "neutral" : isRight ? "success" : "warning"} title={picked === null ? `${lesson.brief.titre} : quel est le bon réflexe ?` : isRight ? "Exactement." : "C'était un autre."}>
        <p>{lesson.brief.question}</p>
      </CoachSays>
      <ul className="space-y-2">
        {choicesFor(lessons, index).map(({ id, brief }) => {
          const isAnswer = id === lesson.id;
          return (
            <li key={id}>
              <button
                type="button"
                disabled={picked !== null}
                onClick={() => setPicked(id)}
                className={cx(
                  "flex min-h-14 w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors",
                  picked === null ? "border-border bg-surface hover:border-border-strong hover:bg-surface-muted" : isAnswer ? "border-success bg-success/8" : id === picked ? "border-danger bg-danger/8" : "border-border text-foreground-muted",
                )}
              >
                <span className="min-w-0 flex-1">{brief.reflexe}</span>
                {picked !== null && isAnswer && <Check aria-label="Bonne réponse" className="size-5 shrink-0 text-success" />}
                {picked === id && !isAnswer && <X aria-label="Ta réponse" className="size-5 shrink-0 text-danger" />}
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== null && (
        <Button
          variant="primary"
          onClick={() => {
            if (isLast) return onDone();
            setIndex(index + 1);
            setPicked(null);
          }}
        >
          {isLast ? "Passer au test" : "Leçon suivante"}
          <ArrowRight aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
