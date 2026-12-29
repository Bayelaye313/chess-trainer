/**
 * La phrase du coach en ouverture de revue : ce qu'il faut retenir de la
 * partie, en 2 ou 3 phrases. Gabarit déterministe (seuils sur la précision et
 * les compteurs de qualité), jamais de texte généré librement.
 */
import type { KeyMoment } from "./timeline";

export interface GameSummaryInput {
  accuracy: number | null;
  brilliants: number;
  criticals: number;
  blunders: number;
  keyMoments: readonly KeyMoment[];
}

function openingLine(accuracy: number | null): string {
  if (accuracy === null) return "Analyse partielle : pas assez de coups évalués pour juger ta précision.";
  if (accuracy >= 90) return `Partie très précise : ${accuracy} % de précision.`;
  if (accuracy >= 75) return `Partie solide : ${accuracy} % de précision.`;
  if (accuracy >= 55) return `Partie à deux vitesses : ${accuracy} % de précision, de bons moments mais aussi des trous d'air.`;
  return `Partie mouvementée : ${accuracy} % de précision seulement.`;
}

function highlightLine({ accuracy, brilliants, criticals, blunders }: GameSummaryInput): string | null {
  if (brilliants > 0) return `${brilliants} coup${brilliants > 1 ? "s" : ""} brillant${brilliants > 1 ? "s" : ""} au compteur, bravo.`;
  if (criticals > 0) return `Tu as trouvé ${criticals} fois le seul coup qui tenait la position.`;
  if (blunders > 0) return `${blunders} gaffe${blunders > 1 ? "s ont" : " a"} pesé lourd.`;
  // Sans coup évalué, « aucune gaffe » ne voudrait rien dire.
  return accuracy === null ? null : "Aucune gaffe du premier au dernier coup.";
}

function missedMatesLine(keyMoments: readonly KeyMoment[]): string | null {
  const missed = keyMoments.filter((moment) => moment.kind === "missed_mate").length;
  if (missed === 0) return null;
  return missed > 1 ? `Mais ${missed} mats forcés t'ont échappé.` : "Mais un mat forcé t'a échappé.";
}

export function buildGameSummary(input: GameSummaryInput): string {
  return [openingLine(input.accuracy), highlightLine(input), missedMatesLine(input.keyMoments)].filter(Boolean).join(" ");
}
