import type { WorkKind } from "@/server/queries/week-report";

export const WORK_LABEL: Record<WorkKind, string> = {
  debrief: "Débrief et rappels",
  puzzle: "Cartes d'erreurs",
  safe_move: "Ce coup est-il sûr\u00a0?",
  opportunity: "Y a-t-il quelque chose\u00a0?",
  limit_damage: "Limite la casse",
  endgame: "Gagne ta finale",
  sprint: "Le sprint",
  trade: "Échanger ou garder\u00a0?",
  threat: "Que menace-t-il\u00a0?",
  quick_decision: "Décide vite",
  think_or_play: "Réfléchir ou jouer\u00a0?",
  game: "Termine ta partie",
  pattern: "Patterns de l'Académie",
  programme: "Programme",
  opening: "Ouvertures",
  trap: "Pièges",
  review: "Moments de parties relus",
};

const DAY = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });

/** « Du 21 au 27 décembre », « Du 28 décembre au 3 janvier ». */
export function formatWeek(start: Date): string {
  const end = new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
  const from = start.getUTCMonth() === end.getUTCMonth() ? String(start.getUTCDate()) : DAY.format(start);
  return `Du ${from === "1" ? "1er" : from.replace(/^1 /, "1er ")} au ${DAY.format(end).replace(/^1 /, "1er ")}`;
}

export const weekHref = (start: Date) => `/rapport/semaine?semaine=${start.toISOString().slice(0, 10)}`;
