import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la structure française type I : le pion arriéré e6 et la lutte pour la case e5.
 * Sources : étude Lichess « Structures de pions » de Li-Pokamp (srjMsNnC) et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const FRANCAISE_TYPE_I: CourseTree = {
  chapters: [
    chapter(
      "Comment naît cette structure",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Dans la Française, les Blancs avancent e5. Les Noirs attaquent ce pion avec c5, puis f6. Voici ce qui reste après la bataille. }
      1. e4 { Le centre. }
      1... e6 { La Française. }
      2. d4 { Le deuxième pion. }
      2... d5 { Le défi. }
      3. Nd2 { Le pion e4 est protégé. }
      3... Nf6 { Attaqué encore. }
      4. e5 { Il avance. }
      4... Nfd7 { Le cavalier recule. }
      5. c3 { Les Blancs soutiennent d4. }
      5... c5 { La base de la chaîne est attaquée. [%cal Rc5d4] }
      6. Bd3 { Développement. }
      6... Nc6 { Encore sur d4. }
      7. Ne2 { Encore un défenseur. }
      7... cxd4 { Échange. }
      8. cxd4 { Reprise. }
      8... f6 { Cette fois, la pointe de la chaîne. [%cal Rf6e5] }
      9. exf6 { Les Blancs échangent. }
      9... Nxf6 { La structure est née : un pion noir arriéré en e6, un pion blanc fixe en d4. [%csl Re6,Yd4] }
      10. O-O { Le roi est à l'abri. }
      10... Bd6 { Les Noirs contrôlent e5. [%cal Rd6e5] }
      11. Nf3 { Les Blancs aussi. [%cal Gf3e5] }
      11... O-O { Tout tourne autour de la case e5. Une pièce blanche en e5 enferme le pion e6 et le fou c8. Si les Noirs poussent e6-e5, ils sont libres. Ils ont aussi la colonne f. [%csl Ye5,Rc8] [%cal Re6e5,Rf8f3] }`,
    ),
    chapter(
      "Plan blanc : une pièce en e5, les tours sur la colonne e",
      "2r1r1k1/pb1q2bp/1p2p1p1/3p4/3P1B2/6PP/PP3PB1/R2QR1K1 w - - 0 20",
      `{ Areshchenko contre Vovk, 2011. Un fou peut aussi occuper e5. Regarde ensuite tout ce que les Noirs ne peuvent plus faire. [%csl Ge5] }
      20. Be5 { Le fou prend la case et propose l'échange du défenseur g7. [%csl Ge5,Re6] }
      20... Bh6 { Les Noirs l'évitent. }
      21. h4 { L'aile roi avance. [%cal Gh4h5] }
      21... Qf7 { La dame prend la colonne f. }
      22. Bh3 { L'autre fou vise e6. [%cal Gh3e6] }
      22... Bc6 { Le mauvais fou cherche une place. }
      23. Qd3 { La dame garde f3 et g6. }
      23... Bd7 { Il est réduit à défendre un pion. [%csl Rd7] }
      24. Re2 { Les tours vont doubler. [%cal Ge2e6] }
      24... Rc6 { Les Noirs défendent encore. }
      25. Rae1 { C'est fait. Quatre pièces noires gardent e6. }
      25... a5 { Ils attendent. }
      26. Kg2 { Un coup utile : la première rangée est libre pour la tour. }
      26... Rc4 { Une tour essaie de vivre. }
      27. Bg4 { Le fou prépare h5. }
      27... Rc6 { Elle revient. Les Noirs n'ont pas de plan. }
      28. Rh1 { La tour change de colonne : l'attaque commence. [%cal Gh1h7] }
      28... Rec8 { Ils cherchent la colonne c. }
      29. h5 { L'abri du roi est attaqué. [%cal Gh5g6] }
      29... Bg7 { Ils proposent enfin l'échange. }
      30. Bxg7 { Accepté. }
      30... Kxg7 { Les cases sombres sont blanches maintenant. }
      31. Re5 { Une tour remplace le fou. Toujours la même case. [%csl Ge5] }
      31... Rc2 { Contre-attaque. }
      32. Qe3 { La dame défend f2 et regarde h6. }
      32... Rf8 { Les Noirs visent f2. }
      33. Bf3 { Le fou ferme la colonne. }
      33... Rxb2 { Un pion. }
      34. hxg6 { Le moment de compter. }
      34... Qxf3+ { Les Noirs donnent la dame… }
      35. Qxf3 { … prise… }
      35... Rxf3 { … et reprise. }
      36. Kxf3 { Les Blancs ont une tour contre un fou et un pion. }
      36... hxg6 { Reprise. }
      37. Re2 { On chasse la tour active. }
      37... Rb4 { Elle attaque d4. }
      38. Rc2 { La colonne ouverte est plus importante. [%cal Gc2c7] }
      38... Ba4 { Le fou attaque la tour. }
      39. Rc7+ { Elle entre avec échec. [%csl Gc7] }
      39... Kf6 { Le roi sort. }
      40. Ke3 { Le roi blanc protège d4. }
      40... Rb2 { Contre-jeu. }
      41. Rhh7 { Les deux tours sur la septième rangée. [%csl Gc7,Gh7] }
      41... g5 { Il ouvre une case, la mauvaise. }
      ( 41... Kg5 { Le roi devait sortir du filet. } )
      42. Rh6+ { La tour vient par derrière. }
      42... Kf5 { Il avance. }
      43. f3 { La case e4 est fermée. [%csl Ge4] }
      43... g4 { Les Noirs cherchent de l'air. }
      44. f4 { Le filet se referme et les Noirs abandonnent. La menace est tour f7, mat. [%cal Gc7f7] }
      44... Bd1 { S'ils jouent ailleurs… }
      45. Rf7# { … c'est mat. Pendant toute la partie, les pièces noires ont gardé e6. Il n'en restait plus pour garder le roi. }`,
    ),
    chapter(
      "Plan blanc : le cavalier en e5 et le pion e6",
      "1qr2r1k/pp1b2pp/2nbpn2/3p4/3P1B2/3B1NP1/PP1QNP1P/2R1R1K1 w - - 9 17",
      `{ Ivanchuk contre Dreev, 1987. Le cavalier c6 noir contrôle e5. Comment prendre la case ? En échangeant ceux qui la gardent. [%csl Ye5] }
      17. Bb5 { On vise le cavalier c6. [%cal Gb5c6] }
      17... a6 { Les Noirs demandent. }
      18. Bxc6 { Premier gardien éliminé. }
      18... bxc6 { Reprise. }
      19. Bxd6 { Deuxième gardien éliminé. }
      19... Qxd6 { Reprise. }
      20. Ne5 { La case est prise. [%csl Ge5] }
      20... c5 { Les Noirs cherchent du jeu. }
      21. f3 { La case e4 est interdite au cavalier noir. [%csl Ge4] }
      21... Bb5 { Le fou sort, et lâche e6. }
      22. Nf4 { Tout regarde e6. [%cal Gf4e6,Ge1e6] }
      22... Nd7 { Un défenseur s'en va au mauvais moment. }
      ( 22... Kg8 { Le roi devait d'abord quitter le coin. } )
      23. Neg6+ { Le sacrifice. La colonne e s'ouvre. [%cal Ge1e6] }
      23... hxg6 { Pris. }
      24. Rxe6 { Le pion arriéré tombe, et la dame est attaquée. [%csl Ge6] }
      24... Qc7 { Elle s'écarte. }
      ( 24... Qxe6 { Rendre la dame contre une tour et un cavalier résistait mieux. } )
      25. Nxg6+ { Le cavalier reprend un pion avec échec. }
      25... Kg8 { Seule bonne case. }
      26. Ne7+ { Encore un échec. }
      26... Kf7 { Le roi attaque la tour. }
      27. Qg5 { La dame arrive. Elle vise g6 et e7. [%cal Gg5g6] }
      27... Bd3 { Les Noirs couvrent g6. }
      28. Nxd5 { La dame c7 est attaquée. [%cal Gd5c7] }
      28... Kxe6 { Ils prennent la tour. }
      29. Nxc7+ { Et perdent la dame. }
      29... Kd6 { Le roi attaque le cavalier. }
      ( 29... Rxc7 { Prendre le cavalier était plus logique, mais perdu. } )
      30. dxc5+ { Un pion avec échec. }
      30... Kxc7 { Reprise. }
      31. c6 { Le pion attaque le cavalier et enferme le roi. [%csl Gc6] }
      31... Nf6 { Il bouche une ligne. }
      32. Qe5+ { Les Noirs abandonnent. }
      32... Kb6 { Le roi fuit. }
      33. Qc5+ { La dame le ramène. }
      33... Kc7 { Retour. }
      34. Qe7+ { Dernier tour. }
      34... Nd7 { Le cavalier s'interpose. }
      35. cxd7+ { Pris avec échec. Échanger les gardiens, occuper e5, frapper e6 : le plan entier. }`,
    ),
    chapter(
      "Plan noir : la tour qui se sacrifie en f3",
      "4rrk1/pp1b2pp/1qnbpn2/3p2B1/3P4/2NB1N2/PP3PPP/R2QR1K1 w - - 12 17",
      `{ Rovner contre Tal, 1955. Le cavalier f3 protège d4, h2 et e5. C'est le pilier blanc. [%csl Rf3] [%cal Gf8f3] }
      17. Re2 { Les Blancs défendent b2. }
      17... Ng4 { Le cavalier vise h2. [%cal Gg4h2,Gd6h2] }
      18. h3 { Ils le chassent. }
      18... Rxf3 { Le sacrifice de qualité. Le pilier tombe. [%csl Gf3] }
      19. gxf3 { Le roi blanc perd son abri. }
      19... Nh2 { Le cavalier reste en vie et vise f3. [%cal Gh2f3] }
      20. Kg2 { Le roi vient défendre. }
      ( 20. Re3 { La tour défendait mieux f3, la partie restait équilibrée. } )
      20... Nxd4 { Le deuxième pilier. [%csl Gd4] }
      21. Re3 { La tour soutient f3. }
      21... h6 { Le fou g5 doit choisir. }
      22. Bh4 { Il garde f2. }
      ( 22. f4 { Fermer la diagonale h2-b8 était nécessaire. } )
      22... Bf4 { La tour e3 est attaquée. [%cal Gf4e3] }
      23. Bg6 { Contre-attaque sur la tour e8. }
      ( 23. Bg3 { Le fou pouvait encore aider son roi. } )
      23... Bxe3 { On prend. }
      24. Bxe8 { Ils prennent aussi. }
      24... Nhxf3 { Les deux cavaliers se soutiennent. [%csl Gf3,Gd4] }
      25. Bxd7 { Les Blancs prennent une pièce. }
      25... Nxh4+ { On reprend avec échec. }
      26. Kf1 { Le roi recule. }
      ( 26. Kh1 { Le coin perdait moins vite. } )
      26... Qxb2 { Mat en f2 est menacé et les Blancs abandonnent. [%cal Gb2f2] }
      27. Bxe6+ { Un dernier échec. }
      27... Nxe6 { La case f2 est toujours visée. Une tour contre un cavalier et un roi découvert : dans cette structure, c'est un marché à toujours regarder. }`,
    ),
    chapter(
      "Plan noir : e5 et le pion passé d",
      "4r3/6pp/3kbn2/pp1p4/8/1P2NB1P/P4PP1/2R2K2 b - - 1 35",
      `{ Shahade contre Akobian, 2012. Au douzième coup, les Noirs ont réussi la poussée e6-e5. Les pions e et d4 ont disparu : leur pion d est passé. Vingt coups plus tard, voici la finale. Trait aux Noirs. [%csl Gd5] }
      35... Rc8 { On échange les dernières tours : le roi noir est mieux placé. }
      36. Rxc8 { Accepté. }
      36... Bxc8 { Reprise. }
      37. g4 { Les Blancs gagnent de la place. }
      37... d4 { Le pion avance et chasse le cavalier. [%csl Gd4] }
      38. Nc2 { Il attaque le pion. }
      38... Kc5 { Le roi le protège. Un roi actif vaut une pièce. [%csl Gc5] }
      39. Ke2 { Le roi blanc accourt. }
      39... b4 { L'aile dame est fixée. La case c3 appartient aux Noirs. [%csl Gc3] }
      40. Kd2 { Il bloque le pion. }
      40... g5 { L'aile roi est fixée aussi. [%csl Gf4] }
      41. Ne1 { Le cavalier cherche f3. }
      41... Ba6 { Le fou prend la diagonale f1. [%cal Ga6f1] }
      42. Bg2 { Il se défend. }
      42... h6 { Un coup d'attente. Les Blancs doivent jouer. }
      43. Kd1 { Le mauvais choix. }
      ( 43. f4 { Il fallait échanger des pions. } )
      43... Nd5 { Le cavalier vise c3 et f4. [%cal Gd5c3,Gd5f4] }
      44. Bxd5 { Les Blancs l'échangent, et perdent les cases claires. }
      44... Kxd5 { Le roi prend sa place. }
      45. Nf3 { Il attaque d4 et g5. }
      45... Ke4 { Le roi entre. [%csl Ge4] }
      46. Ne1 { Il recule. }
      46... Bf1 { Le fou attaque h3. [%cal Gf1h3] }
      47. Kd2 { Le roi veut l'aider. }
      47... d3 { Le pion est à deux pas. [%csl Gd3] }
      48. f3+ { Un pion pour respirer. }
      48... Kf4 { Le roi avance encore. }
      49. Nxd3+ { Les Blancs donnent le cavalier pour le pion passé. }
      49... Bxd3 { D'accord. }
      50. Kxd3 { Le pion d est mort, mais il a attiré le roi blanc. }
      50... Kxf3 { Le roi noir mange l'aile roi. }
      51. Kc4 { Le roi blanc mange l'autre. }
      51... Kg3 { Compte les coups. }
      52. Kb5 { Vers a5. }
      52... Kxh3 { Un. }
      53. Kxa5 { Un. }
      53... Kxg4 { Deux. Le pion h est libre. }
      54. Kxb4 { Trop tard. }
      54... h5 { Les Noirs ont plusieurs coups d'avance. Les Blancs abandonnent. }
      55. Kc5 { La course… }
      55... h4 { … est gagnée. Le pion d5 a servi d'appât. }`,
    ),
    chapter(
      "À retenir",
      "5rk1/ppp2qp1/4p3/3p4/3P4/PP4Pp/1P2QPnP/3N1R1K b - - 0 25",
      `{ Pour les Blancs : échanger les gardiens de e5, y poser une pièce, puis attaquer e6 ou le roi. Pour les Noirs : la colonne f, le sacrifice en f3, et surtout la poussée e5 dès qu'elle est possible.

      Dernier test, Roussel-Roozmon contre Nakamura, 2008. Trait aux Noirs. Une dame, une tour, un cavalier et un pion en h3 entourent le roi blanc. Quel petit coup ouvre tout ? [%csl Ye6] [%cal Gf7f3] }
      25... e5 { Le pion arriéré libère la case e6 et détourne le pion d4. [%csl Ge5] }
      26. dxe5 { Les Blancs prennent. }
      26... Qf3 { La dame entre. Un départ du cavalier g2 devient terrible. [%cal Gf3g2] }
      27. Nc3 { Ils se trompent. }
      ( 27. Qxf3 { Échanger les dames limitait les dégâts. } )
      27... Ne3+ { Échec à la découverte de la dame, et la tour f1 est attaquée. [%cal Gf3h1,Ge3f1] }
      28. Qxf3 { La dame doit prendre. }
      28... Rxf3 { Reprise. Le pion f2 est cloué à son sort. [%cal Gf3f2] }
      29. Re1 { La tour se sauve. }
      29... Rxf2 { La deuxième rangée est noire. [%csl Gf2] }
      30. Nd1 { Fourchette, espèrent les Blancs. }
      30... Nxd1 { Le cavalier prend le premier. }
      31. Rxd1 { Reprise. }
      31... Kf7 { Le roi arrive et les Blancs abandonnent. }
      32. Kg1 { Si leur roi attaque la tour… }
      32... Rg2+ { … elle s'appuie sur h3. Les pions tomberont un par un. [%cal Gh3g2] }`,
    ),
  ],
};
