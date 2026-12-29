/** Les deux sortes de coups remarquables, et ce qui les sépare. */
export const FEATS = ["brillant", "critique"] as const;
export type Feat = (typeof FEATS)[number];

export const FEAT_PARAM = "qualite";

export const FEAT: Record<Feat, { label: string; quality: "brilliant" | "critical"; question: string; rule: string; short: string; empty: string }> = {
  brillant: {
    label: "Brillants",
    quality: "brilliant",
    question: "As-tu osé donner du matériel, et avais-tu raison ?",
    rule: "Tu donnes une pièce exprès, ou tu la laisses en prise. C'était le meilleur coup ou presque, et tu n'es pas moins bien après.",
    short: "Tu as donné du matériel, et tu avais raison.",
    empty: "Aucun coup brillant pour l'instant",
  },
  critique: {
    label: "Critiques",
    quality: "critical",
    question: "Était-ce le seul coup ?",
    rule: "Tous les autres te laissaient moins bien que l'égalité, et tu as trouvé le bon. Aucun sacrifice nécessaire. S'il y en a un, le coup est classé Brillant.",
    short: "Un seul coup tenait, et tu l'as trouvé.",
    empty: "Aucun coup critique pour l'instant",
  },
};

export function parseFeat(value: string | string[] | undefined): Feat {
  return FEATS.find((feat) => feat === value) ?? "brillant";
}
