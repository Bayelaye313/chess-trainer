import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur le calcul et l'intuition : savoir quand juger la position et quand calculer chaque coup.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const CALCUL_INTUITION: CourseTree = {
  chapters: [
    chapter(
      "D'abord sentir, ensuite calculer",
      "r1bq1rk1/pp2bppp/2n1pn2/2pp4/4P3/3P1NP1/PPPN1PBP/R1BQ1RK1 w - - 6 8",
      `{ Fischer – Myagmarsuren, Sousse 1967. Le centre va se fermer. Tant que personne n'attaque rien, tu joues avec des idées simples : chacun de son côté. Au premier coup qui menace, tu calcules. Repère ce moment. Trait aux Blancs. [%csl Ge5] }
      8. e5 { Intuition : le centre fermé, les Blancs joueront à droite, les Noirs à gauche. [%csl Ge5] }
      8... Nd7 { Le cavalier attaque e5. }
      9. Re1 { Protégé. }
      9... b5 { Les Noirs partent à gauche. }
      10. Nf1 { Le cavalier va vers l'aile roi. }
      10... b4 { Ils avancent. }
      11. h4 { Fischer gagne de l'espace à droite. [%csl Gh4] }
      11... a5 { Ils avancent encore. }
      12. Bf4 { Le fou garde e5. }
      12... a4 { Encore. }
      13. a3 { Un frein, pour ne pas laisser le pion venir en a3. }
      13... bxa3 { Échange. }
      14. bxa3 { Repris. }
      14... Na5 { Le cavalier vise les cases blanches. }
      15. Ne3 { Le cavalier regarde g4 et d5. }
      15... Ba6 { Le fou vise d3. }
      16. Bh3 { Le fou regarde e6. Rien de forcé pour l'instant. [%cal Gh3e6] }
      16... d4 { Attaque du cavalier. }
      17. Nf1 { Il recule. La case e4 est libre. [%csl Ge4] }
      17... Nb6 { Les Noirs visent d5. }
      18. Ng5 { Voilà le moment ! Le cavalier attaque f7, h7 et e6. À partir d'ici, on calcule. [%csl Gg5] [%cal Gg5h7,Gg5e6] }
      18... Nd5 { Le fou est attaqué. }
      19. Bd2 { Il se sauve. L'ordinateur préfère la dame en h5 sans attendre. }
      19... Bxg5 { Les Noirs éliminent le cavalier. }
      20. Bxg5 { Mais ils n'ont plus de fou des cases noires. [%csl Rf6,Rh6] }
      20... Qd7 { La dame s'écarte. }
      21. Qh5 { La dame entre. [%cal Gh5h7] }
      21... Rfc8 { Imprécis : le fou en b7 tenait l'équilibre. }
      22. Nd2 { Le dernier cavalier arrive. [%cal Gd2e4] }
      22... Nc3 { Un cavalier avancé, mais loin de son roi. }
      23. Bf6 { Le coup clé. Prendre ce fou ouvrirait la colonne g. [%csl Gf6] }
      23... Qe8 { Les Noirs protègent leur dernière rangée. }
      ( 23... gxf6 { Si les Noirs prennent, } 24. exf6 { le pion menace la dame en g5, puis en g7. } 24... Kh8 { Le roi s'écarte, } 25. Nf3 { et le cavalier arrive en g5 ou en e5. } )
      24. Ne4 { Une pièce de plus vers f6 et g5. }
      24... g6 { La dame est attaquée, mais h6 devient une case blanche. [%csl Rh6] }
      25. Qg5 { Elle vise h6. [%cal Gg5h6] }
      25... Nxe4 { Échange du cavalier. }
      26. Rxe4 { La tour aussi pourra venir en h4. }
      26... c4 { Les Noirs cherchent une course. }
      27. h5 { Fischer ouvre la colonne h. [%cal Gh5g6] }
      27... cxd3 { Ils prennent. }
      28. Rh4 { La tour regarde h7. [%cal Gh4h7] }
      28... Ra7 { Une défense de la septième rangée. La tour c8 en c7 était meilleure. }
      29. Bg2 { Le coup le plus calme de la partie. Le fou va arriver en e4. [%cal Gg2e4] }
      29... dxc2 { Les Noirs vont faire une dame... un coup trop tard. Il fallait jouer la dame en f8. }
      30. Qh6 { Menace de mat en g7. [%cal Gh6g7] }
      30... Qf8 { La seule défense. Et maintenant ? }
      31. Qxh7+ { La dame se sacrifie. Les Noirs abandonnent. }
      31... Kxh7 { S'ils la prennent, }
      32. hxg6+ { échec double, par le pion et par la tour. [%cal Gh4h7] }
      32... Kxg6 { Le roi reprend, }
      33. Be4# { et le fou donne mat. Le coup calme du fou en g2 servait à cela. Une fois les menaces là, chaque coup a été compté. }`,
    ),
    chapter(
      "Regarder le coup que l'adversaire a oublié",
      "r2qr1k1/p4pbp/bpn2np1/3pp3/3P4/BPN1P1P1/P2QNPBP/R4RK1 w - - 0 13",
      `{ R. Byrne – Fischer, New York 1963. Les Noirs ont un pion isolé en d5, mais toutes leurs pièces sont actives. Il faut agir avant que les Blancs se regroupent. Trait aux Blancs. [%csl Gd5] }
      13. dxe5 { Les Blancs isolent le pion d5. }
      13... Nxe5 { Le cavalier vise d3. [%cal Ge5d3] }
      14. Rfd1 { Un coup naturel. Mais f2 perd un défenseur. [%csl Rf2] }
      14... Nd3 { Le cavalier s'installe et regarde f2. [%csl Gd3] [%cal Gd3f2] }
      15. Qc2 { Attaque du cavalier. Les Blancs croient gagner une pièce. }
      15... Nxf2 { Le sacrifice. Fischer a vu plus loin que la prise. }
      16. Kxf2 { Accepté. }
      16... Ng4+ { Le deuxième cavalier arrive avec échec. [%cal Gg4e3] }
      17. Kg1 { Le roi recule. }
      17... Nxe3 { Il attaque la dame, la tour et le fou g2. [%cal Ge3c2,Ge3d1,Ge3g2] }
      18. Qd2 { La dame attaque le cavalier. Tout le monde attend qu'il prenne la tour d1. }
      18... Nxg2 { Mais non ! Ce qui compte, c'est le défenseur des cases blanches. [%csl Rh3,Rg2] }
      ( 18... Nxd1 { Prendre la tour était le coup attendu, } 19. Rxd1 { et les Blancs tiennent bien mieux, car leur fou garde le roi. } )
      19. Kxg2 { Repris. }
      19... d4 { Le pion ouvre la grande diagonale. [%cal Gb7g2] }
      20. Nxd4 { Les Blancs prennent. }
      20... Bb7+ { Le fou entre dans la diagonale. [%csl Gb7] }
      21. Kf1 { Le roi recule. }
      21... Qd7 { Un coup calme, et les Blancs abandonnent ! Ils ont pourtant une pièce de plus. [%cal Gd7h3] }
      22. Ndb5 { Si le cavalier se sauve, }
      ( 22. Qf2 { Si la dame défend, } 22... Qh3+ { la dame donne échec, } 23. Kg1 { le roi recule, } 23... Re1+ { et la tour se sacrifie : } 24. Rxe1 { après la prise, } 24... Bxd4 { le fou prend et cloue la dame. Le mat en g2 suit. } )
      22... Qh3+ { la dame entre. }
      23. Kg1 { Le roi recule, }
      23... Bh6 { et la dame blanche est perdue : si elle quitte la défense de g2, c'est mat. Fischer avait calculé jusqu'au coup calme. C'est souvent là que les autres s'arrêtent. }`,
    ),
    chapter(
      "Compter les pièces qui visent le roi",
      "r2r2k1/1b2qppp/p1nbpn2/1p6/1P6/P1NBPN2/1B2QPPP/R3K2R w KQ - 4 15",
      `{ Rotlewi – Rubinstein, Łódź 1907. La position est presque symétrique. Mais les Noirs ont un temps d'avance, et leurs deux fous regardent le roi blanc. Trait aux Blancs. [%cal Gb7g2,Gd6h2] }
      15. O-O { Le roi s'installe... en face des deux fous. }
      15... Ne5 { L'intuition : échanger le cavalier qui défend h2. [%csl Rf3] }
      16. Nxe5 { Accepté. }
      16... Bxe5 { Le fou vise h2. [%cal Ge5h2] }
      17. f4 { Les Blancs chassent le fou, mais ouvrent e3 et la diagonale g1. [%csl Rg1] }
      17... Bc7 { Il recule. Il reviendra. }
      18. e4 { Les Blancs avancent. }
      18... Rac8 { Toutes les pièces noires jouent. [%csl Gc8,Gd8] }
      19. e5 { Une ouverture de trop. Le roi devait aller en h1 d'abord. }
      19... Bb6+ { L'échec attendu. }
      20. Kh1 { Dans le coin. }
      20... Ng4 { Le cavalier vise h2 et e3. [%cal Gg4h2] }
      21. Be4 { Les Blancs veulent échanger un attaquant. }
      21... Qh4 { Menace en h2. Rubinstein a calculé la suite. Le cavalier en h2 était encore plus fort. [%cal Gh4h2] }
      22. g3 { La dame est attaquée. h3 résistait mieux. }
      22... Rxc3 { Il laisse sa dame ! Compte ce qui est attaqué : e4, g3 et b2. [%csl Gc3] }
      23. gxh4 { Les Blancs la prennent. Prendre le fou b7 était moins mauvais. }
      23... Rd2 { Une deuxième tour offerte. La dame blanche doit quitter e4. [%cal Gd2e2] }
      24. Qxd2 { Accepté. }
      24... Bxe4+ { Le fou b7 entre dans la partie. [%cal Ge4h1] }
      25. Qg2 { Forcé. }
      25... Rh3 { Le dernier coup calme. Le mat en h2 arrive. Les Blancs abandonnent. [%cal Gh3h2] }
      26. Rf3 { Si la tour bouche la diagonale, }
      26... Bxf3 { le fou la prend. }
      27. Bd4 { Le fou b2 essaie de couvrir, }
      27... Bxd4 { il est pris aussi. }
      28. a4 { Et quoi qu'il arrive, }
      28... Rxh2# { mat. Les Noirs avaient une tour, deux fous et un cavalier autour du roi. Quand autant de pièces visent, le calcul vaut la peine. }`,
    ),
    chapter(
      "Une chasse au roi",
      "bk1r3r/4qp1p/pn3npQ/Nppp4/4P3/P1N2PPB/1PP4P/1K1R3R w - - 0 20",
      `{ Kasparov – Topalov, Wijk aan Zee 1999. Le roi noir a roqué du côté où les Blancs ont des pièces. Kasparov sent qu'il y a quelque chose. Il faudra calculer très loin. Trait aux Blancs. [%csl Ga5,Rb8] }
      20. Qf4+ { Un échec pour attirer le roi en a7. }
      20... Ka7 { Il s'écarte. }
      21. Rhe1 { Toutes les pièces sont prêtes. [%csl Ge1] }
      21... d4 { Les Noirs attaquent le cavalier et ouvrent la diagonale de leur fou. }
      22. Nd5 { Le cavalier bloque et attaque la dame. }
      22... Nbxd5 { Échange. }
      23. exd5 { Repris. La colonne e s'ouvre pour la tour. }
      23... Qd6 { Les Noirs proposent l'échange des dames. }
      24. Rxd4 { Une tour offerte ! Objectivement, la position est équilibrée. Mais il faut trouver la bonne défense. [%csl Gd4] }
      24... cxd4 { L'erreur. Le roi en b6 tenait. Presque tout le monde aurait pris. }
      25. Re7+ { Une deuxième tour. [%csl Ge7] }
      25... Kb6 { Topalov refuse. }
      ( 25... Qxe7 { Si la dame prend, } 26. Qxd4+ { la dame arrive avec échec, } 26... Kb8 { le roi recule, } 27. Qb6+ { et le mat est tout proche : } 27... Bb7 { les Noirs bouchent, } 28. Nc6+ { et le cavalier gagne la dame ou mate. } )
      26. Qxd4+ { La dame tire le roi dehors. }
      26... Kxa5 { Une pièce de plus, mais un roi en a5. [%csl Ra5] }
      27. b4+ { Il est poussé encore plus loin. }
      27... Ka4 { La seule marche possible. }
      28. Qc3 { Un coup calme au milieu de l'orage : menace de mat en b3. [%cal Gc3b3] }
      28... Qxd5 { La dame garde b3. }
      29. Ra7 { La tour vise a6. [%cal Ga7a6] }
      29... Bb7 { Défendu. }
      30. Rxb7 { Le défenseur disparaît. }
      30... Qc4 { Topalov propose l'échange. }
      31. Qxf6 { Refus : la dame prend et vise a6. }
      31... Kxa3 { Le roi prend et cherche la sortie. }
      32. Qxa6+ { La chasse continue. }
      32... Kxb4 { Encore un pion, et le roi toujours plus bas. }
      33. c3+ { Un pion pour ouvrir la deuxième rangée. L'ordinateur préfère le fou en d7. }
      33... Kxc3 { Accepté. }
      34. Qa1+ { La dame passe derrière. }
      34... Kd2 { Le roi est chez les Blancs ! }
      35. Qb2+ { Encore. }
      35... Kd1 { Sur la première rangée. [%csl Rd1] }
      36. Bf1 { Quel coup ! La dame noire est attaquée. Si elle prend le fou, la dame blanche mate en c2. [%cal Gf1c4,Gb2c2] }
      36... Rd2 { Une contre-attaque ingénieuse, mais insuffisante. }
      37. Rd7 { La réponse : la tour attaque l'autre. [%cal Gd7d2] }
      37... Rxd7 { Les Noirs prennent. }
      38. Bxc4 { La dame tombe. }
      38... bxc4 { Repris. }
      39. Qxh8 { Et la tour h8 aussi. La dame reste contre une tour. }
      39... Rd3 { Les Noirs ont encore un pion passé. }
      40. Qa8 { La dame revient surveiller. }
      40... c3 { Il avance. }
      41. Qa4+ { Avec échec. }
      41... Ke1 { Le roi se cache. }
      42. f4 { Le pion f3 était attaqué par la tour, alors il avance. }
      42... f5 { Attente. }
      43. Kc1 { Le roi bloque le pion c. [%csl Gc1] }
      43... Rd2 { La tour s'approche. }
      44. Qa7 { La dame vise h7 et e3. Les Noirs abandonnent. Personne ne calcule tout cela d'un coup. Kasparov a senti que le roi noir était seul, puis il a compté échec après échec. }`,
    ),
    chapter(
      "Calculer plus loin qu'un échange",
      "r1bq1rk1/pp1nbppp/2p2n2/6B1/3QN3/5N2/PPP2PPP/2KR1B1R w - - 5 10",
      `{ Tal – Smyslov, tournoi des Candidats 1959. Les Blancs ont roqué du grand côté et veulent aller vite. Tal choisit une route pleine de complications. Trait aux Blancs. [%csl Gd4] }
      10. Nd6 { Le cavalier s'installe et gêne tout le monde. [%csl Gd6] }
      10... Qa5 { Double attaque : g5 et a2. [%cal Ga5g5,Ga5a2] }
      11. Bc4 { Tal se développe et vise f7. [%cal Gc4f7] }
      11... b5 { Le fou est attaqué. }
      12. Bd2 { Il contre-attaque la dame. L'ordinateur préfère prendre en f7. }
      12... Qa6 { Elle s'écarte et vise toujours a2. }
      13. Nf5 { Le cavalier attaque e7 et g7. Le fou c4 reste en prise ! [%csl Rc4] [%cal Gf5e7,Gf5g7] }
      13... Bd8 { Smyslov garde son fou. }
      14. Qh4 { Encore un coup sans reprendre. [%cal Gh4h7] }
      14... bxc4 { Les Noirs prennent la pièce. }
      15. Qg5 { Menace de mat en g7. [%cal Gg5g7] }
      15... Nh5 { Le cavalier bouche tout, mais la dame peut le prendre. }
      16. Nh6+ { L'échec intermédiaire. [%csl Gh6] }
      16... Kh8 { Le pion g7 ne peut pas prendre : la dame le cloue. [%cal Gg5g8] }
      17. Qxh5 { La pièce est reprise. Menace : f7. [%cal Gh5f7] }
      17... Qxa2 { Les Noirs attaquent aussi : la dame en a1 donnerait échec. }
      18. Bc3 { Le fou vise g7 et garde b2. [%cal Gc3g7] }
      18... Nf6 { Un coup naturel qui perd. Il fallait opposer le fou en f6. }
      ( 18... Bf6 { La bonne défense : le fou contre le fou, } 19. Bxf6 { les Blancs échangent, } 19... Nxf6 { et la position reste équilibrée. } )
      19. Qxf7 { La dame se donne ! [%csl Gf7] }
      19... Qa1+ { Smyslov cherche un échec d'abord. }
      ( 19... Rxf7 { S'il prend tout de suite, } 20. Rxd8+ { la tour donne échec, } 20... Ng8 { les Noirs bouchent, } 21. Nxf7# { et c'est mat. } )
      20. Kd2 { Le roi s'écarte tranquillement. Et la dame noire est attaquée par la tour d1. }
      20... Rxf7 { Les Noirs prennent la dame. }
      21. Nxf7+ { Le cavalier donne échec et attaque d8. [%cal Gf7h8,Gf7d8] }
      21... Kg8 { Le roi attaque le cavalier. }
      22. Rxa1 { Tal reprend la dame. Compte : il a une qualité de plus. }
      22... Kxf7 { Le cavalier est repris. }
      23. Ne5+ { Et l'autre attaque c6 et c4. [%cal Ge5c6,Ge5c4] }
      23... Ke6 { Attaque du cavalier. }
      24. Nxc6 { Un pion, et le fou d8 est attaqué. }
      24... Ne4+ { Un dernier échec. }
      25. Ke3 { Le roi monte. }
      25... Bb6+ { Encore un. }
      26. Bd4 { Et c'est fini : Tal a une tour contre un fou, et ses pièces sont prêtes. Les Noirs abandonnent. Smyslov avait bien calculé, mais pas jusqu'à la dame en f7. }`,
    ),
    chapter(
      "Sacrifier sans tout voir",
      "r1bqr1k1/pppnbpp1/7p/2P5/3PN3/3Q1N2/PPB1p1PP/R4RK1 w - - 0 15",
      `{ Spassky – Bronstein, Leningrad 1960. Un gambit du roi. Le pion noir est arrivé en e2 et attaque la tour f1. Que ferais-tu ? Trait aux Blancs. [%cal Re2f1] }
      15. Nd6 { Spassky laisse sa tour ! Ce n'est pas le coup le plus sûr : la tour en f2 l'était. Mais il pose un problème très difficile. [%csl Gd6] }
      15... Nf8 { Bronstein se trompe. Il fallait prendre la tour tout de suite. }
      ( 15... exf1=R+ { La bonne réponse : prendre la tour, } 16. Rxf1 { les Blancs reprennent, } 16... Bxd6 { et le cavalier d6 disparaît. Les Noirs tiennent. } )
      16. Nxf7 { Le cavalier s'enfonce : dame, h6 et le roi. [%cal Gf7d8,Gf7h6] }
      16... exf1=Q+ { Avec échec. }
      17. Rxf1 { Repris. Les Blancs ont une tour de moins. Mais regarde leurs pièces. [%csl Gc2,Gd3,Gf1,Gf7] }
      17... Bf5 { Les Noirs rendent du matériel pour barrer la diagonale. }
      18. Qxf5 { La dame prend et reste menaçante. [%cal Gf5h7] }
      18... Qd7 { Échange proposé. }
      19. Qf4 { Refusé. Le cavalier f7 est protégé par la dame. [%cal Gf4f7] }
      19... Bf6 { Les Noirs bouchent la colonne f et visent d4. }
      20. N3e5 { Le deuxième cavalier arrive. [%csl Ge5] }
      20... Qe7 { Attaque des deux cavaliers. Prendre en e5 était préférable. }
      21. Bb3 { Le fou prend la diagonale du roi. [%cal Gb3g8] }
      21... Bxe5 { Trop tard. }
      22. Nxe5+ { Échec à la découverte : le fou b3 parle. [%cal Gb3g8] }
      22... Kh7 { Le roi sort. }
      23. Qe4+ { Et les Noirs abandonnent. }
      23... g6 { S'ils bouchent, }
      24. Rf7+ { la tour entre avec échec. [%cal Gf7e7] }
      24... Qxf7 { Forcé, ou presque. }
      25. Bxf7 { La dame est perdue pour une tour. Spassky avait jugé qu'il aurait assez d'attaque. L'intuition a choisi, le calcul a fini. }`,
    ),
    chapter(
      "À retenir",
      "rn1qrbk1/1pp2ppp/8/p2bp3/Q7/P2PBNP1/1PR1PPBP/2R3K1 w - - 7 16",
      `{ Position calme : pose-toi des questions. Où sont les faiblesses ? Quelle pièce améliorer ?

      Dès qu'il y a un échec, une prise ou une menace directe : calcule, et va jusqu'à une position tranquille. Cherche toujours un dernier coup, même calme.

      Dernier test. Botvinnik – Portisch, Monte-Carlo 1968. Les tours blanches sont doublées et la dame est en a4. Trouve le coup qui lance tout. Trait aux Blancs. [%csl Gc1,Gc2] }
      16. Rxc7 { La tour prend et vise f7. Mais elle laisse c1 en prise ? Continue de calculer. [%csl Gc7] [%cal Gc7f7] }
      16... Bc6 { Les Noirs enferment la tour et attaquent la dame. Ils pensent avoir tout réglé. }
      17. R1xc6 { La deuxième tour casse le barrage. [%csl Gc6] }
      17... bxc6 { Repris. }
      18. Rxf7 { Voilà la pointe : f7 tombe, et les cases blanches autour du roi sont ouvertes. [%csl Gf7] [%cal Ga4g4] }
      18... h6 { Les Noirs donnent de l'air au roi. }
      ( 18... Kxf7 { Si le roi prend, } 19. Qc4+ { la dame arrive avec échec, } 19... Kg6 { le roi monte, } 20. Qg4+ { et la chasse commence : } 20... Kf7 { il recule, } 21. Ng5+ { et toutes les pièces blanches arrivent. } )
      19. Rb7 { La tour reste chez l'adversaire. [%cal Gb7g7] }
      19... Qc8 { Elle est attaquée. }
      20. Qc4+ { La dame laisse encore la tour en prise ! [%cal Gc4g8] }
      20... Kh8 { Le roi recule. }
      21. Nh4 { Le cavalier vise g6. L'ordinateur préfère la tour en f7, mais l'idée est magnifique. [%cal Gh4g6] }
      21... Qxb7 { Les Noirs prennent la tour. }
      22. Ng6+ { Échec. [%csl Gg6] }
      22... Kh7 { Forcé ou presque. }
      23. Be4 { Un coup calme : l'échec double se prépare. [%cal Ge4h7] }
      23... Bd6 { Une case pour respirer. }
      24. Nxe5+ { Échec à la découverte, et le cavalier reste dans l'attaque. [%cal Ge4h7] }
      24... g6 { Les Noirs bouchent. }
      25. Bxg6+ { Le fou prend. }
      25... Kg7 { Le roi refuse. }
      26. Bxh6+ { Et l'autre fou arrive. Les Noirs abandonnent. [%csl Gg6,Gh6] }
      26... Kxh6 { Si le roi prend, }
      27. Qh4+ { la dame vient avec échec. }
      27... Kg7 { Il recule, }
      28. Qh7+ { encore un échec, }
      28... Kf8 { et après la fuite, }
      29. Qxb7 { la dame noire tombe. Aucun échange n'arrêtait le calcul : chaque prise ouvrait une nouvelle menace. }`,
    ),
  ],
};
