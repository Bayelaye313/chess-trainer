import type { CostId, FAULT_COSTS } from "@/core/training/point-costs";

interface CostText {
  name: string;
  detail: string;
}
type FaultText = CostText & { exercise: { href: string; label: string } };

const SMALL = "moins de 10 points de chances de gain par coup";
/** Textes et exercice de chaque ligne, pour Progrès ; l'exercice sert aussi à « Aujourd'hui ». */
export const COST_TEXT: Record<(typeof FAULT_COSTS)[number], FaultText> & Record<CostId, CostText & Partial<FaultText>> = {
  big_error: { name: "Grosses erreurs", detail: "un seul coup retourne une position tenable", exercise: { href: "/entrainer/coup-sur", label: "Ce coup est-il sûr\u00a0?" } },
  missed_chance: { name: "Occasions manquées", detail: "il s'est trompé, tu lui as rendu l'avantage", exercise: { href: "/entrainer/occasions", label: "Y a-t-il quelque chose\u00a0?" } },
  fault: { name: "Autres fautes", detail: "10 à 20 points de chances de gain perdus, ou une position déjà difficile", exercise: { href: "/entrainer", label: "Réviser mes erreurs" } },
  chained: { name: "Fautes enchaînées", detail: "dans les deux coups après une autre faute", exercise: { href: "/entrainer/limite-la-casse", label: "Limite la casse" } },
  flag: { name: "Pendule tombée", detail: "ce que valait encore ta position", exercise: { href: "/jouer/terminer", label: "Termine ta partie" } },
  small_opening: { name: "Dans l'ouverture", detail: SMALL },
  small_middlegame: { name: "En milieu de partie", detail: SMALL },
  small_endgame: { name: "En finale", detail: SMALL },
};

export const formatCost = (value: number) => value.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
