"use client";

import type { ReactNode } from "react";
import { BookOpen, ChartLine, Timer } from "lucide-react";
import { useUrlState } from "@/client/navigation/use-trail";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { parseProgressTab, PROGRESS_TABS, type ProgressTab } from "./progress-tab";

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
  const { params, setUrl } = useUrlState();
  const value = params.get("onglet");
  const tab = value === null ? initial : parseProgressTab(value);

  return (
    <Tabs value={tab} onValueChange={(next) => setUrl({ onglet: next })}>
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
