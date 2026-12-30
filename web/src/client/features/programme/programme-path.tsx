"use client";

import { useState } from "react";
import { Loader2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { LessonStars } from "./lesson-stars";
import type { LessonNode, ProgrammeOverview } from "@/core/programme/dto";

type Stage = ProgrammeOverview["phases"][number];

/** Les cinq étapes, toutes ouvertes : l'élève prend n'importe quelle leçon, ou déplace son parcours. */
export function ProgrammePath({ stages, todayKey, disabled, onStart, onMove }: { stages: readonly Stage[]; todayKey: string; disabled: boolean; onStart: (key: string) => void; onMove: (index: number) => void }) {
  const [shown, setShown] = useState(() => stages.find(({ status }) => status === "en_cours")!.index);
  const stage = stages.find(({ index }) => index === shown)!;
  const weeks = [...Map.groupBy(stage.lessons, ({ semaine }) => semaine)];
  return (
    <div className="space-y-5">
      <div role="group" aria-label="Étapes du parcours" className="flex gap-2 overflow-x-auto p-1 [scrollbar-width:none]">
        {stages.map(({ index, eloDebut, eloFin, status, lessons }) => (
          <button
            key={index}
            type="button"
            aria-pressed={index === shown}
            onClick={() => setShown(index)}
            className={cx("min-h-14 min-w-32 flex-1 rounded-lg border px-3 py-2 text-left transition-colors", index === shown ? "border-accent bg-accent/8" : "border-border bg-surface hover:bg-surface-muted")}
          >
            <span className="flex items-center gap-1.5 text-sm font-semibold">
              Étape {index}
              {status === "en_cours" && <MapPin aria-label="Tu es ici" className="size-4 text-accent" />}
            </span>
            <span className="block text-xs text-foreground-muted">
              {eloDebut} à {eloFin} · {lessons.filter(({ stars }) => stars > 0).length}/{lessons.length}
            </span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold tracking-tight">{stage.titre}</h3>
        {stage.status !== "en_cours" && (
          <Button onClick={() => onMove(stage.index)} disabled={disabled}>
            {disabled ? <Loader2 aria-hidden="true" className="animate-spin" /> : <MapPin aria-hidden="true" />}
            Continuer mon parcours ici
          </Button>
        )}
      </div>
      <ol className="space-y-5">
        {weeks.map(([semaine, lessons]) => (
          <li key={semaine}>
            <p className="mb-2 text-sm font-medium text-foreground-muted">Semaine {semaine}</p>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {lessons.map((lesson) => (
                <li key={lesson.key}>
                  <LessonButton lesson={lesson} isToday={lesson.key === todayKey} disabled={disabled} onStart={onStart} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}

function LessonButton({ lesson: { key, titre, stars }, isToday, disabled, onStart }: { lesson: LessonNode; isToday: boolean; disabled: boolean; onStart: (key: string) => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-current={isToday ? "step" : undefined}
      onClick={() => onStart(key)}
      className={cx("flex min-h-12 w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors", isToday ? "border-accent bg-accent/8 font-semibold" : "border-border bg-surface hover:bg-surface-muted")}
    >
      <span className="min-w-0">{titre}</span>
      <LessonStars stars={stars} className="shrink-0" />
    </button>
  );
}
