import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur fou contre cavalier : c'est la structure qui décide, et c'est toi qui fais la structure.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const FOU_CONTRE_CAVALIER: CourseTree = {
  chapters: [
    chapter(
      "Fermer pour les cavaliers",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Une défense nimzo-indienne. Les Noirs donnent un fou contre un cavalier. Regarde ce qu'ils font ensuite avec leurs pions. }
      1. d4 { Le centre. }
      1... Nf6 { Développement. }
      2. c4 { De l'espace. }
      2... e6 { Le fou f8 pourra sortir. }
      3. Nc3 { Les Blancs veulent e4. }
      3... Bb4 { Le clouage. [%cal Gb4c3] }
      4. e3 { Développement. }
      4... c5 { Attaque de d4. }
      5. Bd3 { Développement. }
      5... Nc6 { Encore d4. }
      6. Nf3 { Défense. }
      6... Bxc3+ { Sans attendre a3, les Noirs échangent. }
      7. bxc3 { Les Blancs ont la paire de fous, et des pions doublés. [%csl Rc3,Rc4] }
      7... d6 { Les Noirs mettent leurs pions sur les cases noires. }
      8. e4 { Le centre blanc. }
      8... e5 { Celui des Noirs. [%csl Gc5,Gd6,Ge5] }
      9. d5 { Les Blancs ferment. C'est ce que les Noirs voulaient. }
      9... Ne7 { Le cavalier va en g6. La position est fermée : le fou d3 bute sur ses propres pions c4, d5 et e4. Première règle : si tu as les cavaliers, ferme. Si tu as les fous, garde les lignes ouvertes. [%csl Rd3,Rc4,Rd5,Re4] }`,
    ),
    chapter(
      "Un cavalier en plein centre",
      "r1bq1rk1/1pp3pp/p1p2p2/4b3/3NP3/3QB3/PPP2PPP/R4RK1 w - - 0 13",
      `{ Fischer – Unzicker, Siegen 1970. Une espagnole d'échange. Les Noirs ont deux fous. Fischer va en échanger un, puis donner au cavalier des cases sûres. Trait aux Blancs. [%csl Gd4,Re5,Rc8] }
      13. f4 { Le fou est chassé. }
      13... Bd6 { Il recule. }
      14. f5 { Ce pion enferme le fou c8. [%csl Gf5,Rc8] }
      14... Qe7 { Attaque de e4. }
      15. Bf4 { Échange du bon fou noir. [%cal Gf4d6] }
      15... Bxf4 { Accepté. }
      16. Rxf4 { Il reste un fou, et il est mal placé. }
      16... Bd7 { Développement. }
      17. Re1 { Défense de e4. }
      17... Qc5 { Attaque de d4 et f5. }
      18. c3 { Le cavalier est solide. [%csl Gd4] }
      18... Rae8 { Contre e4. }
      19. g4 { f5 est protégé. }
      19... Qd6 { Attaque de f4. }
      20. Qg3 { Défense. }
      20... Re7 { Les Noirs doublent. }
      21. Nf3 { Le cavalier prépare e5. }
      21... c5 { Les Noirs prennent de l'espace. Mais c5 et c7 deviennent faibles. }
      22. e5 { Une percée au bon moment. [%cal Ge5d6] }
      22... fxe5 { Pris. }
      23. Rfe4 { Les Blancs reprendront avec une pièce. }
      23... Bc6 { Attaque de la tour. }
      24. Rxe5 { Repris. }
      24... Rfe8 { Échange. }
      25. Rxe7 { Accepté. }
      25... Rxe7 { Reprise. }
      26. Ne5 { Le cavalier est superbe : aucun pion ne peut le chasser. [%csl Ge5] }
      26... h6 { Un trou. }
      27. h4 { De l'espace. }
      27... Bd7 { Attaque de f5. }
      28. Qf4 { Défense. }
      28... Qf6 { Attaque de h4 et e5. }
      29. Re2 { Attente utile. }
      29... Bc8 { Attente. }
      30. Qc4+ { Un échec pour mettre le roi sur une mauvaise case. [%cal Gc4g8] }
      30... Kh7 { Il y va. }
      31. Ng6 { Attaque de la tour. [%cal Gg6e7] }
      31... Rxe2 { Échange. }
      32. Qxe2 { Fischer cherche la finale. }
      32... Bd7 { L'erreur. Qd6 gardait la dame active. }
      33. Qe7 { Échange forcé ou presque. [%cal Ge7f6,Ge7d7] }
      33... Qxe7 { Accepté. }
      34. Nxe7 { Cavalier contre fou, avec des pions noirs doublés. [%csl Rc5,Rc7] }
      34... g5 { Les Noirs cassent. }
      35. hxg5 { Pris. }
      35... hxg5 { Repris. }
      36. Nd5 { Attaque de c7. [%cal Gd5c7] }
      36... Bc6 { Le fou attaque le cavalier. }
      37. Nxc7 { Un pion. }
      37... Bf3 { Attaque de g4. }
      38. Ne8 { Vers f6. [%csl Gf6] }
      38... Kh6 { Le roi garde g6. }
      39. Nf6 { Il est arrivé. Il protège g4. [%cal Gf6g4] }
      39... Kg7 { Attaque du cavalier. }
      40. Kf2 { Le roi attaque le fou. }
      40... Bd1 { Il garde g4 en vue. }
      41. Nd7 { Attaque de c5. }
      41... c4 { Le pion se sauve sur une case blanche. Il gêne le fou. }
      42. Kg3 { Les Noirs abandonnent. }
      42... Bc2 { Si le fou attaque f5, }
      43. Nc5 { le cavalier attaque b7 et a6. [%cal Gc5b7,Gc5a6] }
      43... Bb1 { Il change de cible. }
      44. a3 { Il n'y en a pas. }
      44... Kf6 { Le roi vient. }
      45. Nxb7 { Un deuxième pion. }
      45... Ke5 { Contre-attaque. }
      46. Nd8 { Le cavalier revient. Il a mangé sur les deux couleurs. Un fou ne sait pas faire ça. }`,
    ),
    chapter(
      "Deux cavaliers changent de cases",
      "r3k2r/p1pp1ppp/1pn1p3/8/2PP4/4P1q1/PP1N1PPP/R3K2R w KQkq - 0 14",
      `{ Bogoljubow – Capablanca, Bad Kissingen 1928. Chaque camp a un cavalier. Le centre blanc a l'air fort. Capablanca va installer le sien en c4. Trait aux Blancs. [%csl Yc4] }
      14. hxg3 { Les dames sont échangées. Aucun fou sur l'échiquier : seuls les cavaliers et les cases comptent. }
      14... Ke7 { Le roi reste au centre. }
      15. g4 { De l'espace. }
      15... h6 { Freiné. }
      16. a3 { Un coup qui affaiblit b3. }
      16... a6 { Capablanca prépare b5. }
      17. Ke2 { Le roi au centre. }
      17... Rhb8 { La tour derrière le pion b. }
      18. Ne4 { Vers c5 ou d6. }
      18... b5 { Attaque de c4. [%cal Gb5c4] }
      19. c5 { Les Blancs ferment. Mais regarde la case c4. [%csl Gc4] }
      19... d5 { Le cavalier est chassé. }
      20. cxd6+ { En passant. }
      20... cxd6 { Repris. La colonne c est ouverte. }
      21. f4 { De l'espace. }
      21... Rc8 { La colonne. }
      22. f5 { Attaque de e6. }
      22... Na5 { Le cavalier part vers c4. [%cal Ga5c4] }
      23. Kd3 { Trop tard pour l'empêcher. }
      23... Nc4 { Le voilà. Il attaque a3, b2 et e3. [%csl Gc4] }
      24. Rab1 { Défense passive. }
      24... d5 { Le cavalier blanc est chassé, celui des Noirs est soutenu. }
      25. Nc3 { Il recule. Compare les deux cavaliers. [%csl Gc4,Rc3] }
      25... Rc6 { Les tours vont doubler. }
      26. fxe6 { Échange. }
      26... fxe6 { Repris. }
      27. g5 { Les Blancs cherchent du jeu. }
      27... hxg5 { Pris. }
      28. Rh5 { Attaque de g5. }
      28... Kf6 { Défense. }
      29. Rh3 { Contre-attaque. }
      29... Rac8 { Les Noirs doublent. }
      30. Ne2 { Une erreur : Na2 tenait mieux. }
      30... a5 { L'aile dame avance. }
      31. Rf3+ { Un échec. }
      31... Kg6 { Le roi est bien. }
      32. g4 { Une erreur. Ng3 était nécessaire. }
      32... Nd6 { Le cavalier ouvre la colonne c. [%cal Gc6c2] }
      33. Nc3 { Bouché. }
      33... b4 { Le bouchon saute. [%cal Gb4c3] }
      34. axb4 { Pris. }
      34... axb4 { Repris. }
      35. Nd1 { Il recule encore. }
      35... Rc2 { La deuxième rangée. [%csl Gc2] }
      36. Rf2 { Opposition. }
      36... b3 { La tour est protégée. }
      37. Ra1 { Contre-jeu. }
      37... Ne4 { Un cavalier au centre, qui attaque f2. [%csl Ge4] }
      38. Re2 { Défense. }
      38... R8c6 { Attente active. }
      39. Rb1 { Attente. }
      39... e5 { Le centre s'ouvre sur le roi. [%cal Ge5d4] }
      40. Ra1 { Attente. }
      40... R6c4 { Tout vise d4 et le roi. [%csl Rd3] }
      41. Ra5 { Attaque de d5. }
      41... Nc5+ { Échec. Les Blancs abandonnent. [%cal Gc5d3] }
      42. dxc5 { Si le pion prend, }
      42... e4# { mat, avec un pion. Le cavalier a tenu c4, puis e4, puis c5. Celui des Blancs a fini en d1. }`,
    ),
    chapter(
      "Le cavalier au bord",
      "r1bq1rk1/pp2ppbp/2np2p1/2p5/2PPn3/1P3NP1/PB2PPBP/RN1Q1RK1 w - - 4 9",
      `{ Keres – Szabó, Hastings 1954-1955. Les Noirs auront bientôt un cavalier en a5. Il n'en sortira plus. Regarde comme cela suffit. Trait aux Blancs. [%cal Gd4d5] }
      9. Nbd2 { Échange. }
      9... Nxd2 { Accepté. }
      10. Qxd2 { Reprise. }
      10... Bg4 { Attaque de f3. }
      11. d5 { Attaque du cavalier. [%cal Gd5c6] }
      11... Bxb2 { Échange des fous noirs. }
      12. Qxb2 { La dame prend la grande diagonale. [%cal Gb2h8] }
      12... Bxf3 { Les Noirs donnent leur deuxième fou. }
      13. Bxf3 { Un fou contre un cavalier. }
      13... Na5 { L'erreur de placement : Ne5 était la bonne case. [%csl Ra5] }
      14. h4 { L'attaque part tout de suite. Le cavalier est trop loin pour défendre. [%cal Gh4h5] }
      14... b5 { Contre-attaque. }
      15. cxb5 { Un pion. }
      15... Qb6 { Les Noirs veulent le reprendre. }
      16. a4 { Protection. }
      16... a6 { Pression. }
      17. h5 { L'autre aile avance. [%cal Gh5g6] }
      17... axb5 { Pris. }
      18. hxg6 { Ouverture. }
      18... hxg6 { L'erreur : il fallait reprendre avec le pion f. }
      19. Kg2 { Le roi laisse la place aux tours. [%cal Gf1h1] }
      19... f6 { Contre la dame. }
      20. Rh1 { La colonne h. }
      20... Kg7 { Une erreur de plus. Prendre en a4 résistait. }
      21. axb5 { Un pion. }
      21... Qxb5 { Repris. }
      22. Qd2 { Vers h6, avec attaque de a5. [%cal Gd2h6,Gd2a5] }
      22... g5 { Bouché. Mais f5 devient une case idéale. [%csl Yf5] }
      23. Qe3 { Attaque de e7. }
      23... Qd7 { Défense de e7 et f5. }
      24. Bg4 { Le fou gagne un temps sur la dame. }
      24... Qc7 { Elle recule. }
      25. Bf5 { Le fou est chez lui. Aucune pièce noire ne peut le chasser. [%csl Gf5] }
      25... Kf7 { Le roi s'enfuit. }
      26. Rh7+ { Échec. }
      26... Ke8 { Il continue. }
      27. Rah1 { Toutes les pièces. }
      27... Qb7 { Attaque de d5. }
      28. Rh8 { Les Noirs abandonnent. [%cal Gh8f8] }
      28... Qxd5+ { S'ils prennent avec échec, }
      29. Be4 { le fou bouche et attaque la dame. }
      29... Qe5 { Elle se sauve. }
      30. Bxa8 { Une tour. }
      30... Qxe3 { Échange. }
      31. fxe3 { Une tour de plus. Le cavalier est toujours en a5. Avant de bouger un cavalier, demande-toi comment il reviendra. }`,
    ),
    chapter(
      "La paire de fous ouvre tout",
      "r2qk2r/p1pnnp1p/1p2p2B/8/2Pp4/P1P2Q2/5PP1/R3KB1R w KQkq - 0 15",
      `{ Stein – Smyslov, championnat d'URSS par équipes 1972. Les Blancs ont deux fous, et le roi noir est au centre. La règle s'applique : ouvrir. Trait aux Blancs. [%csl Gf1,Gh6] }
      15. Bg7 { Attaque de la tour et de d4. [%cal Gg7h8,Gg7d4] }
      15... Rg8 { Contre-attaque. }
      16. Rxh7 { Un pion. }
      16... Nf5 { Attaque du fou. }
      17. Bxd4 { Un autre pion. }
      17... c5 { Le fou est attaqué. }
      18. g4 { Contre-attaque. [%cal Gg4f5] }
      18... cxd4 { Une pièce pour les Noirs. }
      19. gxf5 { Une pièce pour les Blancs. Les lignes s'ouvrent. }
      19... e5 { Les Noirs ferment comme ils peuvent. }
      20. Qd5 { Une dame dominante. [%csl Gd5] [%cal Gd5a8,Gd5f7] }
      20... Rf8 { Défense de f7. }
      21. cxd4 { Un pion. }
      21... Rc8 { Contre c4. }
      22. Rd1 { Une imprécision. Rh3 était plus fort. }
      22... Qe7 { L'ordinateur préfère prendre en d4. }
      23. Bg2 { Le fou trouve sa diagonale. [%cal Gg2b7] }
      23... Rg8 { Attaque du fou. }
      24. Qb7 { Attaque de c8 et a7. }
      24... Rxc4 { L'erreur. Rd8 défendait. }
      25. dxe5 { Ouvrir encore. Qa8+ gagnait plus vite. }
      25... Qxe5+ { Un échec. }
      26. Kf1 { Le roi n'a rien à craindre. }
      26... Qb5 { Une erreur. Qc7 tenait mieux. }
      27. Kg1 { Une attente cruelle. }
      27... Qc6 { Les Noirs échangent les dames. }
      28. Qxc6 { Accepté. }
      28... Rxc6 { Le fou g2 attaque la tour. }
      29. Rh8 { Une petite combinaison. [%cal Gh8g8] }
      29... Rg6 { Elle protège g8. }
      30. fxg6 { Pris. }
      30... Rxh8 { Repris. }
      31. Bc6 { Le clouage de d7. [%csl Gc6] [%cal Gc6d7,Gd1d7] }
      31... Rg8 { Contre-attaque. }
      32. Bxd7+ { Une pièce. }
      32... Ke7 { Attaque du fou. }
      33. Bf5 { Il se sauve. }
      33... fxg6 { Repris. }
      34. Rd7+ { Échec, et a7 est attaqué. [%csl Gd7] }
      34... Kf6 { Attaque du fou. }
      35. Bd3 { Les Noirs abandonnent. }
      35... Ra8 { S'ils défendent a7, }
      36. Kg2 { les Blancs ont le temps. }
      36... Ke5 { Le roi se centralise. }
      37. Ba6 { Le fou bloque le pion a7. }
      37... Ke6 { Attaque de la tour. }
      38. Rh7 { Un fou de plus. Dans une position ouverte, une pièce à longue portée arrive partout en un coup. }`,
    ),
    chapter(
      "Un fou attaché à un pion",
      "r1bk3r/pp3p1p/1q1b1p2/3P2pQ/8/2Np1N2/PP3PPP/R3R1K1 w - - 2 16",
      `{ Botvinnik – Flohr, match de 1933, 9e partie. Les Noirs ont deux fous et un pion avancé en d3. Mais leur roi est ouvert. À la fin, le cavalier blanc dominera le fou. Trait aux Blancs. [%csl Rd8] }
      16. Qxf7 { Un pion, et la septième rangée. }
      16... Rf8 { Attaque de la dame. }
      17. Qxh7 { Un deuxième. }
      17... g4 { Contre-attaque. }
      18. Nd2 { Le cavalier recule vers c4. [%cal Gd2c4] }
      18... Qc7 { Échange proposé. }
      19. Qh6 { Refus. }
      19... Qf7 { Défense. }
      20. Nc4 { Attaque du fou d6. [%cal Gc4d6] }
      20... Be5 { Il s'échange. }
      21. Nxe5 { Accepté. }
      21... fxe5 { Repris. Un fou noir reste, contre un cavalier. [%csl Gc3] }
      22. Qg5+ { Un échec. Ne4 était encore plus fort. }
      22... Qe7 { Les Noirs échangent. }
      23. Qxe5 { Un pion. Qd2 gardait un avantage plus grand. }
      23... Qxe5 { Accepté. }
      24. Rxe5 { Le pion d5 est passé. [%csl Gd5] }
      24... Bf5 { Le fou protège d3. Il ne pourra plus partir. [%csl Rf5,Rd3] }
      25. Rf1 { Développement. }
      25... Kd7 { Le roi bloque le pion. }
      26. f3 { Ouverture. [%cal Gf3g4] }
      26... b5 { Contre-jeu. }
      27. fxg4 { Un pion. }
      27... Bxg4 { Pris. }
      28. h3 { Le fou est chassé. }
      28... b4 { Le cavalier est chassé. }
      29. Ne4 { Vers le centre. Il garde f2, d2 et regarde f6. [%csl Ge4] }
      29... Rxf1+ { Échange. }
      30. Kxf1 { Repris. }
      30... Rf8+ { Un échec. }
      31. Ke1 { Le roi bloque d3. }
      31... Bf5 { Attaque du cavalier et de h3. }
      32. g4 { Le fou est chassé. }
      32... Bg6 { Il fallait prendre le cavalier. }
      33. Re6 { La tour attaque le fou. Les Noirs abandonnent. [%cal Ge6g6] }
      33... Bxe4 { S'il prend enfin, }
      34. Rxe4 { la tour reprend. }
      34... Rf3 { Contre-attaque. }
      35. h4 { Le pion se sauve. }
      35... Kd6 { Attaque de d5. }
      36. g5 { Le pion court. }
      36... Rg3 { La tour le surveille. }
      37. Kd2 { Deux pions de plus. Le fou était attaché à un pion. Le cavalier, lui, attaquait et défendait à la fois. }`,
    ),
    chapter(
      "À retenir",
      "r1bq1rk1/ppp2ppp/2np1n2/1B2p3/1b2P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7",
      `{ Position ouverte, pions sur deux ailes : garde le fou. Position fermée, case centrale imprenable : garde le cavalier.

      Mais rien n'est fixé : c'est toi qui ouvres ou qui fermes.

      Dernier test : Capablanca – Steiner, Los Angeles 1933, une partie-spectacle. Les Blancs donneront leurs deux fous. Contre quoi ? Trait aux Blancs. [%csl Gb5,Gc1] }
      7. Bg5 { Le clouage. [%cal Gg5f6] }
      7... Bxc3 { Les Noirs échangent leur fou. }
      8. bxc3 { Les Blancs ont la paire de fous et la colonne b. }
      8... Ne7 { Il laisse f6 sans défense suffisante. }
      9. Nh4 { Vers f5. [%cal Gh4f5] }
      9... c6 { Le fou est chassé. }
      10. Bc4 { Vers f7. }
      10... Be6 { L'erreur. d5 était meilleur. }
      11. Bxf6 { Le premier fou contre le défenseur du roi. }
      11... gxf6 { Les pions f sont doublés, le roi est ouvert. [%csl Rg8] }
      12. Bxe6 { La réponse : le deuxième aussi. Contre des pions doublés et un roi nu. [%csl Ge6] }
      12... fxe6 { Repris. }
      13. Qg4+ { Un échec, avec attaque de e6. [%cal Gg4g8,Gg4e6] }
      13... Kf7 { Défense. }
      14. f4 { La colonne f va s'ouvrir. }
      14... Rg8 { L'erreur. Rc8 était plus solide. }
      15. Qh5+ { Un échec. }
      15... Kg7 { Recul. }
      16. fxe5 { Ouverture. [%cal Gf1f6] }
      16... dxe5 { Repris. }
      17. Rxf6 { Une tour pour sortir le roi. [%csl Gf6] }
      17... Kxf6 { Pris. }
      18. Rf1+ { La dernière pièce. }
      18... Nf5 { Bouché. }
      19. Nxf5 { Le cavalier h4 entre enfin. }
      19... exf5 { Pris. }
      20. Rxf5+ { Échec. }
      20... Ke7 { Le roi court. }
      21. Qf7+ { Il ne s'arrêtera plus. }
      21... Kd6 { Au centre. }
      22. Rf6+ { Échec. Les Noirs doivent donner la dame ou continuer. }
      22... Kc5 { Il continue. }
      23. Qxb7 { Toutes les cases de fuite sont fermées. La menace est Qb4 mat. [%cal Gb7b4] }
      23... Qb6 { Défense. }
      24. Rxc6+ { Le dernier sacrifice. }
      24... Qxc6 { La dame est attirée. }
      25. Qb4# { Mat. Capablanca n'a pas gardé ses fous par principe. Il les a échangés contre un roi sans abri. }`,
    ),
  ],
};
