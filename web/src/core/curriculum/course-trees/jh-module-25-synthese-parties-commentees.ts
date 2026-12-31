import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la synthèse : sept parties complètes, coup par coup.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const SYNTHESE_PARTIES: CourseTree = {
  chapters: [
    chapter(
      "Structure, puis tactique",
      "rnbqkb1r/ppp2ppp/4pn2/3p4/2P5/5NP1/PP1PPP1P/RNBQKB1R w KQkq - 1 4",
      `{ Réti – Bogoljubow, New York 1924. Dans ce module, tu suis des parties entières. À chaque étape, demande-toi quel thème est en jeu : structure, plan ou calcul ? Ici, tout commence par un centre surveillé de loin. Après 1.Nf3 d5 2.c4 e6 3.g3 Nf6, trait aux Blancs. }
      4. Bg2 { Le fou regarde d5. [%cal Gg2d5] }
      4... Bd6 { Développement. }
      5. O-O { Le roi est à l'abri. }
      5... O-O { Celui des Noirs aussi. }
      6. b3 { Un deuxième fianchetto. }
      6... Re8 { Les Noirs rêvent de e6-e5. }
      7. Bb2 { Le fou empêche ce rêve. [%cal Gb2e5] }
      7... Nbd7 { Les Noirs insistent. }
      8. d4 { Réti occupe maintenant, parce que e5 est sous contrôle. [%csl Ge5] }
      8... c6 { Les Noirs soutiennent d5. }
      9. Nbd2 { Il prépare e2-e4. [%cal Ge2e4] }
      9... Ne4 { Les Noirs bloquent e4 avec une pièce. }
      10. Nxe4 { Échange. }
      10... dxe4 { Le pion reprend. Il est avancé, et seul. [%csl Re4] }
      11. Ne5 { Le cavalier trouve sa case. [%csl Ge5] }
      11... f5 { Les Noirs protègent e4. }
      12. f3 { Le bon levier : attaquer le pion avancé tout de suite. [%cal Gf3e4] }
      12... exf3 { Les Noirs prennent. }
      13. Bxf3 { Repris. La colonne f est ouverte et e4 est libre pour les Blancs. [%csl Ge4] }
      13... Qc7 { Attaque de e5. }
      14. Nxd7 { Échange. }
      14... Bxd7 { Repris. }
      15. e4 { Le plan est accompli : un grand centre, bien soutenu. [%csl Gd4,Ge4] }
      15... e5 { Les Noirs répondent au centre. Ils n'ont pas le choix. }
      16. c5 { Le fou est chassé, et les Blancs prennent de l'espace. [%cal Gc5d6] }
      16... Bf8 { Il attaque c5. }
      17. Qc2 { Un coup à deux usages : la dame défend c5 et soutient e4. [%cal Gc2c5,Gc2e4] }
      17... exd4 { Une erreur. Soutenir f5 avec le pion g tenait l'équilibre. }
      18. exf5 { La partie change de nature. Fini la structure, place à l'attaque. [%csl Gf5] }
      18... Rad8 { Les Noirs protègent d4. }
      19. Bh5 { Attaque de la tour. L'ordinateur préfère reprendre en d4 tout de suite. [%cal Gh5e8] }
      19... Re5 { Elle contre-attaque. }
      20. Bxd4 { Le fou reprend et attaque la tour. [%cal Gd4e5] }
      20... Rxf5 { Les Noirs prennent. }
      21. Rxf5 { Échange. }
      21... Bxf5 { Repris, avec attaque de la dame. }
      22. Qxf5 { Elle prend. Le fou d4 est en prise, mais Réti a calculé plus loin. [%csl Gf5] }
      22... Rxd4 { Les Noirs regagnent la pièce, et perdent la partie. Le coup semble naturel : c'est une grosse faute. }
      23. Rf1 { La tour attaque f8 avec la dame. [%cal Gf1f8,Gf5f8] }
      23... Rd8 { Défense du fou. La dame en e7 durait plus longtemps. }
      24. Bf7+ { Un échec qui chasse le roi. [%cal Gf7g8] }
      24... Kh8 { Il va dans le coin. }
      25. Be8 { Un coup superbe. Le fou coupe la tour d8 de la défense de f8. Les Noirs abandonnent. [%csl Ge8] [%cal Rd8f8,Gf5f8] }
      25... Qf7 { S'ils rendent la dame, }
      ( 25... Rxe8 { Si la tour prend, } 26. Qxf8+ { la dame entre, } 26... Rxf8 { la tour reprend, } 27. Rxf8# { et c'est mat. } )
      26. Qxf7 { les Blancs la prennent. }
      26... Bxc5+ { Un dernier échec, }
      27. Kg2 { et rien de plus. En une phrase : contrôler e5, ouvrir la colonne f, puis finir au fond de cette colonne. }`,
    ),
    chapter(
      "Une pièce ne vaut que son rôle",
      "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
      `{ Spassky – Petrosian, championnat du monde 1969, 19e partie. Les roques seront opposés. Cherche le moment où la partie passe du développement à l'attaque. Après 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6, trait aux Blancs. }
      6. Bg5 { Les Blancs pressent le cavalier. [%cal Gg5f6] }
      6... Nbd7 { Il est soutenu. }
      7. Bc4 { Le fou vise f7. [%cal Gc4f7] }
      7... Qa5 { Attaque du fou g5. }
      8. Qd2 { Défendu, et le grand roque est prêt. }
      8... h6 { Une question au fou. }
      9. Bxf6 { Spassky échange pour gagner du temps. }
      9... Nxf6 { Repris. }
      10. O-O-O { Un roque de chaque côté : la course va commencer. [%csl Gc1] }
      10... e6 { Le fou c4 est limité. }
      11. Rhe1 { Toutes les pièces sont en jeu. }
      11... Be7 { Les Noirs préparent leur roque. }
      12. f4 { Les pions roi avancent. [%cal Gf4f5] }
      12... O-O { Le roi va là où les pions arrivent. [%csl Rg8] }
      13. Bb3 { Le fou se met à l'abri. }
      13... Re8 { Les Noirs attendent. }
      14. Kb1 { Un coup de prudence avant l'attaque. }
      14... Bf8 { Encore une attente. Les Noirs n'ont pas de contre-attaque. }
      15. g4 { Le moment de bascule. Un pion est offert pour ouvrir la colonne g. [%csl Gg4] [%cal Gg1g7] }
      15... Nxg4 { Petrosian accepte. }
      16. Qg2 { La dame attaque le cavalier et vise g7. [%cal Gg2g4,Gg2g7] }
      16... Nf6 { Il revient. }
      17. Rg1 { La tour s'installe derrière la dame. [%cal Gg1g7] }
      17... Bd7 { Les Noirs se développent enfin. }
      18. f5 { Attaque de e6, le dernier verrou du fou b3. [%cal Gf5e6,Gb3e6] }
      18... Kh8 { Le roi quitte la diagonale. }
      19. Rdf1 { La colonne f aussi. Compte les pièces blanches tournées vers le roi. [%cal Gf1f6] }
      19... Qd8 { Une faute. La dame en e5 défendait activement. }
      20. fxe6 { Les lignes s'ouvrent. }
      20... fxe6 { Repris. }
      21. e5 { Un pion pour une case : e4 devient libre pour le cavalier. [%csl Ge4] }
      21... dxe5 { Les Noirs prennent. }
      22. Ne4 { Spassky laisse d4 en prise. Il attaque f6. [%cal Ge4f6] }
      22... Nh5 { Le cavalier fuit. }
      23. Qg6 { La dame entre. Elle attaque h5, h6 et e8. [%csl Gg6] [%cal Gg6h5,Gg6h6,Gg6e8] }
      23... exd4 { Les Noirs prennent. Le cavalier en f4 résistait mieux. }
      24. Ng5 { La menace est mat en h7. Les Noirs abandonnent. [%cal Gg6h7] }
      24... Qxg5 { Si la dame prend, }
      ( 24... hxg5 { Si le pion prend, } 25. Qxh5+ { la dame arrive par la colonne h, } 25... Kg8 { le roi recule, } 26. Qf7+ { et la tour f1 passera par f3 pour rejoindre la colonne h. [%cal Gf1f3,Gf3h3] } )
      25. Rxg5 { elle tombe contre un cavalier, }
      25... Bb5 { un dernier essai, }
      26. Rxb5 { pris, }
      26... axb5 { repris, }
      27. Qxh5 { et la dame finit le travail. En une phrase : roques opposés, un pion pour ouvrir la colonne g, puis toutes les pièces au même endroit. }`,
    ),
    chapter(
      "Un sacrifice d'intuition",
      "r1bqkb1r/pp3ppp/2nppn2/8/3NP3/2N1B3/PPP2PPP/R2QKB1R w KQkq - 2 7",
      `{ Tal – Larsen, match des Candidats 1965, 10e partie. C'est la dernière partie du match, et le score est égal. Tal va donner un cavalier sans pouvoir tout calculer. Après 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 e6 5.Nc3 d6 6.Be3 Nf6, trait aux Blancs. }
      7. f4 { Du terrain à l'aile roi. }
      7... Be7 { Développement. }
      8. Qf3 { La dame soutient e4 et g4. }
      8... O-O { Le roi noir choisit son côté. }
      9. O-O-O { Le roi blanc choisit l'autre. Course en vue. }
      9... Qc7 { La colonne c. }
      10. Ndb5 { Un aller-retour pour gêner la dame. }
      10... Qb8 { Elle recule. }
      11. g4 { L'attaque de pions. [%cal Gg4g5] }
      11... a6 { Le cavalier est chassé. }
      12. Nd4 { Il revient. }
      12... Nxd4 { Échange. }
      13. Bxd4 { Le fou prend la grande diagonale. [%cal Gd4g7] }
      13... b5 { Les Noirs attaquent aussi. [%cal Gb5b4] }
      14. g5 { Le cavalier est chassé. }
      14... Nd7 { Il recule. }
      15. Bd3 { Le deuxième fou vise h7. [%cal Gd3h7] }
      15... b4 { Le cavalier c3 est attaqué. Tout le monde attend qu'il recule. [%cal Gb4c3] }
      16. Nd5 { Il avance ! La bascule est là. Pour l'ordinateur, reculer en e2 était plus sain. Mais face à un humain, tout devient difficile. [%csl Gd5] }
      16... exd5 { Accepté. }
      17. exd5 { La colonne e s'ouvre. Les deux fous et la dame regardent le roi noir. [%csl Rg8] [%cal Gd3h7,Gd4g7] }
      17... f5 { Larsen ferme une diagonale. }
      18. Rde1 { Une tour sur la colonne ouverte. [%cal Ge1e7] }
      18... Rf7 { Une faute. Placer le fou en d8 tenait, et les Noirs étaient mieux. }
      19. h4 { Tal ajoute un pion à l'attaque. }
      19... Bb7 { Développement. }
      20. Bxf5 { Une deuxième pièce offerte, pour ouvrir la route de e7. [%csl Gf5] }
      20... Rxf5 { Accepté. }
      21. Rxe7 { La tour entre sur la septième. [%csl Ge7] [%cal Ge7g7] }
      21... Ne5 { Un beau coup défensif : la dame est attaquée. [%cal Ge5f3] }
      22. Qe4 { La dame attaque la tour f5. [%cal Ge4f5] }
      22... Qf8 { Attaque de la tour e7. }
      23. fxe5 { Le cavalier est pris. }
      23... Rf4 { Attaque de la dame. [%cal Gf4e4] }
      24. Qe3 { Elle attaque à son tour. }
      24... Rf3 { Encore. L'ordinateur préfère prendre la tour e7. }
      25. Qe2 { Elle attaque la tour f3. [%cal Ge2f3] }
      25... Qxe7 { Les Noirs prennent la tour. }
      26. Qxf3 { Les Blancs aussi. }
      26... dxe5 { Le fou est attaqué. }
      27. Re1 { Le fou est laissé, mais e5 est cloué devant la dame. [%cal Ge1e7] [%csl Re5] }
      27... Rd8 { Attaque de d5. }
      28. Rxe5 { Le pion tombe avec gain de temps. [%cal Ge5e7] }
      28... Qd6 { Une erreur. Prendre en d5 avec le fou était plus solide. }
      29. Qf4 { Tal menace la dernière rangée. [%cal Ge5e8] }
      29... Rf8 { Attaque de la dame. }
      30. Qe4 { Elle se centralise. [%cal Ge4h7] }
      30... b3 { Larsen cherche un échec. }
      31. axb3 { Pris. }
      31... Rf1+ { Un échec. }
      32. Kd2 { Le roi blanc avance sans peur. }
      32... Qb4+ { Un échec. Ramener la tour en f8 tenait plus longtemps. }
      33. c3 { Avec attaque de la dame. }
      33... Qd6 { Elle revient. }
      34. Bc5 { Une déviation ! La dame gardait la case e6. [%csl Gc5,Ge6] [%cal Gc5d6] }
      34... Qxc5 { Elle prend. }
      35. Re8+ { La tour entre au fond. [%cal Ge8g8] }
      35... Rf8 { Le seul coup. }
      36. Qe6+ { Un échec sur la diagonale. [%cal Ge6g8] }
      36... Kh8 { Le coin. }
      37. Qf7 { Le coup final. La tour f8 est clouée et attaquée deux fois. Les Noirs abandonnent. [%csl Rf8] [%cal Ge8f8,Gf7f8] }
      37... Qxd5+ { S'ils donnent la dame, }
      38. Qxd5 { les Blancs prennent, }
      38... Rxe8 { les Noirs prennent la tour, }
      39. Qxb7 { et la dame ramasse le fou. }
      39... Rg8 { Il reste une tour, }
      40. b4 { contre une dame et des pions. En une phrase : ouvrir les lignes d'abord, trouver les bons coups ensuite. }`,
    ),
    chapter(
      "Un pion rendu, une initiative gagnée",
      "rnbqkb1r/ppp2ppp/4pn2/8/2pP4/5NP1/PP2PP1P/RNBQKB1R w KQkq - 0 5",
      `{ Anand – Topalov, championnat du monde 2010, 4e partie. Une Catalane. Les Blancs laissent un pion et obtiennent autre chose. Quoi ? Après 1.d4 Nf6 2.c4 e6 3.Nf3 d5 4.g3 dxc4, trait aux Blancs. }
      5. Bg2 { Anand ne court pas après le pion. }
      5... Bb4+ { Un échec pour gagner du temps. }
      6. Bd2 { Échange proposé. }
      6... a5 { Les Noirs soutiennent leur fou. }
      7. Qc2 { La dame vise c4. [%cal Gc2c4] }
      7... Bxd2+ { Échange. }
      8. Qxd2 { Reprendre avec la dame : le cavalier b1 garde a3. }
      8... c6 { Les Noirs veulent garder leur pion. }
      9. a4 { Les Blancs arrêtent b7-b5. [%csl Gb5] }
      9... b5 { Quand même. Les pions noirs tiennent, mais les cases autour s'affaiblissent. }
      10. Na3 { Pression sur b5 et c4. [%cal Ga3b5,Ga3c4] }
      10... Bd7 { Le fou garde b5. }
      11. Ne5 { Pression sur c6 et c4. [%cal Ge5c4,Ge5c6] }
      11... Nd5 { Les Noirs se centralisent. }
      12. e4 { Le centre avance avec gain de temps. [%cal Ge4d5] }
      12... Nb4 { Le cavalier prend une bonne case. }
      13. O-O { Le roi est à l'abri. Les Blancs ont un pion de moins et un grand centre. }
      13... O-O { Les Noirs aussi. }
      14. Rfd1 { Chaque pièce blanche rejoint le jeu. }
      14... Be8 { Le fou défend c6, mais il est très passif. [%csl Re8] }
      15. d5 { La rupture. La structure s'ouvre au profit des pièces actives. [%cal Gd5c6] }
      15... Qd6 { Attaque du cavalier. }
      16. Ng4 { Il part vers le roi. [%cal Gg4h6] }
      16... Qc5 { La dame s'écarte. }
      17. Ne3 { Attaque de c4. [%cal Ge3c4] }
      17... N8a6 { Développement. }
      18. dxc6 { Le bon moment. }
      18... bxa4 { Les Noirs prennent ailleurs. }
      19. Naxc4 { Le pion est regagné. Le cavalier vise d6. [%csl Gc4] [%cal Gc4d6] }
      19... Bxc6 { Repris. }
      20. Rac1 { Une tour face à la dame. [%cal Gc1c5] }
      20... h6 { Une petite précaution qui deviendra une cible. [%csl Rh6] }
      21. Nd6 { Un avant-poste magnifique. La dame est aussi visée. [%csl Gd6] [%cal Gc1c5] }
      21... Qa7 { Elle quitte le côté roi. }
      22. Ng4 { Voilà la bascule : du jeu au centre à l'attaque. [%cal Gg4h6] }
      22... Rad8 { Une faute. Il fallait ramener le cavalier a6 en jeu. }
      23. Nxh6+ { Le sacrifice. [%csl Gh6] }
      23... gxh6 { Accepté. }
      24. Qxh6 { Les pièces noires sont toutes à l'aile dame. Le roi est seul. [%csl Rg8] }
      24... f6 { Une case de défense pour la dame, le long de la rangée. }
      25. e5 { Le fou g2 s'ouvre, et f6 est attaqué. [%cal Ge5f6,Gg2c6] }
      25... Bxg2 { Échange. Défendre avec la dame en g7 tenait mieux. }
      26. exf6 { Anand ne reprend pas. Le pion menace d'avancer en f7 avec échec, et il soutient la dame en g7. [%cal Gf6f7,Gh6g7] }
      26... Rxd6 { Les Noirs rendent du matériel. }
      27. Rxd6 { Les Blancs prennent. }
      27... Be4 { Le fou garde h7 et g6. }
      28. Rxe6 { Attaque du fou. [%cal Ge6e4] }
      28... Nd3 { Attaque de c1 et f2. }
      29. Rc2 { Une réponse simple. La dame noire défend mal ses deux cases. }
      29... Qh7 { Les Noirs proposent les dames. }
      30. f7+ { Un échec intermédiaire. [%cal Gf7g8] }
      30... Qxf7 { Bouger le roi coûtait encore plus cher. }
      31. Rxe4 { Une pièce de regagnée. }
      31... Qf5 { Attaque de la tour. }
      32. Re7 { La menace est mat en g7. Les Noirs abandonnent. [%cal Ge7g7,Gh6g7] }
      32... Qf7 { S'ils défendent, }
      33. Rxf7 { la dame tombe, }
      33... Kxf7 { le roi reprend, }
      34. Rc6 { et l'autre tour entre. En une phrase : un pion de moins pour des pièces actives, puis l'attaque du roi que personne ne défend. }`,
    ),
    chapter(
      "Préparer, sacrifier, convertir",
      "r1bqkb1r/1ppp1ppp/p1n5/4p3/B3n3/5N2/PPPP1PPP/RNBQ1RK1 w kq - 0 6",
      `{ Kasparov – Anand, championnat du monde 1995, 10e partie. Une espagnole ouverte. Tu vas voir trois phases très nettes : une préparation, une tempête, puis une finale. Après 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Nxe4, trait aux Blancs. }
      6. d4 { Les Blancs ouvrent aussitôt. [%cal Gf1e1] }
      6... b5 { Le fou est chassé. }
      7. Bb3 { Il vise f7. [%cal Gb3f7] }
      7... d5 { La diagonale est fermée. }
      8. dxe5 { Le pion est regagné. Il donne de l'espace aux Blancs. [%csl Ge5] }
      8... Be6 { Défense de d5. }
      9. Nbd2 { Attaque du cavalier e4. }
      9... Nc5 { Il attaque le fou b3. }
      10. c3 { Une fuite pour ce fou. }
      10... d4 { Les Noirs s'activent. }
      11. Ng5 { Un coup choquant : la dame pourrait prendre g5. [%csl Gg5] }
      11... dxc3 { Anand choisit une autre voie. }
      ( 11... Qxg5 { Si elle prend, } 12. Qf3 { la dame blanche attaque c6 et vise f7. Les Noirs doivent rendre du matériel. [%cal Gf3c6,Gf3f7] } )
      12. Nxe6 { Échange. }
      12... fxe6 { Repris. Le roi noir perd son pion f. [%csl Re8] }
      13. bxc3 { Repris. }
      13... Qd3 { La dame entre et attaque c3. [%cal Gd3c3] }
      14. Bc2 { Le coup préparé à la maison. Le fou chasse la dame et regarde h7. [%csl Gc2] [%cal Gc2h7] }
      14... Qxc3 { Accepté. }
      15. Nb3 { Kasparov offre la tour a1 ! [%csl Ga1] }
      15... Nxb3 { Les Noirs prennent. L'ordinateur juge la position équilibrée, mais il faut trouver tous les bons coups. }
      16. Bxb3 { Repris. Le fou vise e6. [%cal Gb3e6] }
      16... Nd4 { Un cavalier au centre, qui attaque le fou. }
      17. Qg4 { La dame vise e6 et g7. L'ordinateur préfère le fou en g5. [%cal Gg4e6,Gg4g7] }
      17... Qxa1 { Une faute très humaine. Prendre d'abord le fou b3 donnait l'avantage aux Noirs. }
      18. Bxe6 { Le roi ne peut plus roquer. [%csl Re8,Ge6] }
      18... Rd8 { La tour protège d7. }
      19. Bh6 { Le coup brillant. Le fou s'offre, et la tour f1 attaque la dame. [%csl Gh6] [%cal Gf1a1,Gh6g7] }
      19... Qc3 { La dame revient. Elle ne pouvait pas prendre en f1 sans danger. }
      ( 19... Qxf1+ { Si elle prend, } 20. Kxf1 { le fou h6 et la dame g4 gardent une forte attaque. } )
      20. Bxg7 { Une deuxième pièce entre. [%cal Gg7h8] }
      20... Qd3 { Elle protège g6. }
      21. Bxh8 { Le matériel revient. }
      21... Qg6 { Les Noirs cherchent l'échange des dames. }
      22. Bf6 { Attaque de la tour d8. [%cal Gf6d8] }
      22... Be7 { Défense. }
      23. Bxe7 { Échange. }
      23... Qxg4 { Les dames partent. C'est le moment de bascule : la tempête est finie. [%csl Gg4] }
      24. Bxg4 { Repris. }
      24... Kxe7 { Repris. Compte : les Blancs ont un pion de plus et un fou contre un cavalier. }
      25. Rc1 { La tour attaque c7. [%cal Gc1c7] }
      25... c6 { Défendu. }
      26. f4 { Les pions roi se mettent en marche. [%csl Ge5,Gf4] }
      26... a5 { Les Noirs font pareil de l'autre côté. }
      27. Kf2 { Le roi devient une pièce. }
      27... a4 { La course continue. }
      28. Ke3 { Attaque du cavalier. [%cal Ge3d4] }
      28... b4 { Les Noirs avancent. }
      29. Bd1 { Le fou garde a4 et b3. [%cal Gd1a4] }
      29... a3 { Le pion passe. }
      30. g4 { Les Blancs aussi. }
      30... Rd5 { La tour surveille e5. }
      31. Rc4 { Attaque de b4 et du cavalier. [%cal Gc4b4,Gc4d4] }
      31... c5 { Une erreur. Avancer en b3 compliquait la tâche. }
      32. Ke4 { Double attaque du roi. [%csl Ge4] [%cal Ge4d5,Ge4d4] }
      32... Rd8 { La tour recule. }
      33. Rxc5 { Un pion. }
      33... Ne6 { Attaque de c5 et f4. }
      34. Rd5 { Kasparov propose l'échange des tours : la finale de pions avancés est gagnée. }
      34... Rc8 { Refusé. }
      35. f5 { Le cavalier est chassé. }
      35... Rc4+ { Un échec. }
      36. Ke3 { Le roi évite tout. }
      36... Nc5 { Le cavalier cherche du jeu. }
      37. g5 { Trois pions avancent ensemble. [%csl Ge5,Gf5,Gg5] }
      37... Rc1 { Attaque du fou. }
      38. Rd6 { La tour coupe le roi noir. Les Noirs abandonnent. [%csl Gd6] }
      38... Kf8 { Si le roi recule, }
      39. f6 { les pions avancent, }
      39... b3 { un dernier essai, }
      40. Bxb3 { pris, }
      40... Nxb3 { repris, }
      41. e6 { et trois pions valent plus qu'une pièce. En une phrase : une idée préparée, un sacrifice pour bloquer le roi, puis une majorité de pions. }`,
    ),
    chapter(
      "Chacun sur son aile, jusqu'au bout",
      "r1bqkbnr/pppn1p1p/3p2p1/4p3/2PP4/6P1/PP2PPBP/RNBQK1NR w KQkq - 1 5",
      `{ Ivantchouk – Ioussoupov, match des Candidats 1991, 9e partie. Les Blancs vont gagner l'aile dame. Les Noirs vont tout miser sur le roi. Compare avec le module sur les structures fermées. Après 1.c4 e5 2.g3 d6 3.Bg2 g6 4.d4 Nd7, trait aux Blancs. }
      5. Nc3 { Développement. }
      5... Bg7 { Développement. }
      6. Nf3 { Développement. }
      6... Ngf6 { Développement. }
      7. O-O { À l'abri. }
      7... O-O { À l'abri aussi. }
      8. Qc2 { La dame regarde e4. }
      8... Re8 { La tour veut pousser e5-e4. }
      9. Rd1 { Face à d6. }
      9... c6 { Les Noirs gardent d5. }
      10. b3 { Une diagonale pour l'autre fou. }
      10... Qe7 { Les Noirs insistent sur la colonne e. }
      11. Ba3 { Le fou vise d6 et la dame. [%cal Ga3d6] }
      11... e4 { La position se ferme. Les plans deviennent clairs : aile dame pour les Blancs, aile roi pour les Noirs. [%csl Re4] }
      12. Ng5 { Attaque de e4. [%cal Gg5e4] }
      12... e3 { Le pion s'offre pour gêner f2. [%csl Re3] }
      13. f4 { Les Blancs refusent d'ouvrir leur roi. Mais e3 restera comme une arête. L'ordinateur préfère désormais les Noirs. }
      13... Nf8 { Le cavalier rejoint l'aile roi. }
      14. b4 { L'attaque de l'aile dame commence. [%cal Gb4b5] }
      14... Bf5 { Attaque de la dame. }
      15. Qb3 { Elle s'écarte. }
      15... h6 { Le cavalier est chassé. }
      16. Nf3 { Il recule. }
      16... Ng4 { Un poste devant le roi blanc. [%csl Gg4] [%cal Gg4f2,Gg4h2] }
      17. b5 { Chacun son aile. }
      17... g5 { Les Noirs aussi. [%cal Gg5f4] }
      18. bxc6 { Les Blancs ouvrent. }
      18... bxc6 { Repris. }
      19. Ne5 { Un cavalier au milieu, qui bouche tout. [%csl Ge5] }
      19... gxf4 { Les Noirs prennent. }
      20. Nxc6 { Attaque de la dame. [%cal Gc6e7] }
      20... Qg5 { La dame passe à l'aile roi, avec gain de place. [%csl Gg5] }
      21. Bxd6 { Les Blancs gagnent l'aile dame, comme prévu. }
      21... Ng6 { Un attaquant de plus. Les Noirs ne regardent même plus leur aile dame. }
      22. Nd5 { Attaque de e3 et f4. [%cal Gd5e3,Gd5f4] }
      22... Qh5 { La dame vise h2. [%cal Gh5h2] }
      23. h4 { Une défense courageuse. }
      23... Nxh4 { Le sacrifice. Voici la bascule du plan vers le calcul. [%csl Gh4] }
      24. gxh4 { Accepté. }
      24... Qxh4 { La dame vise h2 et f2. Le roi blanc n'a plus de pions devant lui. [%csl Rg1] [%cal Gh4h2,Gh4f2] }
      25. Nde7+ { Un échec pour gagner f5. L'autre cavalier était plus fort en e7. }
      25... Kh8 { Le roi s'écarte. }
      26. Nxf5 { Les Blancs ont deux pièces de plus ! }
      26... Qh2+ { Un échec. }
      27. Kf1 { Forcé. Le pion e3 enlève des cases au roi. [%csl Re3,Rf1] }
      27... Re6 { Une nouvelle pièce arrive. La tour vise g6. [%cal Ge6g6] }
      28. Qb7 { Attaque de la tour a8. Il fallait défendre en ramenant le fou en f6. }
      28... Rg6 { Les Noirs laissent la tour, et même avec échec ! [%csl Gg6] [%cal Gg6g2] }
      29. Qxa8+ { Accepté. }
      29... Kh7 { Le roi s'écarte. La dame et la tour visent g2. [%cal Gh2g2,Gg6g2] }
      30. Qg8+ { La faute décisive, un sacrifice pour rien. L'ordinateur trouve encore un gain avec le cavalier f5 en e7 ! }
      30... Kxg8 { Accepté. }
      31. Nce7+ { Une fourchette du roi et de la tour. [%cal Ge7g8,Ge7g6] }
      31... Kh7 { Le roi s'écarte. }
      32. Nxg6 { La tour tombe. }
      32... fxg6 { Repris, avec attaque de f5. }
      33. Nxg7 { Les Blancs ont beaucoup de pièces, mais aucune près du roi. }
      33... Nf2 { Un coup calme et terrible. La menace est de venir en h3, puis mat en g1. [%csl Gf2] [%cal Gf2h3] }
      34. Bxf4 { Les Blancs attaquent la dame. }
      34... Qxf4 { Prise. }
      35. Ne6 { Attaque de la dame. }
      35... Qh2 { Elle revient à son poste. [%cal Gh2g1] }
      36. Rdb1 { Une fuite pour le roi par e1. }
      36... Nh3 { La menace est mat en g1. [%cal Gh2g1] }
      37. Rb7+ { Un échec pour gagner du temps. }
      37... Kg8 { Il s'écarte. }
      38. Rb8+ { Encore un, mais la dame voit b8. [%cal Gh2b8] }
      38... Qxb8 { Prise. }
      39. Bxh3 { Le cavalier est pris. }
      39... Qg3 { Deux menaces de mat, et les Blancs abandonnent. [%csl Gg3] [%cal Gg3f2,Gg3h3] }
      40. a3 { Un coup quelconque, }
      40... Qf2# { et c'est mat, grâce au pion e3. En une phrase : un pion planté en e3, puis toutes les pièces contre le roi, quel que soit le prix. }`,
    ),
    chapter(
      "À retenir",
      "2rq1rk1/pb1n1ppp/2pbpn2/1p4N1/3P4/P1NBP3/1PQ2PPP/R1B2RK1 b - - 2 12",
      `{ Tu as fini le programme. Pour lire une partie, pose toujours les mêmes questions. Quelle est la structure ? Quel est le plan ? À quel moment faut-il calculer ?

      Puis résume la partie en une phrase. Si tu y arrives, tu l'as comprise.

      Dernier test. Aronian – Anand, Wijk aan Zee 2013. Après douze coups, les Blancs attaquent h7. Faut-il défendre ? Regarde les deux fous noirs, puis trouve le coup. Trait aux Noirs. [%csl Gb7,Gd6,Rh7] }
      12... c5 { Oui. Les Noirs laissent h7 et ouvrent tout. C'est le coup qui libère le fou b7. [%cal Gb7g2,Gc8c2] }
      13. Nxh7 { Un pion, et la tour f8 est attaquée. Mais ce cavalier quitte la défense. [%csl Rh7] }
      13... Ng4 { Le calcul commence. Le cavalier vise h2. [%cal Gg4h2,Gd6h2] }
      14. f4 { Les Blancs ferment la diagonale. }
      14... cxd4 { Les Noirs ouvrent l'autre. }
      15. exd4 { Repris. }
      15... Bc5 { Le coup magnifique. Le fou s'offre pour atteindre le roi. [%csl Gc5] [%cal Gc5g1] }
      16. Be2 { Attaque du cavalier g4. }
      ( 16. dxc5 { Si les Blancs prennent, } 16... Nxc5 { le fou d3 est attaqué deux fois, et le cavalier h7 reste en danger. [%cal Gc5d3,Gd8d3] } )
      16... Nde5 { Un deuxième cadeau. [%csl Ge5] }
      17. Bxg4 { Les Blancs prennent l'autre. }
      ( 17. fxe5 { Si le pion prend, } 17... Qxd4+ { la dame arrive avec échec, et le roi est encerclé. [%cal Gd4g1] } )
      17... Bxd4+ { L'échec attendu. }
      18. Kh1 { Le coin. }
      18... Nxg4 { La pièce est regagnée. Trois pièces noires entourent le roi. [%csl Rh1] [%cal Gb7g2,Gg4h2] }
      19. Nxf8 { Les Blancs prennent la tour. }
      19... f5 { Un coup calme ! Les Noirs n'ont pas besoin de se presser. Ils soutiennent g4 et ouvrent la route de la dame. [%csl Gf5] }
      20. Ng6 { Le cavalier revient aider. }
      20... Qf6 { La dame l'attaque, et vise h4 et h6. [%cal Gf6g6,Gf6h6] }
      21. h3 { Attaque de g4. }
      21... Qxg6 { Les Noirs prennent. }
      22. Qe2 { Les Blancs attaquent e6, b5 et g4. }
      22... Qh5 { La menace est de prendre en h3. [%cal Gh5h3] }
      23. Qd3 { Une faute. La tour en f3 tenait plus longtemps. }
      23... Be3 { Le fou coupe la dame blanche de h3. Les Blancs abandonnent. [%csl Ge3] [%cal Rd3h3,Gh5h3] }
      24. Qe4 { S'ils offrent la dame, }
      24... Bxe4 { le fou la prend, }
      25. Nxe4 { les Blancs reprennent, }
      25... fxe4 { les Noirs aussi, et tout est fini. En une phrase : ouvrir les deux diagonales, puis donner du matériel pour gagner du temps. }`,
    ),
  ],
};
