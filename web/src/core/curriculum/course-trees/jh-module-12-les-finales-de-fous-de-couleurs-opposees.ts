import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur les fous de couleurs opposées : la nulle sans les tours, l'attaque avec les pièces lourdes.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const FOUS_OPPOSES: CourseTree = {
  chapters: [
    chapter(
      "Deux pions de plus, et pourtant nulle",
      "8/2bk4/8/3PP3/4K3/5B2/8/8 w - - 0 1",
      `{ Un fou blanc va sur les cases blanches, un fou noir sur les cases noires. Ils ne se rencontrent jamais. Ici, les Blancs ont deux pions liés de plus. Le fou noir attaque e5 : c'est ce qui sauve tout. Trait aux Blancs. [%csl Gc7,Re5] [%cal Gc7e5] }
      1. Kd4 { Les Blancs protègent e5 et rêvent de d6. }
      1... Bb8 { Le fou reste sur la diagonale. Il attend, sans bouger de sa mission. [%cal Gb8e5] }
      2. Bg4+ { Un échec pour déranger le roi. }
      ( 2. Kc5 { Laisser e5 ne sert à rien : } 2... Bxe5 { les Noirs prennent, et c'est nulle aussi. } )
      2... Ke7 { Le roi reste devant les pions. }
      3. Ke4 { Les Blancs cherchent. }
      3... Bc7 { Encore une attente. }
      4. Bf5 { Les Blancs aussi attendent. }
      4... Bb8 { Toujours la même diagonale. e5 doit rester protégé, donc le roi blanc n'est jamais libre. }
      5. e6 { Le seul moyen d'avancer. Mais maintenant les deux pions sont sur des cases blanches. [%csl Re6,Rd5] }
      5... Bd6 { Le blocage. Le fou et le roi tiennent les cases noires devant les pions. [%csl Gd6,Ge7] }
      6. Kd4 { Le roi blanc tourne autour. }
      6... Bg3 { Le fou bouge sans rien lâcher. }
      7. Kc5 { Une dernière idée. }
      7... Bd6+ { Nulle. Aucun pion ne peut plus avancer. Deux pions de plus n'ont servi à rien : le fou blanc ne contrôle pas une seule case noire. }`,
    ),
    chapter(
      "Le fou sur la mauvaise diagonale",
      "8/3k4/1b6/3PP3/4K3/5B2/8/8 w - - 0 1",
      `{ Presque la même position. Un seul changement : le fou noir est en b6 au lieu de c7. Il n'attaque plus e5. Trait aux Blancs. [%csl Rb6,Gd5,Ge5] }
      1. d6 { Voilà ce que le fou devait empêcher. Les pions se protègent, et e6 suivra avec l'aide du fou blanc. [%csl Gd6,Ge5] }
      1... Kc6 { Le roi noir cherche une brèche. }
      2. Kf5+ { La découverte ouvre la diagonale du fou. Le roi blanc file vers e6. [%cal Gf3c6,Gf5e6] }
      2... Kd7 { Le roi bouche. }
      3. Bd1 { Le fou va donner échec ailleurs. [%cal Gd1a4] }
      3... Kc6 { Le roi garde a4. }
      4. Ke6 { Le roi blanc est passé. [%csl Ge6] }
      4... Bf2 { Une attente. }
      5. Bf3+ { Le roi est chassé. }
      5... Kc5 { Il s'éloigne. }
      6. d7 { Le pion est à un pas. }
      6... Bh4 { Le fou garde d8. }
      7. Kf7 { Le roi fait de la place au pion e. }
      7... Bg5 { Toujours d8. }
      8. e6 { Le deuxième pion arrive. }
      8... Kd6 { Le roi attaque e6 et d7. }
      9. Bg4 { Le fou garde les deux pions. }
      9... Ke5 { Rien ne va plus. }
      10. e7 { La fourchette de promotions : d8 ou e8. }
      10... Bxe7 { Le fou se donne. }
      11. Kxe7 { Pris. }
      11... Kf4 { Attaque du fou, trop tard. }
      12. d8=Q { Une dame. La même matière, un autre résultat. Avec des fous opposés, ne compte pas les pions : regarde s'ils peuvent être bloqués. }`,
    ),
    chapter(
      "Deux pions passés éloignés",
      "8/8/6p1/3p1k1p/1p1BbP1P/4P3/4K3/8 w - - 4 51",
      `{ Kotov – Botvinnik, championnat d'URSS 1955. Les Noirs ont un pion de plus, et tout semble bloqué. Botvinnik connaît la règle : pour gagner, il faut deux pions passés, loin l'un de l'autre. Trait aux Blancs. [%csl Gb4,Gd5] }
      51. Kd2 { Les Blancs surveillent b4. }
      51... Kg4 { Le roi noir entre par les cases blanches. [%cal Gg4h4] }
      52. Bf6 { Défense de h4. }
      52... Kg3 { Il contourne. }
      53. Be7 { Attaque de b4. }
      53... Kh3 { Attente. }
      54. Bf6 { Le fou reste sur h4. }
      54... Kg4 { Retour. }
      55. Be7 { Retour. }
      55... Bf5 { Le fou change de place. }
      56. Bf6 { Attente. }
      56... Kf3 { Le roi attaque e3. }
      57. Be7 { Attaque de b4. }
      57... b3 { Le pion avance d'une case. Il occupe le roi blanc. }
      58. Kc3 { Le roi va le chercher. }
      58... Be6 { Le fou est prêt à protéger b3, dès que d5 avancera. [%cal Ge6b3] }
      59. Bc5 { Le fou protège e3 et quitte h4. C'était le moment attendu. [%csl Rh4] }
      59... g5 { Un coup étonnant. Botvinnik donne ce pion. [%csl Gg5] }
      60. fxg5 { Si les Blancs prennent avec le pion h, le pion h noir court. }
      60... d4+ { Et un deuxième pion ! Il ouvre la diagonale du fou e6 vers b3. [%cal Ge6b3] }
      61. exd4 { Pris. }
      61... Kg3 { Les Noirs ont maintenant un pion de moins. Mais regarde h4. [%cal Gg3h4] }
      62. Ba3 { Le fou va bloquer b2. }
      62... Kxh4 { Le pion h devient passé. [%csl Gb3,Gh5] }
      63. Kd3 { Le roi court. }
      63... Kxg5 { Un autre pion. }
      64. Ke4 { Il court encore. }
      64... h4 { Le pion part. }
      65. Kf3 { Le roi l'attend. }
      65... Bd5+ { Les Blancs abandonnent. [%cal Gd5f3] }
      66. Kf2 { S'il recule, }
      66... Kf4 { le roi noir avance. }
      67. Bc1+ { Un échec. }
      67... Ke4 { Le roi attaque d4. }
      68. Kg2 { Le roi blanc garde h. }
      68... Be6 { Le fou soutient les deux pions. }
      69. Bb2 { Le fou garde b. }
      69... h3+ { Un pion à gauche, un pion à droite. Le roi et le fou blancs ne peuvent pas être partout. L'écart entre les pions compte plus que leur nombre. }`,
    ),
    chapter(
      "Le coup de fou le plus célèbre",
      "6k1/5p2/2p3pB/p1q1rb2/8/5R1P/6P1/Q6K w - - 6 40",
      `{ Topalov – Chirov, Linares 1998. Les Noirs vont avoir deux pions de plus. Avec des fous opposés, cela ne suffit pas toujours. Il faut que le roi arrive à temps. Trait aux Blancs. [%csl Ga5,Gc6] }
      40. Re3 { Les Blancs veulent simplifier. }
      40... f6 { Les Noirs protègent e5. }
      41. Rxe5 { Échange. }
      41... Qxe5 { Reprise. }
      42. Qa2+ { Un échec tentant. Qa3 tenait mieux. }
      42... Qd5 { Les Noirs proposent les dames. }
      43. Qxd5+ { Accepté. Il ne reste que des fous opposés. }
      43... cxd5 { Deux pions passés : a et d. [%csl Ga5,Gd5] }
      44. Bd2 { Attaque de a5. }
      44... a4 { Il avance sur une case blanche : le fou ne peut plus le prendre. }
      45. Bc3 { Le fou bloque d4 et attaque f6. [%csl Yd4] }
      45... Kf7 { Défense. }
      46. h4 { Les Blancs auraient dû rapprocher leur roi. }
      46... Ke6 { Le roi noir approche. }
      47. Kg1 { Celui des Blancs aussi. Il lui faut deux coups pour bloquer. Les Noirs n'ont donc pas une seconde à perdre. }
      47... Bh3 { Une pièce entière, pour un seul temps. Le fou libère f5, la route de son roi. [%csl Gh3] [%cal Ge6f5,Gf5e4] }
      48. gxh3 { Pris. Refuser perdait aussi du temps. }
      48... Kf5 { Le roi passe. [%cal Gf5e4] }
      49. Kf2 { Il court. }
      49... Ke4 { Arrivé le premier. [%csl Ge4] }
      50. Bxf6 { Un pion. Bb2 résistait davantage. }
      50... d4 { Le pion part, protégé par son roi. }
      51. Be7 { Les Blancs surveillent a3. }
      51... Kd3 { Le roi accompagne. }
      52. Bc5 { Attaque de d4. }
      52... Kc4 { Attaque du fou. }
      53. Be7 { Il recule. }
      53... Kb3 { Les Blancs abandonnent. [%cal Ga4a3,Gd4d3] }
      54. h5 { S'ils cherchent un pion passé, }
      54... gxh5 { les Noirs le prennent. }
      55. Kg3 { Le roi va chercher h5. }
      55... d3 { Le pion d avance. }
      56. Bg5 { Le fou le surveille. }
      56... Kc2 { Le roi noir le soutient. }
      57. Kh4 { Trop tard. }
      57... a3 { Deux pions, et un seul fou pour les arrêter. Le matériel ne comptait pas. Un temps comptait. }`,
    ),
    chapter(
      "Des pions à l'abri, des pions exposés",
      "4q1k1/2p3p1/2p2p2/2Pb3p/p2P4/B1Q2P2/2P3PP/6K1 w - - 0 31",
      `{ Kurajica – Karpov, Skopje 1976. Les Blancs ont le même nombre de pions, et ils comptent sur les fous opposés. Leurs pions sont mal placés. Regarde Karpov avancer sans se presser. Trait aux Blancs. [%csl Ga4,Rd4,Rf3] }
      31. Kf2 { Le roi se rapproche. }
      31... Qg6 { Attaque de c2 et g2. }
      32. Qd3 { Les Blancs échangent : la nulle leur paraît proche. }
      32... Qxd3 { Accepté. }
      33. cxd3 { Le fou a3 est loin de l'aile roi. }
      33... h4 { Karpov fixe les pions blancs. [%csl Gh4] }
      34. g3 { Les Blancs réagissent. }
      34... Kf7 { Le roi d'abord. }
      35. Ke3 { Pareil. }
      35... f5 { Un pion sur une case blanche ? Il coupe le roi blanc de e4 et g4. [%csl Gf5] }
      36. Kf4 { Attaque de f5. }
      36... Kg6 { Défense. }
      37. Ke3 { Retour. }
      37... Kh5 { Le roi vise g4 et h3. [%cal Gh5g4] }
      38. Bb4 { Le fou attend. }
      38... g5 { L'aile roi avance. }
      39. Kf2 { Défense. }
      39... Ba2 { Le fou contourne. d3 est faible. }
      40. Ba3 { Attente. }
      40... Bb1 { Attaque de d3. [%cal Gb1d3] }
      41. Ke2 { Défense. }
      41... Ba2 { Les Noirs testent. }
      42. Bc1 { Attaque de g5. }
      42... Be6 { Défense, et le fou regarde g4 derrière f5. }
      43. Kf2 { Le roi revient. }
      43... Bc8 { Attente. Aux Blancs de trouver un coup. }
      44. d5 { Ils donnent un pion pour libérer leur jeu. }
      44... cxd5 { Pris. }
      45. d4 { Les pions noirs sont doublés, mais ils sont trois contre deux à gauche. }
      45... f4 { La percée. [%csl Gf4] }
      46. gxf4 { Forcé ou presque. }
      46... g4 { Encore un pion offert : le fou et le roi blancs sont dépassés. [%cal Gg4f3] }
      47. Kg2 { Défense de f3. }
      47... Bf5 { Le fou vise e4. }
      48. Kf2 { Le roi hésite. }
      48... gxf3 { Repris. }
      49. Kxf3 { Pris. }
      49... Be4+ { Le fou domine. [%csl Ge4] }
      50. Kf2 { Recul. }
      50... Kg4 { Le roi entre enfin. [%cal Gg4f4] }
      51. Bb2 { Attente. }
      51... Kxf4 { Un pion. }
      52. Bc1+ { Un échec. }
      52... Kg4 { Vers h3. }
      53. Bb2 { Attente. }
      53... c6 { d5 est solide pour toujours. c5 est bloqué. }
      54. Bc1 { Attente. }
      54... Kh3 { Attaque de h2. }
      55. Kg1 { Défense. Le roi blanc est lié à h2. }
      55... Bg6 { Le fou part à son tour. }
      56. Kh1 { Attente. }
      56... Bh5 { Vers d1. }
      57. Kg1 { Attente. }
      57... Bd1 { Les Blancs abandonnent. Le fou garde a4, et le roi noir va marcher vers d4. [%csl Rd4] [%cal Gd1a4] }
      58. Kh1 { Si le roi attend, }
      58... Kg4 { celui des Noirs part. }
      59. Kg2 { Il essaie de suivre. }
      59... Kf5 { Trop vite. }
      60. Kf2 { Encore. }
      60... Ke4 { Attaque de d4. }
      61. h3 { Un dernier coup. }
      61... Kd3 { d4 va tomber, et le pion d5 sera passé. Karpov a gagné parce que ses pions étaient à l'abri du fou blanc. Ceux des Blancs ne l'étaient pas. }`,
    ),
    chapter(
      "Avec les dames : l'attaquant a une pièce de plus",
      "2rq1rk1/1b2bppp/p4n2/3pnB2/2pP1B2/2N1PQ2/PP4PP/2R2RK1 w - - 0 19",
      `{ Portisch – Petrosian, Palma de Majorque 1974. Changement complet. Les dames et les tours sont là, et le roi noir est la cible. Trait aux Blancs. [%csl Rg8] [%cal Gf5h7] }
      19. dxe5 { Les Blancs acceptent la complication. }
      19... Ne4 { Petrosian compte récupérer son pion. }
      20. Nxe4 { Les Blancs échangent un cavalier. }
      20... dxe4 { La dame est attaquée. }
      21. Qh3 { Attaque de h7. [%cal Gh3h7] }
      21... g6 { Défense, et le fou est en prise. }
      22. Rcd1 { Portisch laisse son fou. Il gagne du temps sur la dame. }
      22... Qb6 { Elle attaque b2 et e3. }
      23. Rd7 { Les Blancs attaquent deux fous. [%cal Gd7b7,Gd7e7] }
      23... Rce8 { Défense. }
      24. e6 { Le pion ouvre les cases noires autour du roi. [%cal Gf4e5,Gf4h6] }
      24... gxf5 { Les Noirs prennent la pièce. }
      25. Rxe7 { Le fou des cases noires disparaît. Il reste des fous opposés, et personne pour garder g7. [%csl Rg7,Rh6] }
      25... Rxe7 { Pris. }
      26. Qg3+ { Un échec qui fait mal. [%cal Gg3g8] }
      26... Kh8 { Le roi n'a pas mieux. }
      27. Bh6 { Attaque de f8, et g7 est nu. [%cal Gh6f8,Gh6g7] }
      27... fxe6 { Les Noirs rendent la qualité. }
      28. Bxf8 { Pris. }
      28... Rd7 { L'erreur. Rf7 tenait mieux. }
      29. Bh6 { Le fou reprend sa place. Qe5+ était encore plus fort. }
      29... Qa5 { Petrosian vise a2 et surveille e1. Qc5 défendait mieux. }
      30. Qb8+ { La dame entre au fond. }
      30... Qd8 { Une deuxième erreur. Bc8 résistait mieux. }
      31. Qe5+ { La grande diagonale noire. Le fou b7 ne peut rien y faire. [%csl Ge5] [%cal Ge5h8] }
      31... Kg8 { Le roi recule. }
      32. Qxe6+ { Un pion et une tour attaquée. }
      32... Rf7 { Bouché. }
      33. Rxf5 { Les Noirs abandonnent. [%cal Gf5f7] }
      33... Qd1+ { Quelques échecs restent. }
      34. Kf2 { Le roi sort. }
      34... Qd2+ { Encore un. }
      35. Kg3 { Il est à l'abri. }
      35... Qd6+ { Le dernier essai. }
      36. Qxd6 { Mais la dame est en prise. Toutes les attaques sont passées par les cases noires, là où le fou b7 ne va jamais. }`,
    ),
    chapter(
      "À nouveau l'attaque, avec un pion en d2",
      "r2q1rk1/pb1n1ppp/4pn2/2bp4/2P5/P4NP1/1B1NPPBP/R2Q1RK1 w - - 2 13",
      `{ Rubinstein – Alekhine, Semmering 1926. Les fous de couleurs opposées aident celui qui a l'initiative. Ici, ce sont les Noirs. Trait aux Blancs. [%csl Gb7,Gc5] }
      13. Ne5 { Rubinstein centralise. Mais f2 est moins gardé. }
      13... Nxe5 { Échange. }
      14. Bxe5 { Le fou attaque f6. }
      14... Ng4 { Attaque du fou et de f2. [%cal Gg4e5,Gg4f2,Gc5f2] }
      15. Bc3 { Le fou se sauve. }
      15... Rb8 { Une attente sournoise : elle invite la tour blanche. Qb6 était plus fort selon l'ordinateur. }
      16. Rb1 { Les Blancs attaquent b7. }
      16... d4 { Le piège se referme. }
      17. Rxb7 { Rubinstein choisit les complications. Bb4 gardait l'équilibre. }
      17... Rxb7 { Pris. }
      18. Bxb7 { Les Blancs ont une pièce de plus, mais c3 et f2 sont attaqués. }
      18... Nxf2 { La combinaison. [%csl Gf2] [%cal Gf2d1] }
      19. Kxf2 { Pris. La diagonale c5 s'ouvre. Ba5 limitait les dégâts. }
      19... dxc3+ { Un échec à la découverte, qui prend un fou. }
      20. e3 { Le roi se ferme. }
      20... cxd2 { Et un pion en d2, à un pas de la dame. [%csl Gd2] }
      21. Ke2 { Le roi le bloque. }
      21... Qb8 { Attaque de b7 et g3. }
      22. Bf3 { Le fou recule. Compare : il ne défend que des cases blanches. Le fou c5 attaque e3 et les cases noires. }
      22... Rd8 { Le pion d2 est soutenu. }
      23. Qb1 { La dame aide à la défense. }
      23... Qd6 { Elle vise g3 et soutient d2. }
      24. a4 { Les Blancs attendent. }
      24... f5 { L'aile roi avance. [%cal Gf5f4] }
      25. Rd1 { Attaque de d2. }
      25... Bb4 { Le fou le garde. Il ne bougera plus. }
      26. Qc2 { Attaque de f5. }
      26... Qc5 { Attaque de c4 et e3. }
      27. Kf2 { Le roi s'écarte. }
      27... a5 { Le fou est inattaquable. }
      28. Be2 { Le fou blanc protège c4. Il ne pourra jamais s'opposer sur les cases noires. }
      28... g5 { Le coup d'avant : f4. [%cal Gf5f4] }
      29. Bd3 { Attaque de f5. }
      29... f4 { Les Blancs abandonnent. [%cal Gf4e3,Gf4g3] }
      30. Bxh7+ { S'ils prennent un pion, }
      30... Kh8 { le roi recule. }
      31. Qg6 { La dame cherche un mat. }
      31... Qxe3+ { Les Noirs arrivent avant. }
      32. Kg2 { Le roi s'enfuit. }
      32... Qe2+ { Et la dame prend tout le camp blanc. Un fou blanc spectateur, un fou noir qui garde le pion d2 et les cases noires : c'est une pièce de plus. }`,
    ),
    chapter(
      "À retenir",
      "r1bqr3/p1pp1kp1/1pn2n1p/8/2P1P3/2P2PP1/P3P1BP/R1BQ1RK1 w - - 0 13",
      `{ Sans tours ni dames, cherche le blocage : deux pions de moins peuvent se défendre. Pour gagner, il faut des pions passés éloignés.

      Avec les pièces lourdes, c'est l'inverse : attaque sur la couleur de ton fou. L'autre fou regarde.

      Dernier test : Topalov – Gelfand, Novgorod 1997. Le fou noir va avoir les cases blanches pour lui seul. Où est la cible ? Trait aux Blancs. [%csl Rg2,Rh2] }
      13. f4 { Les Blancs veulent e5. }
      13... Kg8 { Le roi évite les problèmes. }
      14. e5 { L'attaque. }
      14... Nh7 { Le cavalier recule. }
      15. Ba3 { Le fou prend la diagonale. Il quitte l'aile roi. }
      15... Bb7 { L'autre prend la grande diagonale. [%cal Gb7g2] }
      16. Be4 { Les Blancs visent h7. }
      16... Kh8 { Prudence. }
      17. Bc2 { Vers d3. }
      17... Nxe5 { Gelfand rend sa pièce de plus contre des pions et le centre. }
      18. fxe5 { Pris. }
      18... Rxe5 { La tour domine. [%csl Ge5] }
      19. Bxh7 { Topalov échange son fou des cases blanches. Qui gardera ces cases maintenant ? [%csl Rg2,Rf3] }
      19... Kxh7 { Les fous sont de couleurs opposées. }
      20. c5 { Les Blancs cherchent du jeu. }
      20... Qe8 { Vers e4 et e6. }
      21. Qd3+ { Un échec. }
      21... Be4 { La réponse : la case idéale. Le fou regarde g2 et d3. [%csl Ge4] }
      22. Qd2 { Recul. }
      22... Qe6 { Vers h3. [%cal Ge6h3] }
      23. Rf2 { Défense de h2 et g2. }
      23... bxc5 { Un pion au passage. }
      24. Raf1 { Les Blancs se regroupent. }
      24... Re8 { La dernière pièce. }
      25. c4 { Attente. }
      25... Qh3 { La dame est installée. [%csl Gh3] }
      26. Bb2 { Le fou attaque la tour. Il ne peut rien contre h3 ni e4. }
      26... Rg5 { Vers g3. [%cal Gg5g3] }
      27. Qc3 { Menace sur g7. }
      27... Re6 { Défense, et la tour ira en g6. }
      28. Qe3 { Attaque de c5 et de la tour. }
      28... Rg4 { Protection du fou e4. }
      29. Rc1 { La défense s'épuise. }
      29... h5 { Les Blancs abandonnent. [%cal Gh5h4,Gh4g3] }
      30. Bxg7 { S'ils prennent en g7, }
      30... Rxg7 { la tour reprend. }
      31. Rc3 { Défense de g3. }
      31... h4 { Le pion arrive quand même. }
      32. Rf3 { Un dernier essai. }
      32... Bxf3 { Et le fou des cases blanches prend la tour. Personne n'a pu l'échanger. }`,
    ),
  ],
};
