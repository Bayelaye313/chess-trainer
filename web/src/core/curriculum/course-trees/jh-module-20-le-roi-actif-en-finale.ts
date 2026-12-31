import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur le roi actif : quand il cesse d'être une cible et devient une pièce.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const ROI_ACTIF: CourseTree = {
  chapters: [
    chapter(
      "Un roi, deux missions",
      "7K/8/k1P5/7p/8/8/8/8 w - - 0 1",
      `{ Une étude de Réti, 1921. Le pion noir court vers h1. Le roi blanc est bien trop loin, et son propre pion va tomber. Pourtant, c'est nulle. Trait aux Blancs. [%csl Gh8,Rh5,Ra6] }
      1. Kg7 { Le roi part en diagonale. Il court après le pion noir, et il se rapproche aussi du sien. [%cal Gg7f6,Gf6e5] }
      ( 1. c7 { Pousser tout de suite ne suffit pas : } 1... Kb7 { le roi noir arrête le pion, et le pion h passera. } )
      1... h4 { Le pion continue. }
      2. Kf6 { Même diagonale. Il est encore trop loin des deux... mais moins. }
      2... Kb6 { Le roi noir va prendre c6. Il a dû perdre un coup. }
      3. Ke5 { La clé : deux menaces à la fois. Aller en f4 pour arrêter le pion, ou en d6 pour aider le sien. [%cal Ge5f4,Ge5d6] }
      3... h3 { Les Noirs courent. }
      ( 3... Kxc6 { S'ils prennent, } 4. Kf4 { le roi rattrape le pion h, et c'est nulle. } )
      4. Kd6 { Alors le roi soutient son pion. [%cal Gc6c8] }
      4... h2 { Encore un pas. }
      5. c7 { Les Blancs aussi. }
      5... h1=Q { Une dame. }
      6. c8=Q { Et l'autre. Nulle. Un roi qui marche en diagonale peut faire deux choses à la fois. }`,
    ),
    chapter(
      "Sans dames, le roi sort",
      "rr4k1/6pp/b3p3/2RpNp2/pp1P4/4P3/PP3PPP/2R3K1 w - - 4 22",
      `{ Alekhine – Yates, Londres 1922. Les dames ont disparu. Les Blancs dominent la colonne c. Quelle pièce ne travaille pas encore ? Trait aux Blancs. [%csl Rg1] }
      22. f3 { Une porte pour le roi. [%cal Gg1f2] }
      22... b3 { Les Noirs ferment l'aile dame. }
      23. a3 { Plus rien ne bougera de ce côté. }
      23... h6 { Les Noirs se donnent de l'air. }
      24. Kf2 { Le voyage commence. [%cal Gf2g3,Gg3f4] }
      24... Kh7 { Le roi noir ne trouve pas de route. }
      25. h4 { Un pion pour enlever g5 aux Noirs. [%csl Gg5] }
      25... Rf8 { Attente. }
      26. Kg3 { Le roi avance. }
      26... Rfb8 { Attente. }
      27. Rc7 { La septième rangée. [%csl Gc7] }
      27... Bb5 { Le fou bouche la colonne b. }
      28. R1c5 { Attaque du fou. }
      28... Ba6 { Il recule. }
      29. R5c6 { Deux tours chez l'adversaire. Elles visent a6 et e6. [%cal Gc6a6,Gc6e6] }
      29... Re8 { Défense. }
      30. Kf4 { Le roi est au centre de l'action. Compare-le avec le roi noir. [%csl Gf4,Rh7] }
      30... Kg8 { Il attend. }
      31. h5 { g6 est fermé aux Noirs. [%csl Gg6] }
      31... Bf1 { Attaque de g2. }
      32. g3 { Défendu. }
      32... Ba6 { Retour. }
      33. Rf7 { Attaque de g7. [%cal Gf7g7] }
      33... Kh7 { Défense. La tour en f8 était meilleure. }
      34. Rcc7 { Les deux tours sur la septième. [%csl Gc7,Gf7] }
      34... Rg8 { Défense de g7. }
      35. Nd7 { Le cavalier rejoint le roi noir. [%cal Gd7f6] }
      35... Kh8 { Attente. }
      36. Nf6 { Il attaque la tour. Si le pion g le prend, la tour f7 donne mat en h7. [%cal Gf7h7] }
      36... Rgf8 { Une erreur de plus, mais tout perdait. }
      37. Rxg7 { Alekhine a vu la fin. [%cal Gg7h7] }
      37... Rxf6 { Les Noirs prennent le cavalier. }
      38. Ke5 { Et le roi porte le dernier coup ! Il attaque la tour f6, qui ne peut pas partir. Les Noirs abandonnent. [%csl Ge5] [%cal Ge5f6] }
      38... Ra7 { Si la tour a8 propose un échange, }
      39. Rh7+ { les Blancs donnent échec, }
      39... Kg8 { le roi noir s'écarte, }
      40. Rxa7 { et une tour tombe. Le roi blanc est parti de g1. Il a fini en e5, chez l'adversaire. }`,
    ),
    chapter(
      "Le roi qui mange les pions",
      "3r4/pp2kppp/3np3/8/1PB5/P3PP2/5P1P/R3K3 w - - 1 21",
      `{ Cohn – Rubinstein, Saint-Pétersbourg 1909. Tout paraît égal. Les pions blancs h2, f2 et f3 sont pourtant faibles. Regarde où ira le roi noir. Trait aux Blancs. [%csl Rf2,Rf3,Rh2] }
      21. Be2 { Un coup prudent. }
      21... Rc8 { La colonne ouverte. }
      22. Kd2 { Le roi garde c1 et c3. }
      22... Nc4+ { Échec, et a3 est attaqué. }
      23. Bxc4 { Échange. }
      23... Rxc4 { Repris. }
      24. Rc1 { La faute ! Les Blancs proposent l'échange des tours sans calculer la finale de pions. [%csl Rc1] }
      24... Rxc1 { Accepté tout de suite. }
      25. Kxc1 { Il ne reste que des rois et des pions. Maintenant, cours ! }
      25... Kf6 { En route vers h3. [%cal Gf6g5,Gg5h4,Gh4h3] }
      26. Kd2 { Le roi blanc aussi. Avancer le pion f retardait mieux. }
      26... Kg5 { Deux. }
      27. Ke2 { Il se dépêche. }
      27... Kh4 { Trois. }
      28. Kf1 { Juste à temps pour h2... }
      28... Kh3 { ... mais il devra y rester. [%csl Gh3,Rg1] }
      29. Kg1 { Le roi blanc est enfermé à la garde de h2. }
      29... e5 { Les Noirs avancent maintenant leurs pions, un par un. }
      30. Kh1 { Les Blancs ne peuvent qu'attendre. }
      30... b5 { L'aile dame est fermée : les Blancs n'ont plus de coup là-bas. [%csl Gb5] }
      31. Kg1 { Attente. }
      31... f5 { Un pion de plus vers la percée. }
      32. Kh1 { Attente. }
      32... g5 { Ils arrivent ensemble. }
      33. Kg1 { Attente. }
      33... h5 { Tous. }
      34. Kh1 { Attente. }
      34... g4 { Le choc. [%cal Gg4f3] }
      35. e4 { Une tentative. }
      35... fxe4 { Pris. }
      36. fxe4 { Repris. }
      36... h4 { Le pion h soutient g3. [%cal Gg4g3] }
      37. Kg1 { Attente. }
      37... g3 { La percée. [%csl Gg3] }
      38. hxg3 { Forcé, ou presque. }
      38... hxg3 { Les Blancs abandonnent. }
      39. Kf1 { S'ils continuent, }
      39... g2+ { le pion avance avec échec, }
      40. Ke2 { le roi s'écarte, }
      40... g1=Q { et c'est une dame. Le roi noir a gagné la partie en quatre coups : f6, g5, h4, h3. }`,
    ),
    chapter(
      "Un roi attaquant en finale",
      "r3k2r/pp3pp1/2b1p3/3pP2n/3P3P/3B1N2/PP1K1P2/2R3R1 w kq - 0 21",
      `{ Kramnik – Leko, championnat du monde 2004, 14e partie. Kramnik doit gagner cette dernière partie pour garder son titre. Les dames sont parties, mais il reste des tours et des pièces. Trait aux Blancs. [%csl Gd2] }
      21. b4 { De l'espace à gauche. }
      21... a6 { Un frein. }
      22. a4 { Ils continuent. }
      22... Kd8 { Le roi noir reste au centre, sans but. }
      23. Ng5 { Attaque de f7. [%cal Gg5f7] }
      23... Be8 { Défense passive. }
      24. b5 { Les lignes vont s'ouvrir. }
      24... Nf4 { Attaque du fou. }
      25. b6 { Le pion prend la case c7 au roi noir. Retiens-la. [%csl Gb6,Rc7] }
      25... Nxd3 { Échange. }
      26. Kxd3 { Repris. Le roi est déjà au centre. [%csl Gd3] }
      26... Rc8 { Les Noirs disputent la colonne. }
      27. Rxc8+ { Échange. }
      27... Kxc8 { Repris. }
      28. Rc1+ { Échec. }
      28... Bc6 { Le fou bouche. }
      29. Nxf7 { Un pion. }
      29... Rxh4 { Les Noirs en prennent un aussi. }
      30. Nd6+ { Le cavalier est énorme ici. [%csl Gd6] }
      30... Kd8 { Le roi recule. }
      31. Rg1 { Attaque de g7. [%cal Gg1g7] }
      31... Rh3+ { Échec. }
      32. Ke2 { Il s'écarte. }
      32... Ra3 { Attaque de a4. }
      33. Rxg7 { Le pion tombe. La tour est sur la septième rangée. [%csl Gg7] }
      33... Rxa4 { Les Noirs prennent. Il y a quatre pions partout. Mais regarde le roi noir. [%csl Rd8] }
      34. f4 { Et maintenant, le plan : amener le roi. [%cal Ge2f3,Gf3g4,Gg4g5,Gg5f6] }
      34... Ra2+ { Échec. }
      35. Kf3 { En avant. }
      35... Ra3+ { Encore un. }
      36. Kg4 { Il avance grâce aux échecs. [%csl Gg4] }
      36... Rd3 { Attaque de d4. La tour en a2 tenait mieux. }
      37. f5 { Kramnik donne ses pions pour gagner du temps. }
      37... Rxd4+ { Pris. }
      38. Kg5 { Plus près. [%csl Gg5] }
      38... exf5 { Pris. }
      39. Kf6 { Il est arrivé. Le roi et le cavalier enlèvent toutes les cases du roi noir. [%csl Gf6,Gd6,Gb6] }
      39... Rg4 { Les Noirs veulent échanger les tours. }
      40. Rc7 { Refus. L'ordinateur préfère la tour en h7, mais la menace est réelle ici aussi. [%cal Gc7c8] }
      40... Rh4 { Une dernière erreur. L'échec en g6 prolongeait la partie. }
      41. Nf7+ { Les Noirs abandonnent. }
      41... Ke8 { Le roi n'a qu'une case, }
      42. Rc8+ { la tour donne échec, }
      42... Kd7 { il s'écarte, }
      43. Rd8# { et c'est mat, avec un roi blanc en f6. En finale, ton roi peut aussi mater. }`,
    ),
    chapter(
      "Même avec les dames ?",
      "r2Rr1k1/1bp2pbp/1pq1p1pB/p3P3/P1P4Q/5N1P/2P2PP1/3R2K1 w - - 8 26",
      `{ Short – Timman, Tilburg 1991. Une exception célèbre. Toutes les pièces lourdes sont là, et pourtant un roi va traverser l'échiquier. Pourquoi est-ce possible ? Parce que les Noirs ne peuvent plus rien attaquer. Trait aux Blancs. [%csl Gd8] }
      26. R8d7 { La tour s'installe sur la septième rangée. [%csl Gd7] }
      26... Rf8 { Trop passif : la dame en e4 aurait permis l'échange. }
      27. Bxg7 { Le défenseur des cases noires disparaît. }
      27... Kxg7 { Repris. }
      28. R1d4 { La tour garde c4 et peut passer à droite. [%cal Gd4f4] }
      28... Rae8 { Défense. }
      29. Qf6+ { La dame s'installe. [%csl Gf6] }
      29... Kg8 { Le roi noir est enfermé. }
      30. h4 { Une menace : h5. Le cavalier en h4 était plus rapide. }
      30... h5 { Bloqué. Mais les cases g5 et h6 n'ont plus de gardien. [%csl Gg5,Gh6] }
      31. Kh2 { Qui peut aller en h6 ? La dame est occupée, les tours aussi. Le roi, lui, est libre ! }
      31... Rc8 { Les Noirs attendent. }
      32. Kg3 { Il y va vraiment. [%cal Gg3f4,Gf4g5,Gg5h6] }
      32... Rce8 { Attente. Ils ne comprennent peut-être pas encore. }
      33. Kf4 { Un roi au milieu, avec les dames sur l'échiquier. [%csl Gf4] }
      33... Bc8 { Attaque de la tour, trop tard. }
      34. Kg5 { Et les Noirs abandonnent. [%cal Gg5h6] }
      34... Qxc4 { Quoi qu'ils prennent, }
      35. Kh6 { le roi arrive, }
      35... Qb4 { rien ne l'arrête, }
      36. Qg7# { et c'est mat. Avant une telle marche, vérifie une chose : l'adversaire a-t-il encore des échecs ? Ici, aucun. }`,
    ),
    chapter(
      "Quand tout est égal, le roi décide",
      "4b2r/4k3/2p1pR2/p1r3p1/4P2p/P7/1PB3PP/2K2R2 w - - 0 30",
      `{ Carlsen – Anand, championnat du monde 2013, 5e partie. Tours et fous, presque rien. L'ordinateur voit l'égalité. Mais il faut encore jouer. Trait aux Blancs. [%csl Gc1,Re7] }
      30. Kd2 { Le roi se rapproche. [%cal Gd2c3] }
      30... Rb5 { Attaque de b2. }
      31. b3 { Défendu. }
      31... Bh5 { Le fou cherche une diagonale. }
      32. Kc3 { Le roi blanc joue déjà. [%csl Gc3] }
      32... Rc5+ { Échec. }
      33. Kb2 { Il garde c2. }
      33... Rd8 { L'autre tour s'active. }
      34. R1f2 { Défense de la deuxième rangée. }
      34... Rd4 { Attaque de e4. }
      35. Rh6 { Attaque du fou. }
      35... Bd1 { Échange proposé. }
      36. Bb1 { Refusé. }
      36... Rb5 { Attaque de b3. }
      37. Kc3 { Le roi défend et attaque la tour. Deux travaux en un coup. [%cal Gc3b3,Gc3d4] }
      37... c5 { Défendue. }
      38. Rb2 { Tout tient. }
      38... e5 { Les Noirs soutiennent leur tour. }
      39. Rg6 { Attaque de g5. }
      39... a4 { Les Noirs cherchent des échanges. }
      40. Rxg5 { Un pion. }
      40... Rxb3+ { Pris. }
      41. Rxb3 { Repris. }
      41... Bxb3 { Repris. }
      42. Rxe5+ { Un autre pion. }
      42... Kd6 { Attaque de la tour. }
      43. Rh5 { Elle vise h4. }
      43... Rd1 { Attaque du fou. }
      44. e5+ { Un pion pour gagner une case. }
      44... Kd5 { Le roi avance aussi. }
      45. Bh7 { Le fou se place. }
      45... Rc1+ { La première imprécision : la tour en e1 tenait mieux. }
      46. Kb2 { Attaque de la tour et du fou. }
      46... Rg1 { Attaque de g2. }
      47. Bg8+ { Échec. }
      47... Kc6 { Il recule. }
      48. Rh6+ { Échec. }
      48... Kd7 { Il recule encore. }
      49. Bxb3 { Les fous s'échangent. }
      49... axb3 { Repris. }
      50. Kxb3 { Le roi blanc est libre, et le pion a peut avancer. [%csl Ga3,Gb3] }
      50... Rxg2 { Pris. }
      51. Rxh4 { Pris. L'égalité tient à un fil. }
      51... Ke6 { Le mauvais coup : la tour devait se placer derrière les pions, en e2. }
      52. a4 { Le pion part. [%cal Ga4a8] }
      52... Kxe5 { Les Noirs prennent, mais ils ont perdu du temps. }
      53. a5 { Il court. }
      53... Kd6 { Le roi noir revient. }
      54. Rh7 { Il est coupé de la septième rangée. [%csl Gh7] }
      54... Kd5 { Il soutient son pion. }
      55. a6 { Encore. }
      55... c4+ { Une tentative. }
      56. Kc3 { Le roi bloque le pion et reste près de tout. [%csl Gc3] }
      56... Ra2 { La tour passe derrière le pion. }
      57. a7 { À un pas. [%csl Ga7] }
      57... Kc5 { Attente. }
      58. h4 { Le deuxième pion passé. Les Noirs abandonnent. [%cal Gh4h8] }
      58... Kc6 { Si le roi revient, }
      59. h5 { le pion h avance, }
      59... Ra3+ { les échecs s'épuisent, }
      60. Kxc4 { et le roi prend le dernier pion. Dans une position égale, le roi le mieux placé fait souvent la différence. }`,
    ),
    chapter(
      "À retenir",
      "6k1/5p2/R5p1/p3b2p/2r5/2B3P1/PP2K2P/8 w - - 0 35",
      `{ Avant de sortir ton roi, vérifie deux choses : les dames sont-elles parties ? L'adversaire a-t-il encore des échecs dangereux ?

      Si la voie est libre, le roi va au centre, puis vers les pions. Et avant d'échanger les dernières pièces, compare les deux rois.

      Dernier test. Fischer – Larsen, demi-finale des Candidats 1971, 5e partie. Les Blancs ont un pion a passé. Quel coup gagne du temps pour le roi ? Trait aux Blancs. [%csl Ge2,Rc4] }
      35. Kd3 { Oui : le roi avance en attaquant la tour. [%csl Gd3] [%cal Gd3c4] }
      35... Rc5 { Elle attaque le fou. }
      36. Rxa5 { Fischer échange tout. Il a déjà vu la finale. }
      36... Rxa5 { Accepté. }
      37. Bxa5 { Le pion a est passé. }
      37... Bxb2 { Les Noirs prennent un pion. }
      38. a4 { Il part. [%cal Ga4a8] }
      38... Kf8 { Le roi noir doit venir de loin. }
      39. Bc3 { Encore un échange ! Sans fous, plus rien n'arrête le pion, sauf le roi noir. [%csl Gc3] }
      39... Bxc3 { Accepté. }
      40. Kxc3 { Finale de pions. Le roi noir est attiré à gauche, le roi blanc ira à droite. [%csl Ga4] }
      40... Ke7 { Il court. }
      41. Kd4 { Le centre d'abord. [%csl Gd4] }
      41... Kd6 { Face à face. }
      42. a5 { Le pion fait son travail d'appât. [%cal Ga5a8] }
      42... f6 { Les Noirs attendent. }
      43. a6 { Il avance. }
      43... Kc6 { Le roi noir doit partir. }
      44. a7 { Et encore. }
      44... Kb7 { Il va le prendre... }
      45. Kd5 { ... et pendant ce temps, les pions noirs sont seuls. [%cal Gd5e6,Ge6f6] }
      45... h4 { Une dernière tentative. }
      46. Ke6 { Les Noirs abandonnent. }
      46... Ka6 { Pendant que le roi noir reste à gauche, }
      47. a8=Q+ { le pion attire encore le roi, }
      47... Kb5 { loin de l'aile roi, }
      48. gxh4 { et les Blancs gagnent comme ils veulent. Un pion passé loin du reste, un roi au centre : c'est la recette de beaucoup de finales. }`,
    ),
  ],
};
