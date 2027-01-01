/**
 * Catalogue statique de l'onglet « Ouvertures » — même parti pris que
 * `catalog.ts` pour l'académie « Apprendre » : pure donnée, aucune dépendance
 * à `chess-openings` ici (les ~3 Mo de base ECO restent strictement
 * server-only, voir `server/curriculum/openings.ts` et `next.config.ts`).
 *
 * Chaque entrée est une ligne de référence (SAN, dans l'ordre) menant à une
 * position caractéristique d'une famille d'ouverture connue — le point de
 * départ d'une exploration, pas un répertoire figé : `OpeningExplorer`
 * permet de dévier librement dès le premier coup.
 *
 * `eco`/`name` désignent la FAMILLE (le nom encyclopédique usuel), pas
 * forcément le code exact de la position terminale — voir l'annotation
 * coup par coup (base ECO réelle) pour la précision ply par ply, qui peut
 * légitimement diverger une fois sorti des variantes les plus jouées.
 */

import type { OpeningAnnotation } from "@/core/chess/pgn-tree";

export type OpeningSide = "white" | "black";

export interface OpeningLine {
  /** Slug ASCII stable, utilisé dans l'URL `/ouvertures/[slug]`. */
  id: string;
  name: string;
  eco: string;
  /** Le camp pour qui cette ligne constitue un choix d'ouverture. */
  side: OpeningSide;
  description: string;
  /** Coups en notation SAN, depuis la position de départ. */
  moves: readonly string[];
  /**
   * Arbre PGN complet du chapitre — coups + sous-variantes entre parenthèses
   * + commentaires de nommage (voir `core/chess/pgn-tree.ts` pour la
   * convention exacte et `server/curriculum/opening-tree-index.ts` pour son
   * exploitation). Chaîne pure, aucune dépendance à chess.js ici — le parsing
   * n'a lieu qu'en aval, à la demande.
   *
   * `undefined` : ce chapitre garde l'ancien comportement (ligne unique
   * `moves` + découverte de variantes par BFS sur la base ECO embarquée) —
   * une migration progressive, pas une réécriture de tout le catalogue d'un
   * coup. Quand présent, les `moves.length` premiers coups de la ligne
   * principale de cet arbre DOIVENT être identiques à `moves` (voir le test).
   */
  pgn?: string;
  /**
   * Enrichissement pédagogique posé APRÈS le parsing de `pgn` (cahier des
   * charges du 2026-09-12, « hydratation de l'arbre d'ouverture ») — voir
   * `core/chess/pgn-tree.ts#annotateTree`/`OpeningAnnotation` pour la forme
   * exacte et `server/curriculum/opening-tree-index.ts#getOpeningTree` pour
   * l'application. Chaque `[sanPath, annotation]` repère un nœud par son
   * chemin SAN depuis la position de départ (jamais par index fragile).
   * `undefined` : chapitre pas encore enrichi, comportement inchangé (tous
   * les nœuds gardent `philosophy`/`strategicObjective`/`engineSuggestion`
   * à `null`).
   */
  annotations?: readonly (readonly [readonly string[], OpeningAnnotation])[];
}

/**
 * Enrichissement pédagogique du chapitre `scotch-game` (cahier des charges du
 * 2026-09-12, « hydratation de l'arbre d'ouverture ») — un `[cheminSAN,
 * OpeningAnnotation]` par nœud, appliqué à l'arbre `pgn` ci-dessous via
 * `annotateTree` (voir `server/curriculum/opening-tree-index.ts#getOpeningTree`).
 * Chaque chemin part de `SCOTCH_START` (les 6 premiers demi-coups, communs
 * aux 4 blocs). SOURCES et leur périmètre RÉEL (vérifié coup par coup avant
 * d'écrire quoi que ce soit — les deux études fournies au départ ne couvrent
 * en réalité QUE le bloc B) :
 *
 *  - Bloc A (Göring, `4.c3`) : étude Lichess « Göring Gambit » par BMrtnG
 *    (https://lichess.org/study/fsQlSpVh, chapitre « Main Line ») — couvrait
 *    au départ (2026-09-12) NOTRE ligne jusqu'à 9.e5 inclus seulement, la
 *    suite (9...d5 10.Bd3 Ne4 11.Bxe4 dxe4 12.Qxd8+ Kxd8) étant alors une
 *    suite d'échange saine mais non citée verbatim. Sprint « Scotch Traps
 *    Pipeline » (2026-09-13) : re-vérification de la MÊME étude — son PGN
 *    exporté va en réalité jusqu'au coup 14 sur la ligne principale (9...Nxe5
 *    10.Nxe5 dxe5 11.Qb3! Qe7 12.Ba3 c5 13.Bb5+ Kf8 14.c4, avec 3 sous-lignes
 *    citées : 13...Bd7/13...Cd7/14.Tad1) — la ligne principale du chapitre
 *    devient donc 9...Cxe5 (citée verbatim), l'ancienne suite 9...d5 étant
 *    conservée comme sous-variante (toujours saine, toujours testée).
 *  - Bloc B (Gambit Écossais, `4.Bc4`) : les deux études fournies au départ,
 *    d05kyFwr (tgood, https://lichess.org/study/d05kyFwr) et UMNISCeS
 *    (EXOprimal, https://lichess.org/study/UMNISCeS) — la seconde couvre
 *    NOTRE ligne EXACTE, coup pour coup, dans son chapitre « Mainline »
 *    (https://lichess.org/study/UMNISCeS/AujagS6s), citée directement.
 *    Sprint « Scotch Traps Pipeline » (2026-09-13) : le PGN exporté de CE
 *    MÊME chapitre va en réalité jusqu'au coup 15 (9...Bc5 10.f3 Ng5 11.f4
 *    Ne4 12.Be3 O-O 13.Nd2 Nxd2 14.Qxd2 Bb6 15.Nb3, avec 3 sous-lignes citées :
 *    8...Bxc6/10...Bxd4+/11...Ne6/15.c3) — seuls les 9 premiers demi-coups
 *    avaient été exploités au premier passage.
 *  - Bloc C (Classique, `4...Bc5`) : aucune étude Lichess dédiée trouvée avec
 *    cette précision de ligne — sourcé sur l'article Wikipédia « Scotch Game,
 *    Classical Variation » (historique Sokolsky 1940s / relance Kasparov
 *    1990s sur 7.Bc4, cité tel quel). Re-vérifié le 2026-09-13 : l'étude
 *    Lichess « Scotch Game: Classical Variation » de Jabenn
 *    (https://lichess.org/study/EgfKOayu) existe mais s'arrête au coup 5 dans
 *    ses 4 chapitres (un simple index de sous-variantes, jamais annoté en
 *    profondeur) — ne remplace donc pas la source Wikipédia déjà en place,
 *    qui reste la plus profonde disponible pour ce bloc.
 *  - Bloc D (Mieses & Schmidt, `4...Nf6 5.Nxc6`) : étude Lichess « Scotch
 *    Game: Schmidt Variation » par Jabenn
 *    (https://lichess.org/study/1Qv3Euf4) — les chapitres « 8...Ba6 » et
 *    « 8...Nb6 » couvrent EXACTEMENT notre ligne jusqu'au coup 8 inclus (texte
 *    peu commenté au-delà — étude à but de répertoire, pas annotée en prose).
 *    Re-vérifié le 2026-09-13 : confirmé, ces deux chapitres s'arrêtent
 *    STRICTEMENT au coup 8 (aucun contenu cité au-delà à extraire) — la suite
 *    déjà présente ici (jusqu'au coup 13) reste la suite saine et sourcée sur
 *    la seule structure (pas une citation verbatim d'étude), inchangée.
 *
 * `engineSuggestion` n'est posé QUE quand la source cite explicitement un
 * coup alternatif à ce nœud précis (jamais une évaluation chiffrée inventée :
 * `cp`/`mate` valent `null` partout ici, aucune des sources n'utilise `[%eval]`).
 */
const SCOTCH_START = ["e4", "e5", "Nf3", "Nc6", "d4", "exd4"] as const;

