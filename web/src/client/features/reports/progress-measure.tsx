import { CircleCheck, Minus, TriangleAlert, type LucideIcon } from "lucide-react";
import type { MeanMeasure, MeanVerdict } from "@/core/training/opening-time-progress";
import { PROGRESS_MIN_GAMES, type ProgressComparison, type ProgressMeasure, type ProgressVerdict, type Tally } from "@/core/training/pressure-progress";

export const PROGRESS_VERDICT: Record<ProgressVerdict, { label: string; icon: LucideIcon; className: string }> = {
  better: { label: "Nettement moins souvent", icon: CircleCheck, className: "text-success" },
  worse: { label: "Nettement plus souvent", icon: TriangleAlert, className: "text-danger" },
  unclear: { label: "Écart que le hasard peut expliquer", icon: Minus, className: "text-foreground-muted" },
  rare: { label: "Trop peu de cas pour conclure", icon: Minus, className: "text-foreground-muted" },
};

export const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

function Rate({ bad, total }: Tally) {
  const rate = total === 0 ? "—" : `${((100 * bad) / total).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;
  return (
    <>
      <span className="font-mono text-foreground">{rate}</span>
      {total > 0 && ` (${bad} sur ${total})`}
    </>
  );
}

/** Une mesure avant / depuis le début d'un entraînement. */
export function MeasureRow({ title, detail, measure: { before, after, verdict } }: { title: string; detail: string; measure: ProgressMeasure<string> }) {
  const result = verdict && PROGRESS_VERDICT[verdict];
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-foreground-muted">
          {after ? (
            <>
              <Rate {...after} /> depuis, contre <Rate {...before} /> avant
            </>
          ) : (
            <Rate {...before} />
          )}
        </p>
        <p className="text-xs text-foreground-muted">{detail}</p>
      </div>
      {result && (
        <p className={`flex items-center gap-1.5 text-sm ${result.className}`}>
          <result.icon aria-hidden="true" className="size-4 shrink-0" />
          {result.label}
        </p>
      )}
    </li>
  );
}

const MEAN_STYLE: Record<MeanVerdict, { icon: LucideIcon; className: string }> = {
  better: { icon: CircleCheck, className: "text-success" },
  worse: { icon: TriangleAlert, className: "text-danger" },
  unclear: { icon: Minus, className: "text-foreground-muted" },
};

/** Une moyenne avant / depuis ; sans `labels`, elle est donnée pour information. */
export function MeanRow({ title, detail, measure: { before, after, verdict }, format, labels }: { title: string; detail: string; measure: MeanMeasure; format: (value: number) => string; labels?: Record<MeanVerdict, string> }) {
  const style = verdict && MEAN_STYLE[verdict];
  const label = verdict && labels?.[verdict];
  const value = (one: number | null) => <span className="font-mono text-foreground">{one === null ? "—" : format(one)}</span>;
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-foreground-muted">{after === null ? value(before) : <>{value(after)} depuis, contre {value(before)} avant</>}</p>
        <p className="text-xs text-foreground-muted">{detail}</p>
      </div>
      {style && label && (
        <p className={`flex items-center gap-1.5 text-sm ${style.className}`}>
          <style.icon aria-hidden="true" className="size-4 shrink-0" />
          {label}
        </p>
      )}
    </li>
  );
}

export const UNCLEAR = "Écart que le hasard peut expliquer";

/** `first` : ce qui lance la mesure (« ta première reprise ») ; `practice` : l'entraînement, au pluriel (« les reprises »). */
export function progressIntro({ gamesSince, gamesPerGroup }: Pick<ProgressComparison<string>, "gamesSince" | "gamesPerGroup">, { first, practice, start }: { first: string; practice: string; start: string }): string {
  if (gamesSince === null) return `Voici ton point de départ. ${start}, et tes parties suivantes diront si ça change quelque chose.`;
  if (gamesPerGroup === 0) {
    const played = gamesSince === 0 ? "Aucune partie jouée" : `${plural(gamesSince, "partie")} ${gamesSince > 1 ? "jouées" : "jouée"}`;
    return `Ton point de départ, avant ${first}. ${played} depuis : la comparaison s'affichera à partir de ${PROGRESS_MIN_GAMES} parties, aux cadences que tu jouais déjà.`;
  }
  return `Tes ${gamesPerGroup} parties depuis ${first} contre ${gamesPerGroup} jouées avant, aux mêmes cadences. Un écart net ne prouve pas à lui seul que ${practice} en sont la cause.`;
}
