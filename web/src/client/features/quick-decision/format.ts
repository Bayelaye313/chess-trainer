/** « 4,5 s », « 26 s ». */
export const inSeconds = (value: number) => `${value.toLocaleString("fr-FR", { maximumFractionDigits: value < 10 ? 1 : 0 })}\u00a0s`;
