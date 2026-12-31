import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur le plan à long terme : trouver une cible, amener la bonne pièce, puis ouvrir le jeu.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const PLAN_LONG_TERME: CourseTree = {
  chapters: [
    chapter(
      "Amener une seule pièce au bon endroit",
      "r1bqkb1r/pp3ppp/4p3/8/1nBpP3/2NP4/PP3PPP/R1BQ1RK1 w kq - 0 10",
      `{ Nimzowitsch – Rubinstein, Dresde 1926. Rien n'est attaqué, rien ne presse. Alors on cherche : quelle pièce blanche peut devenir dangereuse, et sur quelle case ? Suis le cavalier c3. Il lui faudra une vingtaine de coups pour arriver. Trait aux Blancs. [%csl Gc3] }
      10. Ne2 { Première étape. Le cavalier attaque d4 en passant. }
      10... a6 { Les Noirs se protègent d'une visite en b5. }
      11. Ng3 { Deuxième étape : vers l'aile roi. }
      11... Bd6 { Le fou regarde g3. }
      12. f4 { Les Blancs prennent de l'espace, du côté où ils veulent jouer. [%csl Gf4] }
      12... O-O { Le roi se met à l'abri. }
      13. Qf3 { La dame rejoint l'aile roi. }
      13... Kh8 { Prudence : le roi quitte la diagonale du fou c4. [%cal Gc4g8] }
      14. Bd2 { Le fou attaque b4. }
      14... f5 { Les Noirs bloquent le jeu blanc. Mais e6 et e5 deviennent des cases à surveiller. [%csl Re5,Re6] }
      15. Rae1 { La tour vient en face de e6. [%cal Ge1e6] }
      15... Nc6 { Le cavalier rentre. Il surveille e5. }
      16. Re2 { Les Blancs vont doubler les tours. }
      16... Qc7 { La dame se développe. }
      17. exf5 { La colonne e s'ouvre. }
      17... exf5 { Repris. Maintenant, où le cavalier g3 serait-il le mieux ? Il ne peut aller ni en e4, ni en f5. [%csl Rg3] }
      18. Nh1 { Le coup célèbre de la partie. Le cavalier recule dans le coin ! Mais il a un but : f2, h3, puis g5. [%cal Gh1f2,Gf2h3,Gh3g5] }
      18... Bd7 { Les Noirs se développent sans voir le danger. }
      19. Nf2 { Une étape de plus. }
      19... Rae8 { Les Noirs disputent la colonne e. }
      20. Rfe1 { Les Blancs aussi. }
      20... Rxe2 { Échange. }
      21. Rxe2 { La tour blanche garde la colonne. [%csl Ge2] }
      21... Nd8 { Le cavalier va défendre f7 et e6. }
      22. Nh3 { Encore une étape. La case g5 est en vue. [%cal Gh3g5] }
      22... Bc6 { Attaque de la dame. }
      23. Qh5 { Menace concrète : le cavalier en g5, puis h7. [%cal Gh3g5,Gh5h7] }
      23... g6 { La dame est chassée, mais le roi noir a perdu un peu de son abri. [%csl Rg6,Rh8] }
      24. Qh4 { La dame reste tout près. }
      24... Kg7 { Le roi défend lui-même. }
      25. Qf2 { Changement de cible : le pion d4. [%cal Gf2d4] }
      25... Bc5 { Il est défendu. }
      26. b4 { Et maintenant l'autre aile. Le fou doit choisir. [%csl Gb4] }
      26... Bb6 { Le mauvais choix. En e7, le fou aurait gardé g5 et e7. [%csl Rg5,Re7] }
      27. Qh4 { Retour vers le roi. L'ordinateur préfère entrer tout de suite par la colonne e, avec la dame en e1. L'idée est la même. }
      27... Re8 { Les Noirs opposent leur tour. }
      28. Re5 { La tour se plante au milieu. [%csl Ge5] }
      28... Nf7 { Le cavalier l'attaque. }
      29. Bxf7 { Nimzowitsch enlève le défenseur de g5. }
      29... Qxf7 { Repris. }
      30. Ng5 { Il est arrivé ! De c3 à g5 en passant par le coin. Il attaque la dame et h7. [%csl Gg5] [%cal Gg5f7,Gg5h7] }
      30... Qg8 { La dame garde h7 et e8, mais elle n'a plus d'air. }
      31. Rxe8 { Échange. }
      31... Bxe8 { Il fallait reprendre avec la dame. }
      32. Qe1 { La dame prend la colonne e. [%cal Ge1e7] }
      32... Bc6 { Le fou se met à l'abri, mais la porte est ouverte. }
      33. Qe7+ { Voilà l'entrée. [%csl Ge7] }
      33... Kh8 { Le roi retourne au coin. }
      34. b5 { Le deuxième front. Le fou c6 n'a plus de bonne case. L'ordinateur trouve encore plus fort : Ne6. }
      34... Qg7 { Les Noirs échangent les dames pour respirer. }
      35. Qxg7+ { Accepté. }
      35... Kxg7 { Repris. }
      36. bxc6 { Une pièce de plus. }
      36... bxc6 { Un pion en échange. Ce n'est pas assez. }
      37. Nf3 { Le cavalier attaque d4. }
      37... c5 { Protégé. }
      38. Ne5 { Il se centralise. }
      38... Bc7 { Les Noirs l'attaquent. }
      39. Nc4 { Il se place sur une case solide. [%csl Gc4] }
      39... Kf7 { Le roi approche. }
      40. g3 { f4 est protégé. }
      40... Bd8 { Attente. }
      41. Ba5 { Les Blancs proposent l'échange des fous. }
      41... Be7 { Refus. }
      42. Bc7 { Le fou entre. }
      42... Ke6 { Le roi vient au centre. }
      43. Nb6 { Le cavalier vise d5. }
      43... h6 { Les Noirs cherchent un peu de jeu. }
      44. h4 { Freiné. }
      44... g5 { Tentative. }
      45. h5 { L'aile roi se ferme, et h6 devient une cible. }
      45... g4 { Tout est bloqué. }
      46. Be5 { Le fou vise d4, et le cavalier va prendre d5 ou revenir. Les Noirs abandonnent. Retiens la méthode : d'abord la case, ensuite le trajet, et la patience. }`,
    ),
    chapter(
      "Fixer, puis attaquer",
      "r4rk1/p1q1pp1p/1pb1n1p1/8/2P5/R2P1NP1/4PPBP/QR4K1 w - - 4 19",
      `{ Réti – Rubinstein, Karlsbad 1923. Les Noirs n'ont pas de vraie faiblesse, sauf deux : le pion b6, et le pion e7 qui ne bouge pas encore. Le plan de Réti : prendre de l'espace au centre, puis viser ces pions. Trait aux Blancs. [%csl Rb6,Re7] }
      19. d4 { Le centre avance. [%csl Gd4] }
      19... Be4 { Le fou attaque la tour b1. }
      20. Rd1 { Elle soutient le pion d. }
      20... a5 { Les Noirs poussent leur pion libre. }
      21. d5 { Il gagne de l'espace et chasse le cavalier. }
      21... Nc5 { Une belle case, mais le pion b6 doit la garder. }
      22. Nd4 { Le cavalier va vers c6. [%cal Gd4c6] }
      22... Bxg2 { Les Noirs échangent les fous. }
      23. Kxg2 { Repris. Plus personne ne garde c6. [%csl Gc6] }
      23... Rfd8 { Attaque de d5. }
      24. Nc6 { Voilà le poste. Le cavalier attaque la tour et e7. [%cal Gc6d8,Gc6e7] }
      24... Rd6 { La tour s'écarte. }
      25. Re3 { Deuxième attaquant sur e7. [%cal Ge3e7] }
      25... Re8 { Défendu. }
      26. Qe5 { Troisième pression : la dame attaque la tour et vise e7. }
      26... f6 { Les Noirs chassent la dame. }
      27. Qb2 { Elle change de cible : b6 et f6. [%cal Gb2b6] }
      27... e5 { Le pion e7 se sauve en avançant. Mais les cases blanches s'affaiblissent. }
      28. Qb5 { Attaque de b6 et de a5. [%cal Gb5b6,Gb5a5] }
      28... Kf7 { Le roi défend la tour e8. }
      29. Rb1 { Une pièce de plus contre b6. [%cal Gb1b6] }
      29... Nd7 { Une défense de plus. }
      30. f3 { Un coup calme. Le pion prend e4 et freine les Noirs. }
      30... Rc8 { Les Noirs attaquent le cavalier. }
      31. Rd3 { La tour va soutenir d5. }
      31... e4 { Les Noirs veulent du jeu, vite. }
      32. fxe4 { Accepté. }
      32... Ne5 { Un piège : plusieurs pièces sont attaquées. Mais il y a mieux que fuir. }
      33. Qxb6 { Réti prend la cible de tout le plan. [%csl Gb6] }
      33... Nxc6 { Le cavalier tombe. }
      34. c5 { Et voici la réponse. Le pion attaque la tour, et le pion d5 vise le cavalier. [%cal Gc5d6,Gd5c6] }
      34... Rd7 { Les Noirs rendent la pièce. }
      35. dxc6 { Reprise. }
      35... Rxd3 { Les tours s'échangent. }
      36. Qxc7+ { Les dames aussi. }
      36... Rxc7 { Repris. }
      37. exd3 { Repris. }
      37... Rxc6 { Un pion tombe. Les Blancs ont un pion de plus, et une tour active. }
      38. Rb7+ { La septième rangée. L'ordinateur préférait garder c5 tout de suite. }
      38... Ke8 { Le roi recule. }
      39. d4 { Le centre blanc est mobile. [%csl Gc5,Gd4,Ge4] }
      39... Ra6 { La tour passe derrière le pion a5. }
      40. Rb6 { Réti propose l'échange. Il attaque aussi f6. }
      40... Ra8 { Refus : la finale de pions serait perdue. }
      41. Rxf6 { Un deuxième pion. }
      41... a4 { Le seul espoir noir. }
      42. Rf2 { La tour rentre pour l'arrêter. }
      42... a3 { Il avance encore. }
      43. Ra2 { Il est bloqué. Trois pions passés liés contre un seul. [%csl Ga2] }
      43... Kd7 { Le roi vient aider. }
      44. d5 { Les pions avancent. }
      44... g5 { Les Noirs essaient l'autre aile. }
      45. Kf3 { Le roi blanc sort. }
      45... Ra4 { Attaque de e4. }
      46. Ke3 { Défendu. }
      46... h5 { Dernière tentative. }
      47. h4 { Les Blancs la referment. }
      47... gxh4 { Échange. }
      48. gxh4 { Repris. }
      48... Ke7 { Le roi attend. }
      49. Kf4 { Le roi monte. }
      49... Kd7 { Que faire d'autre ? }
      50. Kf5 { Et les Noirs abandonnent. Trois pions avancent avec leur roi. L'espace, puis les cibles, puis la finale : tout s'enchaîne. }`,
    ),
    chapter(
      "Le bon fou contre le mauvais",
      "r1b2rk1/pp1n1pp1/7p/q1p1p3/2P2P2/P1PBP3/2QN2PP/R4RK1 w - - 1 15",
      `{ Botvinnik – Kan, championnat d'URSS 1939. Les Blancs ont des pions doublés et laids. Botvinnik voit autre chose : la case d5. Trait aux Blancs. [%csl Gd5] }
      15. f5 { Il ferme la route du fou c8, et prépare un poste en e4. [%csl Gf5] }
      15... Nf6 { Le cavalier garde d5 et e4. }
      16. Ne4 { Les Blancs proposent l'échange de ce gardien. [%cal Ge4f6] }
      16... Qd8 { La dame revient défendre. }
      17. Nxf6+ { L'échange voulu. }
      17... Qxf6 { Repris. Il n'y a plus de cavalier noir pour garder d5. }
      18. Be4 { Le fou se place, et regarde b7. }
      18... Rb8 { Défendu. }
      19. Rad1 { La tour prend la colonne ouverte. [%cal Gd1d8] }
      19... b6 { Les Noirs libèrent leur fou. }
      20. h3 { Un coup tranquille : le roi aura une fenêtre. }
      20... Ba6 { Attaque de c4. }
      21. Bd5 { Voilà le plan réalisé. Le fou est imprenable au centre, et il vise f7. [%csl Gd5] [%cal Gd5f7] }
      21... b5 { Les Noirs veulent ouvrir l'aile dame. }
      22. cxb5 { Pris. }
      22... Rxb5 { Repris. }
      23. c4 { Le pion attaque la tour et cimente le fou. [%cal Gc4b5] }
      23... Rb6 { Elle recule. }
      24. Rb1 { Les Blancs disputent la colonne b. }
      24... Rd8 { Les Noirs attendent. }
      25. Rxb6 { Échange. }
      25... axb6 { Repris. Le pion b6 est isolé des autres défenseurs. [%csl Rb6] }
      26. e4 { Le fou est encore mieux protégé. Compare-le avec le fou noir. [%csl Gd5,Ra6] }
      26... Bc8 { Il cherche du travail. }
      27. Qa4 { La dame entre par l'autre aile. [%cal Ga4a7] }
      27... Bd7 { Attaque de la dame. }
      28. Qa7 { Attaque de d7 et de b6. [%cal Ga7b6,Ga7d7] }
      28... Be8 { Le fou recule encore. }
      29. Rb1 { Une pièce de plus contre b6. [%cal Gb1b6] }
      29... Rd6 { Défendu par la tour et la dame. }
      30. a4 { Le pion a va forcer l'ouverture. }
      30... Kh7 { Les Noirs n'ont pas de plan. }
      31. a5 { Il arrive. }
      31... bxa5 { Pris. }
      32. Qxa5 { Repris. Les Blancs visent maintenant c5. [%cal Ga5c5] }
      32... Ra6 { Attaque de la dame. }
      33. Qxc5 { Un pion de plus. }
      33... Ra2 { Les Noirs cherchent du jeu contre g2. }
      34. Qe3 { Un coup d'arrêt. }
      34... Qa6 { Attaque de c4. }
      35. Rb8 { Contre-attaque : le fou e8 est visé. [%cal Gb8e8] }
      35... Qa4 { Défendu. }
      36. Kh2 { Le roi sort des échecs avant d'agir. }
      36... Ra3 { Attaque de la dame. }
      37. Qc5 { Elle attaque la tour. }
      37... Ra2 { Retour. }
      38. Ra8 { La pointe : la tour attaque la dame et le fou ! [%cal Ga8a4,Ga8e8] }
      38... Qxa8 { Les Noirs donnent la dame contre une tour et un fou. }
      39. Bxa8 { Pris. }
      39... Rxa8 { Repris. }
      40. Qxe5 { Un autre pion tombe. }
      40... Bc6 { Le fou se sauve. }
      41. Qc7 { La dame attaque f7 et c6 en même temps. Les Noirs abandonnent. Une bonne case valait mieux que de beaux pions. }`,
    ),
    chapter(
      "Préparer, encore préparer",
      "r1r1b1k1/1p2qn1p/p1p1p1p1/2Pp1p2/PP1P1P2/3BPN1P/6P1/1RR1Q1K1 w - - 1 24",
      `{ Capablanca – Treybal, Karlsbad 1929. La position est fermée et les Blancs ont plus d'espace partout. Capablanca ne se presse pas : il va d'abord bloquer une aile, puis ouvrir l'autre. Trait aux Blancs. [%csl Gb4,Gc5] }
      24. g4 { L'aile roi d'abord. }
      24... Bd7 { Les Noirs attendent. }
      25. Rc2 { La tour passera par la deuxième rangée. [%cal Gc2g2] }
      25... Kh8 { Attente. }
      26. Rg2 { Elle arrive. }
      26... Rg8 { Défense. }
      27. g5 { Les Blancs ferment. Le cavalier f7 et la dame perdent leurs cases. [%csl Rf6,Rh6] }
      27... Qd8 { Attaque de g5. }
      28. h4 { Protégé. }
      28... Kg7 { Le roi vient aider. }
      29. h5 { Une menace sur g6, pour occuper les Noirs. }
      29... Rh8 { Défense. }
      30. Rh2 { La tour appuie. }
      30... Qc7 { Attaque de f4. }
      31. Qc3 { Les Blancs couvrent tout. }
      31... Qd8 { Attaque de g5. }
      32. Kf2 { Le roi participe. }
      32... Qc7 { Aller et retour : les Noirs n'ont rien d'autre. }
      33. Rbh1 { Les tours sont doublées. Les Noirs regardent la colonne h. [%csl Gh1,Gh2] }
      33... Rag8 { Ils défendent tout à droite... }
      34. Qa1 { ... et Capablanca regarde à gauche. [%cal Ga1a3] }
      34... Rb8 { Ils sentent le danger. }
      35. Qa3 { La dame prépare b5. }
      35... Rbg8 { Retour. }
      36. b5 { Le vrai plan. L'aile dame s'ouvre, et les tours noires sont à l'autre bout. [%csl Gb5] }
      36... axb5 { Accepté. }
      37. h6+ { D'abord, fermer l'aile roi pour toujours. }
      37... Kf8 { Le roi recule. }
      38. axb5 { La colonne a est ouverte. [%cal Ga3a8] }
      38... Ke7 { Le roi court vers l'aile dame. }
      39. b6 { Le pion coince la dame, et a7 devient une porte. [%csl Ga7,Gb6] }
      39... Qb8 { Elle est presque enfermée. }
      40. Ra1 { La tour change d'aile en un coup. }
      40... Rc8 { Les Noirs arrivent, trop tard. }
      41. Qb4 { La dame laisse passer les tours. }
      41... Rhd8 { Défense. }
      42. Ra7 { La porte est franchie. [%csl Ga7] }
      42... Kf8 { Attente. }
      43. Rh1 { L'autre tour prend le même chemin. }
      43... Be8 { Attente. }
      44. Rha1 { Elles sont doublées sur la bonne colonne. }
      44... Kg8 { Attente. }
      45. R1a4 { On fait de la place derrière. }
      45... Kf8 { Attente. }
      46. Qa3 { La dame aussi rejoint la colonne a. Trois pièces lourdes. [%csl Ga3,Ga4,Ga7] }
      46... Kg8 { Attente. }
      47. Kg3 { Capablanca prend son temps : les Noirs ne peuvent rien faire. }
      47... Bd7 { Attente. }
      48. Kh4 { Il se promène. }
      48... Kh8 { Attente. }
      49. Qa1 { La dame passe derrière les tours. }
      49... Kg8 { Attente. }
      50. Kg3 { Retour. }
      50... Kf8 { Attente. }
      51. Kg2 { Le roi rentre avant l'action. }
      51... Be8 { Attente. }
      52. Nd2 { Il ne manque qu'une pièce : le cavalier. [%cal Gd2b3,Gb3a5] }
      52... Bd7 { Les Noirs ne peuvent pas l'arrêter. }
      53. Nb3 { Une étape. }
      53... Re8 { Une case pour le roi. }
      54. Na5 { Il vise b7 et c6. [%cal Ga5b7,Ga5c6] }
      54... Nd8 { Tout est défendu... de justesse. }
      55. Ba6 { Le sacrifice qui force la porte. Prendre en b7 avec le cavalier était encore plus fort. }
      55... bxa6 { Accepté. }
      56. Rxd7 { La tour attaque le cavalier et h7. [%cal Gd7d8,Gd7h7] }
      56... Re7 { Les Noirs proposent l'échange. }
      57. Rxd8+ { Capablanca donne la tour pour deux pièces. }
      57... Rxd8 { Repris. }
      58. Nxc6 { La fourchette : la dame et deux tours. Les Noirs abandonnent. [%cal Gc6b8,Gc6d8,Gc6e7] }
      58... Qc8 { Si la dame attaque le cavalier, }
      59. Nxd8 { il prend une tour, et il attaque e6. Capablanca a pris trente coups pour préparer, et cinq pour gagner. }`,
    ),
    chapter(
      "Mettre son roi à l'abri avant d'attaquer",
      "3q1rk1/r2n1pp1/3bp2p/p2p4/Pp1P4/1N1QPN2/1P3PPP/R1R3K1 w - - 0 20",
      `{ Petrosian – Unzicker, Hambourg 1960. Les Blancs tiennent la colonne c. Pour gagner, il faudra ouvrir l'aile roi. Mais c'est là que se trouve leur propre roi ! Trait aux Blancs. [%csl Gc1,Rg1] }
      20. Rc6 { La tour entre et attaque d6. [%csl Gc6] }
      20... Nb8 { Elle est chassée. }
      21. Rc2 { Elle recule d'un pas de côté. }
      21... Nd7 { Retour. }
      22. Rac1 { Les deux tours sur la colonne c. [%cal Gc2c8] }
      22... Nb6 { Attaque de a4. }
      23. Qb5 { Attaque du cavalier et de a5. }
      23... Nc4 { Il ferme la colonne. }
      24. Nfd2 { Petrosian échange ce bloqueur. }
      24... Nxd2 { Accepté. }
      25. Rxd2 { Repris. }
      25... Qa8 { Les Noirs gardent a5. }
      26. Rdc2 { Retour sur la colonne c. }
      26... Rd8 { Attente. }
      27. Rc6 { Installé. Les Noirs sont liés à la défense de a5 et d6. [%csl Gc6,Ra5,Rd6] }
      27... g6 { Une case pour le roi. }
      28. g3 { Les Blancs aussi se donnent de l'air. }
      28... Kg7 { Attente. }
      29. Kf1 { Le début d'un long voyage. Compte les coups du roi. [%cal Gf1b1] }
      29... Kg8 { Les Noirs ne peuvent qu'attendre. }
      30. h4 { Un pion prépare l'ouverture future. }
      30... h5 { Bloqué. }
      31. R1c2 { Le roi aura la première rangée pour passer. [%csl Gc2] }
      31... Kh7 { Attente. }
      32. Ke1 { Deux. }
      32... Kg8 { Attente. }
      33. Kd1 { Trois. }
      33... Kh7 { Attente. }
      34. Kc1 { Quatre. }
      34... Kg8 { Attente. }
      35. Kb1 { Le voilà à l'abri, loin de l'aile qui va s'ouvrir. [%csl Gb1] }
      35... Kh7 { Attente. }
      36. Qe2 { La dame change de côté. [%cal Ge2h5] }
      36... Qb7 { Attaque de la tour. }
      37. Rc1 { Elle recule. Les tours restent sur la colonne. }
      37... Kg7 { Attente. }
      38. Qb5 { Encore une question. }
      38... Qa8 { Refus de l'échange. }
      39. f4 { Un pion pour soutenir g4. }
      39... Kh7 { Attente. }
      40. Qe2 { Et la dame revient. }
      40... Qb7 { L'erreur. Le roi devait rester en g7. }
      41. g4 { Maintenant ! L'aile roi s'ouvre, et le roi blanc n'y est plus. [%csl Gg4] }
      41... hxg4 { Pris. }
      42. Qxg4 { La dame vise g6 et e6. [%cal Gg4e6,Gg4g6] }
      42... Qe7 { Défense de e6 et attaque de h4. }
      43. h5 { Le levier. [%cal Gh5g6] }
      43... Qf6 { Défense de g6. }
      44. Ka2 { Un dernier coup de sécurité. }
      44... Kg7 { Le roi aide. }
      45. hxg6 { La colonne h est ouverte. }
      45... Qxg6 { Les Noirs voudraient les dames hors de l'échiquier. }
      46. Qh4 { Refus : c'est leur roi qui est en danger. [%cal Gh4d8] }
      46... Be7 { Attaque de la dame. }
      47. Qf2 { Elle garde tout. }
      47... Kf8 { Le roi s'éloigne de la colonne g. }
      48. Nd2 { Le cavalier cherche une meilleure case. L'ordinateur préfère la tour en h1. }
      48... Rb7 { Défense. }
      49. Nb3 { Retour, avec attaque de a5. }
      49... Ra7 { Défense. }
      50. Qh2 { Menace : la dame en h8. [%cal Gh2h8] }
      50... Bf6 { Le fou couvre h8. }
      51. Rc8 { L'autre tour entre par la colonne c. [%cal Gc8d8] }
      51... Rd7 { Un coup trop passif, mais la position était déjà difficile. }
      52. Nc5 { Le cavalier arrive avec attaque de la tour et de e6. [%cal Gc5d7,Gc5e6] }
      52... b3+ { Un échec pour gêner. }
      53. Kxb3 { Le roi ne craint rien ici. }
      53... Rd6 { La tour se sauve. }
      54. f5 { Dernière ouverture. [%cal Gf5g6,Gf5e6] }
      54... Rb6+ { Encore un échec. }
      55. Ka2 { Et les Noirs abandonnent. Voici pourquoi. }
      55... exf5 { Si les Noirs prennent, }
      56. Nd7+ { fourchette sur le roi et la tour b6. [%cal Gd7f8,Gd7b6] }
      56... Kg7 { Le roi fuit, }
      57. Nxb6 { et une tour entière tombe. Le roi a marché de g1 à a2 avant l'attaque : voilà un plan. }`,
    ),
    chapter(
      "Créer la cible soi-même",
      "rnr3k1/p3qpp1/1p2b2p/2pp4/3P4/Q3PN2/PP3PPP/2R1KB1R w K - 2 14",
      `{ Fischer – Spassky, championnat du monde 1972, 6e partie. Les pions c et d des Noirs seront bientôt seuls au centre. Fischer va les obliger à avancer, puis les bloquer. Trait aux Blancs. [%csl Rc5,Rd5] }
      14. Bb5 { Le fou gêne le cavalier b8. }
      14... a6 { Attaqué, le fou reste : le pion a6 est cloué sur la tour a8. [%cal Ga3a8] }
      15. dxc5 { Les Blancs créent les pions pendants. }
      15... bxc5 { Voilà : c5 et d5, sans voisins. [%csl Rc5,Rd5] }
      16. O-O { Le roi est à l'abri. }
      16... Ra7 { Le clouage disparaît. }
      17. Be2 { Le fou recule tranquillement. }
      17... Nd7 { Les Noirs défendent c5. }
      18. Nd4 { Le cavalier vise e6. Le pion c5 est cloué sur la dame. [%cal Ga3e7,Gd4e6] }
      18... Qf8 { Les Noirs se déclouent. }
      19. Nxe6 { Fischer échange le bon défenseur de d5. }
      19... fxe6 { Repris. }
      20. e4 { Il frappe tout de suite le centre. [%cal Ge4d5] }
      20... d4 { Le pion avance. Il est passé, mais il sera bloqué. La case c4 est aux Blancs. [%csl Gc4] }
      21. f4 { Et maintenant l'autre aile. }
      21... Qe7 { Défense. }
      22. e5 { Les pièces noires perdent f6 et d6. [%csl Rd6,Rf6] }
      22... Rb8 { Attaque de b2. }
      23. Bc4 { Le fou est parfait : il bloque c5 et attaque e6. [%csl Gc4] [%cal Gc4e6] }
      23... Kh8 { Le roi s'écarte. }
      24. Qh3 { La dame rejoint l'attaque. [%cal Gh3e6] }
      24... Nf8 { Une défense de plus. }
      25. b3 { Un coup de solidité. Le fou c4 ne bougera plus. }
      25... a5 { Les Noirs cherchent du jeu. }
      26. f5 { L'ouverture. [%csl Gf5] }
      26... exf5 { Pris. }
      27. Rxf5 { Repris. La tour attaque le cavalier. [%cal Gf5f8] }
      27... Nh7 { Il se sauve. }
      28. Rcf1 { Toutes les pièces regardent le roi noir. }
      28... Qd8 { Défense. }
      29. Qg3 { La dame vise g7. [%cal Gg3g7] }
      29... Re7 { Défense. }
      30. h4 { Le cavalier h7 n'aura pas g5. [%csl Rg5] }
      30... Rbb7 { Défense. }
      31. e6 { Le pion passé coupe la position noire en deux. [%csl Ge6] }
      31... Rbc7 { Défense de c5. }
      32. Qe5 { La dame au centre. [%csl Ge5] }
      32... Qe8 { Les Noirs ne peuvent plus bouger. }
      33. a4 { Fischer enlève le dernier coup utile. Il peut attendre, eux non. }
      33... Qd8 { Attente. }
      34. R1f2 { Attente aussi. }
      34... Qe8 { Attente. }
      35. R2f3 { La tour se rapproche. }
      35... Qd8 { Attente. }
      36. Bd3 { Le fou change de diagonale. [%cal Gd3h7] }
      36... Qe8 { Une dernière attente. }
      37. Qe4 { La dame et le fou visent h7. [%cal Ge4h7] }
      37... Nf6 { Forcé, ou presque. }
      38. Rxf6 { Le sacrifice. Les pions autour du roi disparaissent. }
      38... gxf6 { Accepté. }
      39. Rxf6 { La tour vise h6. [%cal Gf6h6] }
      39... Kg8 { Le roi essaie de fuir. }
      40. Bc4 { Le fou revient : e6 et le roi sont sur sa route. }
      40... Kh8 { Retour. }
      41. Qf4 { La dame vise h6. Les Noirs abandonnent. [%cal Gf4h6] }
      41... Kg8 { Si le roi sort, }
      42. Qg3+ { la dame donne échec. }
      42... Kh7 { Et après ce coup, }
      43. Bd3+ { le fou arrive avec échec. }
      43... Kh8 { Il ne reste que le coin, }
      44. Rxh6+ { et h6 tombe avec échec. Tout le plan tient en une ligne : fixer les pions, prendre c4, puis ouvrir là où l'adversaire ne peut plus venir. }`,
    ),
    chapter(
      "À retenir",
      "r2r2k1/4qp2/2p3p1/p3p2p/PnQ1P2b/2N1B2P/1PPR2P1/5RK1 w - - 6 24",
      `{ Un plan à long terme répond à trois questions. Quelle est la cible ? Quelle pièce est mal placée ? Où faut-il ouvrir le jeu ?

      Et avant d'ouvrir, regarde ton roi.

      Dernier test. Karpov – Spassky, demi-finale des Candidats 1974, 9e partie. Les Noirs ont un beau cavalier en b4. Ton cavalier c3 ne fait pas grand-chose. Trouve le coup. Trait aux Blancs. [%csl Rb4,Rc3] }
      24. Nb1 { Oui, en arrière ! Le pion c va chasser le cavalier b4, et le cavalier blanc repartira par d2 vers f3. [%cal Gc2c3,Gb1d2,Gd2f3] }
      24... Qb7 { Attaque de b2. }
      25. Kh2 { Le roi quitte la première rangée. Les Blancs ont le temps. }
      25... Kg7 { Attente. }
      26. c3 { Le cavalier est chassé. [%cal Gc3b4] }
      26... Na6 { Sa seule bonne case. }
      27. Re2 { La tour laisse d2 au cavalier. }
      27... Rf8 { Défense de f7. }
      28. Nd2 { Deuxième étape. }
      28... Bd8 { Le fou h4 rentre avant d'être attaqué. }
      29. Nf3 { Il attaque e5. Compare les deux cavaliers. [%csl Gf3,Ra6] [%cal Gf3e5] }
      29... f6 { Défendu, mais les cases blanches s'ouvrent. }
      30. Rd2 { La colonne d. [%cal Gd2d8] }
      30... Be7 { Une défense trop lente. }
      31. Qe6 { L'entrée. Tout est attaqué : e7, c6 et f6. [%csl Ge6] }
      31... Rad8 { Les Noirs opposent leur tour. }
      32. Rxd8 { Échange. }
      32... Bxd8 { Repris. }
      33. Rd1 { L'autre tour arrive. [%cal Gd1d8] }
      33... Nb8 { Il défend c6 et d7. }
      34. Bc5 { Attaque de la tour. }
      34... Rh8 { Elle s'écarte. }
      35. Rxd8 { Une tour pour casser la défense. Les Noirs abandonnent. }
      35... Rxd8 { S'ils reprennent, }
      36. Be7 { le fou attaque la tour et f6. [%cal Ge7d8,Ge7f6] }
      36... Rf8 { Elle se sauve, }
      37. Bxf8+ { mais elle tombe quand même. }
      37... Kxf8 { Après la reprise, }
      38. Qxf6+ { les pions tombent un par un. Un petit recul en b1 a mis toute la position en ordre. }`,
    ),
  ],
};
