/**
 * Profondeur plus faible qu'en partie live (16) : l'import traite des
 * centaines de positions, le débit prime sur la précision au coup près.
 * 13 et non 12 depuis que chaque position n'est calculée qu'une fois : un cran
 * de plus compense, à étiquettes et précision équivalentes (608 coups comparés
 * à la profondeur 16).
 */
export const IMPORT_ANALYSIS_DEPTH = 13;
