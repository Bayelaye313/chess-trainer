"use client";

/**
 * Orchestrateur de l'onglet « Entraîner » : bascule entre le dashboard des
 * decks et la session de puzzle en cours. `initialDecks` vient du Server
 * Component (`app/entrainer/page.tsx`, voir `listDeckOverviews`) ; on ne
 * retourne au dashboard qu'après un aller-retour serveur pour rafraîchir les
 * compteurs (les cartes qu'on vient de réviser ne sont plus dues).
 */
import { useEffect, useRef, useState } from "react";
import { AppLink } from "@/components/ui/app-link";
import { ArrowLeftRight, ChevronRight, Eye, Hourglass, LifeBuoy, Crown, Swords, ShieldCheck, Timer, Zap, type LucideIcon } from "lucide-react";
import { SectionSwitcher, TRAINING_SECTIONS } from "@/components/ui/section-switcher";
import { useUrlState } from "@/client/navigation/use-trail";
import { isDeckId } from "@/core/chess/decks";
import { getDeckOverviews } from "@/server/actions/practice";
import type { DeckOverview } from "@/server/queries/reviews";
import { DeckDashboard } from "./deck-dashboard";
import { OpeningMistakesHub } from "./opening-mistakes-hub";
import { PuzzleSession } from "./puzzle-session";

function ExerciseLink({ href, icon: Icon, title, detail }: { href: string; icon: LucideIcon; title: string; detail: string }) {
  return (
    <AppLink href={href} className="flex min-h-16 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:bg-surface-muted">
      <Icon aria-hidden="true" className="size-5 shrink-0 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-foreground-muted">{detail}</span>
      </span>
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-foreground-subtle" />
    </AppLink>
  );
}

export function ReviewsScreen({ initialDecks }: { initialDecks: DeckOverview[] }) {
  const [decks, setDecks] = useState(initialDecks);
  // Vue ouverte gardée dans l'adresse : « précédent » revient ici, pas à la page d'avant.
  const { params, setUrl } = useUrlState();
  const requested = params.get("deck");
  const selectedDeck = requested && isDeckId(requested) ? requested : null;

  // Session quittée, par le bouton ou par « précédent » : ses cartes ne sont plus dues.
  const lastDeck = useRef(selectedDeck);
  useEffect(() => {
    if (lastDeck.current && !selectedDeck) getDeckOverviews().then(setDecks, () => {});
    lastDeck.current = selectedDeck;
  }, [selectedDeck]);

  if (selectedDeck) {
    return <PuzzleSession key={selectedDeck} deckId={selectedDeck} onExit={() => setUrl({ deck: null }, "push")} />;
  }

  if (params.get("vue") === "erreurs") {
    return <OpeningMistakesHub onExit={() => setUrl({ vue: null }, "push")} />;
  }

  return (
    <>
      <SectionSwitcher links={TRAINING_SECTIONS} label="Sections de S'entraîner" />
      <DeckDashboard decks={decks} onSelect={(deck) => setUrl({ deck }, "push")} onOpenMistakesHub={() => setUrl({ vue: "erreurs" }, "push")}>
        <div className="mb-6 grid gap-3 md:grid-cols-2">
          <ExerciseLink href="/entrainer/occasions" icon={Eye} title="Y a-t-il quelque chose ?" detail="Ton adversaire vient de jouer : s'est-il trompé, ou pas ?" />
          <ExerciseLink href="/entrainer/decide-vite" icon={Timer} title="Décide vite" detail="Un coup d'ouverture correct, en 8 secondes." />
          <ExerciseLink href="/entrainer/reflechir" icon={Hourglass} title="Réfléchir ou jouer ?" detail="Repère les positions qui méritent ton temps." />
          <ExerciseLink href="/entrainer/coup-sur" icon={ShieldCheck} title="Ce coup est-il sûr ?" detail="Vérifie un coup avant de le jouer, sur tes propres erreurs." />
          <ExerciseLink href="/entrainer/limite-la-casse" icon={LifeBuoy} title="Limite la casse" detail="Juste après ta faute, tiens trois coups sans en refaire une." />
          <ExerciseLink href="/entrainer/que-menace-t-il" icon={Swords} title="Que menace-t-il ?" detail="Lis la menace cachée dans un coup calme, puis réponds-y." />
          <ExerciseLink href="/entrainer/echanger" icon={ArrowLeftRight} title="Échanger ou garder ?" detail="Un échange est possible : te rend-il service, ou pas ?" />
          <ExerciseLink href="/entrainer/finales" icon={Crown} title="Gagne ta finale" detail="Une finale gagnante qui t'a échappé, à mener jusqu'au mat." />
          <ExerciseLink href="/entrainer/sprint" icon={Zap} title="Le sprint" detail="La fin d'une de tes parties : dix coups à tenir en trente secondes." />
        </div>
      </DeckDashboard>
    </>
  );
}
