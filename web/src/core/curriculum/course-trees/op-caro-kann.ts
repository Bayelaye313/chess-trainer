import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours d'ouverture « Défense Caro-Kann (avec les Noirs) » — onglet
 * Ouvertures, format « un commentaire par coup » de l'Académie, lu par
 * `CourseTreeViewer` (route `/ouvertures/caro-kann/cours`). Public visé :
 * 1500-1800 Elo, répertoire complet contre 1.e4 c6 2.d4 d5.
 *
 * ## Contenu (2026-10-11)
 *
 * 1. Fiche d'identité, tronc commun (avec 2.Nc3) et Variante d'Échange
 *    4.Bd3 jusqu'à l'attaque de minorité ...a6/...b5 (piège 5.h3? Nxd4).
 * 2. Avance, Variante Courte 4.Nf3 e6 5.Be2 c5 : 6.O-O (ligne principale),
 *    6.Be3 et 6.c3, prolongées jusqu'au levier ...f6.
 * 3. Avance agressive 4.h4 h5 5.c4 e6 6.Nc3, et l'effondrement après le
 *    passif 4...h6? 5.g4 Bh7 6.e6!.
 * 4. Classique 3.Nc3 dxe4 4.Nxe4 Bf5 jusqu'au coup 16, avec 5.Nc5 et le
 *    piège 5.Bd3 Qxd4 6.Nf3 Qd8 7.Qe2 Nd7?? 8.Nd6#.
 * 5. Anti-panique Panov 4.c4 (blocage en d5, 5.c5 e5!).
 * 6. Anti-panique Fantaisie 3.f3 (clouage ...Bb4, motif ...Qh4+).
 * 7. Aléatoire surprise : grand roque blanc sans plan puni par ...Rc8 et
 *    ...c5 (8 coups après la théorie).
 *
 * Sources : les livres de Schandorff (« Playing the Caro-Kann ») et de
 * Houska ne sont PAS dans `docs/` (le PDF « Chessbook_Lars_Schandorff » est
 * « Playing 1.d4 - The Queen's Gambit », et « Beating the Caro-Kann » de
 * Kotronias est un scan sans couche texte). Les lignes suivent la théorie
 * établie de la Caro-Kann et sont TOUTES arbitrées par Stockfish 18 natif
 * (profondeur 16) ; quand une ligne usuelle ne tenait pas au moteur, elle a
 * été remplacée (ex. 10...Qa5? dans la 6.Be3 de l'Avance, 12...g6? dans la
 * Panov, 5...dxe4 dans la Fantaisie). Toute la prose est originale.
 *
 * ## Architecture technique des nœuds
 *
 * Voir `op-scotch-game.ts` : chaque nœud porte `evaluationScore` /
 * `evaluationMate` (balise `[%eval]`, point de vue Blancs), `showEvalBar`
 * et `freeze` (balise `[%txt "…"]` sur CHAQUE commentaire : le lecteur
 * attend « Suivant » ou Espace avant la réponse de l'ordinateur). Chaque
 * coup noir (le coup de l'utilisateur) porte au moins une case `[%csl]` ou
 * une flèche `[%cal]`.
 *
 * Fichier GÉNÉRÉ : ne pas l'éditer à la main. Source commentée :
 * `scripts/opening-course-src/caro-kann.pgn` (et l'en-tête
 * `caro-kann.header.txt`) ; regénérer avec
 * `node --import tsx scripts/opening-course/build-opening-course.mts <source> <en-tête> <sortie> 16 [pgn compilé]`.
 * Règles de l'utilisateur : SAN en texte brut uniquement (jamais de figurine
 * Unicode), pas de guillemet droit dans un `[%txt]`.
 */

function chapter(title: string, pgn: string): CourseChapterTree {
  return { title, root: parseMoveTree(pgn, START) };
}

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export const OP_CARO_KANN: CourseTree = {
  chapters: [
    chapter(
      "Fiche d'identité, tronc commun et Variante d'Échange (4.Bd3)",
      `{ [%txt "LA DÉFENSE CARO-KANN, AVEC LES NOIRS.

Le vrai enjeu : contester le centre avec ...d5 soutenu par ...c6, SANS enfermer le fou c8 (le défaut de la Française). Ce fou sort AVANT ...e6, puis les Noirs ferment leur chaîne de pions derrière lui.

Le déséquilibre recherché : les Blancs ont un peu plus d'espace, les Noirs une structure sans aucune faiblesse. Plus la partie avance, plus cette solidité compte : la Caro-Kann gagne souvent ses parties en finale.

Les structures types (relevées sur la position finale de chaque chapitre) :
- Échange (ce chapitre) : Carlsbad inversée. Blancs a3-b2-c3-d4, Noirs a6-b5-d5-e6 : les pions a et b noirs avancent contre c3 (attaque de minorité, c'est NOUS qui l'exécutons).
- Avance : Blancs d4-e5, Noirs d5-e6 ; le levier ...c5 attaque la base d4, le levier ...f6 attaque la tête e5.
- Classique : Blancs a2-b2-c2-d4 contre a7-b7-c6-e6, roques opposés ; le levier ...c5 ouvre la colonne c vers le roi c1.
- Panov : pion dame isolé blanc en d4, case de blocage d5 pour les Noirs.

Règle d'or du chapitre : chaque coup noir a un rôle précis, dessiné par une flèche ou une case."] [%eval 0.41] }
1. e4 { [%txt "Les Blancs occupent le centre."] [%eval 0.37] }
1... c6 { [%txt "Le coup de la Caro-Kann : on prépare ...d5 sans bloquer le fou c8. Le pion c6 soutiendra d5."] [%eval 0.32] [%csl Gc6] [%cal Gc6d5] }
2. d4 { [%txt "Les Blancs construisent le centre idéal d4-e4."] [%eval 0.44] }
(2. Nc3 { [%txt "Les Deux Cavaliers : les Blancs retardent d4."] [%eval 0.32] }
  2... d5 { [%txt "On attaque e4 tout de suite, comme d'habitude."] [%eval 0.35] [%cal Gd5e4] }
  3. Nf3 { [%txt "Le second cavalier sort."] [%eval 0.35] }
  3... Bg4 { [%txt "Le fou sort et cloue le cavalier f3 à la dame."] [%eval 0.34] [%cal Gg4d1] }
  4. h3 { [%txt "On questionne le fou."] [%eval 0.29] }
  4... Bxf3 { [%txt "On échange le fou contre le cavalier : les Blancs gardent la paire de fous, mais leur dame sort tôt et e4 tombera sous pression."] [%eval 0.32] [%csl Gf3] }
  5. Qxf3 { [%txt "La dame reprend."] [%eval 0.33] }
  5... e6 { [%txt "Puis ...Nf6, ...Nbd7 et ...Bb4 : un jeu simple et solide."] [%eval 0.30] [%csl Gd5,Ge6] })
2... d5 { [%txt "On attaque e4. Les Blancs ont trois grandes réponses : 3.exd5 (Échange, ce chapitre), 3.e5 (Avance, chapitres 2 et 3), 3.Nc3 (Classique, chapitre 4)."] [%eval 0.53] [%cal Gd5e4] }
3. exd5 { [%txt "La Variante d'Échange : les Blancs détendent le centre."] [%eval 0.27] }
3... cxd5 { [%txt "On reprend vers le centre : le pion c a disparu, la colonne c est à demi ouverte pour nos tours."] [%eval 0.25] [%csl Gd5] [%cal Gc8c1] }
4. Bd3 { [%txt "Le fou vise h7 et contrôle f5 : il empêche notre fou c8 de sortir en f5."] [%eval 0.29] [%cal Gd3h7] }
4... Nc6 { [%txt "Le cavalier attaque d4. Attention : le pion d4 n'est plus défendu par la dame, la diagonale d1-d4 est bouchée par le fou d3."] [%eval 0.29] [%cal Gc6d4] }
5. c3 { [%txt "Le seul bon coup : d4 avait besoin d'un défenseur."] [%eval 0.32] }
(5. h3 { [%txt "Les Blancs veulent empêcher ...Bg4, mais oublient leur pion d4."] [%eval -0.82] }
  5... Nxd4 { [%txt "On croque le pion ! La dame d1 ne peut pas reprendre : le fou d3 est sur son chemin."] [%eval -0.96] [%csl Rd4] [%cal Gc6d4] }
  6. Nf3 { [%txt "Le cavalier attaque le nôtre pour récupérer du temps."] [%eval -0.93] }
  6... Nxf3+ { [%txt "On échange avec échec."] [%eval -0.95] [%cal Gd4f3] }
  7. Qxf3 { [%txt "La dame reprend."] [%eval -0.96] }
  7... Nf6 { [%txt "Un pion de plus et un développement sain (environ -0.9). Retenir : avant de défendre, regarde si le pion adverse est vraiment protégé."] [%eval -0.93] [%csl Gf6,Gd5] })
5... Nf6 { [%txt "Le cavalier se développe et surveille e4, case de saut idéale."] [%eval 0.32] [%cal Gf6e4] }
6. Bf4 { [%txt "La ligne principale : le fou sort avant la fermeture par e3, et se place sur la diagonale b8-h2."] [%eval 0.26] }
(6. Nf3 { [%txt "Développement simple."] [%eval 0.23] }
  6... Bg4 { [%txt "Notre fou sort à l'extérieur de la chaîne avant ...e6 : c'est tout l'esprit de la Caro-Kann."] [%eval 0.28] [%cal Gg4f3] }
  7. O-O { [%txt "Les Blancs mettent leur roi à l'abri."] [%eval 0.14] }
  7... e6 { [%txt "On ferme la chaîne derrière le fou."] [%eval 0.26] [%csl Gd5,Ge6] }
  8. Bf4 { [%txt "Le fou se place sur la diagonale."] [%eval 0.13] }
  8... Bd6 { [%txt "On propose l'échange du bon fou blanc."] [%eval 0.16] [%cal Gd6f4] }
  9. Bxd6 { [%txt "Les Blancs acceptent."] [%eval 0.21] }
  9... Qxd6 { [%txt "La dame reprend et se centralise."] [%eval 0.25] [%csl Gd6] }
  10. Nbd2 { [%txt "Développement."] [%eval 0.25] }
  10... O-O { [%txt "Le roi est à l'abri."] [%eval 0.28] [%csl Gg8] }
  11. Re1 { [%txt "La tour va sur la colonne e."] [%eval 0.27] }
  11... Rab8 { [%txt "LE PLAN DE MINORITÉ : la tour b8 soutiendra la marche ...b5-b4."] [%eval 0.29] [%cal Gb8b4] }
  12. Qc2 { [%txt "La dame vise h7."] [%eval 0.24] }
  12... Rfc8 { [%txt "La seconde tour sur la colonne c, en face du pion c3."] [%eval 0.32] [%cal Gc8c3] }
  13. Ne5 { [%txt "Le cavalier saute au centre."] [%eval 0.33] }
  13... a5 { [%txt "Le pion a prépare ...b5-b4 : deux pions contre trois, c'est le principe de l'attaque de minorité."] [%eval 0.36] [%cal Ga5a4,Gb7b5] }
  14. Qb1 { [%txt "La dame protège b2."] [%eval 0.35] }
  14... b5 { [%txt "L'attaque démarre."] [%eval 0.44] [%cal Gb5b4] }
  15. Nxc6 { [%txt "Les Blancs échangent."] [%eval 0.23] }
  15... Qxc6 { [%txt "La dame reprend sur la colonne c : ...b4 va ouvrir des lignes face à c3. Position équilibrée et facile à jouer pour nous."] [%eval 0.37] [%csl Gc3] [%cal Gb5b4] })
6... Bg4 { [%txt "Le fou sort et gêne la dame d1."] [%eval 0.30] [%cal Gg4d1] }
7. Qb3 { [%txt "La dame attaque b7, notre pion laissé seul par le départ du fou."] [%eval 0.29] [%cal Gb3b7] }
7... Qd7 { [%txt "La dame défend b7 par la septième rangée. ...Qd7 garde aussi la route vers d6."] [%eval 0.27] [%csl Gb7] [%cal Gd7b7] }
8. Nd2 { [%txt "Le cavalier protège le fou d3 contre ...Na5-c4 et prépare Ngf3."] [%eval 0.26] }
8... e6 { [%txt "On ferme la chaîne d5-e6 : notre fou g4 est déjà dehors."] [%eval 0.24] [%csl Gd5,Ge6] [%cal Gf8d6] }
9. Ngf3 { [%txt "Développement."] [%eval 0.31] }
9... Bd6 { [%txt "On propose l'échange du fou f4 : il faut toujours affaiblir le meilleur fou blanc."] [%eval 0.25] [%cal Gd6f4] }
10. Bxd6 { [%txt "Les Blancs échangent."] [%eval 0.28] }
10... Qxd6 { [%txt "La dame reprend et contrôle la diagonale b8-h2."] [%eval 0.27] [%csl Gd6] }
11. O-O { [%txt "Roque."] [%eval 0.24] }
11... O-O { [%txt "Roque : les deux rois sont à l'abri, la partie se joue maintenant à l'aile dame."] [%eval 0.25] [%csl Gg8] }
12. Rfe1 { [%txt "La tour prend la colonne e."] [%eval 0.26] }
12... Rab8 { [%txt "La tour se place derrière le pion b : préparation de l'attaque de minorité ...b5-b4."] [%eval 0.31] [%cal Gb8b4] }
13. Ne5 { [%txt "Le cavalier saute au centre et attaque c6 et g4."] [%eval 0.25] }
13... Rfc8 { [%txt "La seconde tour vise c3 par la colonne c à demi ouverte."] [%eval 0.29] [%cal Gc8c3] }
14. Qc2 { [%txt "La dame se retire et vise h7 en batterie avec le fou d3."] [%eval 0.32] [%cal Gc2h7] }
14... a6 { [%txt "On prépare ...b5 sans laisser un fou blanc venir en b5."] [%eval 0.42] [%cal Ga6b5] }
15. a3 { [%txt "Les Blancs freinent la poussée ...b4."] [%eval 0.45] }
15... b5 { [%txt "L'attaque de minorité est lancée : ...a5 puis ...b4 ouvrira des lignes devant c3."] [%eval 0.64] [%cal Gb5b4,Ga6a5] }
16. Nb3 { [%txt "Le cavalier va vers c5."] [%eval 0.73] }
16... Bh5 { [%txt "Le fou recule vers g6 pour échanger le fou d3, le seul attaquant blanc."] [%eval 0.66] [%cal Gh5g6] }
17. g3 { [%txt "Les Blancs consolident."] [%eval 0.69] }
17... Bg6 { [%txt "On propose l'échange : sans fou de cases blanches, les Blancs n'ont plus d'attaque contre h7."] [%eval 0.65] [%cal Gg6d3] }
18. Bxg6 { [%txt "L'échange."] [%eval 0.67] }
18... hxg6 { [%txt "On reprend vers le centre. Position finale : Blancs a3-b2-c3-d4, Noirs a6-b5-d5-e6. Le plan reste ...a5, ...b4 et le cavalier vers c4 par a5.

PRO TIP : dans l'Échange, c'est toi qui attaques à l'aile dame."] [%eval 0.66] [%csl Gc4] [%cal Gc6a5,Ga5c4,Gb5b4] } *`,
    ),
    chapter(
      "Variante d'Avance : 3.e5 Bf5 4.Nf3 e6 5.Be2 c5, le levier thématique",
      `{ [%txt "LA VARIANTE D'AVANCE, LIGNE DE CLUB (VARIANTE COURTE).

Les Blancs poussent e5 et gagnent de l'espace. Notre réponse en deux temps :
1. Le fou c8 sort en f5 AVANT ...e6.
2. Le levier ...c5 attaque la BASE de la chaîne blanche (d4). On attaque toujours une chaîne de pions par sa base.

Quand d4 tombe ou s'échange, la case d5 devient un appui pour nos pièces et la colonne c s'ouvre pour nos tours."] [%eval 0.41] }
1. e4 { [%txt "Le centre."] [%eval 0.37] }
1... c6 { [%txt "Préparation de ...d5."] [%eval 0.32] [%cal Gc6d5] }
2. d4 { [%txt "Le centre idéal."] [%eval 0.44] }
2... d5 { [%txt "Attaque de e4."] [%eval 0.53] [%cal Gd5e4] }
3. e5 { [%txt "L'Avance : les Blancs gagnent de l'espace et bloquent notre cavalier g8 hors de f6."] [%eval 0.48] }
3... Bf5 { [%txt "Le fou sort AVANT ...e6 : c'est la différence avec la Française."] [%eval 0.54] [%cal Gf5b1] }
4. Nf3 { [%txt "La réponse la plus fréquente en club : développement calme."] [%eval 0.55] }
4... e6 { [%txt "On ferme la chaîne derrière le fou : d5 est maintenant solide."] [%eval 0.54] [%csl Gd5,Ge6] }
5. Be2 { [%txt "La Variante Courte : les Blancs veulent roquer vite."] [%eval 0.52] }
5... c5 { [%txt "Le levier thématique : on attaque d4, la base de la chaîne."] [%eval 0.55] [%csl Rd4] [%cal Gc5d4] }
6. O-O { [%txt "Le coup le plus joué en club."] [%eval 0.30] }
(6. Be3 { [%txt "Les Blancs défendent d4 avec le fou."] [%eval 0.58] }
  6... cxd4 { [%txt "On prend tout de suite : la colonne c s'ouvre."] [%eval 0.58] [%cal Gc5d4] }
  7. Nxd4 { [%txt "Le cavalier reprend, mais il est exposé en d4."] [%eval 0.48] }
  7... Ne7 { [%txt "Le cavalier va vers c6 ou f5 pour attaquer d4."] [%eval 0.47] [%cal Ge7c6,Ge7f5] }
  8. O-O { [%txt "Roque."] [%eval 0.46] }
  8... Nbc6 { [%txt "Deuxième attaquant de d4."] [%eval 0.43] [%cal Gc6d4] }
  9. Bb5 { [%txt "Les Blancs clouent le cavalier."] [%eval 0.46] }
  9... a6 { [%txt "On questionne le fou."] [%eval 0.43] [%cal Ga6b5] }
  10. Bxc6+ { [%txt "Les Blancs donnent la paire de fous."] [%eval 0.40] }
  10... bxc6 { [%txt "On reprend vers le centre : le pion c6 soutient d5, et nous avons les deux fous."] [%eval 0.40] [%csl Gc6,Gd5] [%cal Gc6c5] }
  11. c4 { [%txt "Les Blancs attaquent d5."] [%eval 0.43] }
  11... Qd7 { [%txt "La dame défend et relie le jeu. La paire de fous compense largement les petites faiblesses de pions."] [%eval 0.43] [%cal Gd7d5] })
(6. c3 { [%txt "Les Blancs soutiennent d4 avec un pion."] [%eval 0.31] }
  6... Nc6 { [%txt "On attaque d4 une deuxième fois."] [%eval 0.36] [%cal Gc6d4] }
  7. O-O { [%txt "Roque."] [%eval 0.35] }
  7... Bg4 { [%txt "On veut éliminer le cavalier f3, défenseur de d4."] [%eval 0.36] [%cal Gg4f3] }
  8. h3 { [%txt "Les Blancs posent la question."] [%eval 0.37] }
  8... Bxf3 { [%txt "On échange : un défenseur de d4 en moins."] [%eval 0.34] [%csl Rd4] }
  9. Bxf3 { [%txt "Le fou reprend."] [%eval 0.39] }
  9... cxd4 { [%txt "On ouvre la colonne c."] [%eval 0.38] [%cal Gc8c1] }
  10. cxd4 { [%txt "Reprise symétrique."] [%eval 0.33] }
  10... Nge7 { [%txt "Le cavalier vise f5."] [%eval 0.32] [%cal Ge7f5] }
  11. Nc3 { [%txt "Développement."] [%eval 0.03] }
  11... Nf5 { [%txt "Troisième pièce sur d4 : les Blancs doivent défendre passivement. Position égale et confortable."] [%eval 0.00] [%csl Rd4] [%cal Gf5d4,Gc6d4] })
6... Nc6 { [%txt "Le cavalier attaque d4."] [%eval 0.31] [%cal Gc6d4] }
7. c3 { [%txt "Les Blancs soutiennent d4."] [%eval 0.32] }
7... cxd4 { [%txt "On ouvre la colonne c tout de suite."] [%eval 0.41] [%cal Gc8c1] }
8. cxd4 { [%txt "Reprise : la chaîne d4-e5 a perdu son soutien c3."] [%eval 0.36] }
8... Nge7 { [%txt "Le cavalier va vers g6 ou f5, contre e5 et d4."] [%eval 0.37] [%cal Ge7f5,Ge7g6] }
9. Nc3 { [%txt "Développement."] [%eval 0.34] }
9... Bg4 { [%txt "Le fou change de cible : on veut échanger le cavalier f3 ou le fou e2, défenseurs de d4."] [%eval 0.26] [%cal Gg4f3] }
10. Nh4 { [%txt "Les Blancs évitent l'échange en f3."] [%eval 0.22] }
10... Bxe2 { [%txt "On échange quand même un fou : moins il reste de pièces blanches, moins l'espace blanc compte."] [%eval 0.22] [%cal Gg4e2] }
11. Nxe2 { [%txt "Le cavalier reprend."] [%eval 0.27] }
11... Ng6 { [%txt "Le cavalier chasse le cavalier h4 et attaque e5."] [%eval 0.40] [%cal Gg6h4,Gg6e5] }
12. Nf3 { [%txt "Retour du cavalier."] [%eval 0.38] }
12... Be7 { [%txt "Le fou se développe, prêt à roquer."] [%eval 0.30] [%cal Ge8g8] }
13. g3 { [%txt "Les Blancs empêchent ...Nf4 et ...Nh4."] [%eval 0.32] }
13... O-O { [%txt "Roque."] [%eval 0.29] [%csl Gg8] }
14. Kg2 { [%txt "Les Blancs consolident."] [%eval 0.31] }
14... f6 { [%txt "Le second levier : après d4, on attaque la tête e5. La tour f8 profitera de la colonne f. Position équilibrée où les Noirs ont le jeu le plus clair (leviers ...f6 et ...Qb6 contre d4).

PRO TIP : contre l'Avance, joue toujours ...c5 puis ...f6 au bon moment."] [%eval 0.31] [%csl Re5] [%cal Gf6e5,Gf8f1] } *`,
    ),
    chapter(
      "Variante d'Avance agressive : 4.h4, le module anti-panique",
      `{ [%txt "L'ATTAQUE SHIROV-TAL : 3.e5 Bf5 4.h4.

Les Blancs menacent g4 puis h5 pour piéger notre fou f5. Panique interdite : la règle géométrique est simple. Notre fou a besoin de la case h7 comme refuge, ET il ne doit pas pouvoir être chassé par g4-h5.

La bonne réponse est 4...h5! : le pion fixe h4, et g4 devient impossible à jouer sans perdre un pion. Le mauvais réflexe 4...h6? laisse les Blancs gagner du temps avec g4 et e6! (variante ci-dessous)."] [%eval 0.41] }
1. e4 { [%txt "Le centre."] [%eval 0.37] }
1... c6 { [%txt "Préparation de ...d5."] [%eval 0.32] [%cal Gc6d5] }
2. d4 { [%txt "Le centre idéal."] [%eval 0.44] }
2... d5 { [%txt "Attaque de e4."] [%eval 0.53] [%cal Gd5e4] }
3. e5 { [%txt "L'Avance."] [%eval 0.48] }
3... Bf5 { [%txt "Le fou sort."] [%eval 0.54] [%cal Gf5b1] }
4. h4 { [%txt "L'attaque : menace g4 puis h5, et le fou f5 n'a plus de case."] [%eval 0.37] [%cal Gh4h5,Gg2g4] }
4... h5 { [%txt "On bloque le pion h4. Maintenant g4 serait suivi de ...hxg4 : la case g4 est surveillée."] [%eval 0.35] [%csl Gg4] [%cal Gh5g4] }
(4... h6 { [%txt "Le coup réflexe : on prépare un refuge en h7. Mais il ne bloque pas le pion h."] [%eval 0.68] [%csl Rh6] }
  5. g4 { [%txt "Les Blancs chassent le fou avec gain de temps."] [%eval 0.45] [%cal Gg4f5] }
  5... Bh7 { [%txt "Le fou se cache, mais il regarde maintenant ses propres pions. Mieux valait 5...Be4."] [%eval 0.87] [%csl Rh7] }
  6. e6 { [%txt "Le coup qui casse tout : le pion se sacrifie pour ouvrir la diagonale h5-e8 et la diagonale d3-h7."] [%eval 0.96] [%cal Ge6f7] }
  6... fxe6 { [%txt "On prend : la structure noire est déjà abîmée (pion e6 isolé et faible)."] [%eval 0.84] [%csl Re6] }
  7. Bd3 { [%txt "Les Blancs proposent l'échange des fous pour amener la dame en g6."] [%eval 0.89] [%cal Gd3h7] }
  7... Bxd3 { [%txt "La faute naturelle : la dame blanche arrive en d3 avec la diagonale d3-g6 ouverte. Mieux valait 7...e5."] [%eval 2.00] [%csl Rg6] }
  8. Qxd3 { [%txt "La dame vise g6, la case affaiblie par ...h6 et ...fxe6."] [%eval 2.19] [%cal Gd3g6] }
  8... Nf6 { [%txt "Le développement naturel ne suffit plus."] [%eval 2.35] [%csl Rg6] [%cal Rd3g6] }
  9. Qg6+ { [%txt "Échec : le roi noir ne peut plus roquer."] [%eval 2.39] }
  9... Kd7 { [%txt "Le seul coup. Le roi est coincé au centre."] [%eval 2.42] [%csl Rd7] }
  10. Nf3 { [%txt "Les Blancs ajoutent Ne5+ à l'attaque : environ +2.3, la structure noire s'est effondrée. Leçon : contre h4, bloque avec ...h5."] [%eval 2.47] })
5. c4 { [%txt "Les Blancs attaquent d5 : c'est la suite logique de Shirov."] [%eval 0.28] }
5... e6 { [%txt "On soutient d5 et on prépare le développement du fou f8."] [%eval 0.22] [%csl Gd5,Ge6] }
6. Nc3 { [%txt "Développement avec pression sur d5."] [%eval 0.22] }
6... Ne7 { [%txt "Le cavalier va vers f5, une case superbe d'où il attaque d4 et h4."] [%eval 0.40] [%cal Ge7f5] }
7. Nge2 { [%txt "Le cavalier va vers g3 pour chasser notre fou."] [%eval 0.36] }
7... Nd7 { [%txt "Le cavalier d'aile dame va vers b6, contre c4."] [%eval 0.34] [%cal Gd7b6] }
8. Ng3 { [%txt "Le fou f5 est attaqué."] [%eval 0.32] }
8... Bg6 { [%txt "Le fou recule : le pion h5 l'empêche d'être piégé par h5."] [%eval 0.44] [%csl Gh5] [%cal Gg6d3] }
9. Be3 { [%txt "Les Blancs protègent d4."] [%eval 0.46] }
9... dxc4 { [%txt "On prend au bon moment : le fou blanc doit reprendre et perdre du temps."] [%eval 0.38] [%cal Gd5c4] }
10. Bxc4 { [%txt "Le fou reprend."] [%eval 0.38] }
10... Nf5 { [%txt "Le cavalier attaque e3 et g3 : la case f5 est notre point fort."] [%eval 0.37] [%cal Gf5e3,Gf5g3] }
11. Nxf5 { [%txt "Les Blancs échangent."] [%eval 0.34] }
11... Bxf5 { [%txt "Le fou reprend et retrouve sa belle diagonale."] [%eval 0.33] [%cal Gf5b1] }
12. g3 { [%txt "Les Blancs protègent la case f4."] [%eval 0.32] }
12... Nb6 { [%txt "Le cavalier vise c4 et d5."] [%eval 0.36] [%cal Gb6c4,Gb6d5] }
13. Bb3 { [%txt "Le fou recule."] [%eval 0.18] }
13... Qd7 { [%txt "La dame se développe et prépare le grand roque ...O-O-O, roi à l'abri loin du pion h4. Position confortable (environ +0.3).

PRO TIP : contre h4, ...h5 et le cavalier en f5 suffisent à tout désamorcer."] [%eval 0.36] [%csl Gc8,Gf5] } *`,
    ),
    chapter(
      "Variante Classique : 3.Nc3 dxe4 4.Nxe4 Bf5",
      `{ [%txt "LA VARIANTE CLASSIQUE.

Le grand classique de la Caro-Kann. On échange en e4 puis notre fou sort en f5 avec gain de temps. Les Blancs chassent le fou (Ng3, h4-h5) ; nous l'échangeons ensuite contre le fou d3.

Le plan noir : ...e6, ...Ngf6, ...Be7, roque, puis le levier ...c5 (ou ...Qd5) quand les Blancs ont roqué du côté dame. Toutes nos pièces trouvent une case naturelle."] [%eval 0.41] }
1. e4 { [%txt "Le centre."] [%eval 0.37] }
1... c6 { [%txt "Préparation de ...d5."] [%eval 0.32] [%cal Gc6d5] }
2. d4 { [%txt "Le centre idéal."] [%eval 0.44] }
2... d5 { [%txt "Attaque de e4."] [%eval 0.53] [%cal Gd5e4] }
3. Nc3 { [%txt "Le cavalier défend e4."] [%eval 0.25] }
3... dxe4 { [%txt "On échange tout de suite : les Blancs perdent leur pion central."] [%eval 0.27] [%cal Gd5e4] }
4. Nxe4 { [%txt "Le cavalier reprend."] [%eval 0.26] }
4... Bf5 { [%txt "Le fou attaque le cavalier e4 avec gain de temps."] [%eval 0.36] [%cal Gf5e4] }
5. Ng3 { [%txt "Le coup principal : le cavalier attaque notre fou."] [%eval 0.38] }
(5. Nc5 { [%txt "Le cavalier vise b7."] [%eval 0.10] }
  5... e6 { [%txt "On ouvre la diagonale du fou f8."] [%eval 0.31] [%cal Gf8c5] }
  6. Nxb7 { [%txt "Le cavalier prend le pion..."] [%eval 0.30] }
  6... Qb6 { [%txt "...et il est piégé en b7 : la dame l'attaque et lui coupe la retraite."] [%eval 0.24] [%cal Gb6b7] }
  7. Nc5 { [%txt "Le seul refuge."] [%eval 0.33] }
  7... Bxc5 { [%txt "On l'élimine."] [%eval 0.32] [%cal Gf8c5] }
  8. dxc5 { [%txt "Reprise."] [%eval 0.30] }
  8... Qxc5 { [%txt "On récupère le pion : la position est égale et notre développement est facile."] [%eval 0.32] [%csl Gc5] })
(5. Bd3 { [%txt "Les Blancs oublient leur pion d4."] [%eval -0.37] }
  5... Qxd4 { [%txt "On le prend : le pion était gratuit."] [%eval -0.32] [%cal Gd8d4] }
  6. Nf3 { [%txt "Les Blancs attaquent la dame."] [%eval -0.35] }
  6... Qd8 { [%txt "La dame rentre à la maison avec un pion de plus."] [%eval -0.29] [%cal Gd4d8] }
  7. Qe2 { [%txt "Les Blancs posent un piège : le cavalier e4 est sur la colonne e devant la dame et le roi e8."] [%eval -0.25] [%cal Ge2e8] }
  7... Bxe4 { [%txt "On élimine le cavalier dangereux AVANT tout développement."] [%eval -0.25] [%csl Re4] [%cal Gf5e4] }
  (7... Nd7 { [%txt "Le coup naturel... et la faute fatale : la case d7 bloque la fuite du roi."] [%eval #1] [%csl Rd6,Rd7] }
    8. Nd6# { [%txt "Mat ! Échec double du cavalier et de la dame, le roi e8 n'a plus aucune case. Retenir ce motif pour toujours."] [%eval #0] })
  8. Bxe4 { [%txt "Le fou reprend."] [%eval -0.23] }
  8... e6 { [%txt "Un pion de plus et la diagonale du fou f8 ouverte (environ -0.3)."] [%eval -0.23] [%csl Gd5,Ge6] })
5... Bg6 { [%txt "Le fou recule sur la diagonale h7-b1."] [%eval 0.35] [%cal Gg6b1] }
6. h4 { [%txt "Les Blancs menacent h5 pour piéger le fou."] [%eval 0.31] }
6... h6 { [%txt "On prépare la case h7 pour le fou."] [%eval 0.35] [%csl Gh7] }
7. Nf3 { [%txt "Le cavalier vise e5."] [%eval 0.34] }
7... Nd7 { [%txt "Le cavalier contrôle e5 et empêche Ne5."] [%eval 0.38] [%csl Ge5] [%cal Gd7e5] }
8. h5 { [%txt "Le fou est chassé."] [%eval 0.35] }
8... Bh7 { [%txt "Le fou se réfugie en h7 et garde la diagonale b1-h7."] [%eval 0.35] [%cal Gh7b1] }
9. Bd3 { [%txt "Les Blancs proposent l'échange."] [%eval 0.35] }
9... Bxd3 { [%txt "On accepte : notre fou a fait son travail."] [%eval 0.33] [%cal Gh7d3] }
10. Qxd3 { [%txt "La dame reprend et se centralise."] [%eval 0.31] }
10... e6 { [%txt "On ferme la diagonale a4-e8 et on libère le fou f8."] [%eval 0.33] [%csl Ge6] [%cal Gf8e7] }
11. Bd2 { [%txt "Le fou se développe et prépare le grand roque."] [%eval 0.35] }
11... Ngf6 { [%txt "Le cavalier surveille e4 et d5."] [%eval 0.30] [%cal Gf6e4,Gf6d5] }
12. O-O-O { [%txt "Le grand roque : les rois vont être de chaque côté."] [%eval 0.36] }
12... Be7 { [%txt "Développement, prêt à roquer court."] [%eval 0.28] [%cal Ge8g8] }
13. Kb1 { [%txt "Le coup de précaution : le roi quitte la colonne c et protège a2."] [%eval 0.25] }
13... O-O { [%txt "Roque : notre roi est en sécurité derrière f7-g7 et le pion h6."] [%eval 0.24] [%csl Gg8] }
14. Ne4 { [%txt "Le cavalier se recentralise."] [%eval 0.28] }
14... Nxe4 { [%txt "On échange un attaquant."] [%eval 0.43] [%cal Gf6e4] }
15. Qxe4 { [%txt "La dame reprend."] [%eval 0.46] }
15... Nf6 { [%txt "Le cavalier attaque la dame avec gain de temps."] [%eval 0.48] [%cal Gf6e4] }
16. Qe2 { [%txt "La dame recule."] [%eval 0.48] }
16... Qd5 { [%txt "La dame se centralise et vise a2 et e4. Prochain plan : ...c5, ...Rfd8, ...Rac8. Position solide (environ +0.4).

PRO TIP : en Classique, ne roque jamais sans avoir préparé ...c5 ou ...Qd5 contre le roi c1."] [%eval 0.45] [%csl Gd5] [%cal Gd5a2,Gc7c5] } *`,
    ),
    chapter(
      "Anti-panique (1/2) : l'Attaque Panov (3.exd5 cxd5 4.c4)",
      `{ [%txt "L'ATTAQUE PANOV-BOTVINNIK.

Les Blancs attaquent d5 avec c4 et vont souvent garder un pion isolé en d4 (le pion dame isolé). Principes géométriques simples :
1. BLOQUER : un cavalier noir en d5, juste devant le pion isolé. Un pion isolé est faible parce que la case devant lui ne peut plus être chassée par un pion.
2. ÉCHANGER : chaque échange de pièces réduit l'attaque blanche et rend d4 plus faible en finale.
3. ATTAQUER d4 : ...Nc6, ...Bf6, ...Qb6."] [%eval 0.41] }
1. e4 { [%txt "Le centre."] [%eval 0.37] }
1... c6 { [%txt "Préparation de ...d5."] [%eval 0.32] [%cal Gc6d5] }
2. d4 { [%txt "Le centre idéal."] [%eval 0.44] }
2... d5 { [%txt "Attaque de e4."] [%eval 0.53] [%cal Gd5e4] }
3. exd5 { [%txt "L'échange."] [%eval 0.27] }
3... cxd5 { [%txt "On reprend vers le centre."] [%eval 0.25] [%csl Gd5] }
4. c4 { [%txt "L'Attaque Panov : d5 est attaqué une deuxième fois."] [%eval 0.26] [%cal Gc4d5] }
4... Nf6 { [%txt "On défend d5 en se développant."] [%eval 0.28] [%cal Gf6d5] }
5. Nc3 { [%txt "Troisième attaquant de d5."] [%eval 0.21] }
(5. c5 { [%txt "Les Blancs ferment le jeu et gagnent de l'espace à l'aile dame. Mais ils lâchent le centre."] [%eval -0.20] }
  5... e5 { [%txt "Le contre géométrique : on attaque la base d4 dès que les Blancs ont poussé leurs pions vers l'aile."] [%eval -0.25] [%csl Rd4] [%cal Ge5d4] }
  6. dxe5 { [%txt "Les Blancs prennent."] [%eval -0.17] }
  6... Ne4 { [%txt "Le cavalier saute au centre et vise c5."] [%eval -0.18] [%cal Gf8c5,Ge4c5] }
  7. Nc3 { [%txt "Développement."] [%eval -0.16] }
  7... Nxc3 { [%txt "On échange."] [%eval -0.11] [%cal Ge4c3] }
  8. bxc3 { [%txt "Reprise : pions doublés blancs."] [%eval -0.11] }
  8... Nc6 { [%txt "Le cavalier attaque e5."] [%eval -0.11] [%cal Gc6e5] }
  9. Nf3 { [%txt "Les Blancs défendent."] [%eval -0.10] }
  9... Bxc5 { [%txt "On récupère le pion : position active pour nous (environ -0.2)."] [%eval -0.13] [%csl Gc5] })
5... e6 { [%txt "On ferme d5 une fois pour toutes et on ouvre la diagonale du fou f8."] [%eval 0.28] [%csl Gd5,Ge6] [%cal Gf8e7] }
6. Nf3 { [%txt "Développement."] [%eval 0.28] }
6... Be7 { [%txt "Le fou se développe, prêt à roquer."] [%eval 0.32] [%cal Ge8g8] }
7. cxd5 { [%txt "Les Blancs échangent en d5."] [%eval 0.40] }
7... Nxd5 { [%txt "On reprend avec le cavalier : il bloque d5, devant le pion isolé d4."] [%eval 0.41] [%csl Gd5,Rd4] }
8. Bd3 { [%txt "Le fou vise h7."] [%eval 0.39] }
8... Nc6 { [%txt "On attaque d4."] [%eval 0.38] [%cal Gc6d4] }
9. O-O { [%txt "Roque."] [%eval 0.40] }
9... O-O { [%txt "Roque."] [%eval 0.36] [%csl Gg8] }
10. Re1 { [%txt "La tour prépare d4-d5 ou une attaque sur e6."] [%eval 0.31] }
10... Bf6 { [%txt "Le fou attaque d4 depuis la grande diagonale."] [%eval 0.37] [%cal Gf6d4] }
11. Be4 { [%txt "Les Blancs visent d5."] [%eval 0.27] }
11... Nce7 { [%txt "Le cavalier renforce le bloqueur d5."] [%eval 0.31] [%cal Ge7d5] }
12. Ne5 { [%txt "Le cavalier saute en e5."] [%eval 0.20] }
12... Bd7 { [%txt "Le fou va vers c6 pour soutenir d5."] [%eval 0.15] [%cal Gd7c6] }
13. Qh5 { [%txt "La dame menace h7."] [%eval 0.22] [%cal Gh5h7] }
13... g6 { [%txt "On ferme la diagonale. Attention : jamais ...h6 ici, qui affaiblirait g6."] [%eval 0.18] [%csl Gh7] }
14. Qf3 { [%txt "La dame recule."] [%eval 0.27] }
14... Bc6 { [%txt "Le fou soutient le bloqueur d5. Le blocage tient, le pion d4 restera faible (environ +0.2).

PRO TIP : contre le pion isolé, échange les pièces et garde un cavalier en d5."] [%eval 0.20] [%csl Gd5,Rd4] [%cal Gc6d5] } *`,
    ),
    chapter(
      "Anti-panique (2/2) : la Variante Fantaisie (3.f3)",
      `{ [%txt "LA VARIANTE FANTAISIE : 3.f3.

Les Blancs veulent garder un grand centre e4-d4 et reprendre en e4 avec le pion f. Principe géométrique : f3 ouvre la diagonale e1-h4 vers le roi blanc. Si le centre s'ouvre, la sortie ...Qh4+ est souvent décisive.

Notre réponse : 3...e6, puis ...Bb4 pour clouer le cavalier c3, défenseur de e4, et un levier central ...f6 ou ...c5 au bon moment."] [%eval 0.41] }
1. e4 { [%txt "Le centre."] [%eval 0.37] }
1... c6 { [%txt "Préparation de ...d5."] [%eval 0.32] [%cal Gc6d5] }
2. d4 { [%txt "Le centre idéal."] [%eval 0.44] }
2... d5 { [%txt "Attaque de e4."] [%eval 0.53] [%cal Gd5e4] }
3. f3 { [%txt "La Fantaisie : e4 est défendu par un pion."] [%eval 0.26] }
3... e6 { [%txt "On renforce d5 et on ouvre la diagonale du fou f8 vers b4."] [%eval 0.27] [%csl Gd5,Ge6] [%cal Gf8b4] }
4. Nc3 { [%txt "Le cavalier défend e4."] [%eval 0.30] }
(4. Be3 { [%txt "Les Blancs protègent d4."] [%eval -0.19] }
  4... dxe4 { [%txt "On ouvre le centre."] [%eval -0.14] [%cal Gd5e4] }
  5. fxe4 { [%txt "La reprise naturelle... qui ouvre la diagonale vers le roi."] [%eval -0.48] [%csl Re1] }
  (5. Nd2 { [%txt "Les Blancs jouent en gambit."] [%eval -0.17] }
    5... exf3 { [%txt "On prend."] [%eval -0.15] [%cal Ge4f3] }
    6. Ngxf3 { [%txt "Reprise."] [%eval -0.10] }
    6... Nf6 { [%txt "Développement : les Blancs ont un peu d'activité pour le pion."] [%eval -0.12] [%cal Gf6e4] }
    7. Bd3 { [%txt "Le fou vise h7."] [%eval -0.10] }
    7... c5 { [%txt "Le levier central : on attaque d4 avant que les Blancs ne s'organisent (environ -0.1)."] [%eval -0.07] [%cal Gc5d4] })
  5... Qh4+ { [%txt "L'échec par la diagonale ouverte par f3."] [%eval -0.46] [%cal Gh4e1] }
  6. Bf2 { [%txt "Le fou s'interpose."] [%eval -0.41] }
  6... Qxe4+ { [%txt "On gagne le pion e4 avec échec."] [%eval -0.34] [%csl Ge4] }
  7. Ne2 { [%txt "Le cavalier pare l'échec."] [%eval -0.34] }
  7... Nf6 { [%txt "Un pion de plus et un développement sain."] [%eval -0.40] [%cal Gf6d5] }
  8. Nd2 { [%txt "Le cavalier attaque la dame."] [%eval -0.50] }
  8... Qg6 { [%txt "La dame recule avec un pion de plus (environ -0.4)."] [%eval -0.31] [%cal Ge4g6] })
4... Bb4 { [%txt "On cloue le cavalier c3, défenseur de e4."] [%eval 0.30] [%cal Gb4c3,Gb4e1] }
5. Bd2 { [%txt "Les Blancs défont le clouage."] [%eval 0.31] }
(5. e5 { [%txt "Les Blancs ferment le centre."] [%eval 0.34] }
  5... c5 { [%txt "On attaque d4 tout de suite, comme dans une Française."] [%eval 0.15] [%cal Gc5d4] }
  6. a3 { [%txt "Le fou est questionné."] [%eval 0.12] }
  6... Bxc3+ { [%txt "On donne le fou contre le cavalier : les pions doublés blancs en c3 seront des cibles."] [%eval 0.42] [%csl Rc3] }
  7. bxc3 { [%txt "Reprise."] [%eval 0.33] }
  7... Ne7 { [%txt "Le cavalier va vers c6 ou f5."] [%eval 0.34] [%cal Ge7f5] }
  8. f4 { [%txt "Les Blancs soutiennent e5."] [%eval 0.30] }
  8... Nbc6 { [%txt "Pression sur d4 et c3 : jeu confortable (environ +0.3)."] [%eval 0.51] [%cal Gc6d4] })
(5. a3 { [%txt "Les Blancs veulent la paire de fous."] [%eval -0.08] }
  5... Bxc3+ { [%txt "On échange."] [%eval -0.10] [%csl Rc3] }
  6. bxc3 { [%txt "Reprise."] [%eval -0.05] }
  6... dxe4 { [%txt "On ouvre le centre."] [%eval 0.00] [%cal Gd5e4] }
  7. fxe4 { [%txt "La reprise naturelle... et la faute : la diagonale e1-h4 est grande ouverte."] [%eval -0.65] [%csl Re1] }
  7... Qh4+ { [%txt "Échec !"] [%eval -0.69] [%cal Gh4e1] }
  8. Ke2 { [%txt "Le roi doit bouger."] [%eval -0.60] }
  8... Qxe4+ { [%txt "On ramasse le pion avec échec."] [%eval -0.59] [%csl Ge4] }
  9. Kf2 { [%txt "Le roi recule."] [%eval -0.95] }
  9... Qh4+ { [%txt "On continue de chasser le roi."] [%eval -0.89] [%cal Gh4f2] }
  10. g3 { [%txt "Les Blancs bloquent."] [%eval -0.98] }
  10... Qd8 { [%txt "La dame rentre avec un pion de plus, et le roi blanc ne peut plus roquer (environ -0.9)."] [%eval -1.00] [%csl Gd8,Rf2] })
5... Ne7 { [%txt "Le cavalier va vers f5 ou g6 ; on garde f6 pour un levier de pion."] [%eval 0.29] [%cal Ge7f5] }
6. a3 { [%txt "Le fou est questionné."] [%eval 0.33] }
6... Ba5 { [%txt "Le fou reste sur la diagonale du clouage."] [%eval 0.29] [%cal Ga5c3] }
7. Bd3 { [%txt "Développement."] [%eval 0.34] }
7... Bb6 { [%txt "Le fou se place sur la diagonale a7-g1 : il vise d4 et le roi blanc en g1."] [%eval 0.30] [%cal Gb6d4,Gb6g1] }
8. Nge2 { [%txt "Développement."] [%eval 0.27] }
8... O-O { [%txt "Roque."] [%eval 0.42] [%csl Gg8] }
9. e5 { [%txt "Les Blancs ferment le centre."] [%eval 0.05] }
9... f6 { [%txt "Le levier contre la tête de la chaîne : la colonne f va s'ouvrir face au pion f3."] [%eval 0.03] [%csl Re5] [%cal Gf6e5] }
10. exf6 { [%txt "Les Blancs prennent."] [%eval 0.02] }
10... Rxf6 { [%txt "La tour reprend sur la colonne f à demi ouverte."] [%eval 0.08] [%cal Gf6f3] }
11. Bg5 { [%txt "Le fou attaque la tour."] [%eval 0.00] }
11... Rf7 { [%txt "La tour recule mais garde la colonne f."] [%eval 0.00] [%cal Gf7f3] }
12. Qd2 { [%txt "Les Blancs relient leurs pièces."] [%eval 0.09] }
12... Nd7 { [%txt "Le cavalier vers f6, la tour sur la colonne f, le fou vers d4 : position égale et active.

PRO TIP : contre 3.f3, retiens ...Qh4+ dès que le centre s'ouvre."] [%eval 0.04] [%csl Gf6] [%cal Gd7f6] } *`,
    ),
    chapter(
      "Surprise : le grand roque blanc sans plan, puni par ...c5",
      `{ [%txt "ALÉATOIRE SURPRISE : la Classique quand les Blancs roquent grand et jouent sans plan.

Situation de club fréquente : après le grand roque, les Blancs jouent des coups d'attente (a3, Qe2, Ne5) au lieu de mettre le roi en b1 ou de lancer g4. Méthode : la tour en c8, puis le levier ...c5 ouvre la colonne c directement vers le roi c1. Huit coups de suite montrent la cinématique de la punition."] [%eval 0.41] }
1. e4 { [%txt "Le centre."] [%eval 0.37] }
1... c6 { [%txt "Préparation de ...d5."] [%eval 0.32] [%cal Gc6d5] }
2. d4 { [%txt "Le centre idéal."] [%eval 0.44] }
2... d5 { [%txt "Attaque de e4."] [%eval 0.53] [%cal Gd5e4] }
3. Nc3 { [%txt "La Classique."] [%eval 0.25] }
3... dxe4 { [%txt "L'échange."] [%eval 0.27] [%cal Gd5e4] }
4. Nxe4 { [%txt "Reprise."] [%eval 0.26] }
4... Bf5 { [%txt "Le fou sort avec gain de temps."] [%eval 0.36] [%cal Gf5e4] }
5. Ng3 { [%txt "Le fou est attaqué."] [%eval 0.38] }
5... Bg6 { [%txt "Recul."] [%eval 0.35] [%cal Gg6b1] }
6. h4 { [%txt "Menace h5."] [%eval 0.31] }
6... h6 { [%txt "Refuge h7."] [%eval 0.35] [%csl Gh7] }
7. Nf3 { [%txt "Développement."] [%eval 0.34] }
7... Nd7 { [%txt "Contrôle de e5."] [%eval 0.38] [%cal Gd7e5] }
8. h5 { [%txt "Le fou est chassé."] [%eval 0.35] }
8... Bh7 { [%txt "Refuge."] [%eval 0.35] [%cal Gh7b1] }
9. Bd3 { [%txt "Proposition d'échange."] [%eval 0.35] }
9... Bxd3 { [%txt "On échange."] [%eval 0.33] [%cal Gh7d3] }
10. Qxd3 { [%txt "Reprise."] [%eval 0.31] }
10... e6 { [%txt "Chaîne fermée."] [%eval 0.33] [%csl Ge6] }
11. Bd2 { [%txt "Préparation du grand roque."] [%eval 0.35] }
11... Ngf6 { [%txt "Développement."] [%eval 0.30] [%cal Gf6e4] }
12. O-O-O { [%txt "Le grand roque."] [%eval 0.36] }
12... Be7 { [%txt "Développement."] [%eval 0.28] [%cal Ge8g8] }
13. a3 { [%txt "Un coup d'attente : le roi c1 reste sur la colonne c. Kb1 était le coup juste."] [%eval 0.00] [%csl Rc1] }
13... Rc8 { [%txt "La tour se place en face du roi blanc, derrière le pion c6 : la colonne c sera ouverte par ...c5."] [%eval 0.00] [%cal Gc8c1] }
14. Qe2 { [%txt "Encore un coup sans plan."] [%eval -0.25] }
14... O-O { [%txt "On met d'abord notre roi à l'abri."] [%eval -0.31] [%csl Gg8] }
15. Ne5 { [%txt "Les Blancs cherchent une attaque qui n'existe pas."] [%eval -0.65] }
15... c5 { [%txt "LE LEVIER : on attaque d4, et la colonne c s'ouvre vers c1."] [%eval -0.61] [%csl Rc1] [%cal Gc5d4,Gc8c1] }
16. Be1 { [%txt "Le fou recule pour défendre, mais d4 tombe."] [%eval -1.62] }
16... cxd4 { [%txt "La colonne c est ouverte."] [%eval -1.54] [%cal Gc8c1] }
17. Nf3 { [%txt "Les Blancs veulent reprendre d4."] [%eval -2.02] }
17... Nc5 { [%txt "Le cavalier vise d3 et b3 : il soutient la poussée ...d3."] [%eval -2.01] [%cal Gc5d3] }
18. Bb4 { [%txt "Les Blancs attaquent le cavalier."] [%eval -2.53] }
18... d3 { [%txt "Le pion attaque la dame e2 et le pion c2 : les lignes s'ouvrent devant le roi c1, environ -2.7.

PRO TIP : roques opposés = course aux leviers. Le levier ...c5 est notre arme contre tout grand roque blanc."] [%eval -2.77] [%csl Rc2,Re2] [%cal Gd3e2,Gd3c2] } *`,
    ),
  ],
};
