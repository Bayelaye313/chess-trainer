import { CircleCheck } from "lucide-react";
import type { Area, AreaId } from "@/core/training/diagnosis";
import { STUCK_MIN_GAMES, type FollowUp } from "@/core/training/follow-up";
import { plural } from "./progress-measure";

const number = (value: number, digits = 1) => value.toLocaleString("fr-FR", { maximumFractionDigits: digits });
const seconds = (value: number) => `${number(value, 0)}\u00a0s`;
const points = (value: number) => `${number(value)}\u00a0pt${value >= 2 ? "s" : ""}`;
const percent = (value: number) => `${number(100 * value, 0)}\u00a0%`;

interface Exercise {
  href: string;
  label: string;
}

interface AreaText {
  name: string;
  /** Titre quand c'est la faiblesse principale. */
  weakness: string;
  /** Ce que mesurent les deux chiffres. */
  measure: string;
  format: (value: number) => string;
  exercise: Exercise;
  /** Proposé quand l'exercice ne suffit pas ; seulement là où le suivi existe. */
  alternative?: Exercise & { why: string };
}

const PER_MOVE = "chances de gain perdues par coup";
const SAVE_TIME = { href: "/entrainer/decide-vite", label: "Décide vite", why: "Essaie plutôt de garder du temps dès l'ouverture, pour ne pas finir sous la minute." };
const REVIEW = { href: "/entrainer", label: "Réviser mes erreurs", why: "Essaie plutôt de réviser les erreurs de tes parties : elles viennent des mêmes positions." };
/** Textes et exercice de chaque domaine, pour Progrès et « Aujourd'hui ». */
export const AREA: Record<AreaId, AreaText> = {
  opening_time: { name: "Temps dans l'ouverture", weakness: "Tu perds trop de temps dans l'ouverture", measure: "pris pour tes 15 premiers coups", format: seconds, exercise: { href: "/entrainer/decide-vite", label: "Décide vite" }, alternative: { href: "/entrainer/reflechir", label: "Réfléchir ou jouer ?", why: "Essaie plutôt de repérer les positions calmes : plusieurs coups s'y valent presque toujours, une longue réflexion y sert rarement." } },
  opening: { name: "Coups d'ouverture", weakness: "Tes coups d'ouverture te coûtent", measure: PER_MOVE, format: points, exercise: { href: "/ouvertures", label: "Travailler mes ouvertures" } },
  middlegame: { name: "Milieu de partie", weakness: "Tu perds pied en milieu de partie", measure: `${PER_MOVE}, avec plus d'une minute`, format: points, exercise: { href: "/entrainer", label: "Réviser mes erreurs" } },
  endgame: { name: "Finale", weakness: "Tes finales te coûtent", measure: `${PER_MOVE}, avec plus d'une minute`, format: points, exercise: { href: "/entrainer", label: "Réviser mes erreurs" } },
  low_clock: { name: "Sous la minute", weakness: "Tu joues mal quand le temps manque", measure: `${PER_MOVE}, avec moins d'une minute`, format: points, exercise: { href: "/jouer/terminer", label: "Termine ta partie" }, alternative: SAVE_TIME },
  missed_mistakes: { name: "Erreurs adverses", weakness: "Tu laisses passer les erreurs adverses", measure: "de grosses erreurs non punies", format: percent, exercise: { href: "/entrainer/occasions", label: "Y a-t-il quelque chose ?" }, alternative: REVIEW },
  wasted_advantage: { name: "Avantages", weakness: "Tu gâches tes avantages", measure: "de parties gagnantes non gagnées", format: percent, exercise: { href: "/jouer/terminer", label: "Termine ta partie" }, alternative: REVIEW },
  lost_on_time: { name: "Chutes de pendule", weakness: "Tu perds trop souvent au temps", measure: "de parties perdues au temps", format: percent, exercise: { href: "/jouer/terminer", label: "Termine ta partie" }, alternative: SAVE_TIME },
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

/** L'exercice à faire maintenant : l'autre, si le premier n'a pas suffi. */
export function nextExercise(id: AreaId, followUp: FollowUp | null): Exercise {
  return (followUp?.stage === "stuck" && AREA[id].alternative) || AREA[id].exercise;
}

/** Ce que les parties disent depuis le premier exercice. */
export function followUpText({ id, stage, games, practiceDays, before, after }: FollowUp): string {
  const { format, alternative } = AREA[id];
  const versus = (figures: FollowUp["before"]) => (figures ? `${format(figures.player)} contre ${format(figures.opponent)}` : "—");
  switch (stage) {
    case "running":
      if (games === 0) return "Exercice commencé : tes prochaines parties diront s'il t'aide.";
      return games < STUCK_MIN_GAMES
        ? `${plural(games, "partie")} depuis ton premier exercice : trop tôt pour conclure, il en faut souvent une cinquantaine.`
        : `${games} parties depuis ton premier exercice : ${versus(after)}. Pas encore de conclusion sûre, continue.`;
    case "better":
      return `Tu progresses : ${versus(after)} depuis l'exercice, au lieu de ${versus(before)}. Continue, il reste un écart.`;
    case "spoiled":
      return `Tu vas plus vite (${versus(after)}, au lieu de ${versus(before)}), mais tes coups d'ouverture sont moins bons. Garde quelques secondes pour vérifier.`;
    case "fixed":
      return `${versus(after)} depuis l'exercice, au lieu de ${versus(before)}.`;
    case "unpracticed":
      return `L'écart est toujours là après ${games} parties (${versus(after)}), mais tu n'as fait l'exercice que ${plural(practiceDays, "jour")}. Fais-le encore avant d'en changer.`;
    case "stuck":
      return `L'exercice ne suffit pas : ${versus(after)} après ${games} parties. ${alternative?.why ?? ""}`;
  }
}

/** « Réglé : temps dans l'ouverture ». */
export function FixedLine({ followUp }: { followUp: FollowUp }) {
  return (
    <p className="flex items-start gap-2 text-sm">
      <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
      <span>
        <span className="font-medium">Réglé : {AREA[followUp.id].name.toLowerCase()}.</span> <span className="text-foreground-muted">{followUpText(followUp)}</span>
      </span>
    </p>
  );
}
