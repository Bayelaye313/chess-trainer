"use client";

import type { ReactNode } from "react";
import { GraduationCap } from "lucide-react";
import { COACH_BUBBLE_CLASS, COACH_ICON_CLASS, COACH_TONE_CLASS, type CoachTone } from "@/components/ui/coach";
import { cx } from "@/components/ui/cx";

/** L'échiquier d'un côté, le coach de l'autre : la même mise en page pour toutes les étapes. */
export function CoachStage({ board, children }: { board: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,560px)_minmax(300px,1fr)] lg:items-start lg:gap-8">
      <section aria-label="Position" className="on-brand brand-panel board-stage mx-auto w-full max-w-[560px]">
        {board}
      </section>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

/** Ce que dit le coach. Annoncé aux lecteurs d'écran à chaque nouvelle phrase. */
export function CoachSays({ tone = "neutral", title, children }: { tone?: CoachTone; title?: ReactNode; children?: ReactNode }) {
  return (
    <div aria-live="polite" className={cx(COACH_BUBBLE_CLASS, COACH_TONE_CLASS[tone])}>
      <GraduationCap aria-hidden="true" className={COACH_ICON_CLASS} />
      <div className="min-w-0 space-y-1.5 text-base leading-relaxed">
        {title && <p className="font-semibold text-foreground">{title}</p>}
        {children}
      </div>
    </div>
  );
}
