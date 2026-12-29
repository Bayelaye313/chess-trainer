"use client";

/**
 * Orchestrateur de l'onglet « Entraîner » : bascule entre le dashboard des
 * decks et la session de puzzle en cours. `initialDecks` vient du Server
 * Component (`app/entrainer/page.tsx`, voir `listDeckOverviews`) ; on ne
 * retourne au dashboard qu'après un aller-retour serveur pour rafraîchir les
 * compteurs (les cartes qu'on vient de réviser ne sont plus dues).
 */
import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Eye, Hourglass, ShieldCheck, Timer, type LucideIcon } from "lucide-react";
import { SectionSwitcher, TRAINING_SECTIONS } from "@/components/ui/section-switcher";
import type { DeckId } from "@/core/chess/decks";
import { getDeckOverviews } from "@/server/actions/practice";
import type { DeckOverview } from "@/server/queries/reviews";
import { DeckDashboard } from "./deck-dashboard";
import { OpeningMistakesHub } from "./opening-mistakes-hub";
import { PuzzleSession } from "./puzzle-session";

function ExerciseLink({ href, icon: Icon, title, detail }: { href: string; icon: LucideIcon; title: string; detail: string }) {
  return (
    <Link href={href} className="flex min-h-16 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:bg-surface-muted">
      <Icon aria-hidden="true" className="size-5 shrink-0 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-foreground-muted">{detail}</span>
      </span>
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
    </Link>
  );
}

export function ReviewsScreen({ initialDecks }: { initialDecks: DeckOverview[] }) {
  const [decks, setDecks] = useState(initialDecks);
  const [selectedDeck, setSelectedDeck] = useState<DeckId | null>(null);
  const [mistakesHubOpen, setMistakesHubOpen] = useState(false);

  async function exitSession() {
    setSelectedDeck(null);
    setDecks(await getDeckOverviews());
  }

  if (selectedDeck) {
    return <PuzzleSession deckId={selectedDeck} onExit={exitSession} />;
  }

  if (mistakesHubOpen) {
    return <OpeningMistakesHub onExit={() => setMistakesHubOpen(false)} />;
  }

  return (
    <>
      <SectionSwitcher links={TRAINING_SECTIONS} label="Sections de S'entraîner" />
      <DeckDashboard decks={decks} onSelect={setSelectedDeck} onOpenMistakesHub={() => setMistakesHubOpen(true)}>
        <div className="mb-6 grid gap-3 md:grid-cols-2">
          <ExerciseLink href="/entrainer/occasions" icon={Eye} title="Y a-t-il quelque chose ?" detail="Ton adversaire vient de jouer : s'est-il trompé, ou pas ?" />
          <ExerciseLink href="/entrainer/decide-vite" icon={Timer} title="Décide vite" detail="Un coup d'ouverture correct, en 8 secondes." />
          <ExerciseLink href="/entrainer/reflechir" icon={Hourglass} title="Réfléchir ou jouer ?" detail="Repère les positions qui méritent ton temps." />
          <ExerciseLink href="/entrainer/coup-sur" icon={ShieldCheck} title="Ce coup est-il sûr ?" detail="Vérifie un coup avant de le jouer, sur tes propres erreurs." />
        </div>
      </DeckDashboard>
    </>
  );
}
