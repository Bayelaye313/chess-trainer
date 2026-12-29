"use client";

import { useState, type ReactNode } from "react";
import { BookOpen, ChartLine, Timer } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PROGRESS_TABS, type ProgressTab } from "./progress-tab";

const TAB: Record<ProgressTab, { label: string; icon: typeof Timer }> = {
  jeu: { label: "Mon jeu", icon: ChartLine },
  pendule: { label: "La pendule", icon: Timer },
  ouvertures: { label: "Mes ouvertures", icon: BookOpen },
};

/**
 * Progrès, une question à la fois. L'onglet est gardé dans l'adresse
 * (`?onglet=`) : le retour depuis une fiche retombe sur le bon.
 */
export function ProgressTabs({ initial, panels }: { initial: ProgressTab; panels: Record<ProgressTab, ReactNode> }) {
  const [tab, setTab] = useState<ProgressTab>(initial);

  function select(value: string) {
    const next = value as ProgressTab;
    setTab(next);
    window.history.replaceState(null, "", next === "jeu" ? "/rapport" : `/rapport?onglet=${next}`);
  }

  return (
    <Tabs value={tab} onValueChange={select}>
      <TabsList aria-label="Sections de Progrès">
        {PROGRESS_TABS.map((value) => {
          const { label, icon: Icon } = TAB[value];
          return (
            <TabsTrigger key={value} value={value} className="max-sm:px-2 max-sm:[&_svg]:hidden">
              <Icon aria-hidden="true" />
              {label}
            </TabsTrigger>
          );
        })}
      </TabsList>
      {PROGRESS_TABS.map((value) => (
        <TabsContent key={value} value={value} className="space-y-8">
          {panels[value]}
        </TabsContent>
      ))}
    </Tabs>
  );
}
