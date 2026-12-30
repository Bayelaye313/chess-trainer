import { Star } from "lucide-react";
import { cx } from "@/components/ui/cx";

const MAX = 3;

/** Ce que vaut une leçon terminée : 1 étoile = faite, 2 = 60 % de réussite, 3 = 90 %. */
export function LessonStars({ stars, className }: { stars: number; className?: string }) {
  return (
    <span role="img" aria-label={stars === 0 ? "Pas encore faite" : `${stars} étoile${stars > 1 ? "s" : ""} sur ${MAX}`} className={cx("inline-flex gap-0.5", className)}>
      {Array.from({ length: MAX }, (_, i) => (
        <Star key={i} aria-hidden="true" className={cx("size-3.5", i < stars ? "fill-inaccuracy text-inaccuracy" : "text-border-strong")} />
      ))}
    </span>
  );
}
