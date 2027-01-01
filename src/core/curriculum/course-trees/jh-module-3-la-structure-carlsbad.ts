import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la structure Carlsbad : l'attaque de minorité, la rupture e4 et la contre-attaque sur le roi.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const CARLSBAD: CourseTree = {
  chapters: [
    chapter(
      "Comment naît la Carlsbad",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Le gambit dame refusé, variante d'échange. En quatre coups, le plan de toute la partie est écrit dans les pions. }
      1. d4 { Le centre. }
      1... d5 { Les Noirs répondent. }
      2. c4 { Les Blancs attaquent d5. }
      2... e6 { Les Noirs soutiennent. }
      3. Nc3 { Une pression de plus. }
      3... Nf6 { Une défense de plus. }
      4. cxd5 { L'échange. Les Blancs donnent leur pion c. }
      4... exd5 { Les Noirs donnent leur pion e. La colonne c s'ouvre pour les Blancs, la colonne e pour les Noirs. [%csl Gc1,Ye8] }
      5. Bg5 { Le fou sort avant e3. }
      5... Be7 { Les Noirs parent le clouage. }
      6. e3 { Les pions blancs sont en d4 et e3. }
      6... c6 { Les pions noirs sont en c6 et d5. Voici la structure Carlsbad. [%csl Yc6,Yd5,Gd4,Ge3] }
      7. Qc2 { La dame vise h7 et prend la colonne c. }
      7... Nbd7 { Développement. }
      8. Bd3 { Le fou l'aide. [%cal Gd3h7] }
      8... O-O { Le roi à l'abri. }
      9. Nf3 { Développement. }
      9... Re8 { Les Noirs prennent leur colonne. }
      10. O-O { Les Blancs aussi se mettent à l'abri. }
      10... Nf8 { Compte à l'aile dame : deux pions blancs, a et b, contre trois noirs, a, b et c. Pourtant, ce sont les Blancs qui attaquent là. Deux pions lancés contre trois : l'attaque de minorité. Le but est b5, puis bxc6, et il restera un pion faible en c6. Les Noirs jouent sur l'autre aile, contre le roi. [%cal Gb2b4,Gb4b5,Gb5c6,Re8e4] }`,
    ),
    chapter(
      "L'attaque de minorité, étape par étape",
      "r1bq1rk1/ppp1npbp/6p1/3p4/3P4/2NBPN2/PP3PPP/R2Q1RK1 w - - 5 12",
      `{ Petrosian – Krogius, Tbilissi 1959. Le plan pur. Retiens les quatre étapes : b4, b5, l'échange en c6, puis le siège. Trait aux Blancs. [%cal Gb2b4,Gb4b5] }
      12. b4 { Première étape. }
      12... Bf5 { Les Noirs échangent les fous. }
      13. Bxf5 { Accepté. }
      13... Nxf5 { Reprise. }
      14. b5 { Deuxième étape. Si les Noirs prennent un jour en b5, c'est d5 qui restera seul. }
      14... Qd6 { Les Noirs se développent. }
      15. Qb3 { La dame soutient b5 et regarde d5. [%cal Gb3d5] }
      15... Ne7 { Défense. }
      16. Rfc1 { Les tours passent sur la colonne c. [%cal Gc1c7] }
      16... Kh8 { Les Noirs préparent f5. }
      17. Rc2 { On double. }
      17... h6 { Lent. Les Noirs ne trouvent pas leur contre-jeu. }
      18. Rac1 { Les deux tours visent c7. [%cal Gc2c7] }
      18... c6 { Les Noirs bouchent. C'est ce que les Blancs attendaient. [%csl Rc6] }
      19. Na4 { Le cavalier va en c5. [%cal Ga4c5] }
      19... Rab8 { Défense de b7. }
      20. g3 { Rien ne presse. Les Blancs prennent les cases du roi noir au passage. }
      20... Kh7 { Attente. }
      21. Nc5 { Le cavalier s'installe. Il attaque b7. [%csl Gc5] }
      21... Rfd8 { Les Noirs regroupent. }
      22. bxc6 { Troisième étape : l'échange. }
      22... bxc6 { Et voilà le pion faible. Il est en retrait, sur une colonne ouverte. [%csl Rc6] }
      23. Qa4 { Le siège commence. La dame attaque c6 et a7. [%cal Ga4c6,Ga4a7] }
      23... Qf6 { La dame noire vise f3. }
      24. Kg2 { Le cavalier est protégé. }
      24... Ra8 { Défense passive. }
      25. Nb7 { Le cavalier entre chez l'adversaire. }
      25... Re8 { La tour doit fuir. }
      26. Na5 { Une troisième pièce contre c6. [%cal Ga5c6] }
      26... g5 { Enfin une attaque noire, beaucoup trop tard. }
      27. h3 { On l'arrête d'un coup. }
      27... Qf5 { La dame cherche une entrée. }
      28. Nxc6 { Quatrième étape : le pion tombe. }
      28... Qe4 { Un clouage pour embêter. [%cal Re4g2] }
      29. Rc5 { La tour vise d5. }
      29... f5 { Les Noirs jettent leurs pions. }
      30. Qc2 { Échange des dames proposé. }
      30... Nxc6 { Une prise. }
      31. Rxc6 { Les Blancs reprennent. }
      31... f4 { Le dernier assaut. }
      32. exf4 { On prend. }
      32... gxf4 { On reprend. }
      33. g4 { On ferme. Le roi est protégé. [%csl Gg2] }
      33... Bxd4 { Les Noirs regagnent un pion. }
      34. Qd2 { La dame vise le fou et f4. [%cal Gd2d4,Gd2f4] }
      34... Bg7 { Il rentre. }
      35. Re1 { La tour chasse la dame. }
      35... Qa4 { Elle part. }
      36. Qxd5 { Le deuxième pion du centre. [%csl Gd5] }
      36... Rxe1 { Échange. }
      37. Nxe1 { Reprise. }
      37... Rf8 { La tour soutient f4. }
      38. Nf3 { Le cavalier revient. }
      38... Kh8 { Le roi se cache. }
      39. Rc7 { La tour entre par la colonne c, comme prévu depuis le début. [%cal Gc7g7] }
      39... a6 { Un coup pour ne pas perdre a7. }
      40. Qb7 { La dame et la tour attaquent g7. [%cal Gb7g7,Gc7g7] }
      40... Rg8 { Défense. }
      41. Nh4 { Le cavalier vise g6 et f5. Les Noirs abandonnent. [%cal Gh4g6,Gh4f5] }
      41... Qd4 { S'ils protègent g7, }
      42. Nf5 { le cavalier attaque la dame et g7. Tout s'écroule. Regarde le chemin : un pion b2 qui avance de trois cases, et tout le camp noir reste occupé pendant trente coups. }`,
    ),
    chapter(
      "Sans pousser b4 : le siège par les pièces",
      "r1b2rk1/1p1nQ1pp/p1p2pq1/3p4/N2P4/4PN2/PP3PPP/2R2RK1 w - - 0 17",
      `{ Capablanca – Mieses, Bad Kissingen 1928. Même structure, autre méthode. Capablanca échange les dames et met ses pièces devant c6. Il attend que les Noirs bougent un pion. Trait aux Blancs. [%csl Rc6] }
      17. Rc3 { La tour monte sur la colonne c. }
      17... Qe8 { Les Noirs proposent les dames. }
      18. Qd6 { La dame garde les cases noires d'abord. }
      18... Rf7 { Les Noirs cherchent à la chasser. }
      19. Rfc1 { Les tours sont doublées. [%cal Gc3c6] }
      19... Qf8 { Nouvelle proposition. }
      20. Qxf8+ { Maintenant d'accord. Sans les dames, les Noirs n'ont plus d'attaque. }
      20... Kxf8 { Il reste un fou enfermé en c8. [%csl Rc8] }
      21. Ne1 { Le cavalier part vers d3, d'où il verra c5, b4 et f4. [%cal Ge1d3] }
      21... Ke8 { Le roi s'approche. }
      22. Nd3 { Arrivé. }
      22... Rb8 { Défense de b7. }
      23. f3 { Les Blancs gardent e4 pour plus tard. }
      23... Re7 { La tour vise e3. }
      24. Kf2 { Le roi protège. }
      24... Nf8 { Le cavalier cherche une route. }
      25. Rb3 { La tour passe en b3 et vise b7. [%cal Gb3b7] }
      25... Nd7 { Retour : c5 et b6 sont à garder. }
      26. g4 { Un peu d'espace à droite. Les Noirs doivent surveiller deux ailes. }
      26... b5 { Le pion que Capablanca attendait. Le voisin de c6 s'en va. [%csl Rc6] }
      27. Nac5 { Le cavalier s'installe. [%csl Gc5] }
      27... Nb6 { L'erreur. a5 résistait mieux. }
      28. Nb4 { Trois pièces regardent maintenant a6 et c6. [%cal Gb4c6,Gb4a6,Gc5a6] }
      28... Bb7 { Le fou défend les deux pions. }
      29. Nxb7 { Capablanca le prend. }
      29... Rbxb7 { Reprise. }
      30. Rxc6 { Le pion tombe. [%csl Gc6] }
      30... a5 { Une contre-attaque. }
      31. Rxb6 { La tour prend le cavalier. C'est calculé. }
      31... axb4 { Les Noirs prennent l'autre cavalier. }
      32. Rxb7 { Échange. }
      32... Rxb7 { Reprise. }
      33. Rxb4 { Et encore un pion. Les Noirs abandonnent. Les Blancs ont deux pions de plus. }
      33... Ra7 { S'ils cherchent a2, }
      34. Rxb5 { les Blancs prennent b5. }
      34... Rxa2 { Les Noirs prennent a2. }
      35. Kg3 { Toujours deux pions de plus. Une attaque de minorité n'oblige pas à pousser b5. Il suffit que c6 reste sans amis. }`,
    ),
    chapter(
      "La deuxième arme : la rupture e4",
      "r2q2k1/1b1n1pbp/p1p1r1p1/Pp1p4/1P1P4/1Q2PN2/1B2BPPP/2R2RK1 w - - 3 17",
      `{ Kramnik – Lutz, Bundesliga 1993. L'aile dame est fermée : a5 et b4 contre a6 et b5. L'attaque de minorité est finie. Alors les Blancs se tournent vers le centre. Regarde le fou b2 : aujourd'hui il est enfermé. Trait aux Blancs. [%cal Ge3e4] [%csl Yb2] }
      17. Rc2 { Les Blancs préparent une colonne c utile. }
      17... Qe7 { La dame vise e3. }
      18. Ne1 { Le cavalier va en d3. [%cal Ge1d3] }
      18... Re8 { Les Noirs doublent sur leur colonne. }
      19. Nd3 { Il voit c5, e5 et f4. [%cal Gd3e5,Gd3c5,Gd3f4] }
      19... Kh8 { Un coup d'attente. }
      20. Rfc1 { Tout est prêt derrière. }
      20... f5 { Les Noirs interdisent e4 pour l'instant. Mais e5 est à présent un trou. [%csl Re5] }
      21. Bf3 { Le fou regarde d5. [%cal Gf3d5] }
      21... Qd6 { Défense. }
      22. g3 { Les Blancs couvrent f4. }
      22... g5 { L'attaque commence. }
      23. Qc3 { La dame soutient d4. }
      23... R6e7 { Les Noirs regroupent. }
      24. Qd2 { Elle garde les cases noires. [%cal Gd2g5] }
      24... Rf8 { Une tour derrière f5. }
      25. Bg2 { Le fou se retire à temps. }
      25... g4 { Les Noirs avancent encore. }
      26. h3 { Kramnik ouvre lui-même. Il a vu que le roi noir est le plus exposé. }
      26... Bf6 { Défense. }
      27. hxg4 { Échange. }
      27... fxg4 { Le pion f5 a disparu. Qui garde e4 maintenant ? [%csl Ge4] }
      28. Qd1 { La dame attaque g4. [%cal Gd1g4] }
      28... Rg7 { Défense. }
      29. e4 { La rupture. [%csl Ge4] }
      29... dxe4 { L'erreur : le centre s'ouvre pour les pièces blanches. Bg5 était meilleur. }
      30. Bxe4 { Le fou est splendide. }
      30... Nb8 { Les Noirs protègent c6 et attaquent d4. }
      31. Nf4 { Le cavalier approche. Il vise h5 et e6. [%cal Gf4h5,Gf4e6] }
      31... Rd8 { Contre d4. }
      32. Nh5 { Il attaque le fou et la tour. [%cal Gh5f6,Gh5g7] }
      32... Bxd4 { Les Noirs prennent un pion, et ouvrent la diagonale du fou b2. }
      33. Rd2 { Un clouage sur la colonne d. [%cal Gd2d6] }
      33... Bxf2+ { Les Noirs cherchent une issue. }
      34. Rxf2 { Prise. }
      34... Qxd1+ { Échange. }
      35. Rxd1 { Reprise. }
      35... Rxd1+ { Encore. }
      36. Kg2 { Le roi est à l'abri. La tour g7 est clouée par le fou b2, celui qui dormait au départ. Les Noirs abandonnent. [%cal Gb2h8] }
      36... Kg8 { Si le roi quitte le clouage, }
      37. Nxg7 { la tour tombe. }
      37... Re1 { Les Noirs attaquent. }
      38. Nf5 { Le cavalier repart. Une pièce de plus. Quand l'aile dame se ferme, la question devient : quand jouer e4 ? }`,
    ),
    chapter(
      "Les Noirs contre-attaquent",
      "r3r1k1/pp2qp1p/2pn2p1/3pN3/N1nP4/4P2P/PPQ2PP1/R4RK1 w - - 4 20",
      `{ Bobotsov – Petrosian, Olympiade de Lugano 1968. Cette fois, les Blancs oublient leur plan. Pas de b4, pas de b5. Compte leurs coups d'attente et regarde les pions noirs avancer. Trait aux Blancs. [%csl Rg1] }
      20. Nxc4 { Un échange. }
      20... Nxc4 { Le deuxième cavalier prend la place. [%csl Gc4] }
      21. Nc5 { Les Blancs aussi ont une belle case. }
      21... Nd6 { Le cavalier noir regarde e4 et f5. }
      22. Rac1 { La tour prend la colonne c, sans but précis. }
      22... Qg5 { La dame passe à l'aile roi. [%cal Gg5g2] }
      23. Qd1 { Les Blancs défendent. }
      23... h5 { Le pion part. [%cal Gh5h4] }
      24. Kh1 { Un coup d'attente. }
      24... Re7 { Les Noirs peuvent doubler. }
      25. Nd3 { Le cavalier revient défendre. }
      25... Ne4 { La case des Noirs dans la Carlsbad. [%csl Ge4] }
      26. Nc5 { Les Blancs proposent un échange. }
      26... Nd6 { Refusé. Petrosian garde ses pièces d'attaque. }
      27. Nd3 { Aller et retour. }
      27... Qf5 { La dame reste à droite. }
      28. Ne5 { Le cavalier bloque la colonne e. }
      28... f6 { Chassé. }
      29. Nf3 { Retour en défense. }
      29... Rg7 { La tour rejoint la colonne g. [%cal Gg7g2] }
      30. Nh2 { Un cavalier très passif. }
      30... Re8 { Tout le monde est prêt. }
      31. Kg1 { Encore un coup d'attente. }
      31... Ne4 { Maintenant, pour de bon. [%csl Ge4] }
      32. Qf3 { Les Blancs veulent les dames. }
      32... Qe6 { Refusé. }
      33. Rfd1 { La tour quitte f2. C'est grave. }
      33... g5 { L'assaut. [%cal Gg5g4] }
      34. Qxh5 { Un pion pris, une dame éloignée. }
      34... f5 { Le pion h5 ne comptait pas. Les pions f et g arrivent. }
      35. Re1 { La tour cherche à défendre. }
      35... g4 { Ouverture. }
      36. hxg4 { Prise. }
      36... fxg4 { La dame blanche est presque enfermée en h5. [%csl Rh5] }
      37. f3 { La faute. Les Blancs ouvrent leur roi eux-mêmes. Qh4 tenait mieux. }
      37... gxf3 { Prise. }
      38. Nxf3 { Reprise. }
      38... Rh7 { La dame est attaquée. [%cal Gh7h5] }
      39. Qe5 { Elle va au milieu. }
      39... Qc8 { Les Noirs évitent l'échange. La tour e8 vise la dame. [%cal Ge8e5] }
      40. Qf4 { Elle fuit. }
      40... Rf8 { Encore attaquée. [%cal Gf8f4] }
      41. Qe5 { Retour. }
      41... Rf5 { La dame n'a plus de case sûre. Les Blancs abandonnent. [%cal Gf5e5] }
      42. b3 { Un coup pour rien. }
      42... Rxe5 { La dame est prise. }
      43. dxe5 { Une tour contre une dame. }
      43... Qg4 { Et l'attaque continue. Sans b4-b5, les Blancs n'ont pas de jeu. Dans la Carlsbad, attendre est une faute. }`,
    ),
    chapter(
      "Une autre défense : le mur de pierre",
      "r1b2rk1/pp1nb1pp/2p2n2/3p1p1q/3P4/1PNQ2P1/PB1NPPBP/R4RK1 b - - 1 12",
      `{ Flohr – Botvinnik, Leningrad 1933. Les Noirs ont ajouté f5 à la structure : c6, d5, f5. Ils donnent e5, mais ils prennent e4, et toutes leurs pièces regardent le roi blanc. Trait aux Noirs. [%csl Ge4,Ye5] }
      12... Ne4 { Le cavalier prend la case. [%csl Ge4] }
      13. f3 { Les Blancs le chassent. Mais e3 et g3 s'affaiblissent. [%csl Re3,Rg3] }
      13... Nxc3 { Échange. }
      14. Bxc3 { Reprise. }
      14... f4 { Tout de suite, avant e4. [%cal Gf4g3] }
      15. Rfe1 { Les Blancs préparent e4. }
      15... Bd6 { Le fou soutient f4 et regarde h2. [%cal Gd6h2] }
      16. Nf1 { Le cavalier garde h2 et g3. }
      16... Rf7 { Les tours vont doubler. }
      17. e3 { Les Blancs attaquent f4, mais ouvrent la colonne f à la tour noire. }
      17... fxg3 { Échange. }
      18. Nxg3 { Reprise. }
      18... Qh4 { La dame entre. [%cal Gh4g3] }
      19. Nf1 { Encore un recul. }
      19... Nf6 { La dernière pièce légère vient à droite. [%cal Gf6g4,Gf6h5] }
      20. Re2 { Défense de la deuxième rangée. }
      20... Bd7 { Le fou libère la tour a8. }
      21. Be1 { Le fou défend g3. }
      21... Qg5 { La dame reste près du roi. }
      22. Bg3 { Les Blancs échangent les fous. }
      22... Bxg3 { Accepté. }
      23. Nxg3 { Reprise. }
      23... h5 { Le pion vient ouvrir. [%cal Gh5h4] }
      24. f4 { Les Blancs ferment. }
      24... Qg4 { La dame se glisse. [%csl Gg4] }
      25. Rf2 { Défense de f4. }
      25... h4 { Le cavalier est attaqué. }
      26. Bf3 { Les Blancs croient gagner la dame. C'est la faute. }
      26... hxg3 { Botvinnik la laisse. }
      27. Bxg4 { Prise. }
      27... gxf2+ { Une tour contre la dame, avec échec. }
      28. Kg2 { Le roi se dégage. }
      28... Nxg4 { Et une pièce de plus. Deux tours, un fou et un cavalier contre une dame et une tour. }
      29. h3 { Le cavalier est attaqué. }
      29... Nf6 { Il recule. }
      30. Kxf2 { Le pion est pris. }
      30... Ne4+ { Le retour en e4, la case du début. Les Blancs abandonnent. [%csl Ge4] }
      31. Ke1 { Si le roi s'écarte, }
      31... Bxh3 { un pion de plus. }
      32. a4 { Les Blancs attendent. }
      32... Rf6 { La tour va arriver par g6 ou h6. Contre l'attaque de minorité, les Noirs ont un plan : e4, f4, le roi. Il faut le jouer vite. }`,
    ),
    chapter(
      "À retenir",
      "r2qrnk1/pp2bp2/2p1b1pp/3p3n/3P4/2NBPN1P/PPQ2PPB/1R3RK1 w - - 0 16",
      `{ Dans la Carlsbad, chaque camp a son aile.

      Blancs : b4, b5, échange en c6, siège. Si l'aile dame se ferme, prépare e4.

      Noirs : cavalier en e4, dame et tours vers le roi. Ne reste jamais sans plan.

      Dernier test : Capablanca – Golombek, Margate 1939. Une seule poussée résume tout le cours. Quel pion ? Trait aux Blancs. [%csl Gb2] }
      16. Ne5 { D'abord une belle case. }
      16... Ng7 { Les Noirs préparent un échange. }
      17. b4 { C'est lui. [%cal Gb4b5] }
      17... Bf5 { Les Noirs échangent les fous. }
      18. Na4 { Le cavalier voit c5. [%cal Ga4c5] }
      18... Bxd3 { Échange. }
      19. Qxd3 { Reprise. }
      19... Nd7 { Les Noirs chassent le cavalier e5. }
      20. Rfc1 { Les tours sont à leur place. [%cal Gc1c6] }
      20... Nxe5 { Échange. }
      21. Bxe5 { Reprise. }
      21... Bd6 { Les Noirs échangent tout. }
      22. Bxd6 { D'accord. }
      22... Qxd6 { Moins de pièces, donc moins d'attaque contre le roi blanc. }
      23. b5 { La deuxième étape. [%cal Gb5c6] }
      23... cxb5 { Les Noirs choisissent d'ouvrir. C'est d5 qui devient isolé. [%csl Rd5] }
      24. Qxb5 { La dame attaque b7 et d5. [%cal Gb5b7,Gb5d5] }
      24... Ne6 { Les Noirs ne peuvent pas tout tenir. }
      25. Nc3 { Le cavalier vise d5 lui aussi. [%cal Gc3d5] }
      25... Red8 { Défense de d5. }
      26. Qxb7 { L'autre tombe. }
      26... Qa3 { Une attaque sur le cavalier et a2. }
      27. Nxd5 { Le deuxième pion. }
      27... Qxa2 { Un pion repris. }
      28. Nb4 { La dame est attaquée. [%cal Gb4a2] }
      28... Qa4 { Elle fuit au bord. }
      29. Nc6 { Le cavalier attaque la tour d8 et coupe la route de la dame. Les Noirs abandonnent. [%cal Gc6d8] }
      29... a6 { S'ils cherchent une case en b5, }
      30. Ra1 { la dame est encore chassée, et la tour d8 reste en prise. Les Blancs gagnent encore du matériel. [%cal Ga1a4,Gc6d8] Tout est parti du petit pion b2. }`,
    ),
  ],
};
