"use client";

/** Accueil de l'Académie : ce qu'il faut revoir, le prochain pattern, puis toute la collection. */
import type { ReactNode } from "react";
import { ArrowRight, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cx } from "@/components/ui/cx";
import { Disclosure } from "@/components/ui/disclosure";
import { PageHeader } from "@/components/ui/page-header";
import { SectionSwitcher, TRAINING_SECTIONS } from "@/components/ui/section-switcher";
import { CoachSays } from "@/client/features/programme/coach-stage";
import { LivingBoard } from "@/client/features/programme/living-board";
import { PATTERN_FAMILIES } from "@/core/patterns/catalog";
import { INTERVALS, strengthOf, type PatternStrength } from "@/core/patterns/memory";
import type { PatternCard, PatternOverview } from "@/core/patterns/types";

const STRENGTH_LABEL: Record<PatternStrength, string> = { nouveau: "À découvrir", fragile: "Fragile", solide: "Solide", ancre: "Ancré" };

interface PatternHomeProps {
  overview: PatternOverview;
  error: string | null;
  /** Famille ouverte d'emblée (`?famille=`), à la place de celle du prochain pattern. */
  openFamily: string | null;
  onOpen: (patternId: string) => void;
  onRecall: () => void;
  children: ReactNode;
}

export function PatternHome({ overview: { cards, dueCount, next }, error, openFamily, onOpen, onRecall, children }: PatternHomeProps) {
  const learned = cards.filter(({ stage }) => stage > 0).length;
  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-10">
      <div>
        <SectionSwitcher links={TRAINING_SECTIONS} label="Sections de S'entraîner" />
        <PageHeader title="Académie" description="Un pattern à la fois : tu le vois, tu le joues, puis je vérifie que tu t'en souviens." />
        {error && (
          <p role="alert" className="mb-4 text-sm text-danger">
            {error}
          </p>
        )}

        {dueCount > 0 && (
          <section aria-labelledby="rappel-titre" className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-accent bg-accent/8 p-5">
            <div className="min-w-0 flex-1 basis-64">
              <h2 id="rappel-titre" className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
                <Brain aria-hidden="true" className="size-5 text-accent" />
                Rappel du jour
              </h2>
              <p className="text-foreground-muted">
                {dueCount === 1 ? "Un pattern commence" : `${dueCount} patterns commencent`} à s&apos;effacer. Quelques positions mélangées, sans leur nom.
              </p>
            </div>
            <Button variant="primary" data-primary-action onClick={onRecall} className="w-full sm:w-auto">
              Rafraîchir ma mémoire
            </Button>
          </section>
        )}

        {next && (
          <section aria-labelledby="prochain-titre" className="grid gap-6 rounded-lg border border-border bg-surface p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center lg:gap-10">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-foreground-muted">
                  {next.isStarted ? "À terminer" : next.missedGames > 0 ? `Manqué dans ${next.missedGames} de tes parties` : "Prochain pattern"}
                </p>
                <h2 id="prochain-titre" className="font-display text-3xl font-extrabold tracking-tight">
                  {next.titre}
                </h2>
              </div>
              <CoachSays title="Le signal à repérer">
                <p>{next.signal}</p>
              </CoachSays>
              <Button variant={dueCount > 0 ? "secondary" : "primary"} data-primary-action={dueCount > 0 ? undefined : true} onClick={() => onOpen(next.id)} className="w-full sm:w-auto">
                  {next.isStarted ? "Reprendre" : "Apprendre ce pattern"}
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
            <div className="mx-auto w-full max-w-[340px]">
              <LivingBoard key={next.fen} fen={next.fen} line={next.line} />
            </div>
          </section>
        )}
      </div>

      <section aria-labelledby="collection-titre" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="collection-titre" className="font-display text-2xl font-extrabold tracking-tight">
            Ta collection
          </h2>
          <p className="text-sm text-foreground-muted">
            <span className="font-mono text-foreground">{learned}</span> pattern{learned > 1 ? "s" : ""} appris sur <span className="font-mono text-foreground">{cards.length}</span>
          </p>
        </div>
        <div className="border-b border-border">
          {PATTERN_FAMILIES.map(({ id, titre, description }) => {
            const members = cards.filter(({ famille }) => famille === id);
            const due = members.filter(({ isDue }) => isDue).length;
            return (
              <Disclosure
                key={id}
                id={`famille-${id}`}
                defaultOpen={openFamily ? id === openFamily : members.some((card) => card.id === next?.id)}
                summary={
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-display text-lg font-bold tracking-tight">{titre}</span>
                    {due > 0 && <span className="text-sm font-medium text-accent">{due} à revoir</span>}
                  </span>
                }
                meta={
                  <span className="font-mono">
                    {members.filter(({ stage }) => stage > 0).length}/{members.length}
                  </span>
                }
              >
                <p className="mb-2 text-sm text-foreground-muted">{description}</p>
                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {members.map((card) => (
                    <li key={card.id}>
                      <PatternTile card={card} onOpen={onOpen} />
                    </li>
                  ))}
                </ul>
              </Disclosure>
            );
          })}
        </div>
      </section>

      {children}
    </div>
  );
}

function PatternTile({ card: { id, titre, stage, isDue }, onOpen }: { card: PatternCard; onOpen: (id: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(id)}
      className={cx("flex h-full min-h-16 w-full flex-col justify-center gap-1.5 rounded-lg border bg-surface px-4 py-3 text-left transition-colors hover:bg-surface-muted", isDue ? "border-accent" : "border-border")}
    >
      <span className="font-medium">{titre}</span>
      <span className="flex items-center gap-2 text-sm text-foreground-muted">
        {stage > 0 && (
          <span aria-hidden="true" className="flex gap-0.5">
            {INTERVALS.map((_, index) => (
              <span key={index} className={cx("h-1.5 w-3 rounded-full", index < stage ? "bg-best" : "bg-border")} />
            ))}
          </span>
        )}
        <span className={cx(isDue && "font-medium text-accent")}>{isDue ? "À revoir" : STRENGTH_LABEL[strengthOf(stage)]}</span>
      </span>
    </button>
  );
}
