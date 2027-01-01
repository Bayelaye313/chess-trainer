import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours d'ouverture « Contre l'Anglaise (avec les Noirs) » — onglet
 * Ouvertures, format « un commentaire par coup » de l'Académie, lu par
 * `CourseTreeViewer` (route `/ouvertures/anti-english-black/cours`).
 * Répertoire 1.c4 e5 (fiche curatée `anti-english-black`).
 *
 * ## Contenu
 *
 * 1. Fiche d'identité, tronc commun : le Dragon à l'envers (3.Nf3, 4.g3).
 * 2. Aléatoire surprise 1 : suite du chapitre 1.
 * 3. Branche B : 4.e3, l'échange en c3.
 * 4. Branche C : 3.d4, le centre ouvert.
 * 5. Aléatoire surprise 2 : suite du chapitre 4.
 * 6. Branche D : 2.g3, le centre avec ...c6 et ...e4.
 * 7. Branche E : 4.e4, la structure Botvinnik.
 * 8. Anti-panique : 2.e3, 2.b3, 2.a3, 2.d4, 2.f4 et 2.e4.
 *
 * Choix de 1...e5 : l'utilisateur a répondu 1...c5 à l'Anglaise, mais joue
 * 1.Nf3 Nc6 2.c4 e5, qui mène aux mêmes positions. Les chapitres « Aléatoire
 * surprise » prolongent la théorie avec les Blancs comme camp « mou »
 * (`drift-w.mts`).
 *
 * Convention côté Noirs (comme `op-berlin-black.ts`) : l'élève joue les
 * Noirs ; les fautes sont des coups BLANCS qui portent les 3 indices
 * `[%hint]` + `[%hintcsl]`, le coup noir suivant est la punition. Les
 * « variantes piégées » sont des coups noirs tentants mais mauvais. Les
 * évaluations restent au point de vue des Blancs (négatif = avantage noir).
 *
 * Sources : théorie établie de l'Anglaise, toutes les lignes contrôlées par
 * Stockfish 18 (profondeur 16). Toute la prose est originale.
 *
 * Fichier GÉNÉRÉ : ne pas l'éditer à la main. Source commentée :
 * `scripts/opening-course-src/anti-english-black.pgn` (et l'en-tête
 * `anti-english-black.header.txt`) ; regénérer avec
 * `node --import tsx scripts/opening-course/build-opening-course.mts <source> <en-tête> <sortie> 16`.
 * Aucune évaluation n'est citée dans la prose.
 */

