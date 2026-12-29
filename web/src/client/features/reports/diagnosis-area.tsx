import type { Area, AreaId } from "@/core/training/diagnosis";

const number = (value: number, digits = 1) => value.toLocaleString("fr-FR", { maximumFractionDigits: digits });
const seconds = (value: number) => `${number(value, 0)}\u00a0s`;
const points = (value: number) => `${number(value)}\u00a0pt${value >= 2 ? "s" : ""}`;
const percent = (value: number) => `${number(100 * value, 0)}\u00a0%`;

interface AreaText {
  name: string;
  /** Titre quand c'est la faiblesse principale. */
  weakness: string;
  /** Ce que mesurent les deux chiffres. */
  measure: string;
  format: (value: number) => string;
  exercise: { href: string; label: string };
}

const PER_MOVE = "chances de gain perdues par coup";
/** Textes et exercice de chaque domaine, pour Progrès et « Aujourd'hui ». */
export const AREA: Record<AreaId, AreaText> = {
  opening_time: { name: "Temps dans l'ouverture", weakness: "Tu perds trop de temps dans l'ouverture", measure: "pris pour tes 15 premiers coups", format: seconds, exercise: { href: "/entrainer/decide-vite", label: "Décide vite" } },
  opening: { name: "Coups d'ouverture", weakness: "Tes coups d'ouverture te coûtent", measure: PER_MOVE, format: points, exercise: { href: "/ouvertures", label: "Travailler mes ouvertures" } },
  middlegame: { name: "Milieu de partie", weakness: "Tu perds pied en milieu de partie", measure: `${PER_MOVE}, avec plus d'une minute`, format: points, exercise: { href: "/entrainer", label: "Réviser mes erreurs" } },
  endgame: { name: "Finale", weakness: "Tes finales te coûtent", measure: `${PER_MOVE}, avec plus d'une minute`, format: points, exercise: { href: "/entrainer", label: "Réviser mes erreurs" } },
  low_clock: { name: "Sous la minute", weakness: "Tu joues mal quand le temps manque", measure: `${PER_MOVE}, avec moins d'une minute`, format: points, exercise: { href: "/jouer/terminer", label: "Termine ta partie" } },
  missed_mistakes: { name: "Erreurs adverses", weakness: "Tu laisses passer les erreurs adverses", measure: "de grosses erreurs non punies", format: percent, exercise: { href: "/entrainer/occasions", label: "Y a-t-il quelque chose ?" } },
  wasted_advantage: { name: "Avantages", weakness: "Tu gâches tes avantages", measure: "de parties gagnantes non gagnées", format: percent, exercise: { href: "/jouer/terminer", label: "Termine ta partie" } },
  lost_on_time: { name: "Chutes de pendule", weakness: "Tu perds trop souvent au temps", measure: "de parties perdues au temps", format: percent, exercise: { href: "/jouer/terminer", label: "Termine ta partie" } },
};

/** Le chiffre du joueur contre celui de ses adversaires. */
export function Versus({ area: { id, player, opponent } }: { area: Area }) {
  const { format, measure } = AREA[id];
  if (player === null || opponent === null) return null;
  return (
    <>
      <span className="font-mono text-foreground">{format(player)}</span> contre <span className="font-mono text-foreground">{format(opponent)}</span> pour tes adversaires · {measure}
    </>
  );
}
