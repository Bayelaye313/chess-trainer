import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur les structures de pions symétriques : trouver la différence, puis la faire grandir.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const PIONS_SYMETRIQUES: CourseTree = {
  chapters: [
    chapter(
      "Comment naît la symétrie",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ La défense française, variante d'échange. En trois coups, les deux camps ont exactement les mêmes pions. Beaucoup de joueurs pensent : c'est nul. Suis les coups et cherche ce qui n'est pas égal. }
      1. e4 { Les Blancs prennent le centre. }
      1... e6 { Les Noirs préparent d5. }
      2. d4 { Deux pions au centre. }
      2... d5 { Les Noirs attaquent e4. }
      3. exd5 { L'échange. Les Blancs ferment la discussion. }
      3... exd5 { Les colonnes e sont ouvertes. Les pions se font face, case pour case. [%csl Gd4,Gd5] }
      4. Nf3 { Le cavalier sort. }
      4... Nf6 { Le même, en miroir. }
      5. Bd3 { Le fou vise h7. [%cal Gd3h7] }
      5... Bd6 { Le fou noir vise h2. [%cal Rd6h2] }
      6. O-O { Le roi à l'abri. }
      6... O-O { Pareil. }
      7. Bg5 { Un clouage. [%cal Gg5f6] }
      7... Bg4 { Le même clouage en face. [%cal Rg4f3] }
      8. Nbd2 { Les Blancs développent. }
      8... Nbd7 { Les Noirs copient. }
      9. c3 { Le pion d4 est protégé. }
      9... c6 { Le miroir est parfait. Une seule différence : c'est aux Blancs de jouer. Un coup d'avance ne gagne pas la partie. Il donne le droit de choisir le premier. Les trois questions du cours : qui a le trait ? Qui a la meilleure pièce ? Quelle case un seul camp peut-il prendre ? [%csl Ge4,Ge5,Ye1,Ye8] }`,
    ),
    chapter(
      "Autant de pions, mais pas les mêmes",
      "r3r1k1/p2nbppp/2p1b3/1qBp4/N7/5PP1/PP2PRBP/2RQ2K1 w - - 5 17",
      `{ Rubinstein – Salwe, Lodz 1908. Six pions chacun. Compte-les, puis regarde-les. Les pions blancs forment deux groupes. Les pions noirs en forment trois, et c6 ne pourra jamais être protégé par un pion. La case c5, devant lui, est un trou. Trait aux Blancs. [%csl Gc5,Rc6] }
      17. Bxe7 { Rubinstein échange les fous de cases noires. Celui des Noirs gardait c5. }
      17... Rxe7 { Les Noirs reprennent. }
      18. Qd4 { La dame se place au milieu. Elle regarde c5 et empêche le pion c6 d'avancer. [%cal Gd4c5] }
      18... Ree8 { La tour revient. }
      19. Bf1 { Le fou change de diagonale. Il va servir sur l'aile dame. }
      19... Rec8 { Les Noirs protègent c6. }
      20. e3 { Un coup calme. Rien ne presse : le pion c6 ne bougera pas. }
      20... Qb7 { La dame protège aussi c6. }
      21. Nc5 { Le cavalier entre dans le trou. [%csl Gc5] }
      21... Nxc5 { Les Noirs échangent la pièce qui les gêne. }
      22. Rxc5 { Une autre pièce blanche la remplace. Un trou ne se bouche pas avec un échange. [%csl Gc5] }
      22... Rc7 { Les Noirs entassent les défenseurs. }
      23. Rfc2 { Les Blancs entassent les attaquants. [%cal Gc2c6,Gc5c6] }
      23... Qb6 { La dame noire se met derrière les pions. }
      24. b4 { Le pion soutient c5 et menace d'aller en b5. }
      24... a6 { Les Noirs l'arrêtent. Mais voici un deuxième pion à défendre. [%csl Ra6,Rc6] }
      25. Ra5 { L'attaque change de cible. La tour et le fou f1 visent a6. [%cal Ga5a6,Gf1a6] }
      25... Rb8 { Les Noirs contre-attaquent b4. Mieux valait défendre par Rb7. }
      26. a3 { Tout est protégé. }
      26... Ra7 { Les Noirs gardent a6, mais ils lâchent c6. }
      27. Rxc6 { Le pion tombe. [%csl Gc6] }
      27... Qxc6 { Ils prennent la tour. }
      28. Qxa7 { Et la dame prend l'autre. Un pion net de plus. }
      28... Ra8 { La tour chasse la dame. }
      29. Qc5 { Elle propose l'échange, sur la case du cours. [%csl Gc5] }
      29... Qb7 { Les Noirs refusent. }
      30. Kf2 { Le roi se rapproche. }
      30... h5 { Un peu d'espace. }
      31. Be2 { Le fou couvre. }
      31... g6 { Les Noirs attendent. }
      32. Qd6 { La dame laisse c5 à la tour. }
      32... Qc8 { Les Noirs prennent la colonne c. }
      33. Rc5 { Les Blancs la reprennent. }
      33... Qb7 { La dame recule encore. }
      34. h4 { L'aile roi est bloquée. Les Noirs n'ont plus de coups de ce côté. }
      34... a5 { Ils essaient de se libérer. }
      35. Rc7 { La tour entre avec un gain de temps sur la dame. [%cal Gc7b7] }
      35... Qb8 { Un clouage pour échapper au pire. }
      36. b5 { Le pion est passé. Il court. [%cal Gb5b8] }
      36... a4 { L'espoir d'un pion à eux. }
      37. b6 { Plus que deux cases. }
      37... Ra5 { La tour veut passer derrière. }
      38. b7 { Les Noirs abandonnent. La tour va donner échec en c8 et le pion ira à dame. Même nombre de pions, mais un trou en c5 : toute la partie tient dans cette case. }`,
    ),
    chapter(
      "La case e4 : une seule avance de trop",
      "2kr3r/ppp1np2/2nb2pp/3p4/3P1Pq1/2PQB1N1/PP2N1PP/2KR3R w - - 1 15",
      `{ Winter – Alekhine, Nottingham 1936. Encore une variante d'échange de la française. Les Blancs ont joué f4 pour fermer la diagonale du fou d6. Regarde e4 : aucun pion blanc ne peut plus chasser une pièce de cette case, ni de e3 derrière. En face, un pion noir en f6 gardera e5. Trait aux Blancs. [%csl Ge4,Ge3] }
      15. h3 { Les Blancs chassent la dame. }
      15... Qd7 { Elle recule sans regret. }
      16. Rhf1 { Une tour derrière le pion f4. }
      16... h5 { Les Noirs prennent de l'espace. Le cavalier g3 est visé. [%cal Gh5h4] }
      17. Ng1 { Les Blancs font de la place, mais ils reculent. }
      17... h4 { Le cavalier est chassé. }
      18. N3e2 { Encore un recul. }
      18... Nf5 { Le cavalier noir prend la place. Il regarde e3 et g3. [%cal Gf5e3,Gf5g3] }
      19. Nf3 { Les Blancs visent e5. }
      19... f6 { Et voilà la différence. Ce pion interdit e5. Les Blancs, eux, ne peuvent plus interdire e4. [%csl Ge5] }
      20. Nh2 { Le cavalier cherche une route. }
      20... Rde8 { La colonne e, la seule ouverte. [%cal Ge8e3] }
      21. Bd2 { Les Blancs couvrent. }
      21... Re6 { On double. }
      22. Ng4 { Le cavalier surveille e3 et e5. }
      22... Rhe8 { Trois pièces regardent la même colonne. [%cal Ge8e3] }
      23. Rde1 { Les Blancs s'opposent. }
      23... R8e7 { La place est libre pour la dame. }
      24. Kd1 { Le roi protège e2 et e1. }
      24... Qe8 { Dame et deux tours sur la colonne. [%csl Ge8,Ge7,Ge6] }
      25. Qf3 { Les Blancs attaquent d5. }
      25... Na5 { Les Noirs laissent le pion. Le cavalier va en c4. [%cal Ga5c4] }
      26. b3 { Pour fermer c4. C'est l'erreur : il fallait prendre d5. Le pion c3 perd son soutien. }
      26... Nc4 { Il y va quand même. }
      27. Bc1 { Le fou recule, car le cavalier est protégé par d5. }
      27... Nce3+ { Les Noirs entrent sur e3. [%csl Ge3] }
      28. Bxe3 { Une première pièce. }
      28... Nxe3+ { Un deuxième cavalier la remplace. }
      29. Nxe3 { Encore un échange. }
      29... Rxe3 { La tour s'installe en attaquant la dame. [%cal Ge3f3] }
      30. Qf2 { La dame se sauve. }
      30... Qb5 { La dame change d'aile. Le cavalier e2 est attaqué deux fois. [%cal Gb5e2] }
      31. Nc1 { Le cavalier recule. }
      31... Rxc3 { Le pion que b3 avait affaibli. }
      32. Rxe7 { Les Blancs échangent. }
      32... Bxe7 { Les Noirs reprennent. }
      33. Qe1 { Une dernière menace, sur e7 et c3. }
      33... Kd7 { Le roi protège. }
      34. f5 { Les Blancs cherchent de l'air. }
      34... Re3 { La tour retrouve sa case. }
      35. Qf2 { La dame est chassée. }
      35... g5 { Les pions noirs avancent sans risque. }
      36. Re1 { Les Blancs proposent les tours. }
      36... Re4 { D'accord, mais sur e4. [%csl Ge4] }
      37. Rxe4 { Échange. }
      37... dxe4 { Un pion passé, en plus du reste. }
      38. Kd2 { Le roi veut le bloquer. }
      38... Bd6 { Le fou arrive. }
      39. Kc2 { Le roi s'écarte. }
      39... Bf4 { Le cavalier est attaqué et n'a presque plus de cases. Les Blancs abandonnent. }
      40. Qe2 { S'ils proposent les dames, }
      40... Qxf5 { les Noirs prennent un deuxième pion, et e3 menace d'ouvrir un échec. L'avance f4 avait l'air active. Elle a donné e4 et e3 pour toujours. }`,
    ),
    chapter(
      "Occuper la colonne ouverte avant l'autre",
      "r1bq1rk1/1p2np1p/p1pn1bp1/3p4/3P1B2/1QPBNN2/PP3PPP/R3R1K1 w - - 0 15",
      `{ Anand – Karpov, Bastia 2002. La colonne e est la seule ouverte. Les Blancs y ont déjà une tour. Les Noirs, pas encore. Anand va garder ce petit temps d'avance pendant quinze coups. Trait aux Blancs. [%csl Ge1,Ye8] }
      15. h3 { Un petit coup utile : le fou f4 aura h2 pour reculer. }
      15... Bg7 { Le fou noir se range. }
      16. Re2 { On prépare le doublement. [%cal Ge1e2] }
      16... h6 { Les Noirs interdisent g5. }
      17. Rae1 { Les deux tours blanches sont sur la colonne. Les Noirs n'en ont aucune. [%cal Ge1e7] }
      17... Be6 { Le fou bouche. }
      18. Qb4 { La dame attaque le cavalier d6. [%cal Gb4d6,Gf4d6] }
      18... Nec8 { Un défenseur, mais très passif. }
      19. Ng4 { Le cavalier vise h6 et e5. }
      19... a5 { La dame est chassée. }
      20. Qb3 { Elle recule en regardant b7. }
      20... a4 { Encore. }
      21. Qb4 { Elle revient. Les pions noirs avancent, et la case b4 lui reste. }
      21... g5 { Les Noirs chassent le fou. Leur roi perd un peu d'abri. }
      22. Bh2 { Le fou garde sa diagonale. }
      22... Re8 { Enfin une tour noire sur la colonne. }
      23. b3 { Les Blancs ouvrent aussi l'aile dame. }
      23... axb3 { Échange. }
      24. Qxb3 { La dame reprend. }
      24... b5 { Les Noirs prennent c4, mais c6 n'a plus de pion pour le défendre. [%csl Rc6] }
      25. Nge5 { Le cavalier attaque c6. [%cal Ge5c6] }
      25... Ra6 { La tour doit le garder. }
      26. Qc2 { La dame vise c6 et la diagonale de h7. [%cal Gd3h7] }
      26... Ne7 { Les Noirs se regroupent. }
      27. Nd2 { Le cavalier part pour c5. [%cal Gd2b3,Gb3c5] }
      27... Nc4 { L'erreur. Les Noirs prennent c4 au lieu d'échanger par Bf5. }
      28. Nb3 { Le voyage continue. }
      28... Ra7 { La tour s'écarte trop tôt. Prendre en e5 était meilleur. }
      29. Nc5 { Le cavalier est arrivé. Il attaque e6. [%csl Gc5] }
      29... Bc8 { Le fou recule. }
      30. Nxc6 { Le pion tombe. Le cavalier attaque la dame et la tour a7. Les Noirs abandonnent. [%cal Gc6d8,Gc6a7] }
      30... Qb6 { Si la dame se sauve, }
      31. Nxe7+ { le cavalier prend avec échec. }
      31... Rexe7 { Les Noirs reprennent. }
      32. Rxe7 { La colonne parle enfin. }
      32... Rxe7 { Échange. }
      33. Rxe7 { Les Blancs ont une tour et un pion de plus. Un temps d'avance sur la colonne a obligé les Noirs à jouer passif, puis à s'affaiblir. }`,
    ),
    chapter(
      "Le miroir se brise d'un seul coup",
      "rnb2rk1/1pq2ppp/p2b1n2/4p3/8/1P2PN2/PB2BPPP/RN1Q1RK1 w - - 0 12",
      `{ Nikolic – Ivanchuk, Moscou 1995, partie rapide. Six pions chacun, sur les mêmes colonnes. Presque un miroir. Mais le pion noir est en e5 : il peut avancer et prendre d3. Trait aux Blancs. [%csl Ge4,Gd3] }
      12. Ba3 { Les Blancs échangent les fous. }
      12... Bxa3 { Accepté. }
      13. Nxa3 { Le cavalier est au bord. Retiens-le. }
      13... Nc6 { Le cavalier noir est au centre. }
      14. Qc2 { La dame cherche la colonne c. }
      14... Bg4 { Le fou sort avec une petite pression. }
      15. Rfd1 { La tour prend la colonne d. }
      15... Rac8 { La tour noire prend la colonne c. [%cal Gc8c2] }
      16. Qb2 { La dame s'écarte de la tour. }
      16... e4 { La rupture. Le cavalier est chassé, et la case d3 devient noire. [%csl Gd3] }
      17. Ne1 { Un recul sur la première rangée. }
      17... Bxe2 { Les Noirs échangent le fou qui gardait d3. }
      18. Qxe2 { Reprise. }
      18... Ne5 { Le cavalier va en d3. [%cal Ge5d3] }
      19. h3 { Les Blancs font un trou pour le roi. }
      19... Rfd8 { Les Noirs disputent la colonne. }
      20. Rxd8+ { Échange. }
      20... Rxd8 { Et la colonne est noire. }
      21. Rd1 { Les Blancs s'opposent. }
      21... Nd3 { Le cavalier s'installe et coupe la colonne. [%csl Gd3] }
      22. Nac2 { Les cavaliers blancs se marchent dessus. }
      22... Nd5 { Le deuxième cavalier noir arrive. Il vise c3. [%cal Gd5c3] }
      23. Nd4 { La faute. Les Blancs croyaient bloquer. Il fallait Qf1. }
      23... Nc3 { Une fourchette : la dame et la tour. [%cal Gc3e2,Gc3d1] }
      24. Qc2 { La dame protège la tour et attaque. }
      24... Nb4 { L'autre cavalier l'attaque à son tour. [%cal Gb4c2] }
      25. Qc1 { Elle reste près de la tour. }
      25... Rxd4 { Le cavalier tombe. Les Blancs abandonnent. }
      26. Rd2 { Si la tour recule, }
      26... Ne2+ { la fourchette prend la dame. S'ils reprennent, c'est la même. [%cal Ge2g1,Ge2c1] }
      27. Rxe2 { Les Blancs prennent le cavalier. }
      27... Qxc1 { Tout est perdu. Un pion en e4, un cavalier en d3 : voilà ce que valait la petite différence. }`,
    ),
    chapter(
      "Un temps d'avance, une case profonde",
      "r1bq1rk1/1p1n1ppp/p3pn2/2b1N3/P1p5/6P1/1PQ1PPBP/RNB2RK1 w - - 2 11",
      `{ Smyslov – Medina Garcia, Olympiade de Skopje 1972. Les Blancs vont reprendre en c4, et les pions seront égaux : six partout. Mais leur fou g2 regarde b7, et la case b6 n'a plus de gardien. Trait aux Blancs. [%csl Gb6] [%cal Gg2b7] }
      11. Nxc4 { Le pion est repris. Le cavalier regarde b6 et d6. [%cal Gc4b6] }
      11... Qe7 { La dame fait de la place aux tours. }
      12. Nc3 { Développement. }
      12... h6 { Un coup de trop. Les Noirs n'ont pas le temps : Rb8 était utile. }
      13. a5 { Le pion fixe b6. Aucun pion noir ne pourra plus chasser un cavalier de là. [%csl Gb6] }
      13... e5 { Les Noirs libèrent leur fou. }
      14. Na4 { Le deuxième cavalier vise la même case, et le fou c5. [%cal Ga4b6,Ga4c5] }
      14... Bb4 { Le fou s'échappe. }
      15. b3 { Tout est protégé. }
      15... Ne8 { L'erreur. Il fallait échanger un cavalier par Nc5. }
      16. Ncb6 { L'entrée. La tour a8 est attaquée. [%cal Gb6a8] }
      16... Nxb6 { Les Noirs échangent. }
      17. Nxb6 { L'autre cavalier prend la place. C'est la leçon du trou : on en échange un, il en vient un second. }
      17... Nc7 { Les Noirs donnent la tour contre le cavalier. }
      18. Nxa8 { Les Blancs gagnent la qualité. }
      18... Nxa8 { Reprise. }
      19. Bb2 { Le fou attaque e5. }
      19... Nc7 { Le cavalier revient en jeu. }
      20. Rfd1 { La colonne d. }
      20... Nb5 { Il vise d4 et c3. }
      21. Rd5 { La tour entre et attaque e5. [%cal Gd5e5] }
      21... f6 { Protégé, mais les cases blanches autour du roi sont ouvertes. [%csl Rg6,Rh7] }
      22. Qg6 { La dame y va tout de suite. }
      22... Bc3 { Les Noirs ferment. }
      23. Bxc3 { Échange. }
      23... Nxc3 { Le cavalier attaque la tour. }
      24. Rd2 { Elle recule. }
      24... Qb4 { La dame noire cherche du jeu. }
      25. Rc2 { Le cavalier est attaqué. }
      25... Be6 { Les Noirs sortent enfin leur fou. }
      26. Rac1 { Deux tours sur la colonne c. }
      26... Nb5 { Le cavalier fuit. }
      27. Be4 { La menace est Qh7+. [%cal Ge4h7] }
      27... Rd8 { Les Noirs préparent la fuite. }
      28. Qh7+ { L'attaque. }
      28... Kf8 { Le roi sort. }
      29. Qh8+ { Il est poursuivi. }
      29... Bg8 { Bouché. }
      30. Rc8 { La tour arrive par la colonne ouverte. Les Noirs abandonnent. [%cal Gc8d8] }
      30... Rxc8 { S'ils échangent, }
      31. Rxc8+ { la deuxième tour donne échec. }
      31... Ke7 { Le roi court. }
      32. Qxg7+ { Et la défense s'effondre. Un seul coup lent, h6, a suffi. En position symétrique, un temps compte double. }`,
    ),
    chapter(
      "À retenir",
      "rb3rk1/1b3ppp/p4n2/1p6/1P1Np3/PB2P1Pq/1B2QP1P/R2R2K1 w - - 3 23",
      `{ Des pions symétriques ne disent pas qui est mieux. Ils disent : regarde les pièces.

      Cherche la case qu'un seul camp peut occuper. Prends la colonne ouverte le premier. Et n'avance pas un pion sans regarder la case qu'il laisse.

      Dernier test : Réti – Gilg, Semmering 1926. Les pions sont presque en miroir. Quelles sont les deux meilleures pièces blanches ? Trait aux Blancs. [%csl Gb2,Gb3] }
      23. Qf1 { La dame noire est trop près. Les Blancs la chassent d'abord. }
      23... Qh5 { Elle reste active. }
      24. Qe2 { Les Blancs proposent l'échange. }
      24... Qh3 { Les Noirs refusent. }
      25. Qf1 { Encore. }
      25... Qh5 { Même réponse. }
      26. Rac1 { Les Blancs jouent pour gagner. La tour prend la colonne ouverte. [%cal Gc1c8] }
      26... Ng4 { Le cavalier vise h2. }
      27. Qg2 { La dame protège tout. }
      27... Ne5 { Il vise d3 et f3. }
      28. Rc5 { La tour monte. Elle attaque la cinquième rangée. [%cal Gc5h5] }
      28... Bd6 { L'erreur. Le fou attaque la tour, mais quitte la défense. Il fallait Rd8. }
      29. g4 { La dame est attaquée, et le pion ouvre la route de la tour. }
      29... Qxg4 { Elle prend. C'était un appât. }
      30. Qxg4 { Les dames disparaissent. }
      30... Nxg4 { Reprise. }
      31. Rg5 { Le cavalier et g7 sont attaqués ensemble. [%cal Gg5g4,Gg5g7] }
      31... Ne5 { Le cavalier se replie au centre. }
      32. f4 { On l'en chasse. [%cal Gf4e5] }
      32... Nd3 { Il attaque trop tard. }
      33. Rxd3 { La tour prend. Dès que le cavalier d4 bougera, le fou b2 visera g7. }
      33... h6 { Les Noirs attaquent l'autre tour. }
      34. Rg3 { Les Noirs abandonnent. Rxg7+ gagnait encore plus vite. }
      34... exd3 { Ils reprennent la tour. }
      35. Nf5 { Le cavalier rejoint l'attaque : d6, g7 et h6. [%cal Gf5g7,Gf5d6,Gf5h6] }
      35... g5 { Il faut fermer. }
      36. Nxd6 { Une pièce tombe. Fou et cavalier contre une tour, et toute l'attaque. Les deux meilleures pièces étaient les fous b2 et b3 : les Noirs n'avaient rien de tel. }`,
    ),
  ],
};