const SCOTCH_GAME_ANNOTATIONS: readonly (readonly [readonly string[], OpeningAnnotation])[] = [
  // --- Bloc A : Göring Gambit (4.c3) — source fsQlSpVh, voir le docstring ci-dessus ---
  [
    [...SCOTCH_START, "c3"],
    {
      philosophy:
        "Agression romantique pure : reprendre d4 tout de suite (4.Cxd4) laisse une position saine mais calme — le Göring SACRIFIE un second pion pour ouvrir la colonne c, développer plus vite et viser f7 par Fc4. Dans les mots de l'étude source : « get rid of the e pawn, have some fast development and put pressure to f7 with moves Bc4 ».",
      strategicObjective: "Proposer un second pion en offrande pour garder l'initiative avant que les Noirs ne stabilisent leur avance matérielle.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3"],
    {
      strategicObjective:
        "Empocher le second pion offert — accepter est objectivement correct (l'étude source elle-même conclut à des chances égales pour les Noirs), au prix de naviguer une suite tactique dense plutôt que de chercher un gain matériel tranquille.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3"],
    {
      strategicObjective: "Reconstituer le développement perdu dans les deux sacrifices : le Cavalier reprend le pion tout en se développant, et prépare déjà Fc4 contre f7.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4"],
    {
      strategicObjective: "Clouer le Cavalier c3 — la seule vraie ligne de défense sérieuse selon l'étude source, qui prive les Blancs de la pièce clé de leur plan d'attaque.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4"],
    {
      philosophy: "Malgré le clouage subi, les Blancs poursuivent leur plan directeur — viser f7 prime sur la résolution immédiate du clouage du Cavalier c3.",
      strategicObjective: "Mettre la pression sur f7/e6 avant que les Noirs n'aient fini de se développer.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6"],
    {
      strategicObjective: "Solidifier e5 et ouvrir la diagonale c8-h3 pour le Fou avant de résoudre le clouage — les Noirs consolident plutôt que de rendre immédiatement le Fou par Fxc3.",
      engineSuggestion: {
        san: "Qb3",
        uci: "d1b3",
        cp: null,
        mate: null,
      },
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O"],
    {
      strategicObjective:
        "Mettre le Roi à l'abri avant de laisser les Noirs décider du sort du clouage — l'étude source note qu'une Dame en b3 immédiate (7.Qb3) laisse une position légèrement meilleure pour les Noirs (Bxc3+ 8.bxc3 Qd7 9.Qc2 Nf6, notée $15).",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3"],
    {
      philosophy:
        "Les Noirs cèdent enfin la paire de Fous pour doubler les pions blancs — un compromis structurel : les Blancs gardent la paire de Fous et une colonne b ouverte, contre l'affaiblissement durable de leur structure de pions.",
      strategicObjective: "Doubler les pions adverses (b2/c3) en échange de la paire de Fous, la monnaie d'échange positionnelle de toute la ligne.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3"],
    {
      strategicObjective: "Récupérer la paire de Fous et ouvrir la colonne b vers b7 — la compensation structurelle promise par le sacrifice initial de pions.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6"],
    {
      strategicObjective: "Achever le développement et préparer le petit roque avant que les Blancs ne lancent leur rupture e5.",
      engineSuggestion: {
        san: "Ba3",
        uci: "c1a3",
        cp: null,
        mate: null,
      },
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5"],
    {
      philosophy:
        "La rupture thématique du Göring : après tous ces sacrifices, les Blancs ouvrent enfin le centre pour que leur avance de développement se traduise en attaque concrète, plutôt que de rester une compensation abstraite.",
      strategicObjective: "Chasser le Cavalier f6 et ouvrir des lignes vers le Roi noir avant qu'il ne roque en sécurité.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "d5"],
    {
      strategicObjective:
        "Contre-attaquer immédiatement le Fou c4 plutôt que d'accepter 9...Cxe5 — une ressource défensive solide qui force les Blancs à choisir entre reculer le Fou et entrer dans une suite de simplifications.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "d5", "Bd3"],
    {
      strategicObjective: "Reculer le Fou sur une case où il garde une influence sur la diagonale b1-h7 plutôt que de l'échanger contre le Cavalier.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "d5", "Bd3", "Ne4"],
    {
      strategicObjective: "Occuper la case e4 devenue disponible — un avant-poste temporaire qui force l'échange du Fou de cases claires blanc.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "d5", "Bd3", "Ne4", "Bxe4", "dxe4", "Qxd8+"],
    {
      strategicObjective:
        "Forcer l'entrée en finale avant que les Noirs ne consolident — le Roi noir perd le droit au roque, une compensation positionnelle durable pour le pion sacrifié au départ de la ligne (sous-variante : la VRAIE ligne principale de l'étude source reprend par 9...Nxe5, ci-dessous).",
    },
  ],
  // Sprint « Scotch Traps Pipeline » (2026-09-13) : la VRAIE ligne principale
  // de l'étude fsQlSpVh au-delà de 9.e5 — voir le docstring de fichier.
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "Nxe5"],
    {
      philosophy:
        "L'étude source tranche : plutôt que la contre-attaque 9...d5 (conservée en sous-variante), les Noirs acceptent l'échange immédiat — une finale équilibrée où le pion sacrifié au tout début se compense par la paire de Fous blanche plutôt que par une attaque directe.",
      strategicObjective: "Accepter l'échange sur e5 plutôt que de prolonger les complications par 9...d5.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "Nxe5", "Nxe5"],
    {
      strategicObjective: "Reprendre immédiatement avec le Cavalier plutôt que de laisser les Noirs consolider leur gain matériel.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "Nxe5", "Nxe5", "dxe5"],
    {
      strategicObjective: "Reprendre vers le centre, la seule recapture possible — la position s'ouvre définitivement vers la finale.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "Nxe5", "Nxe5", "dxe5", "Qb3"],
    {
      philosophy: "Le point pratique de toute la ligne selon l'étude source : une seule case attaque à la fois b7 et f7, obligeant les Noirs à choisir laquelle défendre en priorité.",
      strategicObjective: "Double attaque sur b7 et f7 depuis la seule case qui vise les deux à la fois.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "Nxe5", "Nxe5", "dxe5", "Qb3", "Qe7"],
    {
      strategicObjective: "Défendre f7 en développant la Dame, laissant provisoirement b7 au second plan.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "Nxe5", "Nxe5", "dxe5", "Qb3", "Qe7", "Ba3"],
    {
      strategicObjective: "Clouer indirectement la Dame e7 au Roi via la case f8, empêchant durablement le petit roque noir.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "Nxe5", "Nxe5", "dxe5", "Qb3", "Qe7", "Ba3", "c5"],
    {
      strategicObjective: "Gagner de l'espace à l'aile Dame tout en préparant une case de repli pour le Roi, privé de roque.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "Nxe5", "Nxe5", "dxe5", "Qb3", "Qe7", "Ba3", "c5", "Bb5+"],
    {
      strategicObjective:
        "Forcer immédiatement le Roi à se découvrir plutôt que de laisser les Noirs choisir leur propre tempo — l'étude source cite deux répliques alternatives (13...Fd7 et 13...Cd7), toutes deux moins bonnes que la fuite du Roi.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "Nxe5", "Nxe5", "dxe5", "Qb3", "Qe7", "Ba3", "c5", "Bb5+", "Kf8"],
    {
      strategicObjective: "La seule case qui n'aggrave rien : bloquer l'échec par une pièce coûte du matériel dans les deux sous-variantes citées par l'étude source.",
    },
  ],
  [
    [...SCOTCH_START, "c3", "dxc3", "Nxc3", "Bb4", "Bc4", "d6", "O-O", "Bxc3", "bxc3", "Nf6", "e5", "Nxe5", "Nxe5", "dxe5", "Qb3", "Qe7", "Ba3", "c5", "Bb5+", "Kf8", "c4"],
    {
      strategicObjective:
        "Continuer à gagner de l'espace central en capitalisant sur un Roi noir resté sans roque — la conclusion pratique de tout le bloc Göring : le pion sacrifié au 4e coup s'est transformé en initiative durable plutôt qu'en attaque immédiate.",
    },
  ],

  // --- Bloc B : Gambit Écossais (4.Bc4) — sources d05kyFwr + UMNISCeS (chapitre « Mainline »), voir le docstring ci-dessus ---
  [
    [...SCOTCH_START, "Bc4"],
    {
      philosophy:
        "Déviation dynamique par rapport à 4.Cxd4 : les Blancs renoncent à reprendre d4 tout de suite pour développer une pièce active visant f7 — l'étude d05kyFwr résume ce choix (« White enters the Scotch Gambit... Black has many moves, all of which will be developed on »).",
      strategicObjective: "Développer avec tempo en direction de f7 plutôt que de recapturer immédiatement d4.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6"],
    {
      strategicObjective: "Développer en attaquant e4 — la réponse principale des deux études sources contre le Gambit Écossais.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5"],
    {
      philosophy: "Les Blancs poursuivent l'attaque plutôt que de défendre passivement e4 — chasser le Cavalier maintient l'initiative, au prix provisoire de laisser le pion d4 aux Noirs.",
      strategicObjective: "Chasser le Cavalier f6 avant qu'il ne se stabilise.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5"],
    {
      strategicObjective: "Contre-attaquer immédiatement le Fou c4 — la ligne principale d'UMNISCeS, qui gagne un tempo net sur sa retraite.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5"],
    {
      strategicObjective: "Reculer sur la case qui clouera bientôt le Cavalier c6, plutôt que sur e2 ou d3 — prépare Cxd4 avec un gain de tempo supplémentaire.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4"],
    {
      strategicObjective:
        "Occuper la case e4 libérée pendant que les Blancs regagnent leur pion — un Cavalier actif mais sans le soutien du pion d5, donc plus facile à déloger que dans les lignes où ...Ce4 suit immédiatement ...d5.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4"],
    {
      philosophy:
        "Le moment-clé de tout le Gambit Écossais : après une série de coups actifs, les Blancs regagnent enfin le pion sacrifié au coup 4 — citation exacte de l'étude UMNISCeS : « white is now not down a pawn ».",
      strategicObjective: "Reprendre le matériel sacrifié tout en gardant l'initiative acquise par les coups actifs précédents.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7"],
    {
      strategicObjective: "Développer le Fou tout en préparant de casser le clouage sur c6 — la tentative de sortie active la plus testée.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6"],
    {
      philosophy:
        "Les Blancs cèdent la paire de Fous pour la structure : doubler les pions noirs et affaiblir durablement les cases claires autour du roi noir vaut, ici, plus que la paire de Fous.",
      strategicObjective: "Doubler les pions c noirs et affaiblir les cases claires (b6, d6) avant qu'ils ne se consolident.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6"],
    {
      strategicObjective:
        "Reprendre vers le centre pour garder la case c5 sous contrôle — l'étude source souligne explicitement que reprendre de l'autre Fou (8...Bxc6) serait une erreur, abandonnant tout contrôle de cette case-clé (« Bad move, black can not play c5 »).",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6", "O-O"],
    {
      strategicObjective: "Mettre le Roi à l'abri avant que les Noirs ne développent leur Fou f8 vers la case c5 contestée.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6", "O-O", "Bc5"],
    {
      philosophy:
        "Toute la ligne, depuis 6.Bb5, tournait autour de la case c5 : l'étude source insiste — « A struggle for the key c5 square, and a opening with theory 20 lines deep » — les Noirs l'occupent enfin avec leur dernière pièce mineure.",
      strategicObjective: "Occuper la case c5 avant que les Blancs ne la contrôlent définitivement par c2-c3/Be3.",
      engineSuggestion: {
        san: "f3",
        uci: "f2f3",
        cp: null,
        mate: null,
      },
    },
  ],
  // Sprint « Scotch Traps Pipeline » (2026-09-13) : la même étude UMNISCeS va
  // en réalité jusqu'au coup 15 — voir le docstring de fichier.
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6", "O-O", "Bc5", "f3"],
    {
      strategicObjective: "Chasser le Cavalier e4 avant de songer à contester la case c5, l'idée mise en avant par l'engineSuggestion du nœud précédent.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6", "O-O", "Bc5", "f3", "Ng5"],
    {
      philosophy:
        "L'étude source évalue la principale alternative (13...Fxd4+) comme légèrement meilleure pour les Blancs ($14) : céder le Fou de cases noires abandonnerait tout contrôle de c5, exactement la case que toute la ligne cherche à disputer depuis 6.Bb5.",
      strategicObjective: "Reculer le Cavalier plutôt que de céder le Fou de cases noires sur d4.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6", "O-O", "Bc5", "f3", "Ng5", "f4"],
    {
      strategicObjective: "Chasser à nouveau le Cavalier tout en gagnant de l'espace à l'aile Roi.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6", "O-O", "Bc5", "f3", "Ng5", "f4", "Ne4"],
    {
      strategicObjective: "Revenir sur l'avant-poste e4 — l'étude source évalue l'alternative 11...Ce6 comme légèrement meilleure pour les Blancs après 12.c3 ($14).",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6", "O-O", "Bc5", "f3", "Ng5", "f4", "Ne4", "Be3"],
    {
      strategicObjective: "Neutraliser le Fou c5 tout en préparant Cd2 pour échanger le Cavalier e4 devenu gênant.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6", "O-O", "Bc5", "f3", "Ng5", "f4", "Ne4", "Be3", "O-O"],
    {
      strategicObjective: "Mettre le Roi à l'abri avant que les Blancs ne consolident leur contrôle de c5.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6", "O-O", "Bc5", "f3", "Ng5", "f4", "Ne4", "Be3", "O-O", "Nd2"],
    {
      strategicObjective: "Proposer l'échange du Cavalier e4, la seule pièce noire encore active, avant de s'occuper de la case c5.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6", "O-O", "Bc5", "f3", "Ng5", "f4", "Ne4", "Be3", "O-O", "Nd2", "Nxd2", "Qxd2", "Bb6"],
    {
      strategicObjective: "Reculer le Fou en sécurité sur sa meilleure diagonale restante, une fois le Cavalier actif échangé.",
    },
  ],
  [
    [...SCOTCH_START, "Bc4", "Nf6", "e5", "d5", "Bb5", "Ne4", "Nxd4", "Bd7", "Bxc6", "bxc6", "O-O", "Bc5", "f3", "Ng5", "f4", "Ne4", "Be3", "O-O", "Nd2", "Nxd2", "Qxd2", "Bb6", "Nb3"],
    {
      philosophy:
        "La conclusion de toute la ligne, dans les mots mêmes de l'étude source : « Necessary! c5 must be defended! » — céder cette case (par exemple via 15.c3 c5, une sous-variante nettement pire que citée pour comparaison) ruinerait tout le travail accompli depuis 6.Bb5.",
      strategicObjective: "Défendre la case c5 en dernier recours, le point névralgique de toute la ligne depuis son tout début.",
    },
  ],

  // --- Bloc C : Variante Classique (4...Bc5) — source Wikipédia « Scotch Game, Classical Variation », voir le docstring ci-dessus ---
  [
    [...SCOTCH_START, "Nxd4", "Bc5"],
    {
      philosophy: "Contester immédiatement le Cavalier centralisé d4 plutôt que de développer calmement — l'une des deux réponses classiques au Scotch, avec 4...Nf6 (bloc D).",
      strategicObjective: "Mettre en cause le Cavalier d4, encore défendu par la seule Dame, avant qu'il ne se retire en sécurité.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3"],
    {
      strategicObjective: "Défendre le Cavalier une deuxième fois tout en développant — la retraite la plus solide, contrairement à 5.Nb3 ou 5.Nxc6 qui cèdent l'initiative centrale.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6"],
    {
      philosophy:
        "L'analyse historique de Sokolsky (années 1940) concluait que 7...Ne5 suivi de 8...Qg6 égalisait complètement les chances, ce qui a fait chuter la popularité de 7.Bc4 pendant des décennies, avant que Kasparov et d'autres ne la relancent dans les années 1990.",
      strategicObjective: "Faire pression sur d4 une seconde fois et préparer ...Nge7, en gardant la tension centrale au maximum.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6", "c3"],
    {
      strategicObjective: "Surprotéger méticuleusement le Cavalier d4 (troisième défenseur) avant toute mêlée tactique — la case ne doit plus jamais être remise en cause.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6", "c3", "Nge7"],
    {
      strategicObjective: "Achever le développement en préparant le petit roque, sans encore résoudre la tension sur d4.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6", "c3", "Nge7", "Bc4"],
    {
      philosophy:
        "7.Bc4 est précisément le coup dont la réputation a fluctué : jugé égalisateur par l'analyse de Sokolsky dans les années 1940, il a été relancé à haut niveau par Kasparov dans les années 1990, qui a montré que les Blancs conservaient une pression pratique réelle malgré l'égalité théorique.",
      strategicObjective: "Développer activement vers f7 plutôt que de jouer la retraite prudente 7.Nb3.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6", "c3", "Nge7", "Bc4", "Ne5"],
    {
      strategicObjective: "Chasser le Fou c4 tout en occupant une case centrale forte — la meilleure défense pratique, qui force le Fou à se retirer.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6", "c3", "Nge7", "Bc4", "Ne5", "Be2"],
    {
      strategicObjective: "Reculer sur la case la plus sûre plutôt que d'entrer dans des complications après 8.Bb3 — garde l'option f4 intacte.",
      engineSuggestion: {
        san: "d5",
        uci: "d7d5",
        cp: null,
        mate: null,
      },
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6", "c3", "Nge7", "Bc4", "Ne5", "Be2", "Qg6"],
    {
      philosophy:
        "Le choix stratégique majeur des Noirs à ce stade : ...Qg6 garde le centre fermé et flexible, contrairement à ...d5 qui l'ouvrirait immédiatement — l'article de référence note que Qg6 « keeps the center closed and provides flexibility », menant à « a satisfactory game » pour les Noirs.",
      strategicObjective: "Éviter d'ouvrir prématurément le centre par ...d5, en gardant une position fermée où le développement compte plus que les lignes ouvertes.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6", "c3", "Nge7", "Bc4", "Ne5", "Be2", "Qg6", "O-O"],
    {
      strategicObjective: "Roquer avant de choisir entre f3 et f4 pour l'expansion à l'aile Roi.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6", "c3", "Nge7", "Bc4", "Ne5", "Be2", "Qg6", "O-O", "d6"],
    {
      strategicObjective: "Solidifier e5 et libérer le Fou c8 avant de lancer l'expansion à l'aile Roi.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6", "c3", "Nge7", "Bc4", "Ne5", "Be2", "Qg6", "O-O", "d6", "Kh1"],
    {
      strategicObjective: "Écarter le Roi de la colonne g avant de jouer f4, pour ne jamais subir de clouage ou d'échec gênant une fois cette colonne ouverte.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6", "c3", "Nge7", "Bc4", "Ne5", "Be2", "Qg6", "O-O", "d6", "Kh1", "O-O", "f4"],
    {
      philosophy:
        "L'expansion à l'aile Roi que Kasparov et ses contemporains ont utilisée pour redonner une substance pratique à une ligne jugée égale en théorie — gagner de l'espace plutôt que chercher une réfutation forcée.",
      strategicObjective: "Gagner de l'espace à l'aile Roi et ouvrir des perspectives d'attaque contre le roi noir.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Bc5", "Be3", "Qf6", "c3", "Nge7", "Bc4", "Ne5", "Be2", "Qg6", "O-O", "d6", "Kh1", "O-O", "f4", "Nd7", "Nd2", "f5"],
    {
      strategicObjective: "Contester l'espace gagné par f4 avant qu'il ne devienne écrasant — la réponse structurelle standard des Noirs dans ce type de position.",
    },
  ],

  // --- Bloc D : Mieses & Schmidt (4...Nf6 5.Nxc6) — source Jabenn, voir le docstring ci-dessus ---
  [
    [...SCOTCH_START, "Nxd4", "Nf6"],
    {
      philosophy:
        "Créer un déséquilibre structurel profond plutôt que de contester d4 pièce contre pièce (comme 4...Bc5) : les Noirs attaquent e4 et acceptent d'emblée l'idée d'un pion doublé après Nxc6, en échange d'un développement rapide et de la paire de Fous.",
      strategicObjective: "Attaquer e4 immédiatement, forçant les Blancs à choisir entre défendre le pion et échanger sur c6.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6"],
    {
      strategicObjective: "Échanger plutôt que défendre e4 — céder aux Noirs la paire de Fous et une structure modifiée en échange d'un temps d'avance.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6"],
    {
      philosophy:
        "Les Noirs acceptent l'inversion des tempos : reprendre vers le centre (plutôt que ...dxc6) ouvre la colonne b et renforce le centre par c6, quitte à accepter des pions doublés — l'étude source (Jabenn) consacre précisément ce choix comme ligne principale (« Schmidt Variation »/« Mieses Variation »).",
      strategicObjective: "Reprendre vers le centre (b7xc6) pour renforcer d5 plutôt que d'ouvrir la colonne d par ...dxc6.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5"],
    {
      strategicObjective: "Chasser le Cavalier f6 tout en gagnant de l'espace central avant que les Noirs ne finissent leur développement.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7"],
    {
      strategicObjective: "Reculer la Dame en attaquant le pion e5 par la colonne e, forçant les Blancs à le défendre plutôt que de l'avancer davantage.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2"],
    {
      strategicObjective: "Défendre e5 tout en restant sur la colonne e face à la Dame noire, préparant O-O-O dans certaines suites.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5"],
    {
      philosophy: "Le Cavalier noir se centralise sur la case-clé de toute la ligne — l'étude source nomme précisément cette variante d'après ce coup (« Mieses Variation »).",
      strategicObjective: "Centraliser le Cavalier sur d5, sa meilleure case dans cette structure, avant que les Blancs ne le chassent par c4.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5", "c4"],
    {
      strategicObjective:
        "Chasser le Cavalier d5 en gagnant de l'espace à l'aile Dame — force les Noirs à choisir sa nouvelle case (l'étude source consacre deux chapitres entiers à ce choix : 8...Nb6 et 8...Ba6).",
      engineSuggestion: {
        san: "Nb6",
        uci: "d5b6",
        cp: null,
        mate: null,
      },
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5", "c4", "Ba6"],
    {
      philosophy:
        "Plutôt que reculer passivement le Cavalier en b6, les Noirs choisissent de mettre en cause le pion c4 lui-même par une pièce — la ligne exacte que documente l'étude source sous ce nom précis (« 8...Ba6 »).",
      strategicObjective: "Attaquer le pion c4 fraîchement avancé et empêcher les Blancs de le consolider tranquillement par Be2/Bd3.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5", "c4", "Ba6", "b3"],
    {
      strategicObjective: "Défendre c4 tout en gardant le Fou f1 disponible pour se développer sur la grande diagonale plutôt que passivement en e2.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5", "c4", "Ba6", "b3", "g6"],
    {
      strategicObjective: "Préparer le fianchetto pour contrôler les cases noires (notamment d4/e5, affaiblies par l'échange initial des Cavaliers) plutôt qu'un développement classique.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5", "c4", "Ba6", "b3", "g6", "g3"],
    {
      strategicObjective: "Répondre au fianchetto noir par le même plan, gardant l'équilibre des cases de couleurs opposées.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5", "c4", "Ba6", "b3", "g6", "g3", "Bg7", "Bb2"],
    {
      strategicObjective: "Développer sur la même diagonale que le Fou noir, contestant directement le contrôle de d4/e5.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5", "c4", "Ba6", "b3", "g6", "g3", "Bg7", "Bb2", "O-O", "Nc3", "Rae8"],
    {
      strategicObjective: "Amener la dernière pièce inactive vers la colonne e, semi-ouverte, en soutien du futur ...f6 contre le pion e5.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5", "c4", "Ba6", "b3", "g6", "g3", "Bg7", "Bb2", "O-O", "Nc3", "Rae8", "O-O-O"],
    {
      philosophy: "Roquer du côté opposé à celui des Noirs annonce des plans de pions divergents sur chaque aile — la logique classique du déséquilibre asymétrique amorcé dès le 5e coup (Nxc6).",
      strategicObjective: "Mettre le Roi à l'abri du côté Dame avant de lancer les pions de l'aile Roi contre le roque noir.",
    },
  ],
  [
    [...SCOTCH_START, "Nxd4", "Nf6", "Nxc6", "bxc6", "e5", "Qe7", "Qe2", "Nd5", "c4", "Ba6", "b3", "g6", "g3", "Bg7", "Bb2", "O-O", "Nc3", "Rae8", "O-O-O", "c5"],
    {
      strategicObjective: "Gagner de l'espace à l'aile Dame et préparer ...c4/...d5 selon les besoins — la première rupture concrète de la partie asymétrique.",
    },
  ],
];

export const OPENINGS: readonly OpeningLine[] = [
  {
    id: "ruy-lopez",
    name: "Ruy Lopez (Espagnole)",
    eco: "C60",
    side: "white",
    description: "L'ouverture la plus jouée à haut niveau depuis un siècle : pression durable sur le cavalier c6.",
    moves: ["e4", "e5", "Nf3", "Nc6", "Bb5"],
    pgn: `1.e4 e5 2.Nf3 Nc6 3.Bb5 a6
      (3...Nf6 {Défense Berlinoise} 4.O-O Nxe4 5.d4 Nd6 6.Bxc6 dxc6 7.dxe5 Nf5 8.Qxd8+ Kxd8 9.Nc3 Ke8 10.h3 h6 11.Bf4 Be6 12.Rad1 Be7)
      (3...d6 {Défense Steinitz} 4.d4 Bd7 5.Nc3 Nf6 6.O-O Be7 7.Re1 exd4 8.Nxd4 O-O 9.Bxc6 Bxc6 10.Qd3 Re8 11.Nxc6 bxc6 12.b3 d5)
      4.Ba4
      (4.Bxc6 {Variante d'Échange} dxc6 5.O-O f6 6.d4 exd4 7.Nxd4 c5 8.Nb3 Qxd1 9.Rxd1 Bg4 10.f3 Be6 11.Nc3 Bxb3 12.axb3 Rd8)
      d6 {Steinitz Différée}
      (4...Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 Na5 10.Bc2 c5 11.d4 Qc7 12.Nbd2 Bd7 13.Nf1 Rfe8 14.Ng3 g6)
      5.c3 f5 {Variante de la Sieste}
      (5...Bd7 6.d4 Nf6 7.Nbd2 Be7 8.O-O O-O 9.Re1 exd4 10.cxd4 Nb4 11.Bc2 Bb5 12.a3 Nc6 13.Nb3 Re8)
      6.exf5 Bxf5 7.d4 e4 8.Ng5 d5 9.f3 h6 10.Ne6 Qd7 11.Nxf8 Kxf8 12.O-O g6`,
  },
  {
    id: "berlin-black",
    name: "Défense Berlinoise",
    eco: "C65",
    side: "black",
    description:
      "3...Nf6 contre l'Espagnole : on contre-attaque e4 tout de suite. Contre 4.O-O, ...Nxe4 et la finale berlinoise ; contre 4.d3, le levier ...d5 ; contre 4.Nc3, ...Nd4.",
    moves: ["e4", "e5", "Nf3", "Nc6", "Bb5", "Nf6"],
    pgn: `1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O
      (4.d3 {Anti-Berlinoise 4.d3} Bc5 5.c3 O-O 6.O-O d5 7.exd5 Qxd5 8.Bc4 Qd8 9.b4 Bd6 10.Re1 h6)
      (4.Nc3 {Quatre Cavaliers espagnol} Nd4 5.Nxd4 exd4 6.e5 dxc3 7.exf6 Qxf6 8.dxc3 Bc5 9.Qe2+ Qe7)
      (4.Bxc6 {Variante d'échange} dxc6 5.Nc3 Be6 6.Qe2 Nd7 7.d4 Bd6 8.Be3 f6)
      (4.Qe2 {Variante 4.Qe2} Bc5 5.O-O O-O 6.Bxc6 dxc6)
      Nxe4 5.d4
      (5.Re1 {Variante 5.Re1} Nd6 6.Nxe5 Be7 7.Bf1 Nxe5 8.Rxe5 O-O 9.Nc3 Bf6 10.Re1 Re8 11.d4 Rxe1 12.Qxe1 Bxd4)
      Nd6 6.Bxc6 dxc6 7.dxe5 Nf5 8.Qxd8+ Kxd8 9.Nc3 Ke8 10.h3 h5 11.Bf4 Be7 12.Rad1 Be6 13.Ng5 Rh6`,
  },
  {
    id: "italian-game",
    name: "Partie Italienne",
    eco: "C50",
    side: "white",
    description: "Développement naturel et rapide, vise directement la case f7.",
    moves: ["e4", "e5", "Nf3", "Nc6", "Bc4"],
    pgn: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 {Giuoco Piano}
      (3...Nf6 {Défense des Deux Cavaliers} 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 h6 9.Nf3 e4 10.Ne5 Bd6 11.Nc4 O-O 12.Nxd6 Qxd6)
      4.c3
      (4.b4 {Gambit Evans} Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O dxc3 8.Qb3 Qf6 9.e5 Qg6 10.Nxc3 Nge7 11.Ba3 O-O 12.Rad1)
      Nf6 5.d3 d6 6.O-O O-O 7.Re1 a6 8.Bb3 Ba7 9.h3 h6 10.Nbd2 Re8 11.Bc2 d5 12.Qe2 dxe4`,
  },
  {
    id: "italian-game-black",
    name: "Défense des Deux Cavaliers",
    eco: "C55",
    side: "black",
    description:
      "3...Nf6 contre l'Italienne : contre 4.Ng5, ...d5 et ...Na5 ; contre le Pianissimo 4.d3, ...Bc5 et le levier ...d5 ; contre 4.d4, ...exd4 et ...Nxe4.",
    moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6"],
    pgn: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5
      (4.d3 {Pianissimo} Bc5 5.c3
        (5.O-O d6 6.c3 a6 7.Re1 Ba7 8.a4 Ng4 9.Rf1 O-O)
        O-O 6.Nbd2 d5 7.exd5 Nxd5 8.a4 Nb6 9.Ba2 Bf5)
      (4.d4 {Gambit Écossais par transposition} exd4 5.O-O
        (5.e5 d5 6.Bb5 Ne4 7.Nxd4 Bd7 8.Bxc6 bxc6 9.O-O Bc5)
        Nxe4 6.Re1 d5 7.Bxd5 Qxd5 8.Nc3 Qh5 9.Nxe4 Be6 10.Bg5 Bd6)
      (4.Nc3 {Quatre Cavaliers italiens} Nxe4 5.Nxe4 d5 6.Bd3 dxe4 7.Bxe4 Bd6 8.d4 exd4)
      d5 5.exd5 Na5 6.Bb5+
      (6.d3 {Variante Morphy} h6 7.Nf3 e4 8.Nd4 Bc5 9.Be3 exd3 10.cxd3 Nxd5)
      c6 7.dxc6 bxc6 8.Be2 h6 9.Nf3 e4 10.Ne5 Bc5 11.O-O O-O 12.Kh1 Bd6`,
  },
  {
    id: "scotch-four-knights-black",
    name: "Écossaise et Quatre Cavaliers (avec les Noirs)",
    eco: "C47",
    side: "black",
    description:
      "1...e5 contre 3.d4 et 3.Nc3 : contre l'Écossaise, ...Nf6 puis ...Qe7 face à la Mieses ou ...Bb4 face à 5.Nc3 ; contre les Quatre Cavaliers, ...Nb4 face au Belgrade et ...d5 face à la Glek.",
    moves: ["e4", "e5", "Nf3", "Nc6"],
    pgn: `1.e4 e5 2.Nf3 Nc6 3.d4
      (3.Nc3 {Quatre Cavaliers} Nf6 4.d4
        (4.g3 {Variante Glek} d5 5.exd5 Nxd5 6.Bg2 Nxc3 7.bxc3 Bd6 8.O-O O-O 9.d3 h6 10.Re1 Re8)
        (4.Nxe5 {Gambit Halloween} Nxe5 5.d4 Ng6 6.e5 Ng8 7.Bc4 c6 8.Qf3 d5 9.exd6 Be6)
        exd4 5.Nd5 {Gambit de Belgrade} Nb4 6.Bc4 Nbxd5 7.exd5 Bb4+ 8.Bd2 Qe7+ 9.Qe2 Bxd2+ 10.Kxd2 Qxe2+ 11.Kxe2 O-O)
      exd4 4.Nxd4
      (4.c3 {Gambit Göring} d5 5.exd5 Qxd5 6.cxd4 Bg4 7.Be2 Bb4+ 8.Nc3 Bxf3 9.Bxf3 Qc4 10.Bxc6+ bxc6 11.Qe2+ Qxe2+ 12.Kxe2)
      Nf6 5.Nxc6
      (5.Nc3 {Écossaise des Quatre Cavaliers} Bb4 6.Nxc6 bxc6 7.Bd3 d5 8.exd5 cxd5 9.O-O O-O 10.Bg5 c6 11.Qf3 Bd6 12.h3 Rb8 13.b3 h6)
      bxc6 6.e5 {Attaque Mieses} Qe7 7.Qe2 Nd5 8.c4 Ba6 9.b3 g6 10.Bb2 Bg7 11.g3 O-O-O 12.Bg2 Rhe8 13.O-O Bxe5`,
  },
  {
    id: "kings-gambit-vienna-black",
    name: "Gambit du Roi et Viennoise (avec les Noirs)",
    eco: "C34",
    side: "black",
    description:
      "1...e5 contre 2.f4 et 2.Nc3 : la défense Fischer 3...d6 et ...g5 contre 3.Nf3, ...Nf6 et ...d5 contre le Gambit du Fou, le contre-gambit Falkbeer 2...d5, ...d5 et ...Nxe4 contre le gambit Viennois, ...Na5 contre 3.Bc4.",
    moves: ["e4", "e5", "f4"],
    pgn: `1.e4 e5 2.f4
      (2.Nc3 {Viennoise} Nf6 3.f4
        (3.Bc4 {Viennoise calme} Nc6 4.d3 Na5 5.Nge2 Bc5 6.O-O O-O 7.Ng3 Nxc4 8.dxc4 d6)
        d5 4.fxe5 Nxe4 5.Nf3 Be7 6.d4 O-O 7.Bd3 f5 8.exf6 Bxf6 9.O-O Nc6)
      exf4
      (2...d5 {Contre-gambit Falkbeer} 3.exd5 exf4 4.Nf3 Nf6 5.c4 c6 6.d4 Bb4+ 7.Nc3 cxd5 8.Be2 Nc6 9.O-O Be6)
      3.Nf3
      (3.Bc4 {Gambit du Fou} Nf6 4.Nc3 c6 5.d4 d5 6.exd5 cxd5 7.Bb5+ Nc6 8.Bxf4 Be7 9.Nf3 O-O 10.O-O Ne4)
      d6 {Défense Fischer} 4.d4 g5 5.h4 g4 6.Ng1 Qf6 7.Nc3 Ne7 8.Bc4 Bh6 9.Nge2 Nbc6 10.Nb5 O-O`,
  },
  {
    id: "bishops-center-black",
    name: "Partie du Fou et Partie du Centre (avec les Noirs)",
    eco: "C24",
    side: "black",
    description:
      "1...e5 contre 2.Bc4 et 2.d4 : ...Nf6, ...c6 et ...d5 contre la Partie du Fou, 4...Nxe4 contre l'Urusov, ...f6 dans le Boden-Kieseritzky, ...Nc6 et ...Bb4 contre la Partie du Centre, ...d5 contre le gambit danois, et la défense de f7 contre 2.Qh5.",
    moves: ["e4", "e5", "Bc4"],
    pgn: `1.e4 e5 2.Bc4
      (2.d4 {Partie du Centre} exd4 3.Qxd4
        (3.c3 {Gambit danois} d5 4.exd5 Qxd5 5.cxd4 Nc6 6.Nf3 Bg4 7.Be2 Bb4+ 8.Nc3 Bxf3 9.Bxf3 Qc4)
        Nc6 4.Qe3 Nf6 5.Nc3 Bb4 6.Bd2 O-O 7.O-O-O Re8 8.Bc4 d6 9.Nf3 Be6)
      (2.Qh5 {Sortie de dame} Nc6 3.Bc4 g6 4.Qf3 Nf6 5.Ne2 d6 6.Nbc3 Bg4)
      Nf6 3.d3
      (3.d4 {Gambit Urusov} exd4 4.Nf3 Nxe4 5.Qxd4 Nf6 6.Nc3 Be7 7.Bg5 h6 8.Qh4 c6 9.O-O-O d5)
      (3.Nf3 {Gambit Boden-Kieseritzky} Nxe4 4.Nc3 Nxc3 5.dxc3 f6 6.O-O Nc6 7.b4 Ne7)
      c6 4.Nf3 d5 5.Bb3 Bd6 6.Nc3 O-O 7.O-O dxe4 8.Nxe4 Nxe4 9.dxe4 Na6 10.Be3 Qe7`,
  },
  {
    id: "scotch-game",
    name: "Partie Écossaise",
    eco: "C45",
    side: "white",
    description: "Ouvre le centre tout de suite pour des positions concrètes, plus tactiques que la Ruy Lopez.",
    moves: ["e4", "e5", "Nf3", "Nc6", "d4", "exd4", "Nxd4"],
    // Hydratation du 2026-09-12 (« refonte du répertoire Écossaise ») : ajout
    // de la branche `(4.Bc4 {Gambit Écossais} ...)`, absente jusqu'ici — les 3
    // autres branches (Göring, Classique, Schmidt/Mieses) existaient déjà et
    // sont seulement enrichies ci-dessous via `annotations`. Voir
    // `SCOTCH_GAME_ANNOTATIONS` pour les 4 études sourcées et leur périmètre
    // exact (aucune des deux études fournies au départ, d05kyFwr/UMNISCeS, ne
    // couvre en réalité le Göring/la Classique/Schmidt-Mieses — seulement le
    // Gambit Écossais 4.Bc4 — voir le commentaire au-dessus de chaque bloc).
    pgn: `1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4
      (4.c3 {Gambit Göring} dxc3 5.Nxc3 Bb4 6.Bc4 d6 7.O-O Bxc3 8.bxc3 Nf6 9.e5 Nxe5 (9...d5 10.Bd3 Ne4 11.Bxe4 dxe4 12.Qxd8+ Kxd8) 10.Nxe5 dxe5 11.Qb3 Qe7 12.Ba3 c5 13.Bb5+ Kf8 (13...Bd7 14.Bxd7+ Qxd7 15.Bxc5) (13...Nd7 14.Rad1) 14.c4 (14.Rad1 Be6 15.c4))
      (4.Bc4 {Gambit Écossais} Nf6 5.e5 d5 6.Bb5 Ne4 7.Nxd4 Bd7 8.Bxc6 bxc6 (8...Bxc6) 9.O-O Bc5 10.f3 Ng5 (10...Bxd4+) 11.f4 Ne4 (11...Ne6 12.c3) 12.Be3 O-O 13.Nd2 Nxd2 14.Qxd2 Bb6 15.Nb3 (15.c3 c5))
      Bc5 {Variante Classique}
      (4...Nf6 {Variante Schmidt}
        5.Nxc6 (5.Nc3 {Quatre Cavaliers Écossaise} Bb4 6.Nxc6 bxc6 7.Bd3 d5 8.exd5 cxd5 9.O-O O-O 10.Bg5 c6 11.Qf3 Be7 12.Rad1 h6)
        bxc6 6.e5 Qe7 7.Qe2 Nd5 8.c4 Ba6 9.b3 g6 10.g3 Bg7 11.Bb2 O-O 12.Nc3 Rae8 13.O-O-O c5)
      5.Be3 Qf6 6.c3 Nge7 7.Bc4
      (7.Nc2 {Variante Malaniuk} Bb6 8.Nd2 O-O 9.Be2 d6 10.O-O Bd7 11.Nb3 a5 12.a4 Rae8)
      Ne5 8.Be2 Qg6 9.O-O d6 10.Kh1 O-O 11.f4 Nd7 12.Nd2 f5`,
    annotations: SCOTCH_GAME_ANNOTATIONS,
  },
  {
    // Ouverture distincte de `scotch-game` (choix de l'utilisateur, 2026-10-11) :
    // elle porte son propre cours `course-trees/op-scotch-gambit.ts`. La
    // branche `(4.Bc4 ...)` de `scotch-game` reste en place pour l'explorateur.
    // Lignes contrôlées par Stockfish 18 (voir `scripts/opening-course-src/scotch-gambit.pgn`).
    id: "scotch-gambit",
    name: "Gambit Écossais",
    eco: "C44",
    side: "white",
    description: "Le fou c4 vise f7 avant de reprendre d4 : avance de développement et initiative contre un roi noir resté au centre.",
    moves: ["e4", "e5", "Nf3", "Nc6", "d4", "exd4", "Bc4"],
    pgn: `1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 {Défense des Deux Cavaliers}
      (4...Bc5 {Défense classique} 5.c3 Nf6 (5...dxc3 6.Bxf7+ Kxf7 7.Qd5+ Ke8 8.Qh5+ Kf8 9.Qxc5+ d6 10.Qc4) 6.e5 d5 7.Be2 Ne4 8.cxd4 Bb6 9.Nc3 O-O 10.O-O Be6 11.Be3 f6 12.Na4)
      (4...Bb4+ 5.c3 dxc3 6.bxc3 Ba5 7.O-O Bb6 8.a4 d6 9.Nbd2 a6 10.Ba2 Nf6 11.Nc4 O-O 12.Nxb6)
      (4...d6 5.Nxd4 Nf6 6.Nc3 Be7 7.O-O O-O 8.h3 Nxd4 9.Qxd4 Nd7 10.Be3 Bf6 11.Qd2 Nc5 12.Bd4)
      5.e5 d5 6.Bb5 Ne4 7.Nxd4 Bd7 8.Bxc6 bxc6 9.O-O Bc5 10.f3 Ng5 11.Be3 Ne6 12.f4 Qe7 13.Nc3`,
  },
  {
    id: "philidor-white",
    name: "Philidor (avec les Blancs)",
    eco: "C41",
    side: "white",
    description:
      "Contre 2...d6 : 3.d4 ; Bf4, Qd2 et le grand roque contre 3...exd4, Bc4 et a4 contre la Lion et la Hanham, Qb3 contre b7 et f7 après 3...Bg4, Bc4 et Ng5 contre le contre-gambit 3...f5.",
    moves: ["e4", "e5", "Nf3", "d6"],
    pgn: `1.e4 e5 2.Nf3 d6 3.d4 exd4
      (3...Nf6 {Lion} 4.Nc3 Nbd7 5.Bc4 Be7 6.O-O O-O 7.a4 a5 8.Re1 h6 9.h3 Re8 10.Be3 exd4 11.Qxd4 Nc5)
      (3...Nd7 {Hanham} 4.Bc4 c6 5.O-O exd4 6.Nxd4 Ngf6 7.Re1 g6 8.Bf1 Bg7 9.Bf4 Ne5 10.h3 O-O)
      (3...Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Qf6 7.Qb3 Nd7 8.Qxb7 Rb8 9.Qa6 Qxa6 10.Bxa6)
      (3...f5 {Contre-gambit Philidor} 4.Bc4 Nc6 5.Ng5 Nh6 6.d5 Ne7 7.Nc3 g6 8.exf5 Nhxf5 9.g4 h6)
      4.Nxd4 Nf6 5.Nc3 Be7 6.Bf4 Nc6 7.Qd2 O-O 8.O-O-O Nxd4 9.Qxd4 a6 10.f3 b5 11.Kb1 Be6`,
  },
  {
    id: "sicilian-najdorf",
    name: "Sicilienne Ouverte (Najdorf & Cie)",
    eco: "B20",
    side: "black",
    description:
      "3.d4 : la Sicilienne Ouverte, la plus riche en théorie de tout l'échiquier. Najdorf en ligne principale, avec Dragon, Sveshnikov et Scheveningen en chapitres nommés une fois dedans.",
    moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"],
    pgn: `1.e4 c5 2.Nf3 d6
      (2...Nc6 {Sicilienne : Sveshnikov} 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e5 6.Ndb5 d6 7.Bg5 a6 8.Na3 b5 9.Nd5 Be7
        (9...Nxd5 {Ligne des Échanges} 10.exd5 Ne7 11.c3 Ng6 12.Nc2 Be7 13.Be2 O-O 14.O-O a5 15.a4 bxa4 16.Rxa4 f5)
        10.Bxf6 Bxf6 11.c3 Bg5 12.Nc2 O-O)
      3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6
      (5...g6 {Sicilienne : Dragon, Attaque Yougoslave} 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Ne5 12.h4 h5
        (12...Nc4 {Variante Chinoise} 13.Bxc4 Rxc4 14.h5 Nxh5 15.g4 Nf6 16.Nde2 Qa5 17.Bh6 Bxh6 18.Qxh6 Rfc8))
      (5...e6 {Sicilienne : Scheveningen}
        6.Be2
        (6.g4 {Attaque Keres} h6 7.h4 Nc6 8.Rg1 h5 9.gxh5 Nxh5 10.Nxc6 bxc6 11.e5 dxe5 12.Qxd8+ Kxd8)
        Be7 7.O-O O-O 8.f4 Nc6 9.Be3 a6 10.Qe1 Qc7 11.Qg3 Kh8 12.Rae1 Re8)
      6.Be3
      (6.Bg5 {Variante principale} e6 7.f4 Be7 8.Qf3 Qc7 9.O-O-O Nbd7 10.g4 b5 11.Bxf6 Nxf6 12.g5 Nd7 13.f5)
      (6.Be2 e5 7.Nb3 Be7 8.O-O O-O 9.Be3 Be6 10.Qd2 Nbd7 11.a4 Rc8 12.a5 Qc7)
      {Sicilienne : Najdorf, Attaque Anglaise} e5 7.Nb3 Be6 8.f3 Be7 9.Qd2 O-O 10.O-O-O b5 11.g4 b4 12.Nd5 Bxd5 13.exd5 a5`,
  },
  {
    id: "open-sicilian-white",
    name: "Sicilienne ouverte, 2.Nf3 et 3.d4 (avec les Blancs)",
    eco: "B32",
    side: "white",
    description:
      "Contre 1...c5 : 2.Nf3 et 3.d4 ; 7.Nd5 contre la Sveshnikov, Nb5-d6 contre la Löwenthal, l'étau de Maroczy contre le dragon accéléré, 5.Bd3 contre la Kan, l'attaque anglaise contre la Najdorf, 3.e5 contre 2...Nf6.",
    moves: ["e4", "c5", "Nf3"],
    pgn: `1.e4 c5 2.Nf3 Nc6
      (2...e6 {Kan} 3.d4 cxd4 4.Nxd4 a6 5.Bd3 Bc5 6.Nb3 Ba7 7.Nc3 d6 8.Qe2 Nc6 9.Be3 b5 10.f4 Nge7)
      (2...d6 {Najdorf, attaque anglaise} 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7 9.Qd2 O-O 10.O-O-O Qc7)
      (2...Nf6 {Nimzowitsch} 3.e5 Nd5 4.Nc3 e6 5.Nxd5 exd5 6.d4 Nc6 7.dxc5 Bxc5 8.Qxd5 Qb6 9.Bc4)
      3.d4 cxd4 4.Nxd4 Nf6
      (4...e5 {Löwenthal} 5.Nb5 a6 6.Nd6+ Bxd6 7.Qxd6 Qf6 8.Qd1 Nge7 9.Nc3 d6 10.Be3 O-O 11.Qd2 Be6)
      (4...g6 {Dragon accéléré, Maroczy} 5.c4 Nf6 6.Nc3 d6 7.Be2 Nxd4 8.Qxd4 Bg7 9.Be3 O-O 10.Qd2 Be6 11.O-O Qa5)
      5.Nc3 e5 {Sveshnikov} 6.Ndb5 d6 7.Nd5 Nxd5 8.exd5 Nb8 9.a4 Be7 10.Bd2 Nd7 11.a5 a6 12.Na3 Nf6`,
  },
  {
    id: "sicilian-dragon",
    name: "Sicilienne : Variante du Dragon",
    eco: "B70",
    side: "black",
    description:
      "5...g6 : le fou g7 en fianchetto vise la grande diagonale et la colonne c ouverte porte la contre-attaque noire. Course au mat garantie contre l'Attaque Yougoslave.",
    moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "g6"],
    pgn: `1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3
      (6.Be2 {Variante Classique} Bg7 7.O-O Nc6 8.Be3 O-O 9.Qd2 d5 10.exd5 Nxd5 11.Nxc6 bxc6 12.Rfd1 Qc7)
      Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4
      (9.O-O-O {Ligne 9.O-O-O} d5 10.exd5 Nxd5 11.Nxc6 bxc6 12.Bd4 Bxd4 13.Qxd4 Qb6)
      {Attaque Yougoslave} Bd7 10.O-O-O Rc8 11.Bb3 Ne5 12.h4 h5 13.Bg5 Rc5 14.Kb1 Re8 15.g4 hxg4 16.f4 Nc4`,
  },
  {
    id: "sicilian-alapin",
    name: "Anti-Sicilienne : Alapine",
    eco: "B22",
    side: "white",
    description: "Évite la théorie lourde de la Sicilienne ouverte en préparant d4 sans céder le centre.",
    moves: ["e4", "c5", "c3", "Nf6", "e5", "Nd5", "d4"],
    pgn: `1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.d4 cxd4
      (4...d6 {Variante de Barmen} 5.Nf3 Nc6 6.exd6 Qxd6 7.Na3 e5 8.Nc4 Qc7 9.dxe5 Nxe5 10.Ncxe5 Qxe5 11.Be2 Nf6 12.O-O Be7)
      5.Nf3 Nc6 6.cxd4 d6 7.Bc4 Nb6 8.Bb3 dxe5 9.Nxe5 e6 10.O-O Be7 11.Nc3 O-O 12.Be3 Nd5`,
  },
  {
    id: "smith-morra-gambit",
    name: "Gambit Smith-Morra",
    eco: "B21",
    side: "white",
    description: "Sacrifice le pion c pour un développement fulgurant et des colonnes ouvertes contre le roi noir.",
    moves: ["e4", "c5", "d4", "cxd4", "c3"],
    pgn: `1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 d6 6.Bc4 e6 7.O-O a6 8.Qe2 Nf6
      (8...Nge7 {Variante des Cavaliers} 9.Rd1 Ng6 10.Bg5 Be7 11.Rac1 O-O 12.Bb3 h6 13.Bh4 b5 14.a3 Bb7)
      9.Rd1 Be7 10.Bf4 O-O 11.Rac1 Qa5 12.Bb3 Bd7 13.h3 Rfd8 14.Bg5 Qc5`,
  },
  {
    id: "caro-kann",
    name: "Défense Caro-Kann",
    eco: "B10",
    side: "black",
    description: "Solide et sans concession : ...d5 soutenu par ...c6, une structure de pions saine pour la fin de partie.",
    moves: ["e4", "c6", "d4", "d5"],
    pgn: `1.e4 c6 2.d4 d5
      3.Nc3
      (3.e5 {Variante d'Avance} Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 Nc6 7.c3 Nge7 8.Na3 cxd4 9.cxd4 Qb6 10.Qb3 Rc8 11.Qxb6 axb6 12.O-O Ng6)
      (3.exd5 {Variante d'Échange} cxd5
        4.Bd3
        (4.c4 {Attaque Panov-Botvinnik} Nf6 5.Nc3 Nc6 6.Nf3 e6 7.cxd5 Nxd5 8.Bc4 Nb6 9.Bb3 Be7 10.O-O O-O 11.Re1 Bf6 12.Be3 a6)
        Nc6 5.c3 Nf6 6.Bf4 Bg4 7.Qb3 Qd7 8.Nd2 e6 9.Ngf3 Rc8 10.O-O Bd6 11.Bxd6 Qxd6 12.Rfe1 O-O)
      (3.f3 {Variante Fantaisie} e6 4.Nc3 Bb4 5.Bd2 dxe4 6.fxe4 e5 7.Nf3 Bg4 8.Be2 Nd7 9.O-O Ngf6 10.h3 Bh5 11.Kh1 exd4)
      dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Nf3 Nd7 {Variante Classique}
      8.h5 Bh7 9.Bd3 Bxd3 10.Qxd3 e6 11.Bd2 Ngf6 12.O-O-O Be7`,
  },
  {
    id: "caro-kann-white",
    name: "Caro-Kann : Avance, Classique, Échange et Panov (avec les Blancs)",
    eco: "B12",
    side: "white",
    description:
      "Contre 1...c6 : l'Avance 3.e5 (système Short contre ...Bf5, dxc5 contre ...c5), la Classique 3.Nc3 (h4-h5 et grand roque), l'Échange 4.Bd3 et la Panov 4.c4.",
    moves: ["e4", "c6", "d4", "d5"],
    pgn: `1.e4 c6 2.d4 d5 3.e5 {Variante d'Avance}
      (3.Nc3 {Variante Classique} dxe4 4.Nxe4 Bf5
        (4...Nd7 {Système Karpov} 5.Ng5 Ngf6 6.Bd3 e6 7.N1f3 Bd6 8.Qe2 h6 9.Ne4 Nxe4 10.Qxe4 Qc7 11.O-O b6)
        5.Ng3 Bg6 6.h4 h6 7.Nf3 Nd7 8.h5 Bh7 9.Bd3 Bxd3 10.Qxd3 e6 11.Bd2 Ngf6 12.O-O-O Be7 13.Kb1)
      (3.exd5 {Variante d'Échange} cxd5 4.Bd3
        (4.c4 {Attaque Panov} Nf6 5.Nc3 Nc6 6.Nf3 Bg4 7.cxd5 Nxd5 8.Qb3 Bxf3 9.gxf3 e6 10.Qxb7 Nxd4 11.Bb5+ Nxb5 12.Qc6+)
        Nc6 5.c3 Nf6 6.Bf4 Bg4 7.Qb3 Qd7 8.Nd2 e6 9.Ngf3 Bxf3 10.Nxf3 Bd6 11.Bxd6 Qxd6 12.O-O O-O)
      Bf5
      (3...c5 4.dxc5 Nc6 5.Bb5 e6 6.Be3 Ne7 7.c3 Bd7 8.Nf3)
      4.Nf3 e6 5.Be2 c5 6.Be3 Nd7 7.O-O Ne7 8.c4 dxc4 9.Na3 Nd5 10.Nxc4`,
  },
  {
    id: "french-defense",
    name: "Défense Française",
    eco: "C00",
    side: "black",
    description: "Structure fermée typique, contre-jeu sur les colonnes c et f une fois le centre fixé.",
    moves: ["e4", "e6", "d4", "d5"],
    pgn: `1.e4 e6 2.d4 d5
      3.Nc3
      (3.e5 {Variante d'Avance} c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 Nh6 7.b4 cxd4 8.cxd4 Nf5 9.Bb2 Be7 10.Bd3 Bd7 11.O-O O-O 12.Nc3 Rfc8)
      (3.exd5 {Variante d'Échange} exd5 4.Nf3 Nf6 5.Bd3 Bd6 6.O-O O-O 7.Bg5 c6 8.Qd2 Nbd7 9.Re1 Re8 10.a4 a5 11.Qc1 Nf8 12.b3 Ng6)
      (3.Nd2 {Variante Tarrasch} c5 4.exd5 exd5 5.Ngf3 Nc6 6.Bb5 Bd6 7.dxc5 Bxc5 8.O-O Nge7 9.Nb3 Bd6 10.Nbd4 O-O 11.Re1 Bg4)
      Nf6 (3...Bb4 {Variante Winawer} 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Qg4 Qc7 8.Qxg7 Rg8 9.Qxh7 cxd4 10.Ne2 Nbc6 11.f4 Bd7 12.Qd3 O-O-O)
      4.Bg5 Be7 (4...Bb4 {Variante MacCutcheon} 5.e5 h6 6.Bd2 Bxc3 7.bxc3 Ne4 8.Qg4 Kf8 9.Bd3 Nxd2 10.Kxd2 c5 11.Nf3 Nc6)
      5.e5 Nfd7 6.Bxe7 Qxe7 7.f4 O-O 8.Nf3 c5 9.Qd2 Nc6 10.dxc5 Qxc5 11.O-O-O a6 12.Kb1 b5`,
  },
  {
    id: "french-white",
    name: "Française : Avance et 2.Nf3 (avec les Blancs)",
    eco: "C00",
    side: "white",
    description:
      "Contre 1...e6 : l'Avance 3.e5 (a3 et b4 contre ...Qb6, Na3-c2 contre ...Bd7) ou l'ordre 2.Nf3 et 3.Nc3, qui ouvre le centre par dxc5.",
    moves: ["e4", "e6"],
    pgn: `1.e4 e6 2.d4
      (2.Nf3 {Deux Cavaliers} d5 3.Nc3 Nf6 4.e5 Nfd7 5.d4 c5 6.dxc5 Nc6 7.Bf4 Bxc5 8.Bd3 f6 9.exf6 Qxf6 10.Bg5 Qf7 11.O-O)
      d5 3.e5 {Variante d'Avance} c5 4.c3 Nc6
      (4...Qb6 {Plan ...Bd7-b5} 5.Nf3 Bd7 6.Be2 Bb5 7.O-O Bxe2 8.Qxe2 Qa6 9.Qd1 cxd4 10.cxd4 Nc6 11.Nc3 Nge7 12.Ne2)
      5.Nf3 Qb6
      (5...Bd7 6.Be2 Nge7 7.Na3 cxd4 8.cxd4 Nf5 9.Nc2 Qb6 10.O-O Rc8)
      6.a3 Nh6
      (6...c4 7.Nbd2 Na5 8.Be2 Ne7 9.O-O Bd7 10.Rb1 Nf5 11.Re1 h6 12.Nf1)
      7.b4 cxd4 8.cxd4 Nf5 9.Bb2 Bd7 10.Be2 Rc8 11.O-O h5 12.Kh1 Na5 13.Nbd2`,
  },
  {
    id: "pirc-defense",
    name: "Défense Pirc",
    eco: "B07",
    side: "black",
    description: "Hypermoderne : laisse les Blancs occuper le centre pour mieux le contre-attaquer avec les pièces.",
    moves: ["e4", "d6", "d4", "Nf6", "Nc3", "g6"],
    pgn: `1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 {Attaque Autrichienne}
      (4.Be2 {Variante Classique} Bg7 5.Nf3 O-O 6.O-O Nbd7 7.a4 e5 8.dxe5 dxe5 9.h3 c6 10.a5 Qc7 11.Be3 Re8 12.Qc1 Nc5)
      (4.Bg5 {Variante Byrne} Bg7 5.Qd2 O-O 6.O-O-O Nc6 7.f3 e5 8.d5 Ne7 9.g4 Nd7 10.h4 f6 11.Be3 Nb6 12.Kb1 f5)
      (4.f3 {Système 150 Attack} Bg7 5.Be3 O-O 6.Qd2 c6 7.Bh6 b5 8.h4 Nbd7 9.Bxg7 Kxg7 10.h5 Nxh5 11.g4 Nhf6 12.O-O-O Qa5)
      Bg7 5.Nf3 O-O 6.Bd3 Nc6
      (6...Bg4 {Ligne alternative} 7.O-O Nc6 8.Be3 e5 9.dxe5 dxe5 10.f5 gxf5 11.exf5 Qe7 12.Kh1 Nd4)
      7.O-O e5 8.dxe5 dxe5 9.f5 gxf5 10.exf5 Bxf5 11.Nxe5 Nxe5 12.Bxf5 Re8`,
  },
  {
    id: "pirc-modern-white",
    name: "Pirc et Moderne (avec les Blancs)",
    eco: "B07",
    side: "white",
    description:
      "Contre 1...d6 et 1...g6 : un seul schéma, l'attaque 150 (Be3, Qd2, f3, Bh6, grand roque) ; 4.f4 contre la Pirc tchèque, dxc5 contre 3...c5, et la prise du pion contre ...c5 ou ...e5 trop tôt.",
    moves: ["e4", "d6"],
    pgn: `1.e4 d6
      (1...g6 {Moderne} 2.d4 Bg7 3.Nc3 d6
        (3...c5 4.dxc5 Nc6 5.Bd2 Nf6 6.Bc4 O-O 7.Nf3 d6 8.cxd6 Qxd6 9.h3 Be6)
        4.Be3 a6 5.Qd2 b5 6.O-O-O Nf6 7.f3 Nbd7 8.h4 Nb6 9.Nh3 c6)
      2.d4 Nf6 3.Nc3 g6
      (3...c6 {Pirc tchèque} 4.f4 Qa5 5.Bd3 e5 6.Nf3 exd4 7.Nxd4 Be7 8.O-O O-O 9.h3 Na6)
      4.Be3 Bg7 5.Qd2 c6
      (5...O-O 6.O-O-O Ng4 7.Bg5 c5 8.dxc5 Qa5 9.Nh3 Nc6 10.cxd6 Be6)
      6.f3 b5 7.Bh6 Bxh6 8.Qxh6 Nbd7 9.Bd3 b4 10.Nd1 c5 11.d5 Qb6`,
  },
  {
    id: "scandinavian",
    name: "Défense Scandinave",
    eco: "B01",
    side: "black",
    description: "Simplifie tôt la position en échangeant au centre — un choix pratique et facile à apprendre.",
    moves: ["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5"],
    pgn: `1.e4 d5 2.exd5 Qxd5
      (2...Nf6 {Défense Scandinave moderne} 3.d4 Nxd5 4.Nf3 g6 5.Be2 Bg7 6.O-O O-O 7.c4 Nb6 8.Nc3 Nc6 9.d5 Na5 10.Nd4 c5 11.dxc6 Nxc6)
      3.Nc3 Qa5
      (3...Qd6 {Variante Portugaise} 4.d4 Nf6 5.Nf3 a6 6.g3 Bg4 7.Bg2 Nc6 8.O-O O-O-O 9.h3 Bh5 10.Be3 e6 11.Qd2 Ne4)
      (3...Qd8 {Variante conservatrice} 4.d4 Nf6 5.Nf3 c6 6.Ne5 Nbd7 7.Bc4 Nb6 8.Bb3 Bf5 9.Bf4 e6 10.O-O Be7 11.Qe2 O-O)
      4.d4 Nf6 5.Nf3 c6 6.Bc4 Bf5 7.Bd2 e6 8.Qe2 Bb4 9.O-O-O Nbd7 10.Ne4 Nxe4 11.Qxe4 O-O-O`,
  },
  {
    id: "scandinavian-white",
    name: "Scandinave (avec les Blancs)",
    eco: "B01",
    side: "white",
    description:
      "Contre 1...d5 : 2.exd5 et 3.Nc3 contre la dame (grand roque contre ...Qa5, g3-g4 contre ...Qd6, Ne5 et g4 contre ...Qd8), d4 et c4 contre 2...Nf6, f3-g4 contre le gambit portugais.",
    moves: ["e4", "d5", "exd5"],
    pgn: `1.e4 d5 2.exd5 Qxd5
      (2...Nf6 {Scandinave moderne} 3.d4 Nxd5
        (3...Bg4 {Gambit portugais} 4.f3 Bf5 5.g4 Bg6 6.c4 e6 7.Nc3 exd5 8.g5 Nh5 9.f4 Nc6 10.cxd5)
        4.Nf3 g6 5.Be2 Bg7 6.O-O O-O 7.c4 Nb6 8.Nc3 Nc6 9.d5 Ne5 10.Nxe5 Bxe5)
      3.Nc3 Qa5
      (3...Qd6 4.d4 Nf6 5.Nf3 a6 6.g3 Bg4 7.Bg2 Nc6 8.O-O O-O-O 9.h3 Bh5 10.g4 Bg6)
      (3...Qd8 4.d4 Nf6 5.Nf3 c6 6.Bc4 Bf5 7.Ne5 e6 8.g4 Bg6 9.h4 Nbd7 10.Qe2)
      (3...Qe5+ 4.Be2 Bg4 5.d4 Bxe2 6.Ngxe2 Qa5 7.O-O Nf6)
      4.d4 Nf6 5.Nf3 c6 6.Bc4 Bf5 7.Bd2 e6 8.Qe2 Bb4 9.O-O-O Nbd7 10.a3 Bxc3 11.Bxc3 Qc7 12.Ne5`,
  },
  {
    id: "queens-gambit",
    name: "Gambit Dame",
    eco: "D06",
    side: "white",
    description: "c4 met en question le pion d5 dès le deuxième coup — l'ouverture de dame la plus classique.",
    moves: ["d4", "d5", "c4"],
    pgn: `1.d4 d5 2.c4 e6 {Refusé}
      (2...c6 {Défense Slave} 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 Bf5 6.e3 e6 7.Bxc4 Bb4 8.O-O O-O 9.Qe2 Nbd7 10.e4 Bg6 11.Bd3 Rc8 12.Rd1 Nb6)
      (2...dxc4 {Gambit Dame Accepté} 3.Nf3 Nf6 4.e3 e6 5.Bxc4 c5 6.O-O a6 7.Qe2 b5 8.Bb3 Bb7 9.Nc3 Nbd7 10.Rd1 Qc7 11.d5 exd5 12.Nxd5 Nxd5)
      3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7 7.Rc1 c6 8.Bd3 dxc4 9.Bxc4 Nd5 10.Bxe7 Qxe7 11.O-O Nxc3 12.Rxc3 e5`,
  },
  {
    id: "queens-gambit-declined",
    name: "Gambit Dame Refusé",
    eco: "D35",
    side: "black",
    description: "...e6 refuse le pion offert et vise une position solide, quitte à concéder un peu d'espace.",
    moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6"],
    pgn: `1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5
      (4.cxd5 {Variante d'Échange} exd5 5.Bg5 c6 6.e3 Be7 7.Bd3 Nbd7 8.Qc2 O-O 9.Nge2 Re8 10.O-O Nf8 11.Rab1 Ne6 12.Bxf6 Bxf6)
      Be7
      (4...Nbd7 {Défense Cambridge Springs} 5.e3 c6 6.Nf3 Qa5 7.Nd2 Bb4 8.Qc2 O-O 9.Bh4 dxc4 10.Bxc4 Nb6 11.Bd3 Rd8 12.O-O Bd7)
      5.e3 O-O 6.Nf3 Nbd7
      (6...h6 {Défense Lasker} 7.Bh4 Ne4 8.Bxe7 Qxe7 9.Rc1 Nxc3 10.Rxc3 dxc4 11.Bxc4 c5 12.O-O Nc6 13.Qe2 cxd4)
      7.Rc1 c6 8.Bd3 dxc4 9.Bxc4 Nd5 10.Bxe7 Qxe7 11.O-O Nxc3 12.Rxc3 e5`,
  },
  {
    id: "slav-defense",
    name: "Défense Slave",
    eco: "D10",
    side: "black",
    description: "Défend d5 sans fermer la diagonale du fou c8, plus flexible que le Gambit Dame Refusé classique.",
    moves: ["d4", "d5", "c4", "c6"],
    pgn: `1.d4 d5 2.c4 c6 3.Nf3
      (3.Nc3 {Semi-Slave Tchèque} Nf6 4.Nf3 e6 5.e3 Nbd7 6.Bd3 dxc4 7.Bxc4 b5 8.Bd3 Bd6 9.O-O O-O 10.Qc2 Qc7 11.e4 e5 12.Bg5 Re8)
      Nf6 4.Nc3 dxc4 5.a4 Bf5 6.e3 e6 7.Bxc4 Bb4 8.O-O O-O 9.Qe2 Nbd7 10.e4 Bg6 11.Bd3 Rc8 12.Rd1 Nb6`,
  },
  {
    id: "kings-indian",
    name: "Défense Est-Indienne",
    eco: "E60",
    side: "black",
    description: "Fianchetto du roi et contre-attaque tranchante à l'aile roi — un classique des joueurs offensifs.",
    moves: ["d4", "Nf6", "c4", "g6"],
    pgn: `1.d4 Nf6 2.c4 g6 3.Nc3
      (3.g3 {Variante Fianchetto} Bg7 4.Bg2 O-O 5.Nc3 d6 6.Nf3 Nbd7 7.O-O e5 8.e4 c6 9.h3 Qb6 10.Re1 exd4 11.Nxd4 Re8)
      Bg7 4.e4 d6 5.Nf3
      (5.f3 {Variante Sämisch} O-O 6.Be3 e5 7.Nge2 c6 8.Qd2 a6 9.O-O-O b5 10.Kb1 Nbd7 11.g4 exd4)
      O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7 9.Ne1 Nd7 10.Be3 f5 11.f3 f4 12.Bf2 g5`,
  },
  {
    id: "nimzo-indian",
    name: "Défense Nimzo-Indienne",
    eco: "E20",
    side: "black",
    description: "Clouage immédiat sur c3 pour déséquilibrer la structure de pions blanche dès le 4e coup.",
    moves: ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4"],
    pgn: `1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.e3
      (4.Qc2 {Variante Classique} O-O 5.a3 Bxc3 6.Qxc3 b6 7.Bg5 Bb7 8.f3 d5 9.e3 Nbd7 10.cxd5 exd5 11.Bd3 Re8)
      (4.Bg5 {Variante Leningrad} h6 5.Bh4 c5 6.d5 d6 7.e3 e5 8.Bd3 g5 9.Bg3 Nh5 10.Nge2 Nxg3 11.hxg3 Bxc3)
      O-O 5.Bd3 d5 6.Nf3 c5 7.O-O Nc6 8.a3 Bxc3 9.bxc3 dxc4 10.Bxc4 Qc7 11.Bd3 e5 12.Qc2 Re8`,
  },
  {
    id: "london-system",
    name: "Système Londres",
    eco: "D02",
    side: "white",
    description: "Un plan de développement quasi universel pour les Blancs, peu théorique et facile à maîtriser.",
    moves: ["d4", "d5", "Nf3", "Nf6", "Bf4"],
    pgn: `1.d4 d5 2.Nf3 Nf6 3.Bf4 c5
      (3...e6 {Ligne classique} 4.e3 Bd6 5.Bg3 O-O 6.Bd3 c5 7.c3 Nc6 8.Nbd2 Qc7 9.Qe2 e5 10.dxe5 Nxe5 11.Nxe5 Bxe5 12.Bxe5 Qxe5)
      (3...Bf5 {Ligne symétrique} 4.e3 e6 5.Bd3 Bxd3 6.Qxd3 Nbd7 7.Nbd2 Bd6 8.Bg3 O-O 9.O-O c5 10.c3 Qe7 11.Rfe1 Rfe8 12.Ne5 Nxe5 13.dxe5 Bc7)
      4.e3 Nc6 5.c3 Qb6
      (5...e6 {Ligne principale moderne} 6.Nbd2 Bd6 7.Bg3 O-O 8.Bd3 Re8 9.O-O e5 10.dxe5 Nxe5 11.Nxe5 Bxe5 12.Bxe5 Rxe5)
      6.Qb3 c4
      (6...Qxb3 7.axb3 c4 8.Nbd2 Bf5 9.Ne5 Nxe5 10.Bxe5 e6 11.f3 Be7 12.Be2 O-O)
      7.Qc2 Bf5 8.Qc1 e6 9.Nbd2 Be7 10.Be2 O-O 11.O-O Rac8 12.Ne5 Nxe5 13.Bxe5`,
  },
  {
    id: "anti-london-black",
    name: "Anti-Londres (setup Est-Indien)",
    eco: "A48",
    side: "black",
    description:
      "1...Nf6 puis ...g6, ...Bg7, ...O-O et ...d6 contre le Londres, le Londres accéléré, la Colle, la Trompowsky et la Torre : un seul schéma, des plans ...e5, ...c5 ou ...Nh5 selon le système blanc.",
    moves: ["d4", "Nf6", "Bf4", "g6"],
    pgn: `1.d4 Nf6 2.Bf4
      (2.Nf3 {Système Londres} g6 3.Bf4
        (3.Bg5 {Attaque Torre} Bg7 4.Nbd2 O-O 5.e3 d6 6.Be2 h6 7.Bh4 Nc6 8.O-O Qe8 9.h3 e5 10.c3 a5)
        Bg7 4.e3 O-O 5.Be2 d6 6.O-O Nh5 7.Bg5 h6 8.Bh4 g5 9.Ne1 Nf4 10.exf4 gxh4)
      (2.e3 {Système Colle} g6 3.Nf3 Bg7 4.Bd3 O-O 5.O-O d6 6.c3 Nbd7 7.Nbd2 e5 8.e4 Re8 9.Re1 c6 10.a4 d5)
      (2.Bg5 {Attaque Trompowsky} g6 3.Nd2 Bg7 4.c3 O-O 5.e4 c5 6.d5 d6 7.f4 a6 8.a4 Nbd7)
      (2.Nc3 {Attaque Jobava} d5 3.Bf4 c5 4.e3 Bg4 5.Be2 Bxe2 6.Qxe2 Nbd7)
      g6 3.e3 Bg7 4.Nf3 O-O 5.Be2 d6 6.h3 Nbd7 7.O-O b6 8.Nbd2 Bb7 9.a4 a6 10.c3 Re8 11.Qc2 e5 12.Bh2 Qe7`,
  },
  {
    id: "anti-english-black",
    name: "Contre l'Anglaise (1...e5)",
    eco: "A20",
    side: "black",
    description:
      "1...e5 contre 1.c4 : on prend le centre que les Blancs ont laissé, puis ...d5 dès que possible. Contre 4.e3, l'échange en c3 ; contre 2.g3, le centre ...c6 et ...e4 ; contre 4.e4, le trou en d4.",
    moves: ["c4", "e5"],
    pgn: `1.c4 e5 2.Nc3
      (2.Nf3 {Centre ouvert 3.d4} Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Bb4 6.Bg5 h6 7.Bh4 Bxc3+ 8.bxc3 O-O 9.e3 d6 10.Be2 Ne5 11.O-O Ng6 12.Bg3 Ne4)
      (2.g3 {Fianchetto 2.g3} Nf6 3.Bg2 c6 4.Nf3 e4 5.Nd4 Qb6 6.e3 d5 7.cxd5 cxd5 8.d3 Nc6 9.Nxc6 bxc6 10.dxe4 Nxe4)
      (2.e3 {Variante 2.e3} Nf6 3.Nc3 d5 4.cxd5 Nxd5 5.Nf3 Nc6 6.Bb5 Nxc3 7.bxc3 Bd6 8.d4 Bd7)
      Nf6 3.Nf3 Nc6 4.g3
      (4.e3 {Quatre Cavaliers 4.e3} Bb4 5.Qc2 Bxc3 6.Qxc3 Qe7 7.Be2 O-O 8.O-O d5 9.d4 exd4 10.Nxd4 Nxd4 11.Qxd4 c5)
      (4.e4 {Structure Botvinnik} Bb4 5.d3 d6 6.g3 Bg4 7.Bg2 Nd4 8.O-O Qd7 9.Be3 Bc5 10.Bxd4 Bxd4)
      d5 5.cxd5 Nxd5 6.Bg2 Nb6 7.O-O Be7 8.d3 O-O 9.a3 Be6 10.b4 a5 11.b5 Nd4 12.Bb2 Nb3 13.Rb1 f6`,
  },
  {
    id: "english-opening",
    name: "Partie Anglaise",
    eco: "A10",
    side: "white",
    description: "Un premier coup flexible qui peut transposer vers presque toutes les structures fermées.",
    moves: ["c4", "e5", "Nc3", "Nf6"],
    pgn: `1.c4 e5 2.Nc3 Nf6
      (2...Nc6 {Anglaise inversée} 3.Nf3 Nf6 4.g3 d5 5.cxd5 Nxd5 6.Bg2 Nb6 7.O-O Be7 8.d3 O-O 9.a3 Be6 10.b4 f6 11.Bb2 Qd7)
      (2...Bb4 {Système Mikenas} 3.Nd5 Bc5 4.Nf3 Nc6 5.e3 d6 6.Be2 Nge7 7.O-O O-O 8.d4 exd4 9.Nxd4 Bb6 10.Nxc6 Nxc6 11.Nb4 Nxb4)
      3.Nf3 Nc6
      (3...e4 {Variante des Quatre Cavaliers Anglaise} 4.Nd4 Bc5 5.Nb3 Bb6 6.a4 a5 7.e3 O-O 8.Be2 Re8 9.O-O d6 10.d4 exd3 11.Bxd3 Bg4)
      4.g3 d5 5.cxd5 Nxd5 6.Bg2 Nb6 7.O-O Be7 8.d3 O-O 9.a3 Be6 10.b4 f6 11.Bb2 a5`,
  },
  {
    id: "grunfeld",
    name: "Défense Grünfeld",
    eco: "D80",
    side: "black",
    description: "Cède le centre pour le bombarder aussitôt avec les pièces — la réponse dynamique à 1.d4.",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "d5"],
    pgn: `1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5
      (4...Bg7 {Ligne différée} 5.e4 Nxd5 6.Bc4 Nb6 7.Bb3 O-O 8.Nge2 Nc6 9.Be3 Bg4 10.f3 Bd7 11.Qd2 e5 12.d5)
      5.e4 Nxc3 6.bxc3 Bg7 7.Bc4
      (7.Nf3 {Variante Russe} c5 8.Rb1 O-O 9.Be2 cxd4 10.cxd4 Qa5+ 11.Bd2 Qxa2 12.O-O Nc6)
      (7.Be3 {Variante des Échanges classique} c5 8.Qd2 O-O 9.Rc1 cxd4 10.cxd4 Qa5 11.Nf3 Nc6 12.Rd1 Rd8)
      c5 8.Ne2 Nc6 9.Be3 O-O 10.O-O Bg4 11.f3 Na5 12.Bd3 cxd4`,
  },
  {
    id: "dutch-defense",
    name: "Défense Hollandaise",
    eco: "A80",
    side: "black",
    description: "...f5 revendique l'aile roi dès le premier coup pour une partie déséquilibrée et combative.",
    moves: ["d4", "f5"],
    pgn: `1.d4 f5 2.g3
      (2.c4 {Système transposant vers le Leningrad} Nf6 3.g3 g6 4.Bg2 Bg7 5.Nf3 O-O 6.O-O d6 7.Nc3 Qe8 8.d5 Na6 9.Rb1 Bd7 10.b4 c6 11.a4 Qf7)
      (2.Nc3 {Attaque Staunton} d5 3.Bg5 Nf6 4.Bxf6 exf6 5.e3 Be6 6.Bd3 Be7 7.Qh5+ g6 8.Qh6 Bf8 9.Qh4 Bg7 10.O-O-O c6 11.f3 Nd7 12.g4 fxg4)
      Nf6 3.Bg2 g6 {Variante Leningrad}
      (3...e6 {Variante Classique / Stonewall} 4.Nf3 Be7 5.O-O O-O 6.c4 d5 7.Nc3 c6 8.Qc2 Qe8 9.Bf4 Nbd7 10.Rad1 Ne4 11.Ne5 Nxe5 12.Bxe5)
      4.Nf3 Bg7 5.O-O O-O 6.c4 d6 7.Nc3 Qe8 8.d5 Na6 9.Rb1 Bd7 10.b4 c6 11.a4 Qf7`,
  },
] as const;

export function findOpening(id: string): OpeningLine | null {
  return OPENINGS.find((opening) => opening.id === id) ?? null;
}
