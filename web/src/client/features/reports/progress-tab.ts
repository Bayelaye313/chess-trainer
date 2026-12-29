/** Onglets de Progrès (`/rapport?onglet=`), lus par la page serveur et par `ProgressTabs`. */
export const PROGRESS_TABS = ["jeu", "pendule", "ouvertures"] as const;

export type ProgressTab = (typeof PROGRESS_TABS)[number];

/** Valeur absente ou inconnue : premier onglet. */
export function parseProgressTab(value: string | string[] | undefined): ProgressTab {
  return PROGRESS_TABS.find((tab) => tab === value) ?? "jeu";
}
