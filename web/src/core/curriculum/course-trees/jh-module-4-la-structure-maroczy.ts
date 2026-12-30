import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la structure Maroczy : étouffer avec c4 et e4, ou trouver la rupture qui libère.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const MAROCZY: CourseTree = {
  chapters: [
    chapter(
      "Comment naît l'étau",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Une sicilienne. Les Noirs jouent g6 tôt, avant d'attaquer e4 par Nf6. Les Blancs en profitent. Guette leur cinquième coup. }
      1. e4 { Le centre. }
      1... c5 { Les Noirs contestent d4. }
      2. Nf3 { Développement. }
      2... Nc6 { Développement. }
      3. d4 { Les Blancs ouvrent. }
      3... cxd4 { Échange. }
      4. Nxd4 { Le cavalier reprend. }
      4... g6 { Le fou ira en g7. Mais e4 n'est pas attaqué, donc le cavalier b1 n'a pas besoin de sortir tout de suite. }
      5. c4 { L'étau de Maroczy. Les pions c4 et e4 tiennent la case d5. [%csl Gc4,Ge4,Gd5] }
      5... Bg7 { Le fou regarde d4. }
      6. Be3 { Le cavalier est protégé. }
      6... Nf6 { Développement. }
      7. Nc3 { e4 aussi est protégé. }
      7... O-O { Le roi à l'abri. }
      8. Be2 { Développement. }
      8... d6 { Les Noirs restent en retrait. }
      9. O-O { Pareil. }
      9... Bd7 { Fais le bilan. Les Noirs n'ont pas de faiblesse, mais ils manquent de place. Deux coups les libéreraient : d5 et b5. Les Blancs les empêchent, évitent les échanges inutiles, puis avancent. Les Noirs cherchent des échanges et la bonne rupture. [%csl Yd5,Yb5] }`,
    ),
    chapter(
      "Serrer sans se presser",
      "3q1rk1/r3ppbp/bpnp2p1/p1nN2B1/2P1P3/2N5/PP1Q1PPP/3RRBK1 w - - 6 18",
      `{ Keres – Letelier, Buenos Aires 1964. Les Blancs ont l'espace et un cavalier en d5. Les Noirs n'ont aucune rupture. Regarde comment Keres joue des deux côtés avant de frapper. Trait aux Blancs. [%csl Gd5,Gc4,Ge4] }
      18. h4 { L'aile roi d'abord. [%cal Gh4h5] }
      18... h5 { Les Noirs arrêtent le pion. La case g5 devient blanche pour toujours. [%csl Gg5] }
      19. b3 { Protection de c4. Plus rien ne bouge. }
      19... Rb7 { La tour vise b5. }
      20. Rb1 { Les Blancs préparent leur réponse à l'aile dame. }
      20... Ne6 { Les Noirs cherchent un échange. }
      21. Be3 { Refusé. Le camp qui a l'espace garde ses pièces. }
      21... Rb8 { Attente. }
      22. a3 { b4 devient possible. [%cal Gb3b4] }
      22... Ne5 { Le cavalier vise g4. }
      23. Be2 { On le surveille. }
      23... Ng4 { Il y va. }
      24. Bxg4 { Cet échange-là est bon : il abîme les pions noirs. }
      24... hxg4 { Un pion isolé en g4. [%csl Rg4] }
      25. Qe2 { Il est déjà attaqué. [%cal Ge2g4] }
      25... Nc5 { Les Noirs visent b3 et e4. }
      26. Bg5 { Le fou vise e7. [%cal Gg5e7] }
      26... Re8 { Défense. }
      27. Qxg4 { Le pion tombe. }
      27... a4 { Les Noirs cassent à l'aile dame, faute de mieux. }
      28. Nxa4 { Accepté. }
      28... Nxa4 { Échange. }
      29. bxa4 { Reprise. Les pions a sont doublés, mais ce sont des pions. }
      29... Bxc4 { Un pion repris. }
      30. h5 { Et l'attaque du début revient. [%cal Gh5g6] }
      30... Bxd5 { Le grand cavalier disparaît. }
      31. exd5 { La colonne e s'ouvre. e7 est faible. [%csl Re7] }
      31... Qc7 { L'erreur. La dame ne protège pas assez e6. Il fallait Qc8. }
      32. hxg6 { Le roi est ouvert. Les Noirs abandonnent. [%csl Rg8] }
      32... fxg6 { S'ils reprennent, }
      33. Qe6+ { la dame entre par le trou. [%csl Ge6] }
      33... Kf8 { Le roi se serre. }
      34. Re4 { Une tour arrive par la colonne e. }
      34... Qc3 { Les Noirs cherchent un échec. }
      35. Bxe7+ { Et e7 tombe, avec échec. Les Noirs n'ont jamais joué d5 ni b5. C'est tout le plan. }`,
    ),
    chapter(
      "Le bon échange, puis f4-f5",
      "r2q1rk1/pp1nppbp/2bp2p1/8/2PBP3/2NQ4/PP2BPPP/2R2RK1 w - - 3 13",
      `{ Smyslov – Golz, Polanica Zdroj 1968. « Évite les échanges » n'est pas une loi. Ici, Smyslov échange un fou : celui qui protège le roi noir. Ensuite, son espace devient une attaque. Trait aux Blancs. [%csl Yg7] }
      13. Bxg7 { Le défenseur des cases noires s'en va. }
      13... Kxg7 { Le roi le remplace. [%csl Rf6,Rh6] }
      14. b4 { Les Blancs gagnent encore de la place. }
      14... Nf6 { Le cavalier attaque e4. }
      15. Kh1 { Le roi quitte la diagonale g1-a7. f4 devient jouable. }
      15... a5 { L'erreur. a6 préparait b5. Ici, le pion laisse la case b6. [%csl Rb6] }
      16. b5 { Fermé. Les Noirs n'auront plus de rupture à gauche. }
      16... Bd7 { Le fou recule. }
      17. f4 { L'autre aile. [%cal Gf4f5] }
      17... Be6 { Les Noirs surveillent f5 et c4. }
      18. Qd4 { Dame et roi sur la même diagonale. [%cal Gd4g7] }
      18... Kg8 { Le roi s'écarte. }
      19. f5 { L'étau s'élargit. [%csl Gf5] }
      19... Bc8 { Toutes les pièces noires sont sur les deux dernières rangées, ou presque. }
      20. Rcd1 { La tour vient au centre. }
      20... Nd7 { Le cavalier cherche e5. }
      21. Nd5 { La grande case. [%csl Gd5] }
      21... f6 { Les Noirs protègent, mais e6 et g6 s'affaiblissent. }
      22. b6 { Le dernier verrou. La tour a8 et le fou c8 ne sortiront plus facilement. [%csl Gb6] }
      22... Nc5 { Un cavalier actif, seul. }
      23. fxg6 { Ouverture. }
      23... hxg6 { Reprise. }
      24. e5 { Le deuxième coup de bélier. [%cal Ge5f6] }
      24... fxe5 { Forcé en pratique. }
      25. Rxf8+ { Bien, mais Qh4 tout de suite gagnait plus vite. }
      25... Qxf8 { Reprise. }
      26. Qh4 { La dame attaque e7 et le roi. [%cal Gh4e7] }
      26... Kg7 { Le roi se défend lui-même. }
      27. Rf1 { La colonne f. [%cal Gf1f8] }
      27... Bf5 { Bouché. }
      28. g4 { Le fou est chassé. }
      28... Be4+ { Il donne échec au passage. }
      29. Kg1 { Le roi revient. }
      29... Qd8 { La dame garde e7. }
      30. Nxe7 { Le cavalier prend quand même. }
      30... Nd7 { Les Noirs visent b6 et f6. }
      31. c5 { Le pion de l'étau ouvre la route au fou. [%cal Ge2c4] }
      31... d5 { La rupture tant attendue, mais trop tard. }
      32. Bb5 { Le fou attaque le défenseur. [%cal Gb5d7] }
      32... Nxc5 { La faute. Le cavalier quitte f6. Il fallait Qh8. }
      33. Qf6+ { La dame entre par une case noire. [%csl Gf6] }
      33... Kh7 { Le roi fuit. }
      34. Qf7+ { Encore. Qxe5 était plus fort, mais les Noirs vont se tromper. }
      34... Kh8 { La mauvaise case. Kh6 résistait. }
      35. Rf3 { Les Noirs abandonnent. La tour va en h3. [%cal Gf3h3] }
      35... Qxe7 { S'ils prennent le cavalier, }
      36. Rh3+ { la tour donne échec. }
      36... Qh4 { La dame se sacrifie. }
      37. Rxh4# { Mat. Le fou échangé au premier coup n'était plus là pour garder f6 et h6. }`,
    ),
    chapter(
      "Quand les Noirs jouent b5 trop tôt",
      "r1r3k1/1p2ppbp/p2pbnp1/q5B1/2P1P3/1PNB4/P2Q1PPP/2R2RK1 w - - 0 14",
      `{ Ivanchuk – Tiviakov, Benidorm 2008, partie rapide. Les Noirs préparent b5 avec toutes leurs pièces. Le coup a l'air de marcher. Un détail tactique le rend perdant. Trait aux Blancs. [%csl Yb5] }
      14. Rfe1 { Les Blancs protègent e4 et attendent. }
      14... Rc5 { La tour vise b5. [%cal Rc5b5] }
      15. Be3 { Chassée. }
      15... Rc6 { Elle recule. }
      16. h3 { Le fou e6 et le cavalier perdent g4. }
      16... Nd7 { Le cavalier ouvre la diagonale du fou g7. }
      17. Bf1 { Le fou protège c4 et g2. }
      17... Bxc3 { Les Noirs donnent leur bon fou pour gagner du temps. }
      18. Rxc3 { Accepté. Les cases noires du roi sont nues. [%csl Rh6,Rg7] }
      18... b5 { La rupture. }
      19. Rec1 { Les Blancs renforcent tranquillement. [%cal Gc1c6] }
      19... Rac8 { Les Noirs aussi. }
      20. cxb5 { Prise. Les tours s'attaquent. }
      20... Rxc3 { Les Noirs prennent la tour, et pensent reprendre b5 après. }
      21. bxa6 { Le coup intermédiaire. La tour c3 est toujours attaquée, et ce pion est passé. [%csl Ga6] [%cal Gd2c3] }
      21... Nf6 { Les Noirs attaquent e4. }
      22. f3 { Solide. Rxc3 était encore plus simple. }
      22... R3c5 { L'erreur. Bd7 résistait. }
      23. Rxc5 { Échange. }
      23... Rxc5 { Reprise. La dame et la tour sont côte à côte. [%csl Ra5,Rc5] }
      24. b4 { Une fourchette de pion. [%cal Gb4a5,Gb4c5] }
      24... Qa3 { La dame se sauve. }
      25. bxc5 { La tour tombe. }
      25... dxc5 { Reprise. }
      26. Bh6 { Le fou s'installe sur les cases noires. La menace est Qd8+. [%cal Gh6f8,Gd2d8] }
      26... Nd7 { Les Noirs couvrent. }
      27. Bb5 { Le défenseur est attaqué. Les Noirs abandonnent. [%cal Gb5d7] }
      27... Kh8 { Si le roi s'écarte, }
      28. Bxd7 { le cavalier tombe. }
      28... Qxa6 { Un pion repris. }
      29. Bxe6 { Encore une pièce. Avant de jouer b5, compte les prises jusqu'au bout. Le pion c4 peut devenir un pion passé en a6. }`,
    ),
    chapter(
      "Pour les Noirs : la rupture bien préparée",
      "2rqr1k1/1p1bppbp/p2p1np1/8/1PPBP3/P1N2P2/4B1PP/2RQ1RK1 b - - 0 14",
      `{ Short – Larsen, Naestved 1985. Larsen a tout placé avant de frapper : une tour en c8, une autre en e8. Le fou g7 change de diagonale. Trait aux Noirs. [%cal Gg7h6] }
      14... Bh6 { Le fou attaque la tour c1. [%cal Gh6c1] }
      15. Rc2 { Elle s'écarte. }
      15... Be6 { La pression sur c4. [%cal Ge6c4] }
      16. Nd5 { Les Blancs prennent leur case. }
      16... Nxd5 { Les Noirs échangent : c'est leur camp qui en a besoin. }
      17. exd5 { Le pion e quitte e4. La tour e8 se réveille. [%cal Ge8e2] }
      17... Bd7 { Le fou recule sur une bonne diagonale. [%cal Gd7a4] }
      18. Rc3 { Défense. }
      18... e6 { La rupture. [%cal Ge6d5] }
      19. dxe6 { Prise. }
      19... Rxe6 { La colonne e est noire. Le fou e2 est visé. [%cal Ge6e2] }
      20. c5 { Les Blancs veulent avancer. }
      20... Ba4 { Un coup magnifique. Le fou attaque la dame. Il se laisse prendre. [%csl Ga4] }
      21. Qxa4 { Les Blancs prennent. La dame ne garde plus e2 ni d4. }
      21... dxc5 { Le fou d4 est attaqué. [%cal Gd8d4] }
      22. bxc5 { Les Blancs prennent. }
      22... Rxe2 { Les Noirs ont récupéré leur pièce, et leur tour est en deuxième rangée. [%csl Ge2] }
      23. Qc4 { La faute. Bf2 tenait encore. }
      23... b5 { La rupture qui complète l'autre. La dame est attaquée. Les Blancs abandonnent. [%cal Gb5c4] }
      24. cxb6 { S'ils prennent en passant, }
      ( 24. Qxe2 { Si la dame prend la tour, } 24... Qxd4+ { le fou tombe avec échec, et la tour c3 sera la suivante. } )
      24... Rxc4 { la dame est perdue. }
      25. Rxc4 { Une tour pour elle. }
      25... Rc2 { Un coup élégant. La tour c4 doit garder le fou d4 : on l'attire ailleurs. [%cal Gc2c4] }
      26. Rxc2 { Prise. }
      26... Qxd4+ { Et la dame prend avec échec. }
      27. Kh1 { Le roi s'écarte. }
      27... Qxb6 { Une dame et un fou contre deux tours. Deux ruptures, e6 et b5, ont suffi. Mais seulement après avoir placé les tours. }`,
    ),
    chapter(
      "Pour les Noirs : b5 au bon moment",
      "r1r3k1/pp2ppbp/3pbnp1/q7/2P1P3/2N1B3/PP1QBPPP/2R2RK1 w - - 9 13",
      `{ Ivanchuk – Anand, Moscou 1994, partie rapide. Compare avec Tiviakov. Même structure, même poussée b5. Cette fois, le fou g7 est toujours là. Trait aux Blancs. [%csl Gg7] }
      13. b3 { Protection de c4. }
      13... a6 { Les Noirs préparent b5. [%cal Ga6b5] }
      14. f4 { Les Blancs attaquent au lieu de l'empêcher. }
      14... b5 { La rupture. }
      15. f5 { La contre-attaque. Le fou est chassé. }
      15... Bd7 { Il soutient b5. }
      16. b4 { Ivanchuk sacrifie un pion pour garder l'élan. }
      16... Qxb4 { Accepté. }
      17. e5 { Le centre explose. [%cal Ge5f6] }
      17... dxe5 { Prise. }
      18. fxg6 { Ouverture. }
      18... Be6 { Un coup froid. Le fou garde f7 et regarde c4. [%cal Ge6c4] }
      19. gxf7+ { Un échec. }
      19... Bxf7 { Le roi noir est ouvert, mais bien entouré. }
      20. Bh6 { Les Blancs échangent le défenseur. }
      20... Bxh6 { D'accord. }
      21. Qxh6 { La dame est près du roi. }
      21... Bxc4 { Et c4 tombe. L'étau n'existe plus. [%csl Gc4] }
      22. Qg5+ { Les Blancs cherchent. }
      22... Kh8 { Le roi est en sûreté dans le coin. }
      23. Rxf6 { La faute : un sacrifice qui ne marche pas. Il fallait Qxe5. }
      23... Rg8 { Un coup intermédiaire : la dame d'abord. [%cal Gg8g5] }
      24. Qxe5 { Elle fuit. }
      24... exf6 { La tour est prise. }
      25. Qxf6+ { Un échec, un pion. }
      25... Rg7 { Paré. }
      26. Qd4 { La dame revient. }
      26... Rc8 { Une petite imprécision. Qb2 était plus fort. }
      27. Ne4 { Le cavalier cherche f6. }
      27... Qe7 { Défense. }
      28. Bxc4 { Les Blancs prennent le fou. }
      28... Qa7 { La réponse : les dames s'échangent, et le fou c4 reste en prise. [%cal Ga7d4,Gc8c4] }
      29. Qxa7 { Échange. }
      29... Rxa7 { Reprise. }
      30. Re1 { La tour prend la colonne ouverte. }
      30... Rxc4 { Une tour contre un cavalier. Les Noirs ont la qualité et deux pions liés à gauche. [%csl Ga6,Gb5] }
      31. Nd6 { Le cavalier attaque. }
      31... Rc2 { La tour entre. }
      32. Nf5 { Encore une menace. }
      32... Ra8 { La première rangée est gardée. }
      33. a3 { Les Blancs protègent leur dernier pion. }
      33... Rc3 { Les Blancs abandonnent. }
      34. Re7 { S'ils attaquent, }
      34... Rf8 { les Noirs gagnent un temps sur le cavalier. }
      35. g4 { Il est protégé. }
      35... Rxa3 { Le pion a tombe, et les pions noirs vont courir. b5 marche quand les pièces derrière sont prêtes : fou en g7, tour en c8, fou sur c4. }`,
    ),
    chapter(
      "À retenir",
      "1r1q1rk1/3nppbp/ppnpb1p1/3N4/2P1P3/1N2BP2/PP1QB1PP/2RR3K w - - 6 17",
      `{ Avec l'étau : garde tes pièces, garde d5, empêche b5 et d5. Puis attaque sur l'aile où tu as le plus de place.

      Contre l'étau : échange des pièces, place tes tours, et ne casse que si le calcul le permet.

      Dernier test : Petrosian – Venalainen, Olympiade de Nice 1974. Les Noirs cherchent des échanges. Lesquels acceptes-tu ? Trait aux Blancs. [%csl Gd5,Gc4,Ge4] }
      17. Nd4 { Les Blancs centralisent. L'échange du fou g7 les arrange. }
      17... Nxd4 { Échange. }
      18. Bxd4 { Reprise. }
      18... Bxd4 { Le défenseur du roi noir s'en va. }
      19. Qxd4 { La réponse : oui à l'échange du fou g7, non à celui du cavalier d5. [%csl Gd5] }
      19... Re8 { Les Noirs gardent e7. }
      20. Rc3 { La tour pourra glisser sur la troisième rangée. [%cal Gc3h3] }
      20... Qc8 { La dame cherche c5. }
      21. f4 { La place à droite. [%cal Gf4f5] }
      21... Qc5 { Les Noirs veulent les dames. }
      22. Qd2 { Non. }
      22... Rbc8 { Attente. }
      23. Rdc1 { Les Blancs aussi. }
      23... Qf2 { L'erreur. La dame part seule. Il fallait prendre en d5. }
      24. Rf1 { Elle est chassée. [%cal Gf1f2] }
      24... Qh4 { Elle reste loin de son camp. [%csl Rh4] }
      25. f5 { Le fou est attaqué, et la quatrième rangée s'ouvre. [%cal Gf5e6] }
      25... Bxd5 { Prise. }
      26. exd5 { Les Noirs abandonnent. C'est tôt, mais la dame est en danger. }
      26... Nf6 { Si le cavalier vient l'aider, }
      27. Rh3 { la tour la chasse. [%cal Gh3h4] }
      27... Qe4 { Elle n'a presque plus de cases. }
      28. fxg6 { On ouvre. }
      28... fxg6 { Reprise. }
      29. Bd3 { La dame est attaquée au milieu de l'échiquier, et g6 aussi est visé. Les Blancs avaient l'espace. La dame noire, elle, n'en avait pas. }`,
    ),
  ],
};
