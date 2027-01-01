import { ArrowRight } from "lucide-react";
import type { EndgameCourse, EndgameGesture } from "@/core/training/endgame-method";
import { AppLink } from "@/components/ui/app-link";

/** Le réflexe à retenir pour chaque geste manqué. */
export const GESTURE: Record<EndgameGesture, { title: string; rule: string }> = {
  hanging: { title: "Surveille tes pièces", rule: "Avant de jouer, regarde ce qu'il peut prendre." },
  take: { title: "Regarde les prises", rule: "Une de ses pièces pouvait être gagnée tout de suite." },
  king: { title: "Active ton roi", rule: "En finale, il attaque et défend comme une pièce. Amène-le vers les pions et le centre." },
  push: { title: "Pousse ton pion passé", rule: "Aucun pion ne peut plus l'arrêter : l'adversaire doit s'en occuper sans cesse." },
  stop: { title: "Arrête son pion passé", rule: "Prends-le, ou place une pièce devant lui avant qu'il soit trop près de la promotion." },
};

export const CourseLink = ({ course }: { course: EndgameCourse }) => (
  <AppLink href={course.href} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground-muted hover:text-foreground">
    Cours : {course.title}
    <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
  </AppLink>
);

export const moveArrow = (uci: string, color: string) => ({ startSquare: uci.slice(0, 2), endSquare: uci.slice(2, 4), color });
