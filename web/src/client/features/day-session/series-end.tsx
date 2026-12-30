"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ArrowRight, ChessKnight, CircleCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

interface Target {
  href: string;
  label: string;
}

interface DaySessionPlace {
  /** `null` : c'était la dernière étape. */
  next: Target | null;
  /** Où aller jouer, une fois la séance finie. */
  play: Target;
  /** La séance a été raccourcie : il reste de quoi travailler. */
  hasMore: boolean;
}

const DaySessionContext = createContext<(DaySessionPlace & { isEnded: boolean; setEnded: (isEnded: boolean) => void }) | null>(null);

/** Les exercices affichés dedans mènent à l'étape suivante de la séance. */
export function DaySessionProvider({ next, play, hasMore, children }: DaySessionPlace & { children: ReactNode }) {
  const [isEnded, setEnded] = useState(false);
  return <DaySessionContext value={{ next, play, hasMore, isEnded, setEnded }}>{children}</DaySessionContext>;
}

/** Une fois la série finie, « Étape suivante » prend le relais. */
export function SkipStep() {
  const place = useContext(DaySessionContext);
  if (!place?.next || place.isEnded) return null;
  return (
    <ButtonLink href={place.next.href} variant="ghost">
      Passer<span className="sr-only sm:not-sr-only"> cette étape</span>
    </ButtonLink>
  );
}

/** Les boutons de fin de série : `children` hors séance, la suite de la séance dedans. */
export function SeriesEnd({ children }: { children?: ReactNode }) {
  const place = useContext(DaySessionContext);
  const setEnded = place?.setEnded;
  useEffect(() => {
    setEnded?.(true);
    return () => setEnded?.(false);
  }, [setEnded]);
  if (!place) return <div className="flex flex-wrap gap-2">{children}</div>;
  const { next, play, hasMore } = place;
  if (next) {
    return (
      <div className="flex flex-wrap gap-2">
        <ButtonLink href={next.href} variant="primary" data-primary-action>
          Étape suivante : {next.label}
          <ArrowRight aria-hidden="true" />
        </ButtonLink>
        <ButtonLink href="/">M&apos;arrêter là</ButtonLink>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-lg font-semibold">
        <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-success" />
        Ta séance est terminée
      </p>
      {hasMore && <p className="text-sm text-foreground-muted">Encore du temps ? Tu peux la prolonger depuis l&apos;accueil.</p>}
      <div className="flex flex-wrap gap-2">
        <ButtonLink href={play.href} variant="primary" data-primary-action>
          <ChessKnight aria-hidden="true" />
          {play.label}
        </ButtonLink>
        <ButtonLink href="/">Retour à l&apos;accueil</ButtonLink>
      </div>
    </div>
  );
}
