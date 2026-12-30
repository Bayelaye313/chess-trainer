import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur les cases de couleur : dominer une couleur, et y jouer jusqu'à la fin.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const CASES_DE_COULEUR: CourseTree = {
  chapters: [
    chapter(
      "Un fou sans adversaire",
      "r3k1r1/1p3pp1/2b1p1n1/p1P4p/7P/1PN2P2/P4BP1/R2R2K1 b q - 2 24",
      `{ Pachman – Fischer, Olympiade de La Havane 1966. Les Noirs ont un fou de cases blanches. Le fou blanc est de cases noires. Ces deux fous ne se rencontreront jamais. Le cavalier c3 est le seul à défendre les cases blanches. Trait aux Noirs. [%csl Gc6,Yc3,Rd5] }
      24... Nf4 { Le cavalier entre et vise d5, e2 et g2. }
      25. Be3 { Les Blancs l'attaquent. }
      25... Nd5 { Le cavalier propose un échange. Fischer veut supprimer le défenseur des cases blanches. [%cal Gd5c3] }
      26. Nxd5 { Les Blancs acceptent. }
      26... Bxd5 { Le fou noir est installé pour toute la partie : aucune pièce blanche ne pourra l'attaquer, sauf les tours. [%csl Gd5] }
      27. Rd4 { La tour se met sur case noire, loin du fou. }
      27... Kd7 { Le roi noir marche sur les cases blanches. }
      28. Rc1 { Les Blancs protègent c5. }
      28... Kc6 { Il s'installe. Case blanche, donc intouchable pour le fou e3. [%csl Gc6] }
      29. Rc3 { La tour garde b3. }
      29... f6 { Les Noirs prennent la case e5. }
      30. f4 { Les Blancs bloquent e5. }
      30... Rgd8 { Toutes les pièces noires jouent. }
      31. Kf2 { Le roi blanc s'approche. }
      31... a4 { L'attaque sur la couleur du fou : a4 ouvre la route de a2. [%cal Ga4b3,Gd5a2] }
      32. Rxa4 { Les Blancs prennent. }
      32... Rxa4 { Échange. }
      33. bxa4 { Les pions a2 et a4 sont isolés, tous les deux sur case blanche. [%csl Ra2,Ra4] }
      33... Bxa2 { Le premier tombe. }
      34. Rc2 { La tour chasse le fou. }
      34... Bd5 { Il revient chez lui. }
      35. Rb2 { Elle cherche du jeu contre b7. }
      35... Ra8 { La tour attaque a4. [%cal Ga8a4] }
      36. Rb4 { Une tour réduite à garder un pion. }
      36... Ra5 { Elle bloque a4 et attaque c5. }
      37. g3 { Un coup d'attente. }
      37... Kc7 { Le roi laisse la case c6 au fou. }
      38. Bd4 { Le fou attaque f6 et rien d'autre. }
      38... Bc6 { Le deuxième pion blanc est attaqué deux fois. [%cal Gc6a4,Ga5a4] }
      39. Be3 { Aucune pièce blanche ne peut couvrir a4 davantage. }
      39... Bxa4 { Un pion net de plus. }
      40. Rd4 { La tour s'active. }
      40... Bd7 { Le fou garde e6 et ferme la colonne. }
      41. Rd2 { Attente. }
      41... Ra8 { Les Noirs regroupent. }
      42. Rb2 { Attente. }
      42... Rb8 { Tout est protégé. Le pion b7 va pouvoir avancer. }
      43. Rd2 { Les Blancs abandonnent. Ce n'est pas encore perdu pour l'ordinateur, mais c'est une longue défense sans espoir de gain. }
      43... Ra8 { Les Noirs gardent le choix du plan. }
      44. Rd6 { La tour entre. }
      44... Ra2+ { Celle des Noirs aussi. }
      45. Rd2 { Le roi blanc est coupé. }
      45... Ra3 { Elle vise e3 et g3. Les Noirs ont joué quinze coups sur une seule couleur. Le fou blanc n'a jamais pu dire un mot. }`,
    ),
    chapter(
      "Un fou qui attaque, un fou qui regarde",
      "3r1rk1/pp3pbp/1q3np1/4p3/2B1P3/5Q1P/PP3PP1/R1BR2K1 w - - 1 16",
      `{ Smyslov – Jimenez Zerquera, Palma 1967. Matériel égal, position égale. Smyslov va créer des fous de couleurs opposées. Avec les dames et les tours sur l'échiquier, ce n'est pas une nulle : c'est une arme. [%csl Gc4,Yg7] }
      16. Bg5 { Le fou va s'échanger contre un cavalier. }
      16... h6 { Les Noirs demandent ce qu'il veut. }
      17. Bxf6 { L'échange. Un défenseur des cases blanches s'en va. [%csl Gd5] }
      17... Bxf6 { Il reste un fou blanc de cases blanches et un fou noir de cases noires. }
      18. Bd5 { Le fou s'installe. Il attaque b7 et f7. Aucun fou noir ne peut l'en chasser. [%cal Gd5b7,Gd5f7] }
      18... Kg7 { Le roi se protège. }
      19. Rd3 { Les Blancs gardent leurs tours. }
      19... Qxb2 { Un pion en b2. }
      20. Qd1 { La dame se replie. }
      20... Qb4 { Elle s'échappe. }
      21. Rb1 { La tour attaque. }
      21... Qe7 { Retour. }
      22. Rxb7 { Le pion est repris. Tout est toujours égal. }
      22... Rd7 { Les Noirs proposent les tours. }
      23. Rxd7 { Une paire s'en va. }
      23... Qxd7 { Il reste dame, tour et fou de chaque côté. }
      24. Bb3 { Le fou se retire, mais reste sur sa diagonale. [%cal Gb3f7] }
      24... Qb5 { Les Noirs s'activent. }
      25. Qc2 { La dame vise la colonne c. }
      25... Rd8 { La tour aussi cherche une ligne. }
      26. Bd5 { Le fou reprend sa case. Il coupe la colonne d. }
      26... Rd7 { Les Noirs protègent f7. }
      27. Rc3 { La tour vise c6 et c8. [%cal Gc3c8] }
      27... Qb4 { Attaque sur la tour. }
      28. g3 { Un peu d'air pour le roi, et le fou noir ne passera pas par h4. }
      28... Bd8 { Le fou noir cherche une diagonale. }
      29. a3 { La dame est chassée. }
      29... Qa5 { Elle reste sur les cases noires. }
      30. Rf3 { Tout converge vers f7, une case blanche. [%cal Gf3f7,Gd5f7] }
      30... Bb6 { L'erreur. Le fou noir attaque f2, mais il ne défend rien sur les cases blanches. }
      31. Qc6 { La dame attaque la tour d7 et soutient l'assaut sur f7 et g6. Les Noirs abandonnent. [%cal Gc6d7,Gc6g6] }
      31... Bxf2+ { Ils prennent au passage. }
      32. Rxf2 { Pris. }
      32... Qd8 { Tout est défendu, mais il manque une pièce. }
      33. Rc2 { La tour change de colonne. }
      33... Qe7 { Défense. }
      34. Qc5 { On propose l'échange : une pièce de plus suffit. }
      34... Qd8 { Refus. }
      35. Qc8 { Et la dame insiste. Quand les fous sont de couleurs opposées, l'attaquant joue avec une pièce de plus : le fou du défenseur ne voit pas les coups. }`,
    ),
    chapter(
      "Une couleur, quarante coups",
      "2r3k1/ppr2pp1/1q2bb1p/3p4/3N4/4P3/PP1RBPPP/1Q3RK1 w - - 7 21",
      `{ Karpov – Kasparov, championnat du monde 1985, 4e partie. Karpov n'attaque ni un pion ni une aile. Il attaque les cases blanches. Regarde f5, g6 et h7 pendant toute la partie. [%csl Gf5,Gg6,Gh7] }
      21. Nxe6 { Le cavalier prend le défenseur des cases blanches. [%cal Gd4e6] }
      21... fxe6 { Il reste aux Noirs un fou de cases noires. Le pion e6 est faible. }
      22. Bg4 { Le fou prend sa première diagonale. [%cal Gg4e6] }
      22... Rc4 { Les Noirs attaquent le fou. }
      23. h3 { Il est protégé. }
      23... Qc6 { La dame prend la colonne c. }
      24. Qd3 { La dame blanche regarde h7. [%cal Gd3h7] }
      24... Kh8 { Le roi s'écarte. }
      25. Rfd1 { Toutes les pièces sont en jeu. }
      25... a5 { Les Noirs cherchent du jeu à l'aile dame. }
      26. b3 { La tour doit reculer. }
      26... Rc3 { Elle avance plutôt. }
      27. Qe2 { La dame laisse passer le fou. }
      27... Rf8 { Les Noirs quittent la colonne c. }
      28. Bh5 { Le fou voyage sur ses cases. }
      28... b5 { L'aile dame noire avance. }
      29. Bg6 { Le voici sur g6. Aucun pion, aucun fou ne peut l'attaquer. [%csl Gg6] }
      29... Bd8 { Le fou noir cherche la diagonale b6–f2. }
      30. Bd3 { Le fou attaque b5. }
      30... b4 { Le pion passe sur case noire. }
      31. Qg4 { Les cases blanches e6 et g6 sont visées. [%cal Gg4e6] }
      31... Qe8 { Défense. }
      32. e4 { Karpov ouvre le jeu pour ses pièces. [%cal Ge4d5] }
      32... Bg5 { Le fou noir trouve une bonne case. Il ne défend pourtant rien. }
      33. Rc2 { Il attaque la tour c3. }
      33... Rxc2 { Échange. }
      34. Bxc2 { Le fou se retrouve sur la diagonale b1–h7. [%cal Gc2h7] }
      34... Qc6 { La dame entre par la colonne c. }
      35. Qe2 { Karpov garde les dames. }
      35... Qc5 { Pression sur f2. }
      36. Rf1 { Protégé. }
      36... Qc3 { La dame noire est active. Mais elle est loin du roi. }
      37. exd5 { Le centre s'ouvre. }
      37... exd5 { La diagonale aussi. }
      38. Bb1 { La batterie se prépare : fou derrière, dame devant. [%cal Gb1h7] }
      38... Qd2 { Les Noirs proposent les dames. }
      39. Qe5 { Refusé. La dame attaque d5 et regarde f5. [%cal Ge5f5] }
      39... Rd8 { La tour défend d5. }
      40. Qf5 { Menace de mat en h7. [%cal Gf5h7] }
      40... Kg8 { Le roi évite le mat. }
      41. Qe6+ { Un échec sur case blanche. }
      41... Kh8 { Il revient. }
      42. Qg6 { Même menace. }
      42... Kg8 { Même réponse. }
      43. Qe6+ { Karpov gagne du temps à la pendule. }
      43... Kh8 { Il répète. }
      44. Bf5 { Le fou s'installe au cœur de la position noire. [%csl Gf5] }
      44... Qc3 { La dame essaie de revenir. }
      45. Qg6 { Mat en h7 menacé. }
      45... Kg8 { Évité. }
      46. Be6+ { Encore un échec. }
      46... Kh8 { Le roi n'a que deux cases. }
      47. Bf5 { On recommence. }
      47... Kg8 { Il n'a pas mieux. }
      48. g3 { Karpov améliore son roi. Les Noirs n'ont rien à opposer sur les cases blanches. }
      48... Kf8 { Le roi tente de fuir. }
      49. Kg2 { Le roi blanc est à l'abri de tout. }
      49... Qf6 { La dame vient enfin défendre. }
      50. Qh7 { Karpov refuse l'échange et entre. [%csl Gh7] }
      50... Qf7 { Elle se place devant le roi. }
      51. h4 { Le fou g5 est chassé. }
      51... Bd2 { Il s'en va encore plus loin. }
      52. Rd1 { Attaqué. }
      52... Bc3 { Il se protège. }
      53. Rd3 { La tour va rejoindre l'attaque. [%cal Gd3f3] }
      53... Rd6 { Les Noirs la surveillent. }
      54. Rf3 { Elle arrive sur la colonne du roi. }
      54... Ke7 { Il fuit vers le centre. }
      55. Qh8 { La dame passe derrière. [%cal Gh8c8] }
      55... d4 { Les Noirs bloquent la diagonale de leur propre fou. Bd4 était meilleur. }
      56. Qc8 { Elle entre par une case blanche. [%csl Gc8] }
      56... Rf6 { Défense. }
      57. Qc5+ { Échec. }
      57... Ke8 { Le roi recule. }
      58. Rf4 { La tour vise d4 et e4. }
      58... Qb7+ { Un échec de répit. }
      59. Re4+ { Répondu par un échec. }
      59... Kf7 { Le roi retourne à droite. }
      60. Qc4+ { Et l'échec suit. }
      60... Kf8 { Il est de nouveau sur la dernière rangée. }
      61. Bh7 { Le fou prend g8. Le roi n'a plus de sortie. [%csl Gh7,Gg8] }
      61... Rf7 { La tour bouche. }
      62. Qe6 { Cases blanches, toujours. Menace Qe8 mat. [%cal Ge6e8] }
      62... Qd7 { La dernière défense. }
      63. Qe5 { Les Noirs abandonnent. [%cal Ge5b8] }
      63... Re7 { Essaie de bloquer. }
      64. Qf4+ { Échec. }
      64... Ke8 { Le roi sort. }
      65. Bg6+ { Le fou, une dernière fois. }
      65... Kd8 { Il court. }
      66. Qf8+ { La suite est sans défense. Le fou noir est resté en c3 pendant que son roi se faisait chasser sur l'autre couleur. }`,
    ),
    chapter(
      "Les cases noires, après la disparition du fou g7",
      "r3r1k1/pbnqppbp/1ppp1np1/8/P2PPB2/2N2N1P/1PPQBPP1/3RR1K1 w - - 6 13",
      `{ Geller – Panno, Bogota 1978. L'autre couleur, cette fois. Les pions noirs b6, c6, d6, e7, f7 et g6 laissent des trous sur cases noires si le fou g7 disparaît. [%csl Yg7,Rf6,Rh6] }
      13. Bh6 { L'échange qui vide les cases noires. [%cal Gh6g7] }
      13... a6 { Les Noirs préparent b5. }
      14. e5 { Le pion attaque le cavalier f6, l'autre défenseur. [%cal Ge5f6] }
      14... Nfd5 { Il s'en va. }
      15. Bxg7 { Le fou s'échange. }
      15... Kxg7 { Le roi noir n'a plus de défenseur naturel. [%csl Rf6,Rh6] }
      16. Ng5 { Le cavalier vise h7 et f7. [%cal Gg5h7,Gg5f7] }
      16... Qf5 { La dame noire sort pour défendre. }
      17. Nce4 { Le deuxième cavalier arrive. Il attaque les cases noires d6 et f6. [%cal Ge4d6,Ge4f6] }
      17... dxe5 { Les Noirs prennent un pion. }
      18. Bg4 { La dame est attaquée. [%cal Gg4f5] }
      18... Qf4 { Elle s'enfonce chez l'adversaire. }
      19. Qe2 { Les Blancs refusent l'échange : leur attaque vaut plus. }
      19... exd4 { Encore un pion. }
      20. g3 { La dame n'a presque plus de cases. [%cal Gg3f4] }
      20... Qe5 { Elle recule. }
      21. f4 { On la poursuit. [%cal Gf4e5] }
      21... Nxf4 { Les Noirs donnent un cavalier pour respirer. }
      22. gxf4 { Une pièce de plus. }
      22... Qd5 { Encore un repli. }
      23. c4 { Encore un coup de pion avec gain de temps. }
      23... Qa5 { La dame finit au bord, loin de son roi. }
      24. Nxf7 { Le toit s'effondre. [%csl Gf7] }
      24... d3 { Une dernière diversion. }
      25. Rxd3 { Pris. }
      25... Kxf7 { Le roi prend le cavalier. }
      26. Rd7 { Les Noirs abandonnent. Le cavalier c7 et le pion e7 sont attaqués. [%cal Gd7c7,Gd7e7] }
      26... h5 { Le fou est attaqué. }
      27. Rxc7 { Une pièce. }
      27... hxg4 { Une pièce. }
      28. Rxb7 { Encore une. }
      28... Rad8 { Les Noirs cherchent de l'activité. }
      29. Ng5+ { L'attaque continue avec du matériel en plus. Après l'échange du fou g7, tous les coups blancs ont visé la même couleur. }`,
    ),
    chapter(
      "Les cases blanches ouvertes comme une porte",
      "r1b1k2r/2q2pb1/p2ppp1p/7Q/3N1P2/1B6/PpP3PP/1K1R3R w kq - 2 17",
      `{ Spassky – Cardoso, Olympiade de Nice 1974. Le roi noir est encore au centre. Le fou b3 regarde e6, f7 et g8 : trois cases blanches. Les Noirs n'ont que le fou c8 pour les défendre. [%csl Ge6,Gf7,Gg8] [%cal Gb3g8] }
      17. f5 { On attaque la serrure. [%cal Gf5e6] }
      17... O-O { Le roi se sauve du centre, mais il arrive sur la diagonale du fou. }
      18. fxe6 { La porte s'entrouvre. }
      18... fxe6 { Reprise. }
      19. Nxe6 { Le cavalier se sacrifie sur la case clé. }
      19... Bxe6 { Le défenseur des cases blanches prend. }
      20. Bxe6+ { Et il disparaît. Le fou blanc est maintenant sans rival. [%csl Ge6] }
      20... Kh8 { Le roi se cache dans le coin. }
      21. Qg6 { La dame s'installe sur case blanche, à côté du roi. [%csl Gg6] }
      21... Rfe8 { Les Noirs attaquent le fou. }
      22. Rhe1 { Il est protégé. }
      22... Re7 { La tour défend g7. }
      23. Bf5 { Menace de mat en h7. [%cal Gg6h7,Gf5h7] }
      23... Kg8 { Le roi s'écarte. }
      24. Qh7+ { Il est poussé dehors. }
      24... Kf7 { Sortie forcée. }
      25. Be6+ { Le fou revient avec échec. Il est protégé par la tour e1. }
      25... Ke8 { Le roi file. }
      26. Qg8+ { La poursuite continue. }
      26... Bf8 { Le fou noir s'interpose. C'est la première fois qu'il sert, et il est sur case noire. }
      27. Bf7+ { Encore une case blanche. }
      27... Kd7 { Il court. }
      28. Rxe7+ { Une tour. }
      28... Kxe7 { Pris. }
      29. Re1+ { La dernière pièce entre. }
      29... Kd7 { Le roi continue. }
      30. Be6+ { Les Noirs abandonnent. [%csl Ge6] }
      30... Kc6 { Il s'éloigne. }
      31. Bd5+ { Un échec, et la tour a8 est dans le viseur derrière le roi. [%cal Gd5a8] }
      31... Kc5 { Le roi s'avance. }
      32. Bxa8 { Le gain est complet. Un sacrifice sur e6 vaut une pièce quand il retire à l'adversaire toute une couleur. }`,
    ),
    chapter(
      "La faute typique : échanger trop, et tout perdre",
      "8/3b4/3Pk3/4P3/4KB2/8/8/8 b - - 0 1",
      `{ Deux pions de plus pour les Blancs. Gagné ? Non. Les fous sont de couleurs opposées et il n'y a plus rien d'autre. Les pions d6 et e5 sont sur cases noires. Le roi noir tient e6, une case blanche. Trait aux Noirs. [%csl Ge6,Yd6,Ye5] }
      1... Bc6+ { Le fou reste sur ses cases et donne échec. }
      2. Kd4 { Le roi contourne. }
      2... Bb5 { Les Noirs attendent. C'est leur seul plan, et il suffit. }
      3. Kc5 { Attaque du fou. }
      3... Bd7 { Le fou se place devant le pion d6. [%csl Gd7] }
      4. Kb6 { Le roi veut passer derrière. }
      4... Kd5 { Le roi noir en profite et attaque e5. [%cal Gd5e5] }
      5. Kc7 { Les Blancs attaquent le fou. }
      5... Ke6 { Protégé. }
      6. Kd8 { Le roi entre jusqu'au bout. }
      6... Bb5 { Le fou recule sur sa diagonale. }
      7. Bg3 { Le fou blanc ne contrôle ni e6 ni d7. [%csl Re6,Rd7] }
      7... Bd7 { Et le blocage est refait. Nulle. La même couleur qui gagne avec les dames protège le défenseur sans elles. Avec des fous opposés : si tu attaques, garde les pièces lourdes. Si tu souffres, échange-les. }`,
    ),
    chapter(
      "À retenir",
      "r3r1k1/pp3pbp/n4np1/q1pP1b2/7Q/P1N2N2/1P2BPPP/R1B2RK1 w - - 3 14",
      `{ Une couleur devient faible quand le fou qui la défend est parti et que les pions sont sur l'autre.

      Échange ce fou. Installe tes pièces sur ses cases. Entre par elles.

      Avec des dames, les fous de couleurs opposées aident l'attaquant. Sans elles, ils aident le défenseur.

      Dernier test : Smyslov – Florian, 1949. Quelles cases sont faibles si le fou g7 disparaît ? Trait aux Blancs. [%csl Yg7] }
      14. Bh6 { L'échange du gardien des cases noires. [%cal Gh6g7] }
      14... Ne4 { Les Noirs contre-attaquent au centre. }
      15. Bxg7 { Le gardien s'en va. }
      15... Kxg7 { Le roi le remplace. [%csl Rf6,Rh6] }
      16. Ng5 { Attaque sur h7 et sur le cavalier e4. [%cal Gg5h7,Gg5e4] }
      16... Nxc3 { Une prise trop gourmande. }
      17. Qxh7+ { La dame entre. }
      17... Kf6 { Le roi sort sur une case noire. Personne ne la défend. }
      18. bxc3 { Les Blancs reprennent tranquillement. }
      18... Kxg5 { Le roi mange un cavalier. }
      19. Qg7 { La dame lui coupe la retraite. [%csl Gg7] }
      19... Re4 { Les Noirs bouchent. }
      20. f4+ { Tout s'ouvre. }
      20... Rxf4 { Les Noirs prennent. }
      21. Rxf4 { Encore une pièce. }
      21... Kxf4 { Le roi est seul au milieu. }
      22. Rf1+ { La dernière tour arrive. }
      22... Ke3 { Il avance chez l'adversaire. }
      23. Qe5+ { Une case noire, encore. [%csl Ge5] }
      23... Kd2 { Plus loin. }
      24. Bc4 { Le fou ferme la case e2 et prépare Rf2+. }
      24... Qxc3 { Les Noirs prennent. }
      25. Rf2+ { Les Noirs abandonnent. Voici la fin. }
      25... Kd1 { Le roi se réfugie sur la première rangée. }
      26. Qxc3 { La dame est prise. }
      26... g5 { Un coup pour rien. }
      27. Qd2# { Mat. Tout a commencé par l'échange d'un fou. }`,
    ),
  ],
};
