import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la technique de simplification : transformer un avantage en finale gagnée.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const TECHNIQUE_DE_SIMPLIFICATION: CourseTree = {
  chapters: [
    chapter(
      "De huit pièces à un seul roi",
      "3r2k1/pp1r1ppp/q1n5/1R1b4/1P1p1B2/P2Q2P1/4PPBP/5RK1 w - - 11 20",
      `{ Rubinstein – Regedzinski, Lodz 1927. Le pion noir d4 est faible et isolé. Rubinstein pourrait l'attaquer pendant vingt coups. Il choisit plus simple : échanger tout ce qui le protège. [%csl Rd4] }
      20. Bxd5 { Premier échange. Le fou d5 défendait bien les Noirs. }
      20... Rxd5 { Une tour doit reprendre. }
      21. Rxd5 { Deuxième échange. }
      21... Rxd5 { Les dames se font face. }
      22. Qxa6 { Troisième échange : les dames. }
      22... bxa6 { Les pions noirs sont doublés en a6 et a7. Ils ne feront jamais de pion passé. [%csl Ra6,Ra7] }
      23. Rc1 { La tour attaque le cavalier et veut la huitième rangée. [%cal Gc1c6] }
      23... Nd8 { Le cavalier recule. }
      24. Rc8 { Il est cloué. [%cal Gc8g8] }
      24... Kf8 { Le roi vient l'aider. }
      25. Bc7 { Les Blancs forcent l'échange. L'ordinateur préfère garder la tension avec Ra8, plus fort encore. }
      25... Ke7 { Le roi protège le cavalier. }
      26. Bxd8+ { Quatrième échange. }
      26... Rxd8 { La tour reprend. }
      27. Rxd8 { Le cinquième. Il ne reste que des rois et des pions. }
      27... Kxd8 { Six pions partout. Mais les pions noirs a6, a7 et d4 sont faibles. }
      28. Kg2 { Le roi part vers d4. [%cal Gg2f3,Gf3e4,Ge4d4] }
      28... Kd7 { Un coup trop lent. L'ordinateur montre que Ke7 défendait encore. }
      29. Kf3 { Le chemin est libre. }
      29... Kc6 { Les Noirs contre-attaquent par b5. }
      30. Ke4 { Le pion d4 est attaqué. }
      30... Kb5 { Ils ne peuvent pas le défendre. [%csl Rd4] }
      31. Kxd4 { Un pion net. Le roi blanc est au centre. }
      31... Ka4 { Le roi noir va prendre a3, très loin du centre. }
      32. e4 { La majorité du centre se met en marche. }
      32... Kxa3 { L'égalité, mais le roi noir est au bord. }
      33. Kc5 { Le roi blanc protège b4 et enferme son rival. [%csl Gc5] }
      33... Ka4 { Le roi essaie de revenir. }
      34. e5 { Le pion avance. }
      34... a5 { Les Noirs échangent leurs pions doublés. }
      35. bxa5 { Pris. }
      35... Kxa5 { Repris. }
      36. f4 { Les Noirs abandonnent. Leur roi ne rattrapera pas les pions. }
      36... Ka6 { Il se rapproche. }
      37. Kc6 { Le roi blanc lui barre la route. [%csl Gc6] }
      37... g6 { Les Noirs essaient de bloquer. }
      38. g4 { Les pions se soutiennent. }
      38... Ka5 { Attente. }
      39. f5 { La percée. }
      39... Kb4 { Trop loin. }
      40. e6 { Un pion blanc fera dame. Cinq échanges, et chacun rapprochait le roi blanc de d4. }`,
    ),
    chapter(
      "Rendre la tour pour gagner la finale",
      "1R6/p3bkpp/2r1p3/2p1Pp2/P1P5/4BPP1/5K1P/8 w - - 1 29",
      `{ Keres – Klein, match radio 1946. Le matériel est égal, et les pions blancs a4 et c4 sont isolés. Les Blancs cherchent pourtant une finale gagnée. Regarde les pièces noires : roi, fou, tour. Elles sont toutes à portée de fourchette. }
      29. Rb7 { La tour cloue le fou e7. [%cal Gb7f7] }
      29... Rb6 { Les Noirs proposent les tours. C'est ce que Keres attendait. }
      30. Rxe7+ { Il donne la tour pour le fou. [%cal Gb7e7] }
      30... Kxe7 { Le roi reprend. }
      31. Bxc5+ { Échec, et le fou attaque aussi la tour b6. [%cal Gc5e7,Gc5b6] }
      31... Kd7 { Le roi se sauve. }
      32. Bxb6 { La tour est rendue. Compte : une tour donnée ; un fou, un pion et une tour repris. }
      32... axb6 { Toutes les pièces ont disparu. Il reste six pions blancs contre cinq. }
      33. Ke3 { Le roi va au centre. }
      33... Kc6 { Le roi noir aussi. }
      34. Kd4 { Il arrive le premier. [%csl Gd4] }
      34... g5 { Les Noirs cherchent un pion passé à l'aile roi. }
      35. g4 { Les Blancs le freinent. }
      35... f4 { Le pion passé noir est isolé, et f3 le bloque. [%csl Yf4] }
      36. c5 { Les Blancs créent le leur. [%cal Gc4c5] }
      36... b5 { Les Noirs ne prennent pas, pour ne pas ouvrir la route au roi blanc. }
      37. a5 { Deux pions passés, sur les colonnes a et c. [%csl Ga5,Gc5] }
      37... b4 { Les Noirs courent eux aussi. }
      38. a6 { Le roi noir doit surveiller deux pions à la fois. }
      38... h5 { Dernière ressource. }
      39. gxh5 { Un troisième pion passé ! }
      39... g4 { Les Noirs sacrifient pour passer. }
      40. a7 { Le pion a force le roi à réagir. }
      40... Kb7 { Il doit l'arrêter. }
      41. h6 { Les Noirs abandonnent. Leur roi ne peut pas être en a8 et en h8. [%cal Gh6h8] }
      41... Kxa7 { Un pion pris. }
      42. h7 { L'autre arrive. }
      42... Ka6 { Rien à faire. }
      43. h8=Q { Dame. Rendre du matériel n'est pas perdre l'avantage : ici, la petite combinaison menait droit à une finale gagnée. }`,
    ),
    chapter(
      "Proposer l'échange au bon moment",
      "3rr1k1/p3Rp1p/1pb2q2/2p2Pp1/2P5/1P2Q3/P1B3PP/5RK1 w - - 1 26",
      `{ Pillsbury – Halprin, Vienne 1898. Ici les Blancs n'ont aucun avantage : l'ordinateur préfère même les Noirs. C'est une bonne leçon, vue des deux côtés. Un échange mal pesé peut perdre une partie à lui seul. }
      26. Rxe8+ { Les Blancs simplifient. }
      26... Rxe8 { Les Noirs reprennent. Leurs pièces sont actives. }
      27. Qf2 { La dame se retire et protège f1. }
      27... Qc3 { Les Noirs s'invitent. L'ordinateur préférait h6, qui donne de l'air au roi. }
      28. f6 { Ce pion enferme le roi noir. Retiens-le : il va décider de la finale. [%csl Gf6,Rg8] }
      28... Qe3 { Les Noirs proposent les dames. }
      29. Rd1 { Les Blancs laissent faire. }
      29... Qxf2+ { L'erreur. Sans les dames, le roi noir enfermé ne vaut plus rien, et le roi blanc devient une pièce d'attaque. }
      30. Kxf2 { Le roi blanc sort. [%csl Gf2] }
      30... h6 { Le roi noir se fait une porte. }
      31. Bf5 { Le fou contrôle c8 et bloque f7. [%csl Gf5] }
      31... Kf8 { Le roi avance d'une case. }
      32. Kg3 { En route vers h5. [%cal Gg3g4,Gg4h5,Gh5h6] }
      32... Be4 { Deuxième erreur : les Noirs proposent l'échange des fous. Kg8 tenait mieux. }
      33. Bxe4 { Accepté sans hésiter. }
      33... Rxe4 { Une tour chacun. }
      34. Rd8+ { Et maintenant les tours. }
      34... Re8 { Les Noirs ne peuvent pas éviter l'échange sans perdre du terrain. }
      35. Rxe8+ { Dernier échange. }
      35... Kxe8 { Une finale de pions. Six contre six, mais regarde les rois. }
      36. Kg4 { Le roi blanc attaque h6 en deux coups. }
      36... Kd7 { Le roi noir revient vers f6. }
      37. Kh5 { Il arrive. }
      37... Ke6 { Il attaque f6. }
      38. Kxh6 { Un pion. }
      38... Kxf6 { Un pion aussi. }
      39. g4 { Le coup clé. Le pion noir g5 est fixé, et le roi noir est cloué à sa défense. Les Noirs abandonnent. [%csl Rg5,Gg4] }
      39... a6 { Il leur reste des coups de pions. }
      40. a4 { Les Blancs en ont aussi. }
      40... Ke5 { Les Noirs lâchent la défense. }
      41. Kxg5 { Le pion tombe. }
      41... Kd4 { Contre-attaque. }
      42. h4 { Le pion passé h part. Il fera dame. Celui qui propose l'échange doit avoir compté la finale. Les Noirs ne l'avaient pas fait. }`,
    ),
    chapter(
      "Une majorité saine contre des pions doublés",
      "1r3k2/2p2p2/5p2/pr2pPp1/8/1PP2P2/P2R2PP/3R2K1 w - - 2 27",
      `{ Tal – Littlewood, Hastings 1963. Les tours sont encore là. Les pions noirs f6 et f7 sont doublés. Tal veut une finale de pions. [%csl Rf6,Rf7] }
      27. Rd8+ { Il échange une première paire. }
      27... Rxd8 { Les Noirs acceptent. Kg7 était plus tenace. }
      28. Rxd8+ { La tour blanche est très active. }
      28... Ke7 { Le roi la chasse. }
      29. c4 { Les Blancs attaquent la tour b5. L'ordinateur préfère Ra8, plus précis. }
      29... Rc5 { La tour se met à l'abri. Rxb3 donnait plus de jeu aux Noirs. }
      30. Rd5 { Le coup de simplification. Si les Noirs prennent, le pion d5 attire leur roi. [%csl Gd5] }
      30... Rxd5 { Ils prennent. }
      31. cxd5 { Le pion d5 va tomber. Tal l'a prévu. }
      31... Kd6 { Le roi va le chercher. }
      32. Kf2 { Pendant ce temps, le roi blanc arrive. }
      32... Kxd5 { Six pions partout. }
      33. Ke3 { Le roi blanc prend e4 sous contrôle. [%csl Ge4] }
      33... Kc5 { Les Noirs visent b4 et a3. }
      34. g3 { Les Blancs préparent l'avance de leurs pions de l'aile roi. }
      34... g4 { Les Noirs essaient de bloquer. }
      35. fxg4 { Pris. }
      35... Kd6 { Le roi doit revenir. }
      36. Ke4 { Les Noirs abandonnent. Le roi blanc attaque e5, et les pions g et h avancent. [%csl Ge4] }
      36... Kc6 { Attente. }
      37. h4 { Le pion part. [%cal Gh4h8] }
      37... Kd6 { Il ne peut pas s'éloigner de e5. }
      38. g5 { On force un échange. }
      38... fxg5 { Pris. }
      39. hxg5 { Un pion en g5, que le roi noir doit surveiller. [%csl Gg5] }
      39... a4 { Dernier geste. }
      40. bxa4 { Pris. }
      40... Kd7 { Le roi doit partir vers le pion g. }
      41. Kxe5 { Et le centre tombe. Les pions doublés noirs n'ont rien pu créer. Tal l'avait vu avant d'échanger. }`,
    ),
    chapter(
      "Changer la nature de l'avantage",
      "r2r4/5pkp/4pp2/pp6/3bq3/PP1N2P1/2QRPP1P/2R3K1 b - - 3 25",
      `{ Carlsen – Nepomniachtchi, championnat du monde 2021, 6e partie. La position est équilibrée. Carlsen va donner sa dame contre deux tours. Ce n'est pas un gain : c'est un choix. Il obtient un jeu où il ne risque presque rien. Trait aux Noirs. }
      25... Rac8 { Les Noirs opposent les tours sur la colonne c. }
      26. Qxc8 { La dame contre les deux tours. [%cal Gc2c8] }
      26... Rxc8 { Une. }
      27. Rxc8 { Deux. Les Blancs ont maintenant deux tours et un cavalier contre dame et fou. }
      27... Qd5 { La dame se centralise et vise a2 et b3. }
      28. b4 { Les Blancs mettent leurs pions à l'abri. }
      28... a4 { Les Noirs fixent le pion a3. [%csl Ya3] }
      29. e3 { Le fou d4 est chassé. }
      29... Be5 { Il recule. }
      30. h4 { Un peu d'air pour le roi. }
      30... h5 { Les Noirs freinent. }
      31. Kh2 { Le roi quitte la première rangée. }
      31... Bb2 { Le fou attaque a3. [%cal Rb2a3] }
      32. Rc5 { Les Blancs répondent en attaquant la dame et le pion b5. }
      32... Qd6 { Elle garde le contact avec b4 et a3. }
      33. Rd1 { Les deux joueurs manquent de temps. L'ordinateur préférait Rcc2, qui enfermait le fou. }
      33... Bxa3 { Un pion. }
      34. Rxb5 { Un pion. }
      34... Qd7 { La dame attaque b5. }
      35. Rc5 { La tour revient sur la colonne c. }
      35... e5 { Les Noirs ouvrent des lignes contre le roi blanc. }
      36. Rc2 { Repli. }
      36... Qd5 { Les Noirs laissent passer Bxb4, qui leur donnait l'avantage. }
      37. Rdd2 { Tout est protégé. Les deux tours se soutiennent sur la deuxième rangée. [%csl Gc2,Gd2] }
      37... Qb3 { La dame attaque de nouveau. }
      38. Ra2 { La tour attaque le fou a3. }
      38... e4 { Le pion chasse le cavalier. }
      39. Nc5 { Il attaque la dame et e4. }
      39... Qxb4 { Un pion. }
      40. Nxe4 { Un pion. }
      40... Qb3 { La dame attaque les tours. }
      41. Rac2 { Tout le monde est protégé. Les Noirs n'ont que leur pion a4 pour jouer, et les pions blancs du centre attendent leur heure. Carlsen va manœuvrer pendant quatre-vingts coups. }`,
    ),
    chapter(
      "La récolte, quatre-vingts coups plus tard",
      "6k1/8/8/8/3RPP1q/8/3KN3/8 w - - 0 116",
      `{ La même partie, au 116e coup. Tout s'est échangé sauf l'essentiel : tour, cavalier et deux pions liés contre une dame. En théorie, les Noirs peuvent encore tenir. En pratique, un seul camp peut gagner. [%csl Ge4,Gf4] }
      116. Rd3 { La tour se met hors des fourchettes de la dame. }
      116... Kf8 { Attente. }
      117. Rf3 { Elle soutient le pion f. [%cal Gf3f4] }
      117... Qd8+ { Échec. }
      118. Ke3 { Le roi reste collé à ses pièces. }
      118... Qa5 { La dame tourne. }
      119. Kf2 { Le roi se cache. }
      119... Qa7+ { Encore un échec. }
      120. Re3 { La tour s'interpose et protège e4. Toutes les pièces blanches se tiennent. [%csl Ge3] }
      120... Qd7 { Les Noirs cherchent un angle. }
      121. Ng3 { Le cavalier protège e4 à son tour. }
      121... Qd2+ { Échec. }
      122. Kf3 { Le roi avance avec ses pions. }
      122... Qd1+ { Échec. }
      123. Re2 { Interposé. }
      123... Qb3+ { Échec. }
      124. Kg2 { Le roi sort des échecs. }
      124... Qb7 { La dame attaque e4. }
      125. Rd2 { La tour se libère. }
      125... Qb3 { Attente. }
      126. Rd5 { Elle monte et coupe la 5e rangée. }
      126... Ke7 { Le roi noir barre la route. }
      127. Re5+ { On le repousse. }
      127... Kf7 { Il revient. }
      128. Rf5+ { Encore. }
      128... Ke8 { Le roi recule sur la dernière rangée. }
      129. e5 { Les pions passent. [%cal Ge4e5] }
      129... Qa2+ { Échec. }
      130. Kh3 { Le roi va se cacher en h4. }
      130... Qe6 { La dame cloue la tour. }
      131. Kh4 { Déclouage. Le roi blanc n'a plus peur. [%csl Gh4] }
      131... Qh6+ { Échec. }
      132. Nh5 { Le cavalier couvre et prépare g7 ou f6. [%cal Gh5g7,Gh5f6] }
      132... Qh7 { La dame garde f5. }
      133. e6 { Le pion est à deux cases de la promotion. }
      133... Qg6 { L'erreur décisive, après presque huit heures de jeu. }
      134. Rf7 { La tour coupe le roi et menace f5. [%cal Gf4f5] }
      134... Kd8 { Il s'échappe d'une case. }
      135. f5 { Le pion attaque la dame. }
      135... Qg1 { Elle part donner des échecs. }
      136. Ng7 { Les Noirs abandonnent. Le cavalier protège e6, et le roi blanc trouvera un abri. }
      136... Qf2+ { Un échec. }
      137. Kh5 { Le roi avance. }
      137... Qe2+ { Un autre. }
      138. Kg6 { Plus d'échec utile. Le pion e6 va avancer. Simplifier, c'est aussi choisir une position où toi seul peux gagner. }`,
    ),
    chapter(
      "Échanger parce que ton roi est mieux placé",
      "5rk1/8/6K1/6P1/8/8/8/5R2 w - - 0 1",
      `{ Le pion est encore loin de la promotion. Un seul coup gagne. Regarde le roi blanc : il est déjà devant son pion, en sixième rangée. [%csl Gg6] }
      1. Rxf8+ { L'échange, et rien d'autre. [%cal Gf1f8] }
      ( 1. Ra1 { Avec les tours, les Noirs font nulle. } )
      1... Kxf8 { Finale de pion. }
      2. Kh7 { Le roi prend le contrôle de g8, g7 et g6. Il escorte le pion. [%csl Gg8,Gg7,Gg6] }
      ( 2. Kf6 { Gagne aussi, à condition de continuer juste. } 2... Kg8 { Le roi noir se met devant. } 3. g6 { L'erreur : le pion avance trop tôt. } 3... Kf8 { En face. } 4. g7+ { Dernier essai. } 4... Kg8 { Nulle : le pion est bloqué. } )
      2... Kf7 { Le roi noir s'accroche. }
      3. g6+ { Le pion avance avec échec. }
      3... Kf6 { Il attaque le pion. }
      4. g7 { Personne n'arrête plus le pion. Un roi en sixième rangée devant son pion gagne, quel que soit le trait, sauf avec un pion du bord. }`,
    ),
    chapter(
      "La faute typique : échanger la seule pièce qui gagne",
      "7k/6r1/8/6RP/5K2/3B4/8/8 w - - 0 1",
      `{ Un fou et un pion de plus. La réaction naturelle : échanger les tours, et gagner tranquillement. Vérifie avant : le pion h fait dame en h8, une case noire. Le fou est un fou de cases blanches. [%csl Rh8,Yd3] }
      1. Rxg7 { La faute. Le gain s'envole en un coup. }
      ( 1. Bg6 { Il faut garder les tours. } 1... Ra7 { Les Noirs évitent l'échange. } 2. Rd5 { La tour vise la dernière rangée. } 2... Ra4+ { Un échec. } 3. Kg5 { Le roi avance avec ses pièces : la base de finales donne le gain. } )
      1... Kxg7 { Le roi noir est dans le bon coin, et le fou ne peut pas l'en chasser. }
      2. Kg5 { Le roi blanc s'approche. }
      2... Kh8 { Le roi noir s'installe. [%csl Gh8] }
      3. Kg6 { Il serre. }
      3... Kg8 { Il attend. }
      4. h6 { Le pion avance. }
      4... Kh8 { Il revient. }
      5. h7 { Pat. Une pièce de plus et une nulle. Avant de simplifier, cherche la finale où ton avantage ne compte plus. }`,
    ),
    chapter(
      "À retenir",
      "8/p3Qqk1/1p2p1p1/2p1P2p/5P2/5K2/PPP3P1/8 w - - 2 34",
      `{ Simplifie quand la finale est gagnée, pas seulement quand tu es mieux.

      Échange les pièces, garde les pions : il t'en faut pour gagner. Compte la finale jusqu'au bout. Regarde les rois en premier.

      Méfie-toi des finales qui effacent l'avantage : fou de la mauvaise couleur, fous de couleurs opposées, roi trop loin.

      Dernier test : Geller – Naglis, Moscou 1970. Six pions partout, dames sur l'échiquier. Échanges-tu les dames ? Trait aux Blancs. [%csl Rg6,Rh5] }
      34. Qxf7+ { Oui. Les pions noirs e6, g6 et h5 sont fixés sur place. [%cal Ge7f7] }
      34... Kxf7 { Il ne reste que les rois. }
      35. c4 { Le pion c5 est fixé, et d5 est interdit au roi noir. }
      35... Kg7 { Le roi noir doit surveiller g5 et h6. }
      36. Kg3 { Le roi vise g5. [%cal Gg3h4,Gh4g5] }
      36... a6 { Les Noirs jouent leurs coups d'attente. }
      37. Kh4 { Il arrive. }
      37... Kh6 { En face. Celui qui devra bouger son roi perdra. }
      38. a4 { Les Blancs gardent leurs coups de pions. }
      38... a5 { Les Noirs en ont un de moins. }
      39. g4 { Le coup décisif : on ouvre une route. Les Noirs abandonnent. [%cal Gg4h5] }
      39... hxg4 { Ils prennent. }
      40. Kxg4 { Le roi blanc revient sur g5. }
      40... Kh7 { Plus de bon coup. }
      41. Kg5 { Il entre. [%csl Gg5] }
      41... Kg7 { Les Noirs tiennent encore g6. }
      42. b3 { Le coup d'attente gardé en réserve. }
      42... Kf7 { Le roi doit céder. }
      43. Kh6 { Et g6 tombe. }
      43... Kg8 { Trop tard. }
      44. Kxg6 { Gagné. L'échange des dames laissait un roi actif contre un roi enchaîné : c'est tout ce qu'il fallait vérifier. }`,
    ),
  ],
};
