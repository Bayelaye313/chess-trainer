import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur le duel entre le cavalier et le fou.
 * Sources des coups : Foltys – Gomonbek (étude Lichess w2JcfP5K), les autres
 * parties dans PGN Mentor et des études Lichess ; finales vérifiées dans la base
 * de finales de Lichess, suites à l'ordinateur ; textes écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const CAVALIER_CONTRE_FOU: CourseTree = {
  chapters: [
    chapter(
      "Le cavalier contre le mauvais fou",
      "1r3r1k/pp1b1n2/3Npq1p/1PPp1p2/5P2/5N1P/P2Q2P1/3RR1K1 w - - 0 27",
      `{ Un fou et un cavalier valent à peu près la même chose. C'est la position qui décide. Avant d'échanger l'un contre l'autre, pose-toi trois questions. La position est-elle ouverte ou bloquée ? Le cavalier a-t-il une case d'où aucun pion ne peut le chasser ? Les pions gênent-ils le fou ?

      Foltys – Gomonbek. Regarde le fou d7 : ses propres pions d5, e6 et f5 sont sur des cases blanches, comme lui. C'est un mauvais fou. Trait aux Blancs. [%csl Rd7,Rd5,Re6,Rf5] }
      27. Nxf7+ { Le cavalier f7 était le seul à surveiller e5. Les Blancs l'éliminent. [%csl Ge5] }
      27... Qxf7 { La dame reprend. }
      28. Ne5 { L'autre cavalier s'installe. Aucun pion noir ne pourra jamais l'attaquer. Et il vise la dame et le fou. [%csl Ge5] [%cal Ge5f7,Ge5d7] }
      28... Qg7 { La dame s'écarte. Elle attaque e5 et g2. }
      29. Qd4 { La dame blanche soutient le cavalier. }
      29... Kh7 { Le roi quitte la grande diagonale. [%cal Gd4h8] }
      30. c6 { Le cavalier domine. Il faut maintenant ouvrir le jeu là où les Blancs sont plus forts : l'aile dame. [%cal Gc6b7,Gc6d7] }
      30... Rg8 { Les Noirs cherchent du jeu contre g2. }
      31. Rd2 { La tour protège g2. }
      31... bxc6 { Les Noirs prennent. }
      32. Qxa7 { La dame entre et attaque la tour et le fou. [%cal Ga7b8,Ga7d7] }
      32... Rbd8 { La tour se sauve en protégeant le fou. }
      33. bxc6 { Le pion reprend. Il est passé, et il chasse le fou. [%csl Gc6] }
      33... Bc8 { Le fou retourne à la maison, derrière ses pions. [%csl Rc8] }
      34. Qxg7+ { Les Blancs échangent les dames. Moins il reste de pièces, plus le mauvais fou se remarque. }
      34... Kxg7 { Le roi reprend. L'ordinateur préférait la tour. }
      35. Rb1 { La tour prend la colonne ouverte. [%cal Gb1b8] }
      35... Ba6 { Le fou sort enfin, }
      36. Rb6 { et il est attaqué tout de suite. [%cal Gb6a6] }
      36... Ra8 { La tour le protège. }
      37. Rdb2 { La deuxième tour arrive. [%cal Gb2b8] }
      37... Kf6 { Le roi attaque le cavalier, mais c'est la faute décisive. }
      ( 37... h5 { Un coup d'attente tenait plus longtemps, } 38. a4 { même si les Blancs gardent un grand avantage. } )
      38. Rxa6 { Une tour contre le fou ! Le fou surveillait b7 et c8. [%csl Rb7,Rc8] [%cal Ga6c8] }
      38... Rxa6 { La tour noire reprend. Elle attaque c6. }
      39. Rb7 { Mais le pion n'a plus besoin de défenseur : il va courir. [%cal Gc6c8] }
      39... Rg7 { Les Noirs s'opposent à la tour. }
      40. c7 { À une case de la promotion. [%csl Gc8] }
      40... Ra8 { La tour surveille c8. }
      41. Rb8 { La tour attaque sa rivale. [%cal Gb8a8] }
      41... Rg8 { L'autre tour vient aider. }
      42. Rxa8 { Les Noirs abandonnent. Voici pourquoi. }
      42... Rxa8 { S'ils reprennent, }
      43. Nd7+ { le cavalier donne échec et vise b8. [%cal Gd7b8,Gd7f6] }
      43... Kf7 { Le roi bouge, }
      44. Nb6 { et le cavalier attaque la tour tout en gardant c8. [%cal Gb6a8,Gb6c8] }
      44... Rg8 { La tour revient sur la rangée, }
      45. c8=Q { le pion fait dame, }
      45... Rxc8 { les Noirs doivent donner leur tour, }
      46. Nxc8 { et les Blancs restent avec un cavalier de plus. Un cavalier installé, puis une ouverture sur l'autre aile : c'est le plan complet. }`,
    ),
    chapter(
      "Dame et cavalier travaillent ensemble",
      "2b3k1/1p3pp1/p4q1p/3p2n1/3N4/3QP1P1/PP3PBP/6K1 w - - 0 23",
      `{ Capablanca – Reilly, Margate 1935. Il reste les dames et quelques pièces légères. Regarde les pions blancs : presque tous sont sur des cases noires. Le fou noir, lui, ne voit que les cases blanches. Trait aux Blancs. [%csl Gb2,Gf2,Ge3,Gg3,Gd4,Rc8] }
      23. h4 { Le pion chasse le cavalier. [%cal Gh4g5] }
      23... Nh3+ { Les Noirs choisissent d'échanger. }
      24. Bxh3 { Capablanca donne son fou contre le cavalier. }
      24... Bxh3 { Il reste un cavalier contre un fou. Mais que peut attaquer ce fou ? [%csl Rh3] }
      25. Qb3 { La dame attaque deux pions à la fois. [%cal Gb3b7,Gb3d5] }
      25... Qg6 { Les Noirs laissent d5 et cherchent des échecs. }
      26. Qxd5 { Un pion de gagné. [%csl Gd5] }
      26... Qb1+ { Échec, avec attaque sur b2. }
      27. Kh2 { Le roi attaque le fou en passant. }
      27... Bg4 { Le fou se sauve. }
      28. Qxb7 { Un deuxième pion. }
      28... Qf1 { La dame attaque f2. [%cal Gf1f2] }
      29. Qg2 { La dame défend f2 et propose l'échange. L'attaque s'arrête là. [%csl Gg2] }
      29... Qb1 { La dame noire repart. }
      30. Qa8+ { Échec, et a6 est attaqué aussi. [%cal Ga8a6] }
      30... Kh7 { Le roi sort. }
      31. Kg2 { Le roi se met à l'abri. Prendre a6 était encore plus fort. [%csl Gg2] }
      31... f5 { Ce pion ouvre la 7e rangée et affaiblit e6. [%csl Re6] }
      32. Qb7 { La dame prend la rangée. Elle vise g7. [%cal Gb7g7] }
      32... Qd3 { La dame attaque le cavalier, }
      33. Ne6 { et il saute là où il voulait aller. Menace : dame en g7, mat. [%csl Ge6] [%cal Gb7g7,Ge6g7] }
      33... Qe4+ { La dame évite le mat et propose l'échange. }
      34. Qxe4 { Capablanca accepte. }
      34... fxe4 { Le fou garde maintenant un pion e4 à défendre. }
      35. Nc5 { Fourchette sur a6 et e4. Les Noirs abandonnent. [%cal Gc5a6,Gc5e4] }
      35... Bf3+ { Le fou peut sauver un pion, }
      36. Kf1 { le roi s'écarte, }
      36... a5 { l'autre avance, }
      37. Nb7 { mais le cavalier le suit. [%cal Gb7a5] }
      37... Bg4 { Le fou ne peut pas défendre une case noire, }
      38. Nxa5 { et le pion tombe. Trois pions de plus. Le cavalier va sur les deux couleurs, le fou sur une seule : autour de la dame, cela compte beaucoup. }`,
    ),
    chapter(
      "Le cavalier que le fou ne peut pas toucher",
      "4r3/4rpk1/6p1/1p2p3/5n1p/2P2P2/1PBR2PP/2K1R3 w - - 2 30",
      `{ Thomas – Nimzowitsch, Francfort 1930. Les pions sont à égalité, et l'ordinateur juge la position équilibrée. Mais regarde le cavalier f4 : il est sur une case noire, et le fou blanc ne pourra jamais le chasser. Trait aux Blancs. [%csl Gf4,Rc2] }
      30. g3 { Les Blancs l'attaquent avec un pion. }
      30... hxg3 { Les Noirs prennent d'abord. }
      31. hxg3 { Repris. La colonne h est ouverte, retiens-le. [%cal Rh8h1] }
      31... Nh5 { Le cavalier recule et attaque g3. [%cal Gh5g3] }
      32. g4 { Le pion avance, }
      32... Nf4 { et le cavalier revient. Cette fois, aucun pion ne peut plus le déranger. [%csl Gf4] }
      33. Rd6 { La tour cherche de l'activité. }
      33... Ra7 { Les Noirs prennent la colonne a. [%cal Ga7a1] }
      34. Be4 { Le fou se place au centre. Il est beau, mais il ne menace rien de sérieux. }
      34... b4 { Nimzowitsch attaque la chaîne de pions. [%cal Gb4c3] }
      35. c4 { Les Blancs évitent l'échange. Le pion c4 devra être défendu. }
      35... Rc8 { Il est attaqué. [%cal Gc8c4] }
      36. b3 { Le pion le protège. Mais la 2e rangée s'ouvre. [%csl Ra2] }
      36... Rh8 { La tour change d'aile. [%cal Gh8h1] }
      37. Bb1 { Le fou défend a2 et se retrouve passif. }
      37... Rh3 { La tour attaque f3. [%cal Gh3f3] }
      38. Re3 { La tour le protège et vise e5. }
      38... e4 { Un pion pour ouvrir le chemin des tours. [%cal Ge4f3] }
      39. Bxe4 { Le fou prend et quitte la défense de a2. Reprendre avec la tour résistait mieux. [%csl Ra2] }
      39... Ra2 { La tour entre sur la 2e rangée. [%cal Ga2h2] }
      40. Bc2 { Il fallait ramener la tour en d1. }
      40... Rh2 { Les deux tours et le cavalier entourent le roi. [%cal Gh2c2,Ga2c2] }
      41. Rd2 { Les Blancs proposent un échange, }
      41... Ra1+ { mais il y a d'abord un échec. Les Blancs abandonnent. [%cal Ga1c1] }
      42. Bb1 { Si le fou s'interpose, }
      ( 42. Kb2 { Si le roi attaque la tour, } 42... Rxd2 { les Noirs prennent, } 43. Kxa1 { les Blancs aussi, } 43... Rxc2 { et le fou tombe. } )
      42... Rxd2 { les Noirs échangent une paire de tours, }
      43. Kxd2 { le roi reprend, }
      43... Rxb1 { et le fou est perdu. Le cavalier n'a presque pas bougé : depuis f4, il a gardé les cases d3, e2 et g2 pendant que les tours entraient. }`,
    ),
    chapter(
      "Échanger un beau cavalier pour garder le fou",
      "r4k2/r2b1ppp/p4n2/2NpR3/1P6/3B1P2/P5PP/R5K1 w - - 0 22",
      `{ Fischer – Petrosian, Buenos Aires 1971, 7e partie. Le cavalier c5 est magnifique, le fou d7 est passif. Pourtant, Fischer va les échanger ! Regarde ce qui restera : un fou contre un cavalier, dans une position ouverte, avec des pions sur les deux ailes. Trait aux Blancs. [%csl Gc5,Rd7] }
      22. Nxd7+ { Le coup célèbre. L'ordinateur aime aussi garder la tension, mais l'idée est très claire. }
      22... Rxd7 { La tour reprend. Le fou d3 n'a plus de rival. [%csl Gd3] }
      23. Rc1 { Le cavalier a libéré la colonne c : la tour la prend. [%cal Gc1c8] }
      23... Rd6 { Les Noirs gardent la 6e rangée. }
      24. Rc7 { La tour entre et attaque f7. [%cal Gc7f7] }
      24... Nd7 { Le cavalier coupe la rangée et attaque l'autre tour. }
      25. Re2 { Elle recule tranquillement. }
      25... g6 { Les Noirs mettent leurs pions à l'abri. }
      26. Kf2 { Le roi vient au centre. En finale, il joue aussi. }
      26... h5 { Les Noirs prennent de l'espace. }
      27. f4 { Le pion enlève e5 au cavalier. [%csl Re5] }
      27... h4 { Encore un pas. }
      28. Kf3 { Le roi continue. }
      28... f5 { Encore un pion sur case blanche, la couleur du fou. [%csl Rf5,Rg6,Rd5,Ra6] }
      29. Ke3 { Le roi vise d4. [%cal Ge3d4] }
      29... d4+ { Petrosian lui interdit la case, }
      30. Kd2 { mais le fou gagne la diagonale c4-g8. [%cal Gc4g8] }
      30... Nb6 { L'erreur. Le cavalier quitte d7, et la 7e rangée s'ouvre. Pousser le pion a tenait mieux. [%csl Rd7] }
      31. Ree7 { Deux tours sur la 7e rangée. [%cal Gc7h7] }
      31... Nd5 { Le cavalier attaque les deux tours, }
      32. Rf7+ { l'une part avec échec, }
      32... Ke8 { le roi recule, }
      33. Rb7 { et l'autre se met à l'abri. [%cal Gb7b8] }
      33... Nxf4 { Le cavalier prend un pion et attaque le fou. C'est une faute. }
      ( 33... Rb8 { Il fallait échanger une tour, } 34. Ra7 { même si les Blancs restent mieux. } )
      34. Bc4 { Le fou s'installe hors de portée, et Petrosian abandonne. La menace est la tour en g7, puis g8 mat. [%cal Gf7g7,Gg7g8,Gc4g8] }
      34... Ne6 { Si le cavalier revient couvrir g7, }
      35. Rfe7+ { un échec, }
      35... Kd8 { le roi s'écarte, }
      36. Rxe6 { et le cavalier tombe. [%csl Ge6] }
      36... Rxe6 { Si la tour reprend, }
      37. Bxe6 { le fou aussi. Une pièce de plus. Fischer n'a pas gardé sa plus belle pièce du moment : il a gardé celle qui serait la meilleure dix coups plus tard. }`,
    ),
    chapter(
      "Le fou enferme le cavalier",
      "2k5/pp3p1p/4pp2/4b3/4P3/P7/1P2NPPP/6K1 w - - 0 20",
      `{ Chekhover – Lasker, Moscou 1935. Une finale pure : un fou, un cavalier, six pions chacun. Les pions noirs f6 et f7 sont doublés. Et pourtant ce sont les Noirs qui jouent pour gagner, car leur fou voit tout l'échiquier. Trait aux Blancs. [%csl Ge5,Re2] [%cal Ge5b2,Ge5h2] }
      20. b3 { Le pion fuit le fou, mais il affaiblit les cases noires, justement celles du fou. [%csl Ra3,Rb2] }
      20... Kc7 { Le roi se met en route. }
      21. Kf1 { Le roi blanc aussi. }
      21... b5 { Lasker gagne de l'espace. }
      22. Ke1 { Le roi approche. }
      22... Bb2 { Le fou attaque a3. [%cal Gb2a3] }
      23. a4 { Le pion s'échappe, }
      23... bxa4 { les Noirs échangent, }
      24. bxa4 { et le pion a4 reste isolé. [%csl Ra4] }
      24... Kc6 { Le roi noir va le chercher. [%cal Gc6b6,Gc6c5] }
      25. Kd2 { Le roi blanc arrive. }
      25... Kc5 { Un pas de plus. Et regarde le fou b2 : il surveille c1, c3 et d4. Le cavalier n'a presque plus de cases sûres. [%csl Rc1,Rc3,Rd4] }
      26. Nc3 { Le cavalier défend a4. }
      26... Kb4 { Le roi attaque les deux. [%cal Gb4c3,Gb4a4] }
      27. Nb5 { Le cavalier attaque a7, }
      27... a5 { et le pion avance. Le pousser d'une seule case, en a6, était plus précis : il attaquait le cavalier. }
      28. Nd6 { Le cavalier part à l'aventure. Il fallait rapprocher le roi en d3. }
      ( 28. Kd3 { Par exemple ainsi, } 28... Kxa4 { les Noirs gagnent le pion, } 29. Kc4 { mais le roi blanc tient bien mieux sa place. } )
      28... Kxa4 { Le pion tombe. Le pion a5 est passé. [%csl Ga5] }
      29. Kc2 { Le roi attaque le fou. }
      29... Be5 { Il revient au centre, attaque le cavalier et h2. [%cal Ge5d6,Ge5h2] }
      30. Nxf7 { Le cavalier se sert, }
      30... Bxh2 { le fou aussi. En un coup, il est passé d'une aile à l'autre. [%cal Ge5h2] }
      31. Nd8 { Le cavalier attaque e6, }
      31... e5 { qui avance sur une case protégée. }
      32. Nc6 { Il attaque a5 et e5, mais les deux sont défendus. }
      32... Bg1 { Le fou va chercher f2. [%cal Gg1f2] }
      33. f3 { Le pion se sauve. }
      33... Bc5 { Le fou se place au milieu. Il protège la route du pion a. [%csl Gc5] [%cal Gc5a3] }
      34. Nb8 { Le cavalier est loin de tout. [%csl Rb8] }
      34... Kb5 { Le roi lui enlève encore des cases. [%csl Ra6,Rc6] }
      35. g4 { Les Blancs essaient d'ouvrir l'autre aile. }
      35... Be7 { Le fou protège f6. }
      36. g5 { Un pion pour libérer f6. L'ordinateur voulait le roi en b3. }
      36... fxg5 { Les Noirs prennent. Quatre pions contre deux. }
      37. Nd7 { Le cavalier attaque e5. [%cal Gd7e5] }
      37... Bd6 { Le fou le défend. }
      38. Nf6 { Le cavalier attaque h7, }
      38... Kc4 { et Lasker l'ignore. Les Blancs abandonnent. [%cal Ga5a1] }
      39. Nxh7 { S'ils prennent h7, }
      39... Be7 { le fou enferme le cavalier : il garde f6, f8 et g5. [%csl Rh7] [%cal Ge7f6,Ge7f8] }
      40. Kb2 { Le roi blanc reste seul, }
      40... Kd3 { et le roi noir va se servir. [%cal Gd3e4,Gd3f3] }
      41. Kb3 { Il ne peut pas tout surveiller, }
      41... Ke3 { f3 est attaqué, }
      42. Kc4 { il est trop loin, }
      42... Kxf3 { et le pion tombe. Le roi blanc joue seul contre tous. Quand un fou enferme un cavalier, c'est comme avoir une pièce de plus. }`,
    ),
    chapter(
      "Deux ailes, deux pions passés",
      "8/p5k1/6p1/2p5/2n1B2P/8/P3K1P1/8 b - - 2 36",
      `{ Spassky – Fischer, Santa Monica 1966. Trois pions chacun, un fou contre un cavalier. Les pions sont répartis sur les deux ailes : c'est le terrain préféré du fou. Trait aux Noirs. [%csl Ge4,Rc4] }
      36... Ne5 { Le cavalier se centralise. Rapprocher le roi était plus précis. }
      37. Ke3 { Le roi monte. }
      37... Kf6 { Celui des Noirs aussi. }
      38. Kf4 { Il attaque le cavalier. [%cal Gf4e5] }
      38... Nf7 { Le cavalier recule. }
      39. Ke3 { Spassky revient. Il cherche le bon chemin. }
      39... g5 { Fischer veut échanger des pions. C'est logique : moins il en reste, plus la nulle est proche. }
      40. h5 { Les Blancs refusent ! Leur pion h5 est passé et loin du centre. [%csl Gh5] }
      40... Nh6 { Le cavalier doit le surveiller. Mettre le roi en e5 tenait mieux. }
      41. Kd3 { Le roi change d'aile. [%cal Gd3c4] }
      41... Ke5 { Le roi noir attaque le fou, }
      42. Ba8 { qui s'en va au bout de la diagonale. Il y travaille aussi bien qu'au centre. [%cal Ga8h1] }
      42... Kd6 { Le roi rentre défendre c5. }
      43. Kc4 { Le roi attaque c5. [%cal Gc4c5] }
      43... g4 { Les Noirs jouent là où ils peuvent. }
      44. a4 { Les Blancs aussi avancent. }
      44... Ng8 { Le cavalier surveille h6. Il ne peut presque plus rien faire d'autre. [%csl Rg8] }
      45. a5 { Le pion gagne de la place. [%csl Ga5] }
      45... Nh6 { Le cavalier va et vient. }
      46. Be4 { Le fou aussi, mais lui choisit ses cases. }
      46... g3 { Le pion est maintenant loin de tout secours. [%csl Rg3] }
      47. Kb5 { Le roi entre. [%cal Gb5a6] }
      47... Ng8 { Encore un aller-retour. }
      48. Bb1 { Le fou attend. Les Noirs doivent bouger quelque chose. [%csl Gb1] }
      48... Nh6 { Toujours pareil. }
      49. Ka6 { Le roi attaque a7. [%cal Ga6a7] }
      49... Kc6 { Le roi noir tente de l'enfermer. }
      50. Ba2 { Un dernier coup précis. Les Noirs abandonnent. [%cal Ga2g8] }
      50... Kd6 { Si le roi s'écarte, }
      ( 50... c4 { Si le pion avance, } 51. Bxc4 { le fou le prend. } )
      51. Kxa7 { le pion a7 tombe, }
      51... Kc6 { le roi noir revient, }
      52. Ka6 { le blanc soutient son pion, }
      52... Ng4 { le cavalier essaie autre chose, }
      53. Bb3 { le fou prépare un échec, }
      53... Nh6 { il doit rentrer pour h5, }
      54. Ba4+ { le roi est chassé, }
      54... Kc7 { il recule, }
      55. Kb5 { et c5 va tomber à son tour. Le cavalier gardait un pion à droite, et le roi noir était seul à gauche. Voilà pourquoi deux ailes favorisent le fou. }`,
    ),
    chapter(
      "Le mauvais coin",
      "8/5r2/R7/3knK2/6B1/7P/8/8 w - - 18 80",
      `{ Fischer – Taimanov, Vancouver 1971, 2e partie. Le fou n'est pas toujours vainqueur ! Le pion h ira en h8, une case noire. Or le fou blanc ne contrôle que les cases blanches. Si le roi noir atteint ce coin, c'est nulle, même sans son cavalier. Trait aux Blancs. [%csl Rh8,Gg4] }
      80. Rf6 { Fischer propose les tours. [%cal Gf6f7] }
      80... Rxf6+ { Taimanov accepte. La position reste nulle. }
      81. Kxf6 { Le roi reprend. Tout dépend maintenant du roi noir. [%csl Rd3,Rh8] }
      81... Ke4 { Il va du mauvais côté. C'est la faute qui perd. [%csl Re4] }
      ( 81... Kd6 { Il fallait rester du côté du coin et garder les échanges possibles, } 82. Bf5 { le fou attaqué se sauve, } 82... Nf3 { et le cavalier surveille h4. Le pion ne peut plus avancer sans être pris. La base de finales confirme la nulle. [%csl Rh4] [%cal Gf3h4] } )
      82. Bc8 { Le fou protège h3 de très loin. Le roi noir ne peut pas le chasser. [%cal Gc8h3] }
      82... Kf4 { Le roi vise g3 et le pion. }
      83. h4 { Il est déjà parti. [%cal Gh4h8] }
      83... Nf3 { Le cavalier l'attaque, }
      84. h5 { il passe. }
      84... Ng5 { Le cavalier cherche h7. [%csl Rh7] }
      85. Bf5 { Le fou contrôle la même case. [%cal Gf5h7] }
      85... Nf3 { Le cavalier fait un détour. }
      86. h6 { Le pion en profite. }
      86... Ng5 { Il revient devant. }
      87. Kg6 { Le roi l'attaque et garde h7. [%cal Gg6g5,Gg6h7] }
      87... Nf3 { Il doit partir. }
      88. h7 { Une case avant la dame. }
      88... Ne5+ { Un dernier échec, }
      89. Kf6 { et le roi attaque le cavalier. Taimanov abandonne. [%cal Gf6e5] }
      89... Ng6 { Pour garder h8, le cavalier doit se donner, }
      90. Bxg6 { le fou prend, }
      90... Kg4 { et le roi noir n'est plus là pour bloquer le coin, }
      91. h8=Q { le pion fait dame. Connais les finales nulles : elles te disent où ton roi doit être. }`,
    ),
    chapter(
      "À retenir",
      "8/6k1/8/n6p/4P2P/3K4/B7/8 w - - 0 1",
      `{ Le cavalier préfère les positions bloquées, une case protégée au centre et des pions d'un seul côté. Le fou préfère les positions ouvertes et des pions sur les deux ailes.

      Avant un échange, imagine les pions qui resteront. Mets les tiens sur la couleur opposée à celle de ton fou. Et contre un cavalier, cherche à lui prendre ses cases.

      Dernier test. Le cavalier noir est au bord. Un seul coup gagne, tous les autres laissent la nulle ou perdent. Trouve-le. Trait aux Blancs. [%csl Ra5] }
      1. Bd5 { Oui. Le fou se place à trois cases du cavalier et contrôle ses quatre sorties : b3, c4, c6 et b7. [%csl Ra5] [%cal Gd5b3,Gd5b7] }
      ( 1. Kc3 { Si le roi se presse, } 1... Nc6 { le cavalier s'échappe, et c'est nulle. } )
      1... Kf6 { Le cavalier est prisonnier. Le roi noir vient à son secours. }
      ( 1... Nc6 { S'il saute, } 2. Bxc6 { il est pris. } )
      2. Kc3 { Le roi blanc va le chercher. [%cal Gc3b4,Gb4a5] }
      2... Ke5 { Le roi noir attaque le fou, mais e4 le protège. [%cal Ge4d5] }
      3. Kb4 { Le cavalier est attaqué et n'a toujours aucune case. [%cal Gb4a5] }
      3... Kd6 { Les Noirs ne peuvent plus rien, }
      4. Kxa5 { et le cavalier tombe. Une pièce et un pion de plus : c'est gagné. Au bord, un cavalier n'a que quatre cases, et un seul fou peut les prendre toutes. }`,
    ),
  ],
};