function chapter(title: string, pgn: string): CourseChapterTree {
  return { title, root: parseMoveTree(pgn, START) };
}

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export const OP_ANTI_ENGLISH_BLACK: CourseTree = {
  chapters: [
    chapter(
      "Fiche d'identité, tronc commun : le Dragon à l'envers (3.Nf3 et 4.g3)",
      `{ [%txt "CONTRE L'ANGLAISE, AVEC LES NOIRS : 1...e5.

Le vrai enjeu : les Blancs n'ont pas mis de pion au centre. Alors on le prend. Avec ...e5, ...Nc6, ...Nf6 puis ...d5, on joue une Sicilienne avec les couleurs inversées : les Blancs ont le rôle de la Sicilienne, et un temps de plus.

Le déséquilibre recherché : de l'espace et des pièces actives pour nous, la colonne c et la grande diagonale pour le fou g2 blanc.

Ce que disent tes parties : tu as rencontré 1.c4 trois fois et tu as répondu 1...c5. Mais tu joues déjà 1.Nf3 Nc6 2.c4 e5, qui mène exactement aux positions de ce cours. Avec 1...e5, tu gardes le même coup que contre 1.e4.

Les structures types :
- Dragon à l'envers (chapitres 1 et 2) : les pions c4 et d5 disparaissent, notre pion e5 tient le centre.
- 4.e3 (chapitre 3) : on échange en c3, puis ...d5 ouvre le jeu.
- 3.d4 (chapitres 4 et 5) : pions doublés en c3 et c4, des cibles pour longtemps.
- 2.g3 (chapitre 6) : notre duo c6-d5 avec un pion en e4.
- 4.e4 (chapitre 7) : centre bloqué, notre cavalier vise d4.

Règle d'or : contre l'Anglaise, demande-toi à chaque coup si ...d5 ou ...e4 est possible."] [%eval 0.47] }
1. c4 { [%txt "L'Anglaise : les Blancs contrôlent d5 sans occuper le centre."] [%eval 0.27] [%csl Rd5] }
1... e5 { [%txt "On prend la place laissée libre."] [%eval 0.29] [%csl Ge5] }
2. Nc3 { [%txt "Le cavalier surveille d5 et e4. (2.Nf3 : chapitre 4 ; 2.g3 : chapitre 6 ; le reste : chapitre 8.)"] [%eval 0.18] }
2... Nf6 { [%txt "On se développe et on prépare ...d5."] [%eval 0.21] [%cal Gf6d5] }
3. Nf3 { [%txt "Les Blancs attaquent e5. (3.g3 d5 mène à la même position que la ligne principale.)"] [%eval 0.29] }
3... Nc6 { [%txt "On défend e5."] [%eval 0.31] [%cal Gc6e5] }
4. g3 { [%txt "Le plan le plus sérieux : le fou ira en g2, face à d5. (4.e3 : chapitre 3 ; 4.d4 : chapitre 4 ; 4.e4 : chapitre 7.)"] [%eval 0.20] }
(4. d3 { [%txt "Un petit coup prudent. Notre plan ne change pas."] [%eval 0.09] }
  4... d5 { [%txt "On ouvre le centre."] [%eval 0.08] [%csl Gd5] }
  5. cxd5 { [%txt "Les Blancs prennent."] [%eval 0.09] }
  5... Nxd5 { [%txt "Le cavalier se centralise."] [%eval 0.10] }
  6. g3 { [%txt "Le fou ira en g2."] [%eval 0.14] }
  6... Nb6 { [%txt "À RETENIR.

PRO TIP : on retrouve la ligne principale. Le cavalier recule avant que le fou g2 ne l'attaque, et il surveille c4."] [%eval 0.21] [%cal Gb6c4] })
4... d5 { [%txt "LE COUP THÉMATIQUE : on ouvre le centre avant que le fou n'arrive en g2."] [%eval 0.24] [%csl Gd5] }
5. cxd5 { [%txt "Les Blancs échangent leur pion c contre notre pion d."] [%eval 0.20] }
(5. d3 { [%txt "Un coup trop timide."] [%hint "les Blancs laissent notre pion d5 attaquer c4 sans rien faire."] [%hint "la colonne d. Si elle s'ouvre, les dames s'échangent et nos pièces sortent plus vite."] [%hint "5...dxc4 : on prend, puis on échange les dames."] [%hintcsl Rc4,Gd1] [%eval -1.36] }
  5... dxc4 { [%txt "On ouvre la colonne d."] [%eval -1.19] [%cal Gd8d1] }
  6. dxc4 { [%txt "Les Blancs reprennent."] [%eval -1.41] }
  6... Qxd1+ { [%txt "On échange les dames avec échec."] [%eval -1.71] }
  7. Nxd1 { [%txt "Le cavalier reprend et recule."] [%eval -1.90] }
  7... Be6 { [%txt "Le fou attaque c4."] [%eval -1.18] [%cal Ge6c4] }
  8. Ne3 { [%txt "Le cavalier défend c4."] [%eval -1.10] }
  8... O-O-O { [%txt "À RETENIR.

PRO TIP : on a roqué, sorti trois pièces et pris la colonne d. Les Blancs n'ont sorti que leurs cavaliers. Une avance de développement compte aussi sans les dames."] [%eval -1.36] [%csl Gd8] })
5... Nxd5 { [%txt "Le cavalier reprend, au centre."] [%eval 0.26] [%csl Gd5] }
6. Bg2 { [%txt "Le fou attaque le cavalier d5 par la diagonale, derrière f3."] [%eval 0.17] }
(6. Qb3 { [%txt "La dame attaque d5 trop tôt."] [%hint "la dame blanche sort avant les autres pièces."] [%hint "la case e6. Notre fou y viendra en attaquant la dame."] [%hint "6...Nb6 : le cavalier se retire, puis ...Be6 gagne un temps."] [%hintcsl Ge6,Rb3] [%eval -0.93] }
  6... Nb6 { [%txt "Le cavalier se retire et garde c4."] [%eval -0.48] }
  7. Bg2 { [%txt "Le fou se développe."] [%eval -0.44] }
  7... Be6 { [%txt "Le fou attaque la dame."] [%eval -0.46] [%cal Ge6b3] }
  8. Qc2 { [%txt "Elle recule."] [%eval -0.46] }
  8... Nd4 { [%txt "À RETENIR.

PRO TIP : le cavalier attaque encore la dame. On a gagné deux temps sur elle. Une dame sortie trop tôt sert surtout à développer l'adversaire."] [%eval -0.47] [%cal Gd4c2] })
6... Nb6 { [%txt "LE COUP CLÉ : on recule avant d'y être forcé. Le cavalier surveille c4 et d5."] [%eval 0.18] [%cal Gb6c4] }
7. O-O { [%txt "Les Blancs roquent."] [%eval 0.18] }
7... Be7 { [%txt "On prépare le roque."] [%eval 0.24] }
8. d3 { [%txt "Le pion ouvre la diagonale du fou c1."] [%eval 0.18] }
8... O-O { [%txt "Le roi est à l'abri."] [%eval 0.19] }
9. a3 { [%txt "Les Blancs préparent b4, leur plan à l'aile dame."] [%eval 0.12] [%cal Gb2b4] }
9... Be6 { [%txt "Le fou se développe et regarde b3, une case que le pion a3 ne garde plus."] [%eval 0.18] [%csl Gb3] [%cal Ge6b3] }
10. b4 { [%txt "Les Blancs gagnent de l'espace et menacent b5."] [%eval 0.25] [%cal Gb4b5] }
10... a5 { [%txt "On attaque b4 tout de suite."] [%eval 0.16] [%cal Ga5b4] }
11. b5 { [%txt "Le pion avance et chasse le cavalier."] [%eval 0.14] }
(11. Rb1 { [%txt "La tour défend b4, mais pas assez."] [%hint "les Blancs laissent l'échange en b4 et perdent le contrôle de la colonne a."] [%hint "le pion b4. Compte : le pion a5, le cavalier c6 et le fou e7 le visent."] [%hint "11...axb4 12.axb4 Bxb4 : un pion gagné."] [%hintcsl Rb4,Ge7] [%eval -0.78] }
  11... axb4 { [%txt "On échange."] [%eval -0.85] }
  12. axb4 { [%txt "Les Blancs reprennent."] [%eval -0.89] }
  12... Bxb4 { [%txt "À RETENIR.

PRO TIP : un pion de plus. Après ...a5, le pion b4 est attaqué deux fois une fois les pions a échangés. C'est pourquoi les Blancs doivent jouer b5."] [%eval -0.76] [%csl Gb4] })
11... Nd4 { [%txt "Le cavalier saute au centre au lieu de reculer."] [%eval 0.18] [%csl Gd4] }
(11... e4 { [%txt "LA VARIANTE PIÉGÉE : attaquer le cavalier f3 au lieu de sauver le nôtre…"] [%eval 1.63] [%csl Rc6] }
  12. bxc6 { [%txt "…mais les Blancs prennent d'abord."] [%eval 1.51] }
  12... exf3 { [%txt "On prend à notre tour…"] [%eval 1.64] }
  13. Bxf3 { [%txt "…et le fou reprend en gardant c6."] [%eval 1.59] }
  13... bxc6 { [%txt "On récupère le pion…"] [%eval 1.68] }
  14. Bxc6 { [%txt "…que le fou reprend encore, en attaquant la tour a8. À RETENIR.

PRO TIP : on a perdu un pion et la diagonale est ouverte. Quand tu veux contre-attaquer au lieu de bouger la pièce attaquée, calcule toute la suite des prises."] [%eval 1.59] [%cal Gc6a8] })
12. Bb2 { [%txt "Le fou vise notre pion e5."] [%eval 0.12] [%cal Gb2e5] }
12... Nb3 { [%txt "Le cavalier entre en b3 et attaque la tour."] [%eval 0.20] [%cal Gb3a1] }
13. Rb1 { [%txt "La tour s'écarte."] [%eval 0.12] }
13... f6 { [%txt "On consolide e5. Le fou b2 bute sur ce pion."] [%eval 0.15] [%csl Ge5] [%cal Gf6e5] }
14. Nd2 { [%txt "Les Blancs veulent échanger le cavalier b3."] [%eval 0.15] }
14... Nxd2 { [%txt "On échange."] [%eval 0.10] }
15. Qxd2 { [%txt "La dame reprend."] [%eval 0.10] }
15... Nc4 { [%txt "L'autre cavalier attaque la dame et le fou b2."] [%eval 0.07] [%cal Gc4d2,Gc4b2] }
16. Qc2 { [%txt "La dame s'écarte et défend b2."] [%eval 0.00] }
(16. dxc4 { [%txt "Les Blancs prennent le cavalier, mais il était défendu par la tactique."] [%hint "la dame blanche n'est plus défendue sur la colonne d."] [%hint "la colonne d. Le pion d3 vient de la quitter, et notre dame regarde d2."] [%hint "16...Qxd2 : la dame est prise."] [%hintcsl Rd2,Gd8] [%eval -3.94] }
  16... Qxd2 { [%txt "À RETENIR.

PRO TIP : le pion d3 était cloué par notre dame d8. Avant de dire qu'une pièce est en prise, regarde si le pion qui la menace peut vraiment bouger."] [%eval -4.16] [%csl Gd2] })
16... Nxb2 { [%txt "On prend le fou : il ne reste aux Blancs qu'un fou contre nos deux."] [%eval 0.00] }
17. Qxb2 { [%txt "La dame reprend."] [%eval 0.00] }
17... Rb8 { [%txt "On défend b7, que le fou g2 visait.

À RETENIR.

PRO TIP : la feuille de route après la théorie. La position est égale et facile à jouer.
1. On a la paire de fous : garde-la.
2. ...b6 met l'aile dame à l'abri du fou g2.
3. ...f5 puis ...Bf6 ou ...Bc5 donne du jeu contre le roi blanc."] [%eval 0.00] [%csl Ge6,Ge7] [%cal Gb7b6,Gf6f5] } *`,
    ),
    chapter(
      "Aléatoire surprise 1 : après le Dragon à l'envers, l'attaque par f5 et e4",
      `{ [%txt "ALÉATOIRE SURPRISE.

On reprend le chapitre 1 jusqu'à 17...Rb8. La théorie s'arrête là. Les Blancs ne font pas de grosse gaffe : ils jouent des coups d'attente pendant que nos pions avancent. À chaque faute, l'échelle des 3 indices guide vers la bonne réponse :
- indice 1 : le principe violé ;
- indice 2 : la case clé (cases allumées) ;
- indice 3 : l'action concrète.

PRO TIP : la méthode. 1. Qu'a changé le dernier coup blanc ? 2. Lequel de mes pions peut avancer ? 3. Quelle ligne cela ouvre-t-il pour mes fous ?"] [%eval 0.47] }
1. c4 { [%txt "L'Anglaise."] [%eval 0.27] }
1... e5 { [%txt "Le centre."] [%eval 0.29] [%csl Ge5] }
2. Nc3 { [%txt "Vers d5."] [%eval 0.18] }
2... Nf6 { [%txt "On prépare ...d5."] [%eval 0.21] }
3. Nf3 { [%txt "Contre e5."] [%eval 0.29] }
3... Nc6 { [%txt "Défense de e5."] [%eval 0.31] }
4. g3 { [%txt "Le fou ira en g2."] [%eval 0.20] }
4... d5 { [%txt "On ouvre le centre."] [%eval 0.24] [%csl Gd5] }
5. cxd5 { [%txt "Échange."] [%eval 0.20] }
5... Nxd5 { [%txt "Reprise."] [%eval 0.26] }
6. Bg2 { [%txt "La grande diagonale."] [%eval 0.17] }
6... Nb6 { [%txt "Recul préventif."] [%eval 0.18] }
7. O-O { [%txt "Roque."] [%eval 0.18] }
7... Be7 { [%txt "Développement."] [%eval 0.24] }
8. d3 { [%txt "Ouverture du fou c1."] [%eval 0.18] }
8... O-O { [%txt "Roque."] [%eval 0.19] }
9. a3 { [%txt "Vers b4."] [%eval 0.12] }
9... Be6 { [%txt "Un œil sur b3."] [%eval 0.18] }
10. b4 { [%txt "L'espace."] [%eval 0.25] }
10... a5 { [%txt "Contre b4."] [%eval 0.16] }
11. b5 { [%txt "Le cavalier est attaqué."] [%eval 0.14] }
11... Nd4 { [%txt "Le saut au centre."] [%eval 0.18] }
12. Bb2 { [%txt "Contre e5."] [%eval 0.12] }
12... Nb3 { [%txt "Contre la tour a1."] [%eval 0.20] }
13. Rb1 { [%txt "Elle s'écarte."] [%eval 0.12] }
13... f6 { [%txt "On tient e5."] [%eval 0.15] }
14. Nd2 { [%txt "Échange proposé."] [%eval 0.15] }
14... Nxd2 { [%txt "Accepté."] [%eval 0.10] }
15. Qxd2 { [%txt "Reprise."] [%eval 0.10] }
15... Nc4 { [%txt "Contre la dame et le fou."] [%eval 0.07] }
16. Qc2 { [%txt "Elle s'écarte."] [%eval 0.00] }
16... Nxb2 { [%txt "La paire de fous."] [%eval 0.00] }
17. Qxb2 { [%txt "Reprise."] [%eval 0.00] }
17... Rb8 { [%txt "Fin de la théorie : b7 est gardé."] [%eval 0.00] }
18. Qa1 { [%txt "La dame se retire dans le coin : une imprécision. Elle ne regarde plus que l'aile dame."] [%eval -0.24] }
18... f5 { [%txt "Le pion avance, et le fou e7 retrouve ses diagonales."] [%eval -0.16] [%cal Ge7c5,Ge7f6] }
19. Rfc1 { [%txt "La tour prend la colonne c, loin de son roi."] [%eval -0.64] }
19... b6 { [%txt "On met b7 et c5 en ordre : le fou g2 n'attaque plus de pion."] [%eval -0.64] [%csl Gc5] }
20. Bf3 { [%txt "Un coup d'attente."] [%hint "le fou blanc bouge sans but, et la tour f1 est partie."] [%hint "le pion f2. Il n'est plus gardé que par le roi."] [%hint "20...Bc5 : le fou vise f2."] [%hintcsl Rf2,Gc5] [%eval -1.38] }
20... Bc5 { [%txt "Le fou vise f2 et le roi blanc."] [%eval -1.42] [%cal Gc5f2] }
(20... e4 { [%txt "LA VARIANTE PIÉGÉE : pousser tout de suite…"] [%eval 1.03] [%csl Re4] }
  21. dxe4 { [%txt "…donne un pion : les Blancs prennent…"] [%eval 0.78] }
  21... f4 { [%txt "…et on continue d'avancer, mais le centre blanc est solide. À RETENIR.

PRO TIP : l'idée est bonne, le moment non. On place d'abord le fou en c5 et le roi en h8, puis on pousse."] [%eval 1.93] })
21. a4 { [%txt "Les Blancs fixent l'aile dame. Rien ne menace notre attaque."] [%eval -1.32] }
21... Kh8 { [%txt "Le roi quitte la diagonale a2-g8 : plus d'échec gênant quand le centre s'ouvrira."] [%eval -1.33] [%csl Gh8] }
22. Bh5 { [%txt "Le fou part au bord."] [%hint "le fou blanc abandonne la grande diagonale et la case e4."] [%hint "la case e4. Plus aucune pièce lointaine ne la garde, seulement le cavalier c3 et le pion d3."] [%hint "22...e4 : le pion avance, attaque d3 et prépare l'ouverture de la colonne f."] [%hintcsl Ge4,Rh5] [%eval -2.00] }
22... e4 { [%txt "LA RUPTURE : si les Blancs prennent, la colonne f s'ouvre vers f2."] [%eval -2.23] [%cal Ge4d3,Gf8f2] }
23. d4 { [%txt "Ils préfèrent fermer la diagonale du fou c5."] [%eval -2.39] }
23... Qxd4 { [%txt "On prend quand même : c'est un pion gratuit."] [%eval -2.42] [%csl Gd4] }
24. e3 { [%txt "Le pion attaque la dame."] [%eval -2.44] }
24... Qf6 { [%txt "Elle recule en f6 et prépare ...f4."] [%eval -2.37] [%cal Gf5f4] }
25. Qb2 { [%txt "La dame revient défendre f2."] [%eval -2.33] [%cal Gb2f2] }
25... f4 { [%txt "Le pion f se jette sur l'abri du roi."] [%eval -2.75] [%cal Gf4e3,Gf4g3] }
26. Re1 { [%txt "La tour veut tenir e3."] [%hint "les Blancs laissent notre pion f4 prendre avec gain de temps."] [%hint "la colonne f. Notre dame f6 et notre tour f8 attendent derrière le pion."] [%hint "26...fxe3 : la colonne f s'ouvre sur f2."] [%hintcsl Rf2,Ge3] [%eval -4.61] }
26... fxe3 { [%txt "À RETENIR.

PRO TIP : la dame, la tour et le pion e3 visent f2, le fou c5 attend juste derrière, et on a déjà deux pions de plus. Aucun coup blanc n'était une grosse gaffe : Qa1, Bf3 et Bh5 ont simplement laissé passer ...f5, ...Bc5 et ...e4. Contre un jeu passif, avance tes pions un par un, chaque fois avec un but."] [%eval -4.98] [%csl Rf2] [%cal Gf6f2,Ge3f2] } *`,
    ),
    chapter(
      "Branche B : 4.e3, le clouage et l'échange en c3",
      `{ [%txt "LES QUATRE CAVALIERS AVEC 4.e3.

Les Blancs préparent d4 pour prendre le centre d'un coup. On répond par le clouage ...Bb4, qui menace déjà ...e4. Après 5.Qc2, on donne le fou contre le cavalier c3 : en échange, la dame blanche bouge deux fois et on joue ...d5 à temps.

PRO TIP : ne prends pas en c3 par habitude. On le fait ici parce que la dame doit reprendre et que e5 reste défendu."] [%eval 0.47] }
1. c4 { [%txt "L'Anglaise."] [%eval 0.27] }
1... e5 { [%txt "Le centre."] [%eval 0.29] }
2. Nc3 { [%txt "Vers d5."] [%eval 0.18] }
2... Nf6 { [%txt "Développement."] [%eval 0.21] }
3. Nf3 { [%txt "Contre e5."] [%eval 0.29] }
3... Nc6 { [%txt "Défense de e5."] [%eval 0.31] }
4. e3 { [%txt "Les Blancs préparent d4."] [%eval 0.01] [%cal Gd2d4] }
4... Bb4 { [%txt "Le fou attaque le cavalier c3, et ...e4 devient une menace."] [%eval -0.02] [%cal Gb4c3,Ge5e4] }
5. Qc2 { [%txt "La dame garde c3 et e4."] [%eval 0.12] }
(5. Nd5 { [%txt "Le cavalier évite l'échange en c3 et attaque le fou. C'est la deuxième ligne importante."] [%eval 0.04] }
  5... e4 { [%txt "On chasse le cavalier f3 au lieu de défendre le fou."] [%eval 0.10] [%cal Ge4f3] }
  6. Nxb4 { [%txt "Les Blancs prennent le fou."] [%eval -0.28] }
  6... Nxb4 { [%txt "On reprend, et le cavalier vise d3 et c2."] [%eval -0.32] [%csl Rd3] }
  7. a3 { [%txt "Les Blancs le chassent."] [%eval -0.32] }
  (7. Nd4 { [%txt "Le cavalier saute en d4."] [%hint "les Blancs laissent notre cavalier en b4, tout près de la case d3."] [%hint "le cavalier d4. Un pion peut l'attaquer."] [%hint "7...c5 : on le chasse, et d3 tombe sous notre contrôle."] [%hintcsl Rd4,Gd3] [%eval -0.71] }
    7... c5 { [%txt "Le pion attaque le cavalier."] [%eval -0.82] [%cal Gc5d4] }
    8. Nc2 { [%txt "Il recule et propose l'échange."] [%eval -0.78] }
    8... Nd3+ { [%txt "À RETENIR.

PRO TIP : un cavalier en d3 avec échec. Si les Blancs prennent avec le fou, notre pion e4 reprend, s'installe en d3 et attaque le cavalier c2."] [%eval -0.58] [%csl Gd3] })
  7... Nc6 { [%txt "Le cavalier revient, et l'autre cavalier blanc est toujours attaqué par e4."] [%eval -0.23] [%cal Ge4f3] }
  8. Nd4 { [%txt "Il se centralise."] [%eval -0.21] }
  8... Nxd4 { [%txt "On échange."] [%eval -0.22] }
  9. exd4 { [%txt "Le pion reprend."] [%eval -0.31] }
  9... d5 { [%txt "À RETENIR.

PRO TIP : on a donné un fou contre un cavalier, mais le pion e4 coupe le camp blanc en deux et on est mieux développé. Contre 5.Nd5, pense toujours à ...e4."] [%eval -0.21] [%csl Gd5,Ge4] })
(5. a3 { [%txt "Une question au fou trop précipitée."] [%hint "les Blancs invitent l'échange en c3 et abîment leur propre structure."] [%hint "les pions c. S'ils sont doublés, c4 et d3 deviennent faibles."] [%hint "5...Bxc3 6.bxc3 e4 : on double les pions et on chasse le cavalier."] [%hintcsl Rc3,Rc4] [%eval -0.81] }
  5... Bxc3 { [%txt "On prend."] [%eval -1.08] }
  6. bxc3 { [%txt "Les Blancs reprennent avec le pion."] [%eval -1.13] }
  6... e4 { [%txt "Le pion chasse le cavalier."] [%eval -0.96] [%cal Ge4f3] }
  7. Nd4 { [%txt "Il se centralise."] [%eval -0.88] }
  7... Ne5 { [%txt "À RETENIR.

PRO TIP : le cavalier attaque c4 et regarde d3. Les pions doublés ne peuvent plus se défendre l'un l'autre."] [%eval -0.86] [%cal Ge5c4,Ge5d3] })
(5. e4 { [%txt "Les Blancs changent de plan et perdent un temps."] [%hint "le pion e a mis deux coups pour aller en e4, et le cavalier c3 est son seul défenseur."] [%hint "le pion e4. Son défenseur est attaqué par notre fou."] [%hint "5...Bxc3 puis ...Nxe4 : on supprime le défenseur."] [%hintcsl Re4,Rc3] [%eval -0.48] }
  5... Bxc3 { [%txt "On supprime le défenseur."] [%eval -0.54] }
  6. dxc3 { [%txt "Les Blancs reprennent."] [%eval -0.65] }
  6... Nxe4 { [%txt "On prend le pion."] [%eval -0.62] }
  7. Nxe5 { [%txt "Ils prennent le nôtre."] [%eval -0.62] }
  7... Nxe5 { [%txt "On reprend."] [%eval -0.64] }
  8. Qd4 { [%txt "La dame attaque les deux cavaliers."] [%eval -0.65] [%cal Gd4e4,Gd4e5] }
  8... O-O { [%txt "On roque au lieu de sauver une pièce."] [%eval -0.60] }
  9. Qxe4 { [%txt "Elle prend un cavalier."] [%eval -0.71] }
  9... Re8 { [%txt "À RETENIR.

PRO TIP : la tour se place derrière le cavalier. Dès qu'il partira, elle attaquera la dame e4 et, derrière elle, le roi e1. Le matériel est égal, mais le roi blanc est resté au centre."] [%eval -0.59] [%csl Re4,Re1] })
5... Bxc3 { [%txt "On échange au bon moment : la dame va devoir reprendre."] [%eval 0.11] }
6. Qxc3 { [%txt "La dame reprend et attaque e5."] [%eval 0.08] [%cal Gc3e5] }
6... Qe7 { [%txt "LE COUP À CONNAÎTRE : la dame défend e5 une deuxième fois."] [%eval 0.06] [%cal Ge7e5] }
(6... O-O { [%txt "LA VARIANTE PIÉGÉE : le roque naturel oublie e5…"] [%eval 1.30] [%csl Re5] }
  7. Nxe5 { [%txt "…que les Blancs prennent tout de suite."] [%eval 1.40] }
  7... Nxe5 { [%txt "On reprend…"] [%eval 1.29] }
  8. Qxe5 { [%txt "…la dame aussi."] [%eval 1.25] }
  8... Re8 { [%txt "On gagne un temps…"] [%eval 1.20] }
  9. Qd4 { [%txt "…mais un pion manque. À RETENIR.

PRO TIP : après Qxc3, le pion e5 est attaqué deux fois. Compte les défenseurs avant de roquer."] [%eval 1.21] })
7. Be2 { [%txt "Les Blancs se développent."] [%eval 0.03] }
(7. b4 { [%txt "Les Blancs veulent gagner de l'espace."] [%hint "les Blancs avancent un pion que notre dame peut prendre."] [%hint "la diagonale e7-b4. Notre dame et notre cavalier regardent b4."] [%hint "7...Qxb4 : on prend le pion."] [%hintcsl Rb4,Ge7] [%eval -0.74] }
  7... Qxb4 { [%txt "On prend, et on propose l'échange des dames."] [%eval -0.70] [%csl Gb4] }
  8. Qc2 { [%txt "Les Blancs gardent les dames."] [%eval -0.91] }
  8... O-O { [%txt "À RETENIR.

PRO TIP : un pion de plus, et le roi est à l'abri. Le fou b2 aura une belle diagonale, mais cela ne vaut pas un pion ici."] [%eval -0.88] })
7... O-O { [%txt "Maintenant le roque est bon : e5 est tenu."] [%eval 0.04] }
8. O-O { [%txt "Les Blancs roquent aussi."] [%eval 0.01] }
8... d5 { [%txt "On ouvre le centre avant que les deux fous blancs ne s'installent."] [%eval 0.00] [%csl Gd5] }
9. d4 { [%txt "Les Blancs répondent au centre."] [%eval 0.04] }
9... exd4 { [%txt "On simplifie."] [%eval 0.26] }
(9... Bg4 { [%txt "Ce développement est jouable, mais il cache un piège."] [%eval 0.00] }
  10. cxd5 { [%txt "Les Blancs échangent."] [%eval 0.00] }
  10... Nxd5 { [%txt "Le cavalier reprend et attaque la dame."] [%eval 0.00] [%cal Gd5c3] }
  11. Qb3 { [%txt "Elle s'écarte et attaque le cavalier."] [%eval 0.00] [%cal Gb3d5] }
  11... e4 { [%txt "Le pion attaque le cavalier f3. C'est possible, à condition de connaître la suite."] [%eval 0.02] [%cal Ge4f3] }
  12. Qxd5 { [%txt "La dame prend le nôtre."] [%eval 0.03] }
  12... exf3 { [%txt "LA VARIANTE PIÉGÉE : reprendre tout de suite…"] [%eval 1.26] }
  13. Bxf3 { [%txt "…coûte un pion : la dame d5 est tranquille et le fou reprend. À RETENIR.

PRO TIP : le bon coup était 12...Rad8. La tour attaque d'abord la dame, et le cavalier f3 reste en prise. Quand une pièce ne peut pas se sauver, gagne un temps avant de la prendre."] [%eval 1.40] })
10. Nxd4 { [%txt "Le cavalier reprend."] [%eval 0.24] }
10... Nxd4 { [%txt "On échange les cavaliers."] [%eval 0.20] }
11. Qxd4 { [%txt "La dame reprend et se centralise."] [%eval 0.18] }
11... c5 { [%txt "Le pion la chasse : un temps de gagné."] [%eval 0.19] [%cal Gc5d4] }
12. Qf4 { [%txt "Elle passe à l'aile roi."] [%eval 0.21] }
12... dxc4 { [%txt "On règle la question du centre."] [%eval 0.24] }
13. Bxc4 { [%txt "Le fou reprend."] [%eval 0.03] }
13... Be6 { [%txt "On s'oppose au fou c4.

À RETENIR.

PRO TIP : la feuille de route. La position est égale.
1. Échange le fou c4 : sans la paire de fous, les Blancs n'ont plus rien de spécial.
2. ...Rfd8 et ...Rac8 : les tours sur les colonnes ouvertes.
3. Notre majorité à l'aile dame (a, b, c contre a et b) peut donner un pion passé en finale."] [%eval 0.19] [%cal Ge6c4,Gf8d8] } *`,
    ),
    chapter(
      "Branche C : 3.d4, le centre s'ouvre (et l'ordre 1.Nf3 Nc6 2.c4 e5)",
      `{ [%txt "2.Nf3 ET 3.d4 : LA POSITION QUE TU CONNAIS DÉJÀ.

C'est la ligne que tu atteins par 1.Nf3 Nc6 2.c4 e5 3.d4. Les Blancs ouvrent le centre tout de suite. Nous échangeons, puis nous clouons le cavalier c3 : s'ils ne font pas attention, leurs pions c vont se doubler.

Dans une de tes victoires, tu as joué 5...Bc5. C'est bon aussi. Le cours choisit 5...Bb4, qui donne un plan plus simple : doubler les pions c, puis les attaquer."] [%eval 0.47] }
1. c4 { [%txt "L'Anglaise."] [%eval 0.27] }
1... e5 { [%txt "Le centre."] [%eval 0.29] }
2. Nf3 { [%txt "Les Blancs attaquent e5 tout de suite."] [%eval -0.17] [%cal Gf3e5] }
2... Nc6 { [%txt "On défend. C'est aussi la position de 1.Nf3 Nc6 2.c4 e5."] [%eval 0.10] }
3. d4 { [%txt "Les Blancs ouvrent le centre."] [%eval 0.03] }
3... exd4 { [%txt "On prend."] [%eval -0.06] }
4. Nxd4 { [%txt "Le cavalier reprend."] [%eval -0.07] }
(4. e4 { [%txt "Les Blancs soutiennent le centre au lieu de reprendre."] [%hint "les Blancs ne récupèrent pas leur pion tout de suite."] [%hint "le pion d4. On peut le défendre en développant une pièce."] [%hint "4...Bc5 : le fou sort et garde d4."] [%hintcsl Gd4,Gc5] [%eval -1.52] }
  4... Bc5 { [%txt "Le fou défend d4."] [%eval -1.51] [%cal Gc5d4] }
  5. Be2 { [%txt "Les Blancs se développent."] [%eval -1.38] }
  5... d6 { [%txt "À RETENIR.

PRO TIP : un pion de plus et aucune faiblesse. Dans un gambit, la meilleure réponse est souvent de garder le pion avec un coup de développement."] [%eval -1.67] [%csl Gd4] })
4... Nf6 { [%txt "On se développe en surveillant e4."] [%eval -0.07] [%cal Gf6e4] }
(4... Nxd4 { [%txt "Échanger tout de suite aide les Blancs : la dame se centralise sans risque."] [%eval 0.37] [%csl Rd4] }
  5. Qxd4 { [%txt "La dame occupe le centre, et on n'a plus de cavalier c6 pour la chasser. À RETENIR.

PRO TIP : n'échange pas une pièce développée contre une dame qui arrive sur une bonne case."] [%eval 0.32] })
5. Nc3 { [%txt "Les Blancs gardent e4."] [%eval -0.12] }
(5. Nxc6 { [%txt "Les Blancs échangent pour arriver en finale."] [%eval -0.13] }
  5... dxc6 { [%txt "On reprend vers la dame : le fou c8 est libre."] [%eval -0.03] [%cal Gc8h3] }
  6. Qxd8+ { [%txt "Les dames disparaissent."] [%eval -0.09] }
  6... Kxd8 { [%txt "Le roi reprend. Sans dames, il ne risque pas grand-chose au centre."] [%eval -0.05] }
  7. Nc3 { [%txt "Développement."] [%eval -0.06] }
  7... Be6 { [%txt "À RETENIR.

PRO TIP : la finale est égale. On attaque c4 et on a des cases pour les deux fous. C'est la même idée que dans la Berlinoise."] [%eval -0.08] [%cal Ge6c4] })
(5. e4 { [%txt "Les Blancs oublient que e4 n'est pas défendu."] [%hint "le roi blanc est au centre et e4 n'a aucun défenseur."] [%hint "le pion e4, et la diagonale b4-e1."] [%hint "5...Bb4+ : un échec d'abord, le pion ensuite."] [%hintcsl Re4,Gb4] [%eval -1.48] }
  5... Bb4+ { [%txt "L'échec empêche les Blancs de défendre tranquillement."] [%eval -1.32] [%cal Gb4e1] }
  6. Bd2 { [%txt "Le fou s'interpose."] [%eval -1.51] }
  6... Bxd2+ { [%txt "On échange."] [%eval -1.62] }
  7. Qxd2 { [%txt "La dame reprend."] [%eval -1.43] }
  7... Nxe4 { [%txt "À RETENIR.

PRO TIP : le pion tombe, et le cavalier attaque la dame. Après un échec, l'adversaire n'a pas le temps de tout défendre."] [%eval -1.46] [%cal Ge4d2] })
5... Bb4 { [%txt "Le fou cloue le cavalier c3."] [%eval -0.20] [%cal Gb4c3,Gb4e1] }
6. Bg5 { [%txt "Les Blancs clouent à leur tour."] [%eval -0.35] }
(6. g3 { [%txt "Le fiancchetto, très fréquent."] [%eval 0.01] }
  6... O-O { [%txt "On roque d'abord."] [%eval 0.02] }
  7. Bg2 { [%txt "La grande diagonale."] [%eval -0.02] }
  7... Re8 { [%txt "La tour prend la colonne ouverte et vise e2."] [%eval 0.25] [%cal Ge8e2] }
  8. O-O { [%txt "Les Blancs roquent."] [%eval 0.21] }
  8... h6 { [%txt "À RETENIR.

PRO TIP : on empêche Bg5, le coup le plus gênant. Ensuite, ...Bf8 et ...d6 donnent une position solide, avec la tour déjà active en e8."] [%eval 0.30] [%csl Rg5] })
(6. Nxc6 { [%txt "Les Blancs échangent avant que leurs pions ne soient doublés."] [%eval 0.01] }
  6... Bxc3+ { [%txt "On les double quand même."] [%eval -0.19] }
  7. bxc3 { [%txt "Ils reprennent."] [%eval -0.20] }
  7... bxc6 { [%txt "On reprend vers le centre."] [%eval -0.25] }
  8. g3 { [%txt "Le fou ira en g2."] [%eval -0.29] }
  8... O-O { [%txt "Roque."] [%eval -0.27] }
  9. Bg2 { [%txt "Il vise c6."] [%eval -0.15] }
  9... Re8 { [%txt "La tour prend la colonne e."] [%eval -0.18] }
  10. O-O { [%txt "Roque."] [%eval -0.12] }
  10... Ne4 { [%txt "À RETENIR.

PRO TIP : le cavalier s'installe en e4 et attaque c3. Les deux camps ont des pions c doublés, mais les nôtres ne sont pas attaqués."] [%eval -0.08] [%cal Ge4c3] })
(6. a3 { [%txt "Une question qui coûte cher."] [%hint "les Blancs perdent un temps pour obtenir un échange qu'on voulait."] [%hint "les pions c3 et c4 après l'échange."] [%hint "6...Bxc3+ : on double les pions avec échec."] [%hintcsl Rc3,Rc4] [%eval -0.59] }
  6... Bxc3+ { [%txt "Avec plaisir."] [%eval -0.60] }
  7. bxc3 { [%txt "Les pions c sont doublés."] [%eval -0.53] }
  7... O-O { [%txt "À RETENIR.

PRO TIP : compare avec la ligne principale : les Blancs ont joué a3, un coup qui ne sert à rien. On continue par ...Re8 et ...d6, puis ...Ne5 contre c4."] [%eval -0.62] [%csl Rc4] })
(6. Qd3 { [%txt "La dame défend c3, mais elle se place mal."] [%hint "la dame blanche est à portée de nos cavaliers."] [%hint "la case e5. Notre cavalier y attaquera la dame et c4."] [%hint "6...Ne5 : une attaque double."] [%hintcsl Ge5,Rd3] [%eval -0.57] }
  6... Ne5 { [%txt "Le cavalier attaque la dame et c4."] [%eval -0.39] [%cal Ge5d3,Ge5c4] }
  7. Qe3 { [%txt "Elle cloue le cavalier."] [%eval -0.44] [%cal Ge3e5] }
  7... d6 { [%txt "À RETENIR.

PRO TIP : le pion défend le cavalier. On va roquer : il ne sera plus cloué, et il menacera vraiment c4. Une dame devant ses pièces finit souvent par être attaquée."] [%eval -0.52] [%cal Gd6e5,Ge5c4] })
6... h6 { [%txt "On demande au fou ce qu'il veut."] [%eval -0.36] [%cal Gh6g5] }
7. Bh4 { [%txt "Il garde le clouage."] [%eval -0.27] }
7... Bxc3+ { [%txt "On double les pions maintenant."] [%eval -0.30] }
8. bxc3 { [%txt "Forcé. Regarde c3 et c4 : ce sont nos cibles."] [%eval -0.29] [%csl Rc3,Rc4] }
8... O-O { [%txt "Le roi se met à l'abri."] [%eval -0.31] }
9. e3 { [%txt "Les Blancs préparent leur fou."] [%eval -0.32] }
9... d6 { [%txt "Le pion ouvre le fou c8 et garde e5."] [%eval -0.26] [%csl Ge5] }
10. Be2 { [%txt "Développement."] [%eval -0.25] }
10... Ne5 { [%txt "Le cavalier va vers g6 et attaque c4 au passage."] [%eval -0.23] [%cal Ge5c4,Ge5g6] }
11. O-O { [%txt "Les Blancs roquent. Le fou e2 garde c4."] [%eval -0.44] }
11... Ng6 { [%txt "On attaque d'abord le fou h4."] [%eval -0.27] [%cal Gg6h4] }
(11... Nxc4 { [%txt "Peut-on prendre c4 ?"] [%eval 4.22] }
  12. Bxc4 { [%txt "Non : le fou e2 le gardait. À RETENIR.

PRO TIP : c4 est une cible à long terme. On l'attaque plusieurs fois avant de le prendre."] [%eval 4.12] [%csl Rc4] })
12. Bg3 { [%txt "Il recule."] [%eval -0.52] }
(12. Nf3 { [%txt "Les Blancs défendent le fou avec le cavalier."] [%hint "les Blancs laissent échanger leur fou dans de mauvaises conditions."] [%hint "le fou h4. Une fois pris, la case e4 et le pion c3 seront à nous."] [%hint "12...Nxh4 puis ...Ne4."] [%hintcsl Rh4,Ge4] [%eval -1.90] }
  12... Nxh4 { [%txt "On prend le fou."] [%eval -1.95] }
  13. Nxh4 { [%txt "Le cavalier reprend, au bord."] [%eval -2.06] }
  13... Ne4 { [%txt "À RETENIR.

PRO TIP : un cavalier attaque c3, et notre dame attaque h4. Deux cibles avec un seul coup."] [%eval -1.97] [%cal Ge4c3,Gd8h4] })
12... Ne4 { [%txt "Le cavalier attaque c3 et le fou g3."] [%eval -0.54] [%cal Ge4c3,Ge4g3] }
13. Qc2 { [%txt "La dame chasse le cavalier et garde c3."] [%eval -0.71] }
13... Re8 { [%txt "La tour le soutient."] [%eval -0.72] [%cal Ge8e4] }
14. Rae1 { [%txt "Les Blancs préparent f3 et e4."] [%eval -0.77] }
14... b6 { [%txt "Le fou c8 ira en b7.

À RETENIR.

PRO TIP : la feuille de route. On est un peu mieux.
1. ...Bb7 : le fou soutient e4.
2. ...Nxg3 quand les Blancs jouent f3 : on prend leur meilleur fou.
3. ...Ne5 puis ...Ba6 : on attaque c4, qui ne pourra jamais être défendu par un pion."] [%eval -0.78] [%csl Rc4] [%cal Gc8b7] } *`,
    ),
    chapter(
      "Aléatoire surprise 2 : après 3.d4, la chasse aux pions doublés",
      `{ [%txt "ALÉATOIRE SURPRISE.

On reprend le chapitre 4 jusqu'à 14...b6. Les Blancs ont des pions doublés en c3 et c4. Ils vont jouer des coups qui ont l'air normaux, et leur structure va céder petit à petit.

PRO TIP : la méthode. 1. Quelle pièce blanche défend les pions c ? 2. Puis-je l'échanger ou la chasser ? 3. Quelle case devient libre pour mes cavaliers ?"] [%eval 0.47] }
1. c4 { [%txt "L'Anglaise."] [%eval 0.27] }
1... e5 { [%txt "Le centre."] [%eval 0.29] }
2. Nf3 { [%txt "Contre e5."] [%eval -0.17] }
2... Nc6 { [%txt "Défense."] [%eval 0.10] }
3. d4 { [%txt "Ouverture du centre."] [%eval 0.03] }
3... exd4 { [%txt "Échange."] [%eval -0.06] }
4. Nxd4 { [%txt "Reprise."] [%eval -0.07] }
4... Nf6 { [%txt "Développement."] [%eval -0.07] }
5. Nc3 { [%txt "Développement."] [%eval -0.12] }
5... Bb4 { [%txt "Clouage."] [%eval -0.20] }
6. Bg5 { [%txt "Clouage."] [%eval -0.35] }
6... h6 { [%txt "La question."] [%eval -0.36] }
7. Bh4 { [%txt "Le fou garde le clouage."] [%eval -0.27] }
7... Bxc3+ { [%txt "On double les pions."] [%eval -0.30] }
8. bxc3 { [%txt "Forcé."] [%eval -0.29] [%csl Rc3,Rc4] }
8... O-O { [%txt "Roque."] [%eval -0.31] }
9. e3 { [%txt "Développement."] [%eval -0.32] }
9... d6 { [%txt "Soutien de e5."] [%eval -0.26] }
10. Be2 { [%txt "Développement."] [%eval -0.25] }
10... Ne5 { [%txt "Vers g6."] [%eval -0.23] }
11. O-O { [%txt "Roque."] [%eval -0.44] }
11... Ng6 { [%txt "Contre le fou."] [%eval -0.27] }
12. Bg3 { [%txt "Il recule."] [%eval -0.52] }
12... Ne4 { [%txt "Contre c3 et g3."] [%eval -0.54] }
13. Qc2 { [%txt "Contre le cavalier."] [%eval -0.71] }
13... Re8 { [%txt "Soutien."] [%eval -0.72] }
14. Rae1 { [%txt "Les Blancs préparent e4."] [%eval -0.77] }
14... b6 { [%txt "Fin de la théorie : le fou ira en b7."] [%eval -0.78] }
15. Qc1 { [%txt "La dame recule : une imprécision. Elle n'attaque plus notre cavalier e4."] [%eval -1.03] }
15... Bb7 { [%txt "Toutes nos pièces jouent."] [%eval -0.76] [%cal Gb7e4] }
16. f3 { [%txt "Les Blancs chassent le cavalier."] [%eval -0.81] }
16... Nxg3 { [%txt "On prend le fou au moment de partir."] [%eval -0.77] }
(16... Nc5 { [%txt "Se retirer simplement est jouable, mais moins fort…"] [%eval -0.41] [%csl Rg3] }
  17. e4 { [%txt "…laisse aux Blancs leur centre et leur fou g3, qui regarde d6. À RETENIR.

PRO TIP : quand une pièce doit partir, regarde d'abord ce qu'elle peut prendre en partant."] [%eval -0.40] [%cal Gg3d6] })
17. hxg3 { [%txt "Les pions g se doublent aussi."] [%eval -0.77] }
17... Ne5 { [%txt "L'autre cavalier revient contre c4."] [%eval -0.52] [%cal Ge5c4] }
18. e4 { [%txt "Les Blancs prennent enfin le centre."] [%eval -0.47] }
18... Nd7 { [%txt "Le cavalier va vers c5, une case que plus aucun pion blanc ne peut attaquer."] [%eval -0.47] [%csl Gc5] [%cal Gd7c5] }
19. c5 { [%txt "Les Blancs donnent un pion pour ouvrir le jeu."] [%hint "les Blancs donnent un pion sans obtenir d'attaque."] [%hint "la case c5. Notre cavalier y arrive avec plaisir."] [%hint "19...Nxc5 : on prend et on garde le blocage."] [%hintcsl Rc5,Gd7] [%eval -1.10] }
19... Nxc5 { [%txt "On prend : le cavalier est idéal en c5."] [%eval -1.03] [%csl Gc5] }
20. Bb5 { [%txt "Le fou attaque la tour."] [%eval -1.23] [%cal Gb5e8] }
20... Re5 { [%txt "La tour avance et attaque le fou, caché derrière notre propre cavalier."] [%eval -1.00] [%cal Ge5b5] }
21. Rf2 { [%txt "Les Blancs ne trouvent pas de plan."] [%hint "les Blancs laissent à nos pièces le temps de se coordonner."] [%hint "le pion c3 et le cavalier d4. Ils sont sur la même diagonale que la case f6."] [%hint "21...Qf6 : la dame entre en jeu."] [%hintcsl Rd4,Gf6] [%eval -1.55] }
21... Qf6 { [%txt "La dame se place derrière la tour, sur la diagonale du cavalier d4 et du pion c3. Dès que la tour bougera, elle les visera."] [%eval -1.64] [%csl Rd4,Rc3] }
22. Rd1 { [%txt "La tour défend d4."] [%eval -1.55] }
22... a6 { [%txt "On chasse le fou."] [%eval -1.20] [%cal Ga6b5] }
23. Bd3 { [%txt "Il recule au mauvais endroit."] [%hint "le fou va sur une case attaquée par notre cavalier."] [%hint "la case d3. Quelle pièce blanche reprendra, et que devra-t-elle quitter ?"] [%hint "23...Nxd3 : on échange, et une pièce blanche perd sa place."] [%hintcsl Rd3,Gc5] [%eval -2.40] }
23... Nxd3 { [%txt "On prend : le cavalier attaque aussi la dame et la tour f2."] [%eval -2.73] [%cal Gd3c1,Gd3f2] }
24. Rxd3 { [%txt "Forcé."] [%eval -2.67] }
24... d5 { [%txt "À RETENIR.

PRO TIP : un pion de plus, et on attaque le centre blanc. Qu'est-ce qui a décidé ? Les pions doublés ont coûté c5, puis chaque pièce blanche a dû défendre. Garde cette idée : des pions doublés ne perdent pas tout seuls, mais ils occupent les défenseurs."] [%eval -2.62] [%csl Gd5] [%cal Gd5e4] } *`,
    ),
    chapter(
      "Branche D : 2.g3, le grand centre avec ...c6, ...e4 et ...d5",
      `{ [%txt "2.g3 SANS LE CAVALIER c3.

Quand les Blancs commencent par le fianchetto, d5 n'est pas surveillée par un cavalier. On en profite pour construire un vrai centre : ...c6 prépare ...d5, et ...e4 coupe la diagonale du fou g2.

PRO TIP : tu peux aussi jouer 3...d5 et revenir au chapitre 1. Mais ...c6 pose plus de problèmes : le fou g2 se heurte à un mur."] [%eval 0.47] }
1. c4 { [%txt "L'Anglaise."] [%eval 0.27] }
1... e5 { [%txt "Le centre."] [%eval 0.29] }
2. g3 { [%txt "Le fianchetto d'abord."] [%eval 0.26] }
2... Nf6 { [%txt "Développement, et un œil sur d5 et e4."] [%eval 0.34] }
3. Bg2 { [%txt "Le fou prend la grande diagonale."] [%eval 0.27] [%cal Gg2b7] }
3... c6 { [%txt "LE PLAN : ...d5 viendra avec un pion derrière."] [%eval 0.25] [%cal Gc6d5] }
4. Nf3 { [%txt "Les Blancs attaquent e5."] [%eval 0.15] }
(4. d4 { [%txt "Les Blancs répondent au centre."] [%eval 0.28] }
  4... Bb4+ { [%txt "Un échec pour échanger les fous."] [%eval 0.23] }
  5. Bd2 { [%txt "Ils s'interposent."] [%eval 0.24] }
  5... Bxd2+ { [%txt "On échange."] [%eval 0.24] }
  6. Qxd2 { [%txt "La dame reprend."] [%eval 0.30] }
  6... d6 { [%txt "À RETENIR.

PRO TIP : le pion d6 tient e5. Nos pions e5 et d6 sont sur cases noires, et on a justement échangé le fou de cases noires. Il nous reste le bon fou."] [%eval 0.30] [%cal Gd6e5] })
(4. Nc3 { [%txt "Les Blancs surveillent d5."] [%eval 0.05] }
  4... d5 { [%txt "On pousse quand même."] [%eval 0.15] }
  5. cxd5 { [%txt "Ils échangent."] [%eval -0.53] }
  5... cxd5 { [%txt "On reprend avec le pion."] [%eval -0.48] }
  6. Qb3 { [%txt "La dame attaque d5 une troisième fois."] [%eval -0.45] }
  6... Nc6 { [%txt "On donne le pion pour attaquer."] [%eval -0.48] [%cal Gc6d4] }
  7. Nxd5 { [%txt "Les Blancs acceptent."] [%eval -0.42] }
  7... Nd4 { [%txt "Le cavalier attaque la dame."] [%eval -0.35] [%cal Gd4b3] }
  8. Nxf6+ { [%txt "Ils échangent avec échec."] [%eval -0.37] }
  8... Qxf6 { [%txt "La dame reprend."] [%eval -0.44] }
  9. Qd1 { [%txt "Retour à la maison."] [%eval -0.43] }
  9... Bf5 { [%txt "À RETENIR.

PRO TIP : un pion de moins, mais toutes nos pièces jouent et c2 est visé deux fois. Les Blancs n'ont que leur fou de développé."] [%eval -0.64] [%cal Gf5c2,Gd4c2] })
4... e4 { [%txt "Le pion avance, attaque le cavalier et ferme la diagonale du fou g2."] [%eval 0.28] [%csl Ge4] [%cal Ge4f3] }
5. Nd4 { [%txt "La meilleure case."] [%eval 0.29] }
(5. Ng5 { [%txt "Le cavalier attaque e4 mais s'égare."] [%hint "le cavalier blanc est loin de ses amis."] [%hint "le pion e4. On le défend en prenant le centre."] [%hint "5...d5 : on soutient e4, puis ...h6 chassera le cavalier."] [%hintcsl Ge4,Rg5] [%eval -0.48] }
  5... d5 { [%txt "On soutient e4 et on prend le centre."] [%eval -0.49] [%cal Gd5e4] }
  6. cxd5 { [%txt "Échange."] [%eval -0.50] }
  6... cxd5 { [%txt "Reprise."] [%eval -0.51] }
  7. O-O { [%txt "Roque."] [%eval -0.56] }
  7... h6 { [%txt "On chasse le cavalier."] [%eval -0.50] [%cal Gh6g5] }
  8. Nh3 { [%txt "Il va au bord."] [%eval -0.51] }
  8... Bg4 { [%txt "À RETENIR.

PRO TIP : le fou attaque e2, et le cavalier h3 ne joue pas. Notre centre d5-e4 tient tout seul."] [%eval -0.54] [%cal Gg4e2] })
(5. Nh4 { [%txt "Le cavalier va au bord."] [%hint "le cavalier blanc quitte le centre et n'a plus de bonne case."] [%hint "la case d5. Avec deux pions au centre, on prend tout l'espace."] [%hint "5...d5 : le centre est à nous."] [%hintcsl Gd5,Rh4] [%eval -0.94] }
  5... d5 { [%txt "Le centre est à nous."] [%eval -0.95] [%csl Gd5,Ge4] }
  6. d3 { [%txt "Les Blancs attaquent la chaîne."] [%eval -0.82] }
  6... dxc4 { [%txt "On prend : la colonne d va s'ouvrir."] [%eval -0.85] }
  7. dxe4 { [%txt "Ils prennent aussi."] [%eval -0.86] }
  7... Qxd1+ { [%txt "On échange les dames."] [%eval -0.89] }
  8. Kxd1 { [%txt "Le roi perd le roque."] [%eval -0.82] }
  8... Na6 { [%txt "À RETENIR.

PRO TIP : le roi blanc est resté au centre et le cavalier h4 est hors-jeu. Le nôtre ira en b4 ou en c5."] [%eval -0.82] [%cal Ga6b4,Ga6c5] })
5... Qb6 { [%txt "La dame attaque le cavalier d4 et b2."] [%eval 0.29] [%cal Gb6d4] }
6. e3 { [%txt "Les Blancs le défendent avec un pion. Cela affaiblit d3 et f3."] [%eval 0.16] [%csl Rd3,Rf3] }
(6. d3 { [%txt "Les Blancs oublient leur cavalier."] [%hint "le cavalier d4 n'est défendu par personne."] [%hint "la case d4."] [%hint "6...Qxd4 : une pièce gratuite."] [%hintcsl Rd4,Gb6] [%eval -2.84] }
  6... Qxd4 { [%txt "À RETENIR.

PRO TIP : une pièce de plus. Après chaque coup adverse, pose-toi la même question : qu'est-ce qui n'est pas défendu ?"] [%eval -3.15] [%csl Gd4] })
6... d5 { [%txt "Le centre complet."] [%eval 0.16] [%csl Gd5,Ge4] }
(6... c5 { [%txt "LA VARIANTE PIÉGÉE : chasser le cavalier…"] [%eval 1.57] [%csl Rd5] }
  7. Ne2 { [%txt "…l'envoie vers une meilleure route : c3, f4 et surtout d5. À RETENIR.

PRO TIP : le pion c6 soutenait ...d5. En c5, il laisse un trou en d5 pour toute la partie."] [%eval 1.43] [%csl Rd5] })
7. cxd5 { [%txt "Échange."] [%eval 0.03] }
7... cxd5 { [%txt "On reprend avec le pion."] [%eval 0.08] }
8. d3 { [%txt "Les Blancs attaquent e4."] [%eval 0.04] [%cal Gd3e4] }
8... Nc6 { [%txt "On se développe en attaquant d4 encore une fois."] [%eval 0.02] [%cal Gc6d4] }
9. Nxc6 { [%txt "Les Blancs échangent."] [%eval -0.27] }
9... bxc6 { [%txt "Le pion soutient d5."] [%eval -0.22] [%cal Gc6d5] }
10. dxe4 { [%txt "Ils ouvrent le centre."] [%eval -0.23] }
(10. O-O { [%txt "Les Blancs roquent au mauvais moment."] [%hint "la tour f1 se place sur une diagonale ouverte."] [%hint "la diagonale a6-f1. Le pion d3 la bloque encore, mais il est lié à e4."] [%hint "10...Ba6 : le fou vise d3 et la tour."] [%hintcsl Ga6,Rf1] [%eval -1.31] }
  10... Ba6 { [%txt "Le fou vise d3 et, derrière, la tour f1."] [%eval -1.56] [%cal Ga6d3] }
  11. dxe4 { [%txt "Le pion prend et ouvre la diagonale."] [%eval -1.53] }
  11... Bxf1 { [%txt "On prend la tour."] [%eval -1.41] }
  12. Bxf1 { [%txt "Le fou reprend."] [%eval -1.56] }
  12... Nxe4 { [%txt "À RETENIR.

PRO TIP : une tour contre un fou, et un centre solide. Avant de roquer, regarde quelle diagonale mène à f1 ou à f8."] [%eval -1.64] })
10... Nxe4 { [%txt "Le cavalier se centralise."] [%eval -0.22] [%csl Ge4] }
11. O-O { [%txt "Maintenant le roque est possible."] [%eval -0.14] }
11... Be7 { [%txt "On se développe."] [%eval -0.18] }
12. Nc3 { [%txt "Les Blancs contestent e4."] [%eval -0.19] }
12... Ba6 { [%txt "Le fou attaque la tour."] [%eval -0.17] [%cal Ga6f1] }
13. Re1 { [%txt "Elle s'écarte."] [%eval -0.13] }
13... O-O { [%txt "À RETENIR.

PRO TIP : la feuille de route. La position est équilibrée, mais nos pièces sont plus actives.
1. ...Rfd8 et ...Rab8 : la pression sur b2 et la colonne d.
2. Le fou a6 contrôle e2 et f1, et le pion e3 enferme le fou c1 : les Blancs ont du mal à finir leur développement.
3. Nos pions c6-d5 tiennent le centre. S'ils doivent avancer, que ce soit ...c5 d'abord."] [%eval -0.15] [%csl Gd5,Ge4] [%cal Ga6f1,Gb6b2] } *`,
    ),
    chapter(
      "Branche E : 4.e4, le centre bloqué (structure Botvinnik)",
      `{ [%txt "c4 ET e4 : LE MUR BLANC.

Les Blancs posent deux pions sur cases blanches et contrôlent d5. C'est le plan que ton adversaire a choisi dans une de tes parties. Mais ce mur laisse un trou : d4. Plus aucun pion blanc ne peut la défendre, puisque les pions c et e sont passés devant.

PRO TIP : tout le chapitre tient en une phrase. Chaque échange doit rapprocher une de nos pièces de d4."] [%eval 0.47] }
1. c4 { [%txt "L'Anglaise."] [%eval 0.27] }
1... e5 { [%txt "Le centre."] [%eval 0.29] }
2. Nc3 { [%txt "Vers d5."] [%eval 0.18] }
2... Nf6 { [%txt "Développement."] [%eval 0.21] }
3. Nf3 { [%txt "Contre e5."] [%eval 0.29] }
(3. e4 { [%txt "Le mur tout de suite."] [%eval -0.22] }
  3... Bc5 { [%txt "Le fou vise d4 et f2."] [%eval -0.19] [%cal Gc5d4,Gc5f2] }
  4. g3 { [%txt "Le montage de Botvinnik."] [%eval -0.32] }
  (4. f4 { [%txt "Les Blancs attaquent trop vite."] [%hint "le coup f4 ouvre la diagonale du roi blanc avant le roque."] [%hint "la diagonale c5-g1. Notre fou y est déjà."] [%hint "4...d6 : on tient e5, et les Blancs ne pourront plus roquer facilement."] [%hintcsl Rg1,Gc5] [%eval -0.95] }
    4... d6 { [%txt "On tient e5. Le roque blanc est empêché par notre fou."] [%eval -1.06] [%cal Gc5g1] }
    5. Nf3 { [%txt "Développement."] [%eval -1.57] }
    5... Nc6 { [%txt "À RETENIR.

PRO TIP : pas besoin de punir tout de suite. Le roi blanc ne peut pas roquer tant que le fou c5 garde g1, et d4 est à nous."] [%eval -1.39] [%csl Rg1,Gd4] })
  4... Nc6 { [%txt "Le cavalier vise d4."] [%eval -0.03] [%cal Gc6d4] }
  5. d3 { [%txt "Développement."] [%eval -0.30] }
  5... d6 { [%txt "On tient e5."] [%eval -0.34] }
  6. h3 { [%txt "Les Blancs empêchent ...Bg4 et ...Ng4."] [%eval -0.30] }
  6... Nd7 { [%txt "LA MANŒUVRE : le cavalier f6 va en f8, puis en e6, d'où il visera aussi d4."] [%eval -0.22] [%cal Gd7f8,Gf8e6,Ge6d4] }
  7. Bg2 { [%txt "Le fou se développe."] [%eval -0.25] }
  7... Nf8 { [%txt "À RETENIR.

PRO TIP : le centre est bloqué, on a donc le temps. Le cavalier arrive en e6, et trois de nos pièces contrôleront d4."] [%eval -0.21] [%csl Gd4] })
3... Nc6 { [%txt "Défense de e5."] [%eval 0.31] }
4. e4 { [%txt "Le mur est en place. Regarde d4 : plus aucun pion ne la défend."] [%eval 0.08] [%csl Rd4] }
4... Bb4 { [%txt "Le fou menace de prendre en c3, puis le pion e4."] [%eval 0.08] [%cal Gb4c3,Gf6e4] }
5. d3 { [%txt "Les Blancs défendent e4."] [%eval 0.01] [%cal Gd3e4] }
(5. a3 { [%txt "Les Blancs oublient e4."] [%hint "le cavalier c3 était le seul défenseur de e4."] [%hint "le pion e4."] [%hint "5...Bxc3 puis ...Nxe4."] [%hintcsl Re4,Rc3] [%eval -0.66] }
  5... Bxc3 { [%txt "On supprime le défenseur."] [%eval -0.78] }
  6. dxc3 { [%txt "Ils reprennent vers la dame."] [%eval -0.76] }
  6... Nxe4 { [%txt "À RETENIR.

PRO TIP : un pion de plus. C'est la même idée qu'au chapitre 3 : dès que c3 est le seul soutien de e4, l'échange gagne un pion."] [%eval -1.17] [%csl Ge4] })
(5. g3 { [%txt "Le fianchetto oublie aussi e4."] [%hint "les Blancs se développent sans regarder la menace."] [%hint "le pion e4, défendu par le seul cavalier c3."] [%hint "5...Bxc3 6.bxc3 Nxe4."] [%hintcsl Re4,Rc3] [%eval -0.65] }
  5... Bxc3 { [%txt "On prend le défenseur."] [%eval -0.64] }
  6. bxc3 { [%txt "Ils reprennent."] [%eval -0.58] }
  6... Nxe4 { [%txt "Le pion tombe."] [%eval -0.58] }
  7. Bg2 { [%txt "Le fou regarde e4, derrière son propre cavalier."] [%eval -0.57] }
  7... O-O { [%txt "À RETENIR.

PRO TIP : la grande diagonale ne suffit pas pour un pion. On jouera ...d6 et ...Nc5 si besoin."] [%eval -0.59] })
5... d6 { [%txt "On tient e5 et on ouvre le fou c8."] [%eval 0.08] }
(5... d5 { [%txt "LA VARIANTE PIÉGÉE : ouvrir le centre semble naturel…"] [%eval 3.24] [%csl Rc6] }
  6. cxd5 { [%txt "…mais le pion attaque notre cavalier c6."] [%eval 3.20] }
  6... Nd4 { [%txt "Il doit sauter…"] [%eval 3.18] }
  7. Nxd4 { [%txt "…les Blancs échangent…"] [%eval 3.24] }
  7... exd4 { [%txt "…on reprend en attaquant c3…"] [%eval 3.20] }
  8. Qa4+ { [%txt "…et l'échec attaque aussi notre fou b4. À RETENIR.

PRO TIP : ...d5 est le bon coup quand les Blancs n'ont pas joué e4. Ici, le pion e4 rend cette ouverture perdante."] [%eval 3.25] [%cal Ga4e8,Ga4b4] })
6. g3 { [%txt "Le fou ira en g2."] [%eval -0.26] }
(6. a3 { [%txt "Les Blancs questionnent le fou : e4 est défendu, cette fois."] [%eval 0.06] }
  6... Bc5 { [%txt "Le fou recule sur la bonne diagonale."] [%eval 0.03] [%cal Gc5d4] }
  7. b4 { [%txt "Ils le chassent encore."] [%eval 0.03] }
  7... Bb6 { [%txt "Il garde d4."] [%eval 0.08] }
  8. Na4 { [%txt "Le cavalier veut l'échanger."] [%eval 0.07] [%cal Ga4b6] }
  8... Bd4 { [%txt "Le fou se pose en d4."] [%eval 0.10] [%csl Gd4] }
  9. Rb1 { [%txt "La tour quitte l'attaque."] [%eval 0.09] }
  9... Bg4 { [%txt "À RETENIR.

PRO TIP : on attaque f3, le dernier gardien de d4. Si les Blancs échangent en d4, notre cavalier prend la place du fou."] [%eval 0.22] [%cal Gg4f3,Gc6d4] })
6... Bg4 { [%txt "Le fou attaque f3, le gardien de d4."] [%eval -0.20] [%cal Gg4f3] }
7. Bg2 { [%txt "Développement."] [%eval -0.19] }
7... Nd4 { [%txt "Le cavalier s'installe dans le trou."] [%eval -0.37] [%csl Gd4] [%cal Gd4f3] }
8. O-O { [%txt "Roque."] [%eval -0.37] }
8... Qd7 { [%txt "La dame soutient g4 et prépare ...Bh3, l'échange du fou g2."] [%eval -0.25] [%cal Gd7h3] }
9. Be3 { [%txt "Les Blancs veulent échanger le cavalier."] [%eval -0.21] }
9... Bc5 { [%txt "On remet une pièce derrière d4."] [%eval -0.19] [%cal Gc5d4] }
10. Bxd4 { [%txt "Ils échangent."] [%eval -0.35] }
10... Bxd4 { [%txt "Le fou reprend, et il est encore mieux placé."] [%eval -0.21] [%csl Gd4] }
(10... exd4 { [%txt "LA VARIANTE PIÉGÉE : reprendre du pion attaque c3…"] [%eval 0.85] [%csl Rd4] }
  11. Ne2 { [%txt "…mais bouche le trou, et notre fou c5 bute sur son propre pion. À RETENIR.

PRO TIP : d4 doit rester une case pour nos pièces. Un pion dessus la gâche."] [%eval 0.63] })
11. Ne2 { [%txt "Le cavalier attaque le fou."] [%eval -0.39] [%cal Ge2d4] }
11... Bb6 { [%txt "Il recule et garde la diagonale."] [%eval -0.22] [%cal Gb6f2] }
12. d4 { [%txt "Les Blancs bouchent enfin le trou."] [%eval -0.19] }
12... Qe7 { [%txt "La dame défend e5, que le pion d4 et le cavalier f3 attaquent."] [%eval -0.21] [%cal Ge7e5] }
13. Re1 { [%txt "La tour se place derrière le cavalier e2. Le pion e4, lui, n'a plus de défenseur solide depuis l'avance du pion d."] [%eval -0.71] }
13... O-O { [%txt "Le roi à l'abri, ...Nxe4 devient une vraie menace."] [%eval -0.62] [%cal Gf6e4] }
14. Qd3 { [%txt "La dame défend e4."] [%eval -0.62] [%cal Gd3e4] }
(14. dxe5 { [%txt "Les Blancs prennent sans regarder f2."] [%hint "le pion d4 fermait la diagonale de notre fou b6."] [%hint "le pion f2, et le pion e4, que plus rien ne défend : le cavalier e2 bouche la colonne de la tour."] [%hint "14...Nxe4 : on prend en visant f2."] [%hintcsl Rf2,Re4] [%eval -2.26] }
  14... Nxe4 { [%txt "Le cavalier et le fou visent tous les deux f2."] [%eval -2.25] [%cal Ge4f2,Gb6f2] }
  15. Rf1 { [%txt "La tour revient défendre f2."] [%eval -2.41] }
  15... dxe5 { [%txt "À RETENIR.

PRO TIP : un pion de plus, et la pression sur f2 continue. Avant d'échanger un pion du centre, regarde quelle diagonale il fermait. Attention à l'ordre des coups : si les Blancs prennent en e5 avant notre roque, on reprend simplement du pion d."] [%eval -2.30] })
14... Rfe8 { [%txt "À RETENIR.

PRO TIP : la feuille de route. On est un peu mieux, et on a une cible claire.
1. Le fou b6 et le fou g4 visent d4 et son gardien f3 : la pression ne s'arrête pas.
2. Si les Blancs échangent en e5, la tour e8 est déjà sur la bonne colonne.
3. Si d4 avance en d5, notre fou b6 retrouve toute sa diagonale. Joue alors ...a5 pour garder c5."] [%eval -0.60] [%csl Gb6,Gg4] [%cal Gb6d4,Gg4f3] } *`,
    ),
    chapter(
      "Anti-panique : 2.e3, 2.b3, 2.a3, 2.d4, 2.f4 et 2.e4",
      `{ [%txt "LES COUPS RARES.

Ne cherche pas à les réfuter de mémoire. Trois réflexes suffisent :
1. ...Nf6 puis ...d5 si rien ne l'empêche.
2. Si la dame blanche sort, on se développe en l'attaquant.
3. Si un pion est offert sans compensation, on le prend.

La ligne principale du chapitre est 2.e3, le plus solide de ces coups. Les autres sont en variantes."] [%eval 0.47] }
1. c4 { [%txt "L'Anglaise."] [%eval 0.27] }
1... e5 { [%txt "Le centre."] [%eval 0.29] }
2. e3 { [%txt "Un coup souple : les Blancs cachent leur plan."] [%eval -0.10] }
(2. b3 { [%txt "Le fou ira en b2, contre e5."] [%eval -0.27] }
  2... Nf6 { [%txt "Développement."] [%eval -0.26] }
  3. Bb2 { [%txt "Il attaque e5."] [%eval -0.20] [%cal Gb2e5] }
  3... Nc6 { [%txt "On défend."] [%eval -0.18] }
  4. e3 { [%txt "Développement."] [%eval -0.16] }
  4... d5 { [%txt "Le coup thématique."] [%eval -0.19] [%csl Gd5] }
  5. cxd5 { [%txt "Échange."] [%eval -0.14] }
  5... Nxd5 { [%txt "Reprise."] [%eval -0.16] }
  6. a3 { [%txt "Les Blancs empêchent ...Nb4."] [%eval -0.19] }
  6... Bd6 { [%txt "À RETENIR.

PRO TIP : le fou soutient e5, et le fou b2 tape dans un mur. On continuera par ...O-O, ...Qe7 et ...f5."] [%eval -0.18] [%cal Gd6e5] })
(2. a3 { [%txt "Les Blancs jouent une Sicilienne inversée avec a3 en plus."] [%eval -0.10] }
  2... Nf6 { [%txt "Développement."] [%eval -0.06] }
  3. e3 { [%txt "Développement."] [%eval -0.13] }
  3... d5 { [%txt "On prend le centre."] [%eval -0.16] }
  4. cxd5 { [%txt "Échange."] [%eval -0.15] }
  4... Nxd5 { [%txt "Reprise."] [%eval -0.22] }
  5. Nf3 { [%txt "Contre e5."] [%eval -0.13] }
  5... Bd6 { [%txt "À RETENIR.

PRO TIP : le petit coup a3 empêche ...Bb4, mais il ne développe rien. On a un jeu facile."] [%eval -0.16] [%cal Gd6e5] })
(2. d4 { [%txt "Les Blancs ouvrent le centre trop tôt."] [%eval -0.13] }
  2... exd4 { [%txt "On prend."] [%eval -0.10] }
  3. Qxd4 { [%txt "La dame doit reprendre."] [%eval -0.12] }
  3... Nc6 { [%txt "On se développe en l'attaquant."] [%eval -0.11] [%cal Gc6d4] }
  4. Qe3+ { [%txt "Un échec qui n'aide que nous : la dame reste exposée et gêne son pion e2."] [%eval -0.38] }
  4... Be7 { [%txt "On pare en développant une pièce."] [%eval -0.44] }
  5. Nc3 { [%txt "Développement."] [%eval -0.50] }
  5... Nf6 { [%txt "À RETENIR.

PRO TIP : on va roquer, puis la tour viendra en e8 face à la dame. Les Blancs ont gagné un échec et perdu plusieurs temps."] [%eval -0.55] })
(2. f4 { [%txt "Un gambit sans fondement."] [%hint "les Blancs affaiblissent leur roi et laissent un pion en prise."] [%hint "la diagonale e1-h4 et le pion f4."] [%hint "2...exf4 : on prend."] [%hintcsl Rf4,Re1] [%eval -1.12] }
  2... exf4 { [%txt "On prend."] [%eval -1.01] }
  3. Nf3 { [%txt "Les Blancs empêchent ...Qh4+."] [%eval -0.92] }
  3... Be7 { [%txt "Le fou remet l'échec en h4 à l'ordre du jour."] [%eval -1.19] [%cal Ge7h4] }
  4. d3 { [%txt "Ils attaquent f4."] [%eval -1.04] }
  4... Bh4+ { [%txt "L'échec est désagréable."] [%eval -1.11] [%cal Gh4e1] }
  5. Nxh4 { [%txt "Ils prennent le fou."] [%eval -1.19] }
  5... Qxh4+ { [%txt "La dame reprend avec échec."] [%eval -1.25] }
  6. Kd2 { [%txt "Le roi sort (sur g3, on prenait encore un pion). À RETENIR.

PRO TIP : le roi blanc est en d2, et on a un pion de plus. Un gambit qui affaiblit son propre roi se punit en l'acceptant."] [%eval -1.19] [%csl Rd2] })
(2. e4 { [%txt "Le mur avant les cavaliers."] [%eval -0.51] }
  2... Bc5 { [%txt "Le fou prend la diagonale de d4 et f2."] [%eval -0.44] [%cal Gc5d4,Gc5f2] }
  3. Nf3 { [%txt "Les Blancs attaquent e5."] [%eval -0.39] }
  3... d6 { [%txt "On défend sans bloquer le cavalier."] [%eval -0.39] }
  4. Nc3 { [%txt "Développement."] [%eval -0.52] }
  4... Nc6 { [%txt "À RETENIR.

PRO TIP : d4 est un trou, comme au chapitre 7, et notre fou y est déjà pointé. On est mieux sans rien avoir risqué."] [%eval -0.61] [%csl Rd4] [%cal Gc6d4] })
2... Nf6 { [%txt "Développement : ...d5 arrive."] [%eval -0.04] [%cal Gf6d5] }
3. Nc3 { [%txt "Les Blancs surveillent d5."] [%eval 0.08] }
3... d5 { [%txt "On pousse quand même."] [%eval 0.30] [%csl Gd5] }
4. cxd5 { [%txt "Échange."] [%eval 0.26] }
4... Nxd5 { [%txt "Le cavalier est centralisé."] [%eval 0.30] }
5. Nf3 { [%txt "Contre e5."] [%eval 0.30] }
(5. Bc4 { [%txt "Le fou attaque le cavalier. Il y a mieux à faire que reculer."] [%eval -0.05] }
  5... Nxc3 { [%txt "On échange."] [%eval 0.03] }
  6. dxc3 { [%txt "Le pion d ouvre la colonne. Il fallait reprendre avec le pion b."] [%hint "les Blancs ouvrent une colonne face à leur roi, encore au centre."] [%hint "la colonne d. Les deux dames se font face."] [%hint "6...Qxd1+ : on échange, et le roi perd le roque."] [%hintcsl Rd1,Gd8] [%eval -0.61] }
  6... Qxd1+ { [%txt "On échange les dames."] [%eval -0.65] }
  7. Kxd1 { [%txt "Le roi perd le roque."] [%eval -0.67] }
  7... e4 { [%txt "À RETENIR.

PRO TIP : le pion e4 gêne le cavalier g1, et le fou c1 est enfermé. Une finale peut déjà être agréable au septième coup."] [%eval -0.71] [%csl Ge4] })
5... Nc6 { [%txt "On défend e5."] [%eval 0.28] }
6. Bb5 { [%txt "Le fou cloue le cavalier et attaque e5 indirectement."] [%eval 0.32] [%cal Gb5c6] }
6... Nxc3 { [%txt "On échange : le cavalier d5 n'a plus à être défendu."] [%eval 0.34] }
7. bxc3 { [%txt "Les Blancs reprennent vers le centre."] [%eval 0.31] }
(7. dxc3 { [%txt "Reprendre avec l'autre pion perd le roque."] [%hint "la colonne d s'ouvre, et le roi blanc est toujours au centre."] [%hint "la case d1."] [%hint "7...Qxd1+ : on force le roi à reprendre."] [%hintcsl Rd1,Re1] [%eval -0.51] }
  7... Qxd1+ { [%txt "Échange avec échec."] [%eval -0.52] }
  8. Kxd1 { [%txt "Le roi reprend."] [%eval -0.46] }
  8... e4 { [%txt "À RETENIR.

PRO TIP : le pion chasse le cavalier f3, et le roi blanc est resté au centre. Si le cavalier va en d4, ...Bd7 défend c6."] [%eval -0.49] [%cal Ge4f3] })
7... Bd6 { [%txt "Le fou défend e5."] [%eval 0.32] [%cal Gd6e5] }
8. d4 { [%txt "Les Blancs attaquent le centre."] [%eval 0.31] }
8... Bd7 { [%txt "On se libère du clouage."] [%eval 0.32] [%cal Gd7b5] }
9. O-O { [%txt "Roque."] [%eval 0.31] }
9... O-O { [%txt "À RETENIR.

PRO TIP : la feuille de route. La position est égale.
1. e5 est défendu par deux pièces : ne te presse pas d'échanger.
2. ...Re8 prépare ...e4 si les Blancs laissent faire.
3. Si les Blancs échangent en c6, on a la paire de fous.

Et si tu as un doute contre l'Anglaise, reviens aux deux questions du chapitre 1 : est-ce que ...d5 marche ? Est-ce que ...e4 chasse un cavalier ?"] [%eval 0.30] [%csl Ge5] [%cal Gf8e8] } *`,
    ),
  ],
};
