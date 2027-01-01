/** « 4,5 s », « 26 s ». */
export const inSeconds = (value: number) => `${value.toLocaleString("fr-FR", { maximumFractionDigits: value < 10 ? 1 : 0 })}\u00a0s`;

/** « 26 s de retard », « 4 s d'avance ». */
export const lagText = (lag: number) => (Math.round(lag) === 0 ? "à égalité" : `${inSeconds(Math.abs(Math.round(lag)))} ${lag > 0 ? "de retard" : "d'avance"}`);
