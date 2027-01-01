import { COST_TEXT } from "@/client/features/reports/cost-text";
import type { DayStep, DayStepId } from "@/core/training/day-session";
import type { ObjectiveId } from "@/core/training/objective";

const TEXT: Record<DayStepId, { title: string; detail: string; unit: string }> = {
  debrief: { title: "Débrief", detail: "Les coups qui t'ont coûté le plus cher dans tes dernières parties, un par partie.", unit: "moment" },
  rappels: { title: "Est-ce que ça reste ?", detail: "Des positions de débrief que tu n'avais pas trouvées, quelques jours après.", unit: "position" },
  objectif: { title: "Ton objectif", detail: "L'exercice de ton objectif, en série courte.", unit: "position" },
  sprint: { title: "Le sprint", detail: "Des fins de tes parties, dix coups en trente secondes : c'est là que tu laisses filer des points.", unit: "sprint" },
  echanges: { title: "Tes échanges à refaire", detail: "Des positions où tu n'avais pas fait le bon choix entre échanger et garder.", unit: "position" },
  finale: { title: "Ta finale à refaire", detail: "Une finale gagnante qui t'a échappé à l'entraînement. Cette fois, gagne-la d'une traite.", unit: "finale" },
  erreurs: { title: "Tes erreurs", detail: "Des erreurs de tes parties, avant que tu ne les oublies.", unit: "exercice" },
};

export function dayStepText(id: DayStepId, objective: ObjectiveId | null) {
  const exercise = id === "objectif" && objective ? COST_TEXT[objective].exercise : null;
  return exercise ? { ...TEXT[id], title: exercise.label } : TEXT[id];
}

export const dayStepHref = (id: DayStepId) => `/seance?etape=${id}`;

/** « 3 moments », ou « encore 2 moments » si l'étape est commencée. */
export function describeLeft({ id, done, left }: DayStep): string {
  return `${done > 0 ? "encore " : ""}${left} ${TEXT[id].unit}${left > 1 ? "s" : ""}`;
}
