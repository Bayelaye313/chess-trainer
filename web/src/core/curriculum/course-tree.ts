import type { ChessMoveNode } from "@/core/chess/move-tree";
import { AVANT_POSTE_DU_CAVALIER } from "./course-trees/pm-l-avant-poste-du-cavalier";
import { CASE_FAIBLE_DANS_LE_CAMP_ADVERSE } from "./course-trees/pm-la-case-faible-dans-le-camp-adverse";
import { LE_MAUVAIS_FOU } from "./course-trees/pm-le-mauvais-fou";
import { LE_PION_ISOLE_DE_LA_DAME } from "./course-trees/pm-le-pion-isole-de-la-dame";
import { LES_PIONS_PENDANTS } from "./course-trees/pm-les-pions-pendants";
import { CAVALIER_CONTRE_FOU } from "./course-trees/pm-cavalier-contre-fou-qui-domine";
import { DOUBLER_LES_PIONS_ADVERSES } from "./course-trees/pm-doubler-les-pions-adverses";
import { LA_COLONNE_OUVERTE } from "./course-trees/pm-la-colonne-ouverte";
import { LA_TOUR_A_LA_7E_RANGEE } from "./course-trees/pm-la-tour-a-la-7e-rangee";
import { LA_COLONNE_SEMI_OUVERTE } from "./course-trees/pm-la-colonne-semi-ouverte";
import { PROPHYLAXIE } from "./course-trees/pm-prophylaxie-anticiper-le-plan-adverse";
import { L_AVANTAGE_D_ESPACE } from "./course-trees/pm-l-avantage-d-espace";
import { LE_COMPLEXE_DE_CASES_FAIBLES } from "./course-trees/pm-le-complexe-de-cases-faibles";
import { LA_SECURITE_DU_ROI } from "./course-trees/pm-la-securite-du-roi-en-milieu-de-partie";
import { ACTIVITE_CONTRE_MATERIEL } from "./course-trees/pm-activite-des-pieces-contre-materiel";
import { LA_PAIRE_DE_FOUS } from "./course-trees/pm-la-paire-de-fous";
import { LA_CHAINE_DE_PIONS } from "./course-trees/pm-la-chaine-de-pions";
import { LES_COUPS_DE_RUPTURE } from "./course-trees/pm-les-coups-de-rupture";
import { LA_RESTRICTION_DES_PIECES } from "./course-trees/pm-la-restriction-des-pieces-adverses";
import { LA_SURPROTECTION_NIMZOWITSCH } from "./course-trees/pm-la-surprotection-nimzowitsch";
import { LE_BLOCUS_DU_PION_PASSE } from "./course-trees/pm-le-blocus-du-pion-passe";
import { LA_CENTRALISATION_DES_PIECES } from "./course-trees/pm-la-centralisation-des-pieces";
import { LA_TRANSFORMATION_DUN_AVANTAGE } from "./course-trees/pm-transformer-un-avantage";
import { LE_PION_PASSE_PROTEGE } from "./course-trees/pm-le-pion-passe-protege";
import { LE_FOU_CONTRE_TROIS_PIONS } from "./course-trees/pm-le-fou-contre-trois-pions";
import { FACE_AU_ROI_SEUL } from "./course-trees/eg-face-au-roi-seul";
import { FINALES_DE_PIONS } from "./course-trees/eg-finales-de-pions";
import { MATS_DE_FORCE_ECRASANTE } from "./course-trees/eg-mats-de-force-ecrasante";
import { CASES_CLAIRES_ET_SOMBRES } from "./course-trees/mg-cases-claires-et-cases-sombres";
import { LES_CAVALIERS } from "./course-trees/mg-les-cavaliers";
import { LES_FOUS } from "./course-trees/mg-les-fous";
import { PIONS_PAS_DES_PERSONNES } from "./course-trees/mg-les-pions-ne-sont-pas-des-personnes";
import { LES_TOURS } from "./course-trees/mg-les-tours";
import { PARLE_A_TES_PIECES } from "./course-trees/mg-parle-a-tes-pieces";
import { SACRIFIER_LA_QUALITE } from "./course-trees/mg-toujours-sacrifier-la-qualite";
import { BENONI_ASYMETRIQUE } from "./course-trees/ps-formation-benoni-asymetrique";
import { BENONI_SYMETRIQUE } from "./course-trees/ps-formation-benoni-symetrique";
import { FORMATION_CARO_KANN } from "./course-trees/ps-formation-caro-kann";
import { STRUCTURE_GRUNFELD } from "./course-trees/ps-la-structure-grunfeld";
import { STRUCTURE_STONEWALL } from "./course-trees/ps-la-structure-stonewall";
import { EST_INDIENNE_OUVERTE } from "./course-trees/ps-structure-est-indienne-ouverte";
import { EST_INDIENNE_TYPE_I } from "./course-trees/ps-structure-est-indienne-type-i";
import { EST_INDIENNE_TYPE_III } from "./course-trees/ps-structure-est-indienne-type-iii";
import { FRANCAISE_TYPE_I } from "./course-trees/ps-structure-francaise-type-i";
import { PION_ARRIERE } from "./course-trees/pw-le-pion-arriere";
import { ECHANGE_DE_PIECES } from "./course-trees/pm-evaluer-un-echange-de-pieces";
import { TECHNIQUE_DE_SIMPLIFICATION } from "./course-trees/pm-la-technique-de-simplification";
import { CASES_DE_COULEUR } from "./course-trees/pm-le-complexe-de-cases-de-couleur";
import { FORTERESSE_DEFENSIVE } from "./course-trees/pm-la-forteresse-defensive";
import { SUPERIORITE_AILE_DAME } from "./course-trees/pm-la-superiorite-de-l-aile-dame";
import { PIONS_SYMETRIQUES } from "./course-trees/jh-module-1-structures-de-pions-symetriques";
import { ISOLANI_DEUX_CAMPS } from "./course-trees/jh-module-2-jouer-contre-l-isolani";
import { CARLSBAD } from "./course-trees/jh-module-3-la-structure-carlsbad";
import { MAROCZY } from "./course-trees/jh-module-4-la-structure-maroczy";
import { HERISSON } from "./course-trees/jh-module-5-le-herisson-hedgehog";
import { CHAINE_FRANCAISE } from "./course-trees/jh-module-6-la-chaine-de-pions-en-francais";
import { PIONS_DOUBLES_JUGER } from "./course-trees/jh-module-7-structures-a-pions-doubles";
import { ROQUES_OPPOSES } from "./course-trees/jh-module-8-le-roque-oppose-et-l-attaque-de-pions";
import { MINORITE_ATTAQUE } from "./course-trees/jh-module-9-la-minorite-d-attaque";
import { SACRIFICE_QUALITE } from "./course-trees/jh-module-10-le-sacrifice-positionnel-de-qualite";
import { FINALES_TOURS } from "./course-trees/jh-module-11-les-finales-de-tours-pratiques";
import { FOUS_OPPOSES } from "./course-trees/jh-module-12-les-finales-de-fous-de-couleurs-opposees";
import { TRANSITION_FINALE } from "./course-trees/jh-module-13-transition-milieu-de-partie-vers-finale";
import { CONVERSION } from "./course-trees/jh-module-14-l-art-de-la-conversion";
import { FOU_CONTRE_CAVALIER } from "./course-trees/jh-module-15-fou-contre-cavalier-mode-d-emploi";
import { PLAN_LONG_TERME } from "./course-trees/jh-module-16-construire-un-plan-a-long-terme";
import { CALCUL_INTUITION } from "./course-trees/jh-module-17-calcul-et-intuition-positionnelle";
import { DYNAMIQUE_STATIQUE } from "./course-trees/jh-module-18-evaluation-dynamique-contre-statique";
import { CASES_COULEUR_MILIEU } from "./course-trees/jh-module-19-les-cases-de-couleur-au-milieu-de-partie";
import { ROI_ACTIF } from "./course-trees/jh-module-20-le-roi-actif-en-finale";
import { STRUCTURES_FERMEES } from "./course-trees/jh-module-21-jouer-les-structures-fermees";
import { AFFRONTER_FIANCHETTO } from "./course-trees/jh-module-22-affronter-le-fianchetto";
import { CONTROLE_CENTRE } from "./course-trees/jh-module-23-le-controle-du-centre";
import { ZUGZWANG_POSITIONNEL } from "./course-trees/jh-module-24-le-zugzwang-positionnel";
import { SYNTHESE_PARTIES } from "./course-trees/jh-module-25-synthese-parties-commentees";

