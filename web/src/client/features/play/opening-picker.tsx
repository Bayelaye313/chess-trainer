"use client";

import { displayOpeningName } from "@/client/features/openings/opening-display";
import { MAIN_LINE_VARIATION_KEY } from "@/core/curriculum/opening-variation-key";
import type { OpeningSide } from "@/core/curriculum/openings";

export interface PlayableOpening {
  id: string;
  name: string;
  side: OpeningSide;
}

/** L'ouverture demandée au bot. */
export interface OpeningChoice {
  openingId: string;
  /** `null` : une variante au hasard à chaque partie. */
  variationKey: string | null;
}

/** `faithful` : ne quitte jamais l'ouverture ; `real` : répond comme les adversaires du joueur, et en sort parfois. */
export type OpeningOpponent = "faithful" | "real";

/** Une variante précise, choisie sur la page de l'ouverture. */
export interface NamedVariation extends OpeningChoice {
  name: string;
}

const SELECT = "min-h-11 w-full rounded-md border border-border-strong bg-surface-muted px-3 text-sm text-foreground";

function opponentHelp(opponent: OpeningOpponent, { variationKey }: OpeningChoice): string {
  if (opponent === "faithful") return "Le bot reste dans l'ouverture tant que tu la suis, puis joue à son niveau.";
  if (variationKey) return "Le bot suit la variante, mais peut en sortir à tout moment, à peu près aussi souvent que tes adversaires en ligne.";
  return "Le bot joue les réponses vues dans tes parties en ligne, puis peut sortir de la théorie, à peu près aussi souvent que tes adversaires.";
}

/** Quelle ouverture jouer : d'abord celles de la couleur choisie, puis les autres, pour s'entraîner à les affronter. */
export function OpeningPicker({
  openings,
  color,
  choice,
  variation,
  opponent,
  onChoose,
  onChooseOpponent,
}: {
  openings: readonly PlayableOpening[];
  color: "w" | "b";
  choice: OpeningChoice | null;
  variation: NamedVariation | null;
  opponent: OpeningOpponent;
  onChoose: (choice: OpeningChoice | null) => void;
  onChooseOpponent: (opponent: OpeningOpponent) => void;
}) {
  const side: OpeningSide = color === "w" ? "white" : "black";
  const groups = [
    { label: color === "w" ? "Avec les Blancs" : "Avec les Noirs", list: openings.filter((opening) => opening.side === side) },
    { label: "À affronter", list: openings.filter((opening) => opening.side !== side) },
  ];
  return (
    <div className="grid gap-3 sm:max-w-md">
      <label className="text-sm text-foreground-muted">
        <span className="mb-2 block">Ouverture</span>
        <select value={choice?.openingId ?? ""} onChange={({ target }) => onChoose(target.value ? { openingId: target.value, variationKey: null } : null)} className={SELECT}>
          <option value="">Libre</option>
          {groups.map(({ label, list }) => (
            <optgroup key={label} label={label}>
              {list.map(({ id, name }) => (
                <option key={id} value={id}>
                  {displayOpeningName(name)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      {choice && (
        <>
          <label className="text-sm text-foreground-muted">
            <span className="mb-2 block">Variante</span>
            <select value={choice.variationKey ?? ""} onChange={({ target }) => onChoose({ ...choice, variationKey: target.value || null })} className={SELECT}>
              <option value="">Au hasard, à chaque partie</option>
              <option value={MAIN_LINE_VARIATION_KEY}>Ligne principale</option>
              {variation?.openingId === choice.openingId && variation.variationKey && variation.variationKey !== MAIN_LINE_VARIATION_KEY && <option value={variation.variationKey}>{variation.name}</option>}
            </select>
          </label>
          <label className="text-sm text-foreground-muted">
            <span className="mb-2 block">Adversaire</span>
            <select value={opponent} onChange={({ target }) => onChooseOpponent(target.value === "real" ? "real" : "faithful")} className={SELECT}>
              <option value="faithful">Fidèle à l&apos;ouverture</option>
              <option value="real">Comme tes vrais adversaires</option>
            </select>
          </label>
          <p className="text-xs text-foreground-muted">{opponentHelp(opponent, choice)}</p>
        </>
      )}
    </div>
  );
}
