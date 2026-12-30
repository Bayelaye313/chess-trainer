import { ATTAQUE } from "./attaque";
import type { PatternCourses } from "./authoring";
import { CIBLES } from "./cibles";
import { DEFENSEURS } from "./defenseurs";
import { LIGNES } from "./lignes";
import { MATS_DUOS } from "./mats-duos";
import { MATS_LIGNES } from "./mats-lignes";
import { MATS_ABRI } from "./mats-roques";
import { PIONS } from "./pions";
import { TEMPS } from "./temps";

/** Les cours rédigés, un par pattern du catalogue. */
export const PATTERN_COURSES: PatternCourses = { ...CIBLES, ...LIGNES, ...DEFENSEURS, ...TEMPS, ...PIONS, ...ATTAQUE, ...MATS_ABRI, ...MATS_LIGNES, ...MATS_DUOS };