/**
 * Cours en arbres de coups : un fichier par cours dans `course-trees/`, réunis
 * ici. `CourseTree` est l'unique format d'affichage de l'Académie ; les leçons
 * de `course-lesson.ts` et les thèmes sans cours rédigé y sont convertis par
 * `course-tree-adapters.ts`, et ce fichier garde la priorité sur eux. Voir
 * `move-tree-viewer.tsx` pour le rendu, `move-tree.ts` pour le parseur.
 *
 * Chaque PGN est rejoué par `chess.js` au chargement (`parseMoveTree`) : un
 * seul coup illégal fait échouer le cours, jamais un arbre faux affiché en
 * silence.
 */
export interface CourseChapterTree {
  title: string;
  root: ChessMoveNode;
}

export interface CourseTree {
  chapters: readonly [CourseChapterTree, ...CourseChapterTree[]];
}

export const COURSE_TREES: Record<string, CourseTree> = {
  // Refonte « un commentaire par coup » (2026-10-09) — voir `course-trees/`.
  "pm-l-avant-poste-du-cavalier": AVANT_POSTE_DU_CAVALIER,
  "pm-la-case-faible-dans-le-camp-adverse": CASE_FAIBLE_DANS_LE_CAMP_ADVERSE,
  "pm-les-pions-pendants": LES_PIONS_PENDANTS,
  "pm-cavalier-contre-fou-qui-domine": CAVALIER_CONTRE_FOU,
  "pm-le-mauvais-fou": LE_MAUVAIS_FOU,
  "pm-le-pion-isole-de-la-dame": LE_PION_ISOLE_DE_LA_DAME,
  "pm-doubler-les-pions-adverses": DOUBLER_LES_PIONS_ADVERSES,
  "pm-la-colonne-ouverte": LA_COLONNE_OUVERTE,
  "pm-la-colonne-semi-ouverte": LA_COLONNE_SEMI_OUVERTE,
  "pm-la-tour-a-la-7e-rangee": LA_TOUR_A_LA_7E_RANGEE,
  "pm-prophylaxie-anticiper-le-plan-adverse": PROPHYLAXIE,
  "pm-l-avantage-d-espace": L_AVANTAGE_D_ESPACE,
  "pm-le-complexe-de-cases-faibles": LE_COMPLEXE_DE_CASES_FAIBLES,
  "pm-la-securite-du-roi-en-milieu-de-partie": LA_SECURITE_DU_ROI,
  "pm-activite-des-pieces-contre-materiel": ACTIVITE_CONTRE_MATERIEL,
  "pm-la-paire-de-fous": LA_PAIRE_DE_FOUS,
  "pm-la-chaine-de-pions": LA_CHAINE_DE_PIONS,
  "pm-les-coups-de-rupture": LES_COUPS_DE_RUPTURE,
  "pm-la-restriction-des-pieces-adverses": LA_RESTRICTION_DES_PIECES,
  "pm-la-surprotection-nimzowitsch": LA_SURPROTECTION_NIMZOWITSCH,
  "pm-le-blocus-du-pion-passe": LE_BLOCUS_DU_PION_PASSE,
  "pm-la-centralisation-des-pieces": LA_CENTRALISATION_DES_PIECES,
  "pm-transformer-un-avantage": LA_TRANSFORMATION_DUN_AVANTAGE,
  "pm-le-pion-passe-protege": LE_PION_PASSE_PROTEGE,
  "pm-le-fou-contre-trois-pions": LE_FOU_CONTRE_TROIS_PIONS,
  "eg-mats-de-force-ecrasante": MATS_DE_FORCE_ECRASANTE,
  "eg-face-au-roi-seul": FACE_AU_ROI_SEUL,
  "eg-finales-de-pions-le-duel-des-rois": FINALES_DE_PIONS,
  "mg-cases-claires-et-cases-sombres": CASES_CLAIRES_ET_SOMBRES,
  "mg-les-cavaliers": LES_CAVALIERS,
  "mg-les-fous": LES_FOUS,
  "mg-les-pions-ne-sont-pas-des-personnes": PIONS_PAS_DES_PERSONNES,
  "mg-les-tours": LES_TOURS,
  "mg-parle-a-tes-pieces": PARLE_A_TES_PIECES,
  "mg-toujours-sacrifier-la-qualite": SACRIFIER_LA_QUALITE,
  "ps-formation-benoni-asymetrique": BENONI_ASYMETRIQUE,
  "ps-formation-benoni-symetrique": BENONI_SYMETRIQUE,
  "ps-formation-caro-kann": FORMATION_CARO_KANN,
  "ps-la-structure-grunfeld": STRUCTURE_GRUNFELD,
  "ps-la-structure-stonewall": STRUCTURE_STONEWALL,
  "ps-structure-est-indienne-ouverte": EST_INDIENNE_OUVERTE,
  "ps-structure-est-indienne-type-i": EST_INDIENNE_TYPE_I,
  "ps-structure-est-indienne-type-iii": EST_INDIENNE_TYPE_III,
  "ps-structure-francaise-type-i": FRANCAISE_TYPE_I,
  "pw-le-pion-arriere": PION_ARRIERE,
  "pm-evaluer-un-echange-de-pieces": ECHANGE_DE_PIECES,
  "pm-la-technique-de-simplification": TECHNIQUE_DE_SIMPLIFICATION,
  "pm-le-complexe-de-cases-de-couleur": CASES_DE_COULEUR,
  "pm-la-forteresse-defensive": FORTERESSE_DEFENSIVE,
  "pm-la-superiorite-de-l-aile-dame": SUPERIORITE_AILE_DAME,
  "jh-module-1-structures-de-pions-symetriques": PIONS_SYMETRIQUES,
  "jh-module-2-jouer-contre-l-isolani": ISOLANI_DEUX_CAMPS,
  "jh-module-3-la-structure-carlsbad": CARLSBAD,
  "jh-module-4-la-structure-maroczy": MAROCZY,
  "jh-module-5-le-herisson-hedgehog": HERISSON,
  "jh-module-6-la-chaine-de-pions-en-francais": CHAINE_FRANCAISE,
  "jh-module-7-structures-a-pions-doubles": PIONS_DOUBLES_JUGER,
  "jh-module-8-le-roque-oppose-et-l-attaque-de-pions": ROQUES_OPPOSES,
  "jh-module-9-la-minorite-d-attaque": MINORITE_ATTAQUE,
  "jh-module-10-le-sacrifice-positionnel-de-qualite": SACRIFICE_QUALITE,
  "jh-module-11-les-finales-de-tours-pratiques": FINALES_TOURS,
  "jh-module-12-les-finales-de-fous-de-couleurs-opposees": FOUS_OPPOSES,
  "jh-module-13-transition-milieu-de-partie-vers-finale": TRANSITION_FINALE,
  "jh-module-14-l-art-de-la-conversion": CONVERSION,
  "jh-module-15-fou-contre-cavalier-mode-d-emploi": FOU_CONTRE_CAVALIER,
  "jh-module-16-construire-un-plan-a-long-terme": PLAN_LONG_TERME,
  "jh-module-17-calcul-et-intuition-positionnelle": CALCUL_INTUITION,
  "jh-module-18-evaluation-dynamique-contre-statique": DYNAMIQUE_STATIQUE,
  "jh-module-19-les-cases-de-couleur-au-milieu-de-partie": CASES_COULEUR_MILIEU,
  "jh-module-20-le-roi-actif-en-finale": ROI_ACTIF,
  "jh-module-21-jouer-les-structures-fermees": STRUCTURES_FERMEES,
  "jh-module-22-affronter-le-fianchetto": AFFRONTER_FIANCHETTO,
  "jh-module-23-le-controle-du-centre": CONTROLE_CENTRE,
  "jh-module-24-le-zugzwang-positionnel": ZUGZWANG_POSITIONNEL,
  "jh-module-25-synthese-parties-commentees": SYNTHESE_PARTIES,
};
