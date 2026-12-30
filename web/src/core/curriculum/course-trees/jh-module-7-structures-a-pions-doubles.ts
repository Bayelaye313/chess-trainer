import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur les pions doublés : juger ce qu'ils coûtent et ce qu'ils rapportent.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const PIONS_DOUBLES_JUGER: CourseTree = {
  chapters: [
    chapter(
      "Comment naissent les pions doublés",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ La partie espagnole, variante d'échange. Les Blancs doublent les pions noirs au quatrième coup. Pourtant, les Noirs l'acceptent depuis plus d'un siècle. Pourquoi ? }
      1. e4 { Le centre. }
      1... e5 { Pareil. }
      2. Nf3 { Attaque de e5. }
      2... Nc6 { Défense. }
      3. Bb5 { Le fou vise le défenseur. }
      3... a6 { Une question : échange ou recul ? }
      4. Bxc6 { L'échange. }
      4... dxc6 { Les Noirs ont deux pions sur la colonne c. [%csl Yc6,Yc7] }
      5. O-O { Le roi à l'abri. }
      5... f6 { Protection de e5. }
      6. d4 { Les Blancs ouvrent. }
      6... exd4 { Échange. }
      7. Nxd4 { Fais le compte. À l'aile roi, les Blancs ont quatre pions contre trois : ils pourront créer un pion passé. À l'aile dame, les Noirs ont quatre pions contre trois, mais doublés : ils n'en créeront pas facilement. En finale, c'est un handicap. [%csl Ge4,Rc6,Rc7] }
      7... c5 { Et voici ce que les Noirs ont reçu : la paire de fous, une colonne d ouverte, et la case d4 sous contrôle. La question n'est jamais « sont-ils doublés ? ». C'est : « qu'est-ce que j'ai eu en échange ? » [%csl Gd4] [%cal Gc5d4,Gd8d1] }`,
    ),
    chapter(
      "Les pions doublés offrent une colonne",
      "r2qkb1r/p1p2p1p/2pp1np1/8/4P3/2NQ4/PPP2PPP/R1B1K2R w KQkq - 0 10",
      `{ Nimzowitsch – Capablanca, Saint-Pétersbourg 1914. Les pions noirs c6 et c7 sont doublés. Nimzowitsch se jette sur le pion a7. Capablanca le laisse et regarde les colonnes a et b. Trait aux Blancs. [%csl Rc6,Rc7,Ra7] }
      10. Qa6 { La dame part à la chasse. }
      10... Qd7 { Capablanca protège c6 et ne s'affole pas. }
      11. Qb7 { Attaque sur a8 et a7. }
      11... Rc8 { La tour s'écarte. }
      12. Qxa7 { Un pion de plus. Mais la dame a perdu trois coups. [%csl Ya7] }
      12... Bg7 { Le fou prend la grande diagonale. [%cal Gg7b2] }
      13. O-O { Le roi à l'abri. }
      13... O-O { Pareil. Les Noirs ont fini de se développer. }
      14. Qa6 { La dame rentre. }
      14... Rfe8 { Pression sur e4. }
      15. Qd3 { Elle défend. }
      15... Qe6 { La dame noire regarde e4 et a2. [%cal Ge6e4,Ge6a2] }
      16. f3 { Solide, mais les cases noires s'affaiblissent. }
      16... Nd7 { Le fou g7 est libéré. Le cavalier va en e5 et c4. [%cal Gg7c3,Gd7e5,Ge5c4] }
      17. Bd2 { Développement. }
      17... Ne5 { La dame est chassée. }
      18. Qe2 { Elle garde c4. }
      18... Nc4 { Attaque de b2 et du fou. [%cal Gc4b2,Gc4d2] }
      19. Rab1 { Défense de b2. }
      19... Ra8 { La colonne a : c'est l'ancienne place du pion perdu. [%cal Ga8a2] }
      20. a4 { Le pion avance pour échapper. }
      20... Nxd2 { Échange. }
      21. Qxd2 { Reprise. }
      21... Qc4 { La dame domine les cases blanches. [%csl Gc4] }
      22. Rfd1 { Une tour au centre. }
      22... Reb8 { Et la colonne b. C'est le cadeau du pion b7 parti en c6. [%cal Gb8b2] }
      23. Qe3 { La dame cherche du jeu. }
      23... Rb4 { Pression sur a4 et e4. [%cal Gb4a4] }
      24. Qg5 { L'erreur. La dame s'éloigne. Qd3 tenait. }
      24... Bd4+ { Un échec utile. Rab8 tout de suite était encore plus fort. }
      25. Kh1 { Le roi au coin. }
      25... Rab8 { Deux tours sur la colonne b. [%cal Gb4b2] }
      26. Rxd4 { Les Blancs donnent la qualité pour respirer. }
      26... Qxd4 { Accepté. }
      27. Rd1 { La tour gagne un temps. }
      27... Qc4 { La dame revient. }
      28. h4 { Un espoir d'attaque. }
      28... Rxb2 { Le pion b2 tombe. La colonne a payé. [%csl Gb2] }
      29. Qd2 { Défense. }
      29... Qc5 { La dame vise h5 et f2. }
      30. Re1 { Les Blancs attendent. }
      30... Qh5 { Attaque sur h4. }
      31. Ra1 { Le pion passé a va courir. }
      31... Qxh4+ { Un pion avec échec. }
      32. Kg1 { Le roi s'écarte. }
      32... Qh5 { La dame garde a5 à distance. }
      33. a5 { Le pion avance. }
      33... Ra8 { On l'arrête. }
      34. a6 { Encore. }
      34... Qc5+ { Un échec pour bien se placer. }
      35. Kh1 { Coin. }
      35... Qc4 { Suffisant. Rb6 gagnait le pion plus vite. }
      36. a7 { Il arrive en septième. }
      36... Qc5 { Il est attaqué deux fois. [%cal Gc5a7,Ga8a7] }
      37. e5 { Les Blancs dévient la dame. }
      37... Qxe5 { Pris. }
      38. Ra4 { Protection. }
      38... Qh5+ { Un échec. }
      39. Kg1 { Retour. }
      39... Qc5+ { Encore. }
      40. Kh2 { Le roi monte. }
      40... d5 { La case d6 s'ouvre pour la dame. }
      41. Rh4 { La tour quitte le pion. }
      41... Rxa7 { Il tombe. }
      42. Nd1 { Les Blancs abandonnent. }
      42... Qd6+ { Les Noirs n'ont plus qu'à finir. }
      43. g3 { Bouché. }
      43... Rba2 { Deux tours actives et trois pions de plus... les doublés sont toujours là, en c6 et c7. Ils n'ont gêné personne. }`,
    ),
    chapter(
      "Gagner le pion doublé de devant",
      "4q1k1/p1p3pp/bpn1p3/5p2/2PP4/B1PB4/P4PPP/R3K2R w KQ - 0 16",
      `{ Portisch – Fischer, Santa Monica 1966. Les pions blancs c3 et c4 sont doublés. Une dame noire fait face à deux tours. Regarde le pion c4 : aucun pion ne pourra jamais le protéger. Trait aux Blancs. [%csl Rc4,Rc3] }
      16. O-O { Le roi à l'abri. }
      16... Na5 { Deux pièces attaquent c4. C'est la manœuvre à retenir : cavalier en a5, fou en a6. [%cal Ga5c4,Ga6c4] }
      17. Rae1 { Les Blancs savent qu'il est perdu. }
      17... Bxc4 { Le pion tombe. }
      18. Bxc4 { Échange. }
      18... Nxc4 { Le cavalier prend la case. Elle était au pion, elle est à lui. [%csl Gc4] }
      19. Bc1 { Le fou n'a plus de cible. }
      19... c5 { Les Noirs attaquent d4. }
      20. dxc5 { Échange. }
      20... bxc5 { Il reste c3, isolé. [%csl Rc3] }
      21. Bf4 { Le fou cherche une diagonale. }
      21... h6 { Une case pour le roi, et g5 se prépare. }
      22. Re2 { Doublement. }
      22... g5 { Le fou est chassé. }
      23. Be5 { Il s'installe. }
      23... Qd8 { La dame vise d3 et d5. }
      24. Rfe1 { Les Blancs attaquent e6. }
      24... Kf7 { Le roi protège. }
      25. h3 { Attente. }
      25... f4 { Le fou n'a plus de retour vers h2. [%csl Re5] }
      26. Kh2 { Attente. }
      26... a6 { Fischer ne se presse pas. }
      27. Re4 { L'erreur. Kg1 était plus solide. }
      27... Qd5 { Elle prend le centre et vise a2. [%cal Gd5a2,Gd5e4] }
      28. h4 { Les Blancs cherchent du jeu. }
      28... Ne3 { Un coup brillant. Les deux tours sont sur la même colonne, et le cavalier la coupe. [%csl Ge3] }
      29. R1xe3 { Les Blancs rendent la qualité. }
      29... fxe3 { Repris. }
      30. Rxe3 { Il reste tour et fou contre dame. }
      30... Qxa2 { Un pion passé en a. [%csl Ga6] }
      31. Rf3+ { Un échec. }
      31... Ke8 { Le roi s'écarte. }
      32. Bg7 { Le fou couvre f8. }
      32... Qc4 { La dame revient garder. }
      33. hxg5 { Échange. }
      33... hxg5 { Reprise. }
      34. Rf8+ { Encore un échec. }
      34... Kd7 { Le roi marche. }
      35. Ra8 { Attaque de a6. }
      35... Kc6 { Les Noirs protègent tout. Les Blancs abandonnent. }
      36. Be5 { S'ils continuent, }
      36... Qd5 { la dame attaque g2 et e5. [%cal Gd5g2,Gd5e5] }
      37. Bg3 { Défense. }
      37... Kb5 { Le roi protège son pion passé, et il va courir. Tout est venu de c4, que rien ne pouvait défendre. }`,
    ),
    chapter(
      "En finale, ils pèsent lourd",
      "r2q1rk1/ppp2ppp/2n1bb2/1B1Np3/4P3/5N1P/PPP1QPP1/2KR3R w - - 2 13",
      `{ Botvinnik – Smyslov, Sverdlovsk 1943. Botvinnik double une première fois sur la colonne c, puis une deuxième sur la colonne f. Ensuite, il échange les dames. C'est exactement l'ordre qu'il faut. Trait aux Blancs. [%csl Gc6] }
      13. Bxc6 { Premier doublement. }
      13... bxc6 { Les Noirs auront la colonne b. }
      14. Nxf6+ { Une pièce de moins pour attaquer le roi blanc. }
      14... Qxf6 { Reprise. }
      15. Qe3 { La dame vise a7 et c5. [%cal Ge3a7,Ge3c5] }
      15... Rab8 { La tour regarde b2. }
      16. a3 { Une imprécision. Rhe1 était plus fort. }
      16... Rb5 { Les Noirs doublent. }
      17. Qg5 { L'échange des dames. Sans elles, plus d'attaque. }
      17... Rfb8 { Contre-attaque sur b2. }
      18. b3 { Un coup, et c'est fermé. }
      18... h6 { Une question à la dame. }
      19. Qxf6 { Oui. }
      19... gxf6 { Deuxième doublement. Regarde les faiblesses noires : a7, les pions c, les pions f, h6. [%csl Ra7,Rc6,Rc7,Rf6,Rf7,Rh6] }
      20. Rd3 { La tour va attaquer par la troisième rangée. }
      20... f5 { L'erreur. Les Noirs ouvrent pour leur fou, mais leurs pions deviennent des cibles. c5 était mieux. }
      21. exf5 { Pris. }
      21... Bxf5 { Le fou attaque d3. }
      22. Rc3 { La tour vise c6. [%cal Gc3c6] }
      22... Bd7 { Défense. }
      23. Rd1 { Le fou est attaqué. }
      23... Be8 { Il est réduit à garder c6. [%csl Re8] }
      24. a4 { La tour est chassée. }
      24... Ra5 { Elle s'enferme. }
      25. Nd2 { Le cavalier va en c4 ou en e4. [%cal Gd2e4,Gd2c4] }
      25... Rd5 { Échange. }
      26. Ne4 { Il a trouvé sa case. [%csl Ge4] }
      26... Rxd1+ { Échange. }
      27. Kxd1 { Reprise. }
      27... Rd8+ { Un échec. }
      28. Ke2 { Le roi se rapproche. }
      28... Kg7 { Le roi noir aussi. }
      29. Rg3+ { La tour se place. }
      29... Kf8 { Il recule. }
      30. Nf6 { Attaque du fou et de h7. [%cal Gf6e8] }
      30... Ke7 { Protégé. }
      31. Ng8+ { Un petit saut. }
      31... Ke6 { Il s'avance. }
      32. Nxh6 { Le premier pion faible. }
      32... f5 { Le dernier rempart avance. }
      33. Rg7 { La septième rangée. [%cal Gg7c7] }
      33... Bd7 { Défense. }
      34. Rg6+ { Le roi est repoussé. }
      34... Kd5 { Il va au centre. }
      35. g4 { Les Blancs veulent créer un pion passé. }
      35... f4 { Refus. }
      36. Rg8 { Botvinnik échange. Nf7 était plus précis. }
      36... Rxg8 { Échange. }
      37. Nxg8 { Reprise. }
      37... Kd4 { L'erreur. Ke6 tenait mieux. }
      38. Nf6 { Le cavalier chasse le fou. }
      38... Bc8 { Il recule. }
      39. f3 { La case e4 est gardée. }
      39... Kc3 { Le roi noir va manger. }
      40. h4 { Et le pion part. Les Noirs abandonnent. [%cal Gh4h8] }
      40... Kxc2 { S'ils prennent, }
      41. h5 { les Blancs courent. }
      41... Ba6+ { Un échec. }
      42. Kf2 { Le pion h ira à dame. Les deux pions noirs c n'ont jamais pu en créer un. Voilà le vrai prix, en finale. }`,
    ),
    chapter(
      "Le centre vaut mieux que la structure",
      "r3k2r/p2pqp1p/bp3np1/n1pPp3/2P1P2N/P1PB4/5PPP/R1BQ1RK1 w kq - 0 13",
      `{ Petrosian – Benko, Budapest 1955. Les pions blancs c3 et c4 sont doublés. Le fou a6 et le cavalier a5 attaquent c4, comme chez Fischer. Mais ici, le centre blanc est mobile. Trait aux Blancs. [%csl Rc4,Gd5,Ge4] }
      13. f4 { Les Blancs n'attendent pas. Ils ouvrent l'aile roi. [%cal Gf4e5] }
      13... O-O-O { Le roi noir s'enfuit à gauche. }
      14. Nf3 { Attaque de e5. }
      14... d6 { Défense. }
      15. fxe5 { Ouverture de la colonne f. }
      15... dxe5 { Reprise. }
      16. Bg5 { Un clouage : derrière f6, la dame. [%cal Gg5e7] }
      16... h6 { L'erreur. Rd6 défendait. }
      17. Bh4 { Le clouage reste. }
      17... Rd6 { Protégé, trop tard. }
      18. Nxe5 { Une pièce offerte. [%csl Ge5] }
      18... Qxe5 { Acceptée. }
      19. Bg3 { La dame et la tour sont sur la même diagonale. [%cal Gg3d6] }
      19... Qe7 { Elle garde d6. }
      20. e5 { Une fourchette de pion : la tour et le cavalier. [%cal Ge5d6,Ge5f6] }
      20... Rd7 { La tour se sauve. }
      21. Rxf6 { Le cavalier tombe. Les Blancs ont récupéré leur pièce, et leurs pions du centre roulent. }
      21... h5 { Contre-attaque. }
      22. h4 { Arrêtée. }
      22... Bb7 { Le fou quitte c4. Tu vois : il n'a jamais eu le temps de le prendre. }
      23. Qa4 { La dame vise a7 et d7. [%cal Ga4a7,Ga4d7] }
      23... Rg8 { Défense de g6. }
      24. Raf1 { Toutes les pièces. }
      24... Rg7 { Défense de f7. }
      25. d6 { Les pions avancent. [%csl Gd6,Ge5] }
      25... Qd8 { La dame bloque. }
      26. e6 { Encore. [%cal Ge6d7,Ge6f7] }
      26... Rxd6 { Les Noirs rendent la tour. }
      27. Bxd6 { Accepté. Les Noirs abandonnent. }
      27... Bc6 { S'ils attaquent la dame, }
      28. e7 { le pion avance quand même. }
      28... Qd7 { Bloqué. }
      29. Qd1 { La dame s'écarte. Les Blancs ont une tour contre un cavalier, et un pion en e7. c3 et c4 étaient doublés, mais ils tenaient le centre. }`,
    ),
    chapter(
      "Un pion doublé qui contrôle une case",
      "r2q2k1/pbp2p1p/2pp1npQ/4r3/4P3/2N2B2/PPP2PPP/R4RK1 w - - 1 14",
      `{ Spassky – Larsen, Malmö 1968. Les pions noirs c6 et c7 sont doublés. Larsen avance celui de devant : c5. Il tient d4 pour toujours, et le fou b7 s'ouvre. Trait aux Blancs. [%csl Gb7] [%cal Gc6c5] }
      14. Rae1 { Les Blancs regardent e5. }
      14... c5 { Le pion doublé devient utile. [%csl Gc5,Gd4] }
      15. Re3 { La tour vise h3. }
      15... Qe7 { Les Noirs doublent sur e4. }
      16. Rfe1 { Défense de e4. }
      16... Re8 { e4 est attaqué de partout. [%cal Ge5e4,Gb7e4,Gf6e4] }
      17. h4 { L'espace à droite. }
      17... Qe6 { La dame se rapproche du roi. }
      18. Qf4 { Attaque de f6. }
      18... Kg7 { Le roi le garde. }
      19. b3 { Un coup solide. }
      19... h6 { On prépare g5. }
      20. Qg3 { La dame évite. }
      20... Qd7 { Attente. }
      21. Qf4 { Attente. }
      21... R8e7 { La tour garde e6 et e7. }
      22. Nd5 { Spassky veut simplifier. }
      22... Bxd5 { Échange. }
      23. exd5 { Le pion d5 est à présent sur la route de son propre fou f3. [%csl Rf3,Rd5] }
      23... g5 { L'aile roi. [%cal Gg5h4] }
      24. hxg5 { Échange. }
      24... hxg5 { Reprise. }
      25. Qg3 { La dame est mal placée. }
      25... Qf5 { Celle des Noirs est parfaite. [%cal Gf5c2] }
      26. c4 { Le pion c2 se sauve. }
      26... Rxe3 { Échange. }
      27. fxe3 { Le pion e3 est isolé. [%csl Re3] }
      27... Re5 { Bloqué. [%cal Ge5e3] }
      28. Bd1 { Le fou n'a pas de cases. }
      28... Qd3 { La dame entre. }
      29. Bf3 { Il revient. }
      29... Qc3 { Deux attaquants sur e3 et e1. [%cal Gc3e1,Gc3e3] }
      30. Kh2 { Attente. }
      30... a5 { Le pion a va ouvrir l'aile. [%cal Ga5a4] }
      31. Kh1 { L'erreur. Kg1 était mieux. }
      31... Kf8 { Solide. g4 gagnait tout de suite. }
      32. Rf1 { La tour quitte e3. }
      32... Qxe3 { Le pion tombe. }
      33. Qh3 { Un espoir d'échec. }
      33... Kg7 { Fermé. }
      34. g3 { Un peu d'air. }
      34... Qd4 { Au centre. [%csl Gd4] }
      35. g4 { Le roi se découvre. }
      35... a4 { Encore une ligne. }
      36. Bd1 { Défense de b3. }
      36... Re3 { La dame est attaquée. [%cal Ge3h3] }
      37. Qg2 { Elle recule. Qh2 était moins mauvais. }
      37... Rd3 { Suffisant. }
      38. Be2 { Attaque de la tour. }
      38... Rd2 { Elle reste chez l'adversaire et attaque le fou. [%cal Gd2e2] }
      39. bxa4 { Un pion inutile. }
      39... Qe5 { Le fou e2 est attaqué deux fois. Les Blancs abandonnent. [%cal Ge5e2,Gd2e2] }
      40. Re1 { S'il est protégé, }
      40... Ne4 { le cavalier arrive. }
      41. Qh2 { Une parade. }
      41... Qg3 { Et la dame force tout. Un pion doublé en c5, une case d4, et la dame y est venue. L'échange avait servi à ça. }`,
    ),
    chapter(
      "À retenir",
      "r4r1k/pbq1n1pp/1p1p4/P1p1pp2/2PP1P2/2PBP3/2QB2PP/R3R1K1 w - - 0 18",
      `{ Avant de doubler, ou d'accepter d'être doublé, pose trois questions.

      Quelle colonne s'ouvre ? Quelle case est contrôlée ? Y aura-t-il une finale bientôt ?

      Avec des pions doublés, garde les pièces et avance. Contre eux, bloque, échange les dames, puis attaque celui de devant.

      Dernier test : Rubinstein – Maroczy, Teplitz-Schönau 1922. Les Blancs ont c3 et c4, et deux fous. Faut-il attendre, ou ouvrir ? Trait aux Blancs. [%csl Gd2,Gd3] }
      18. axb6 { D'abord la colonne a. }
      18... axb6 { Reprise. }
      19. Rxa8 { Échange. }
      19... Bxa8 { Le fou noir est loin. }
      20. e4 { Ouvrir. Les deux fous veulent des lignes. [%csl Ge4] }
      20... exd4 { Échange. }
      21. exf5 { Ouverture de la colonne e. [%cal Ge1e8] }
      21... Ng8 { Le cavalier recule. }
      22. cxd4 { Un des pions doublés s'en va. Il n'y a plus de faiblesse. }
      22... cxd4 { Reprise. }
      23. Qb2 { La dame vise d4 et b6. [%cal Gb2d4,Gb2b6] }
      23... Qc6 { Défense. }
      24. Bb4 { Le premier fou attaque d6. [%cal Gb4d6] }
      24... Nf6 { Développement. }
      25. Re6 { La tour entre. [%csl Ge6] }
      25... Rd8 { Défense. }
      26. Bf1 { Le deuxième fou protège g2. Il n'y a plus de contre-jeu sur la grande diagonale. }
      26... Qa4 { L'erreur. d3 était mieux. }
      27. Bxd6 { Un pion. }
      27... Qd1 { Un espoir : le fou f1 est cloué. }
      28. Be7 { Suffisant. }
      28... d3 { Le pion court. }
      29. Bxd8 { La tour est prise. }
      29... d2 { Il est tout près. }
      30. Bxf6 { Les Blancs ont vu plus loin : le roi noir est nu. }
      30... Kg8 { Une erreur, mais tout perdait. }
      31. Re8+ { Échec. }
      31... Kf7 { Le roi avance. }
      32. Re7+ { Encore. }
      32... Kf8 { Il recule. }
      33. Qb4 { Un échec à la découverte se prépare. Les Noirs abandonnent. [%cal Gb4f8] }
      33... Qxf1+ { S'ils tentent leur chance, }
      34. Kxf1 { pris. }
      34... d1=Q+ { Une nouvelle dame, avec échec. }
      35. Re1+ { La tour recule, et la dame b4 donne échec. [%cal Gb4f8,Ge1d1] }
      35... Kg8 { Le roi fuit. }
      36. Rxd1 { La nouvelle dame est prise. Ouvrir, bien sûr : les pions doublés avaient donné deux fous et un centre. }`,
    ),
  ],
};
