import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur convertir un avantage : restreindre, échanger, puis conclure.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const CONVERSION: CourseTree = {
  chapters: [
    chapter(
      "Étouffer avant de conclure",
      "r1bq1rk1/pp2nppp/1n1p4/2pPp3/2P1P2P/P1PB1P2/2Q1N1P1/R1B1K2R w KQ - 1 13",
      `{ Capablanca – Ragozine, Moscou 1935. Les Blancs ont plus d'espace. Le centre est fermé. Capablanca ne cherche pas à gagner vite : il enlève les coups de l'adversaire un par un. Trait aux Blancs. [%csl Gd5,Ge4] }
      13. g4 { De l'espace à l'aile roi, et f5 est interdit. [%cal Gg4f5] }
      13... f6 { Les Noirs s'enferment. }
      14. Ng3 { Vers h5 ou f5. }
      14... Kf7 { Le roi noir fuit déjà. }
      15. g5 { Les Blancs avancent. }
      15... Ng8 { Recul. }
      16. f4 { Encore. }
      16... Ke8 { Le roi continue son voyage. }
      17. f5 { Tout est fermé. Le fou c8 et le cavalier g8 n'ont pas de case. [%csl Rc8,Rg8] }
      17... Qe7 { Développement. }
      18. Qg2 { Les Blancs regardent la colonne g. [%cal Gg2g7] }
      18... Kd8 { Le roi va se cacher. }
      19. Nh5 { Attaque de g7 et f6. [%cal Gh5g7,Gh5f6] }
      19... Kc7 { Il court. }
      20. gxf6 { Le bon moment. }
      20... gxf6 { Reprise. }
      21. Ng7 { Un cavalier au cœur du camp noir. Il vise e6. [%csl Gg7] [%cal Gg7e6] }
      21... Bd7 { Développement. }
      22. h5 { Le pion soutiendra le cavalier. }
      22... Rac8 { Attente. }
      23. h6 { Voilà : g7 est protégé pour toujours. [%cal Gh6g7] }
      23... Kb8 { Attente. }
      24. Rg1 { La colonne ouverte. }
      24... Rf7 { Attaque du cavalier. }
      25. Rb1 { L'autre aile : Capablanca prépare un deuxième front. [%csl Gb1] }
      25... Qf8 { Attaque de h6 et g7. }
      26. Be2 { Le fou change de rôle. }
      26... Ka8 { Attente. }
      27. Bh5 { Attaque de la tour. [%cal Gh5f7] }
      27... Re7 { Elle recule. }
      28. Qa2 { La dame change d'aile sans effort. Les Noirs ne peuvent pas faire pareil. }
      28... Qd8 { Défense. }
      29. Bd2 { Une case est défendue avant d'être attaquée. }
      29... Na4 { Un seul coup actif. }
      30. Qb3 { Attaque du cavalier et de b7. }
      30... Nb6 { Retour. }
      31. a4 { L'aile dame avance. [%cal Ga4a5] }
      31... Rb8 { Défense. }
      32. a5 { Le cavalier est chassé. }
      32... Nc8 { Toutes les pièces noires sont sur leurs deux premières rangées. [%csl Rc8,Rb8,Ra8] }
      33. Qa2 { Pour libérer la colonne b. }
      33... Qf8 { Attente. }
      34. Be3 { Attaque de c5. }
      34... b6 { L'ordinateur préfère a6. Les Noirs ouvrent eux-mêmes. }
      35. a6 { Refus : le pion fixe a7 et retire b7. [%csl Ga6] }
      35... Qd8 { Attente. }
      36. Kd2 { Le roi libère la première rangée. }
      36... Qf8 { Les Noirs ne peuvent que patienter. }
      37. Rb2 { Les Blancs doublent. }
      37... Qd8 { Attente. }
      38. Qb1 { Tout est derrière la colonne b. }
      38... b5 { Les Noirs craquent. }
      39. cxb5 { Un pion. }
      39... Nb6 { Attaque de d5. }
      40. Qa2 { Défense. }
      40... c4 { Un pion pour un peu d'air. Mais d6 est affaibli. [%csl Rd6] }
      41. Qa3 { Attaque de d6. [%cal Ga3d6] }
      41... Qc7 { Défense. }
      42. Kc1 { Le roi se met à l'abri. Encore une précaution. }
      42... Rf8 { Attente. }
      43. Rbg2 { Les deux tours changent d'aile. Les Noirs sont trop serrés pour suivre. }
      43... Qb8 { Attente. }
      44. Qb4 { Attaque de c4 et d6. }
      44... Rd8 { Défense. }
      45. Rg3 { Attente. }
      45... Rf8 { Pareil. }
      46. Ne6 { Enfin. Un seul coup fort, quand tout est prêt. [%csl Ge6] }
      46... Bxe6 { Pris. }
      47. dxe6 { La case d5 et le pion d6 tombent. [%cal Gb4d6] }
      47... Rc7 { Contre-attaque. }
      48. Qxd6 { Un pion, et tout s'ouvre. }
      48... Ne7 { Défense. }
      49. Rd1 { Les Noirs abandonnent. [%csl Gd1] }
      49... Na4 { S'ils attaquent c3, }
      50. Qb4 { la dame attaque les deux cavaliers. }
      50... Nxc3 { Un pion, en désespoir. }
      51. Qxc3 { Pris. }
      51... Qxb5 { Un autre. }
      52. Kd2 { Une pièce entière de plus. Trente-cinq coups de préparation, trois coups d'action. }`,
    ),
    chapter(
      "Le deuxième front",
      "r3r1k1/1p1n1pp1/p1p1n1p1/3p2b1/N2P4/1N2P2P/PP3PPB/2R1R1K1 w - - 1 21",
      `{ Rubinstein – Takacs, Budapest 1926. L'avantage est minuscule. Mais un cavalier en a5 attaque b7, et cela lie les Noirs. Rubinstein va ouvrir l'autre aile. Trait aux Blancs. [%csl Rb7] [%cal Ga4c5] }
      21. Na5 { Attaque de b7. [%cal Ga5b7] }
      21... Ra7 { Une tour passive. Compte-la comme absente de l'aile roi. [%csl Ra7] }
      22. Kf1 { Le roi approche. }
      22... Bd8 { Attaque du cavalier. }
      23. b4 { Il est protégé. }
      23... f5 { Les Noirs bougent à droite. }
      24. Nb2 { Vers d3. L'autre cavalier cherche c5 ou e5. }
      24... Kf7 { Le roi vient. }
      25. Nd3 { Bien placé. [%cal Gd3c5,Gd3e5] }
      25... g5 { De l'espace. }
      26. Rc2 { Attente active. }
      26... Bb6 { Échange du fou ou pression sur d4. }
      27. Bd6 { Le fou contrôle c5. }
      27... Nd8 { Défense de b7. }
      28. Nc5 { Attaque de d7, b7 et a6. }
      28... Nxc5 { Échange. }
      29. Bxc5 { Reprise. }
      29... Bxc5 { Encore. }
      30. bxc5 { La colonne b s'ouvre contre b7. Les Noirs n'ont plus de pièce pour s'y opposer. [%csl Rb7] }
      30... Ke7 { Le roi vient défendre. }
      31. Rb2 { Attaque de b7. [%cal Gb2b7] }
      31... Kd7 { Il arrive. }
      32. Reb1 { Trois attaquants. }
      32... Kc8 { Trois défenseurs. Un front ne suffit pas. }
      33. Ke2 { Le roi va jouer aussi. }
      33... Re7 { Attaque de e3. }
      34. Kf3 { Défense. }
      34... Re4 { La seule pièce active des Noirs. }
      35. g4 { Voilà le deuxième front. [%csl Gg4] }
      35... g6 { Défense de f5. }
      36. Rg1 { Une tour change d'aile en un coup. Le roi c8 et la tour a7 ne le peuvent pas. [%cal Gg1g6] }
      36... Nf7 { Défense de g5. }
      37. h4 { Pour ouvrir. }
      37... gxh4 { Pris. }
      38. gxf5 { La colonne g est ouverte. }
      38... gxf5 { Repris. }
      39. Rg7 { La septième rangée. [%cal Gg7f7] }
      39... Nd8 { Défense de b7. }
      40. Rg8 { Le cavalier est attaqué. [%cal Gg8d8] }
      40... f4 { L'erreur. Kd7 tenait mieux. }
      41. Rh8 { Une réponse prudente. Nc4 était encore plus fort. }
      41... fxe3 { Pris. }
      42. fxe3 { Reprise. Là encore, Nc4 gagnait plus vite. }
      42... Kd7 { L'imprécision : Re7 résistait. }
      43. Rg2 { Toujours sans se presser. Nc4 restait le meilleur coup. }
      43... Re8 { La tour doit revenir. }
      44. Rxh4 { Un pion. }
      44... Re7 { Défense passive. Le tour est joué : plus aucune pièce noire n'est active. }
      45. Rh8 { Retour au fond. }
      45... Kc7 { Le roi défend b7. }
      46. Rgg8 { Deux tours sur la dernière rangée. [%cal Gg8d8] }
      46... Rd7 { Défense. }
      47. Nb3 { Le cavalier a fini son travail en a5. Il change de case. }
      47... a5 { Les Noirs respirent un peu. }
      48. Nc1 { Vers d3 puis e5 ou f4. }
      48... Ra8 { La tour revient trop tard. }
      49. Nd3 { En route. }
      49... b5 { Un pion pour bouger. }
      50. cxb6+ { En passant. }
      50... Kxb6 { Pris. }
      51. Nc5 { Attaque de la tour. [%csl Gc5] }
      51... Rd6 { Elle recule. }
      52. a4 { a5 est fixé. }
      52... Rc8 { Attente. }
      53. Kg4 { Le roi entre. [%cal Gg4f5] }
      53... Ra8 { Rc7 tenait un peu plus. }
      54. Kf5 { Il arrive. }
      54... Kc7 { L'erreur finale. }
      55. Rh7+ { Les Noirs abandonnent. [%cal Gg8d8] }
      55... Kb8 { Si le roi va au coin, }
      56. Rgg7 { les deux tours sont sur la septième rangée. }
      56... Rh6 { Un dernier essai. }
      57. Rxh6 { Une tour. }
      57... Ra7 { Encore un. }
      58. Rxa7 { Et une autre. Un seul front se défend. Deux fronts, non. }`,
    ),
    chapter(
      "Le bon échange, puis la patience",
      "8/2k5/1pnr2p1/pBp2p1p/P4P1P/2PR2P1/1P2K3/8 w - - 6 44",
      `{ Fischer – Taimanov, Vancouver 1971, 4e partie. Un fou contre un cavalier, et trois pions noirs sur les cases du fou : f5, g6 et h5. Fischer échange les tours : il a compris que la finale est gagnée. Trait aux Blancs. [%csl Rb6,Rg6,Ra5,Rc5] }
      44. Rxd6 { L'échange. Il simplifie parce que l'avantage reste. }
      44... Kxd6 { Reprise. }
      45. Kd3 { Le roi vise c4 et b5. [%cal Gd3c4,Gc4b5] }
      45... Ne7 { Le cavalier garde g6. }
      46. Be8 { Il est lié à g6. [%csl Rg6,Re7] }
      46... Kd5 { Le roi noir bouche c4. }
      47. Bf7+ { Il est chassé. }
      47... Kd6 { Recul. }
      48. Kc4 { Le roi avance. }
      48... Kc6 { Celui des Noirs aussi. }
      49. Be8+ { Encore un pas en arrière. }
      49... Kb7 { Forcé. }
      50. Kb5 { Attaque de b6. Le roi noir est écrasé. [%csl Gb5] }
      50... Nc8 { Défense. }
      51. Bc6+ { Le roi est repoussé. }
      51... Kc7 { Il reste à b6. }
      52. Bd5 { Le fou reprend sa diagonale vers f7. }
      52... Ne7 { Retour. }
      53. Bf7 { Toujours g6. Le cavalier ne peut plus bouger qu'entre deux cases. }
      53... Kb7 { Attente. }
      54. Bb3 { Fischer perd un coup exprès. }
      54... Ka7 { Attente. }
      55. Bd1 { Vers f3. }
      55... Kb7 { Retour. }
      56. Bf3+ { Un échec. }
      56... Kc7 { Le roi doit choisir. }
      57. Ka6 { Il entre ! [%csl Ga6] }
      57... Nc8 { Défense de b6. }
      58. Bd5 { Le fou domine le cavalier. }
      58... Ne7 { Il faut garder g6. }
      59. Bc4 { Une attente. Aux Noirs de jouer, et chaque coup coûte. }
      59... Nc6 { Le cavalier quitte g6. }
      60. Bf7 { Attaque. }
      60... Ne7 { Retour. }
      61. Be8 { Voilà le zugzwang : le cavalier est lié à g6, le roi à b6. [%csl Re7,Rc7] }
      61... Kd8 { Le roi attaque le fou et quitte b6. }
      62. Bxg6 { Le fou se donne. Fischer a tout compté. [%csl Gg6] }
      62... Nxg6 { Pris. }
      63. Kxb6 { Un pion. }
      63... Kd7 { Le roi revient. }
      64. Kxc5 { Un deuxième. Le troisième suivra. Trois pions liés contre un cavalier. [%csl Ga4,Gb2,Gc3] }
      64... Ne7 { Retour. }
      65. b4 { Le premier échange. }
      65... axb4 { Pris. }
      66. cxb4 { Deux pions passés liés. [%csl Ga4,Gb4] }
      66... Nc8 { Le cavalier bloque. }
      67. a5 { Ils avancent ensemble. }
      67... Nd6 { Il cherche des échecs. }
      68. b5 { Encore. }
      68... Ne4+ { Un échec. }
      69. Kb6 { Le roi se place devant ses pions. }
      69... Kc8 { Le noir bouche. }
      70. Kc6 { Il fait de la place. }
      70... Kb8 { Prendre g3 tenait un peu plus. }
      71. b6 { Les Noirs abandonnent. }
      71... Nxg3 { S'ils prennent un pion, }
      72. a6 { le deuxième avance. }
      72... Ne4 { Retour. }
      73. a7+ { Un échec. }
      73... Ka8 { Au coin. }
      74. b7+ { Un autre. }
      74... Kxa7 { Pris. }
      75. Kc7 { Et le pion b passe. La méthode : le bon échange, la restriction, un zugzwang, puis un sacrifice calculé. }`,
    ),
    chapter(
      "Avec les Noirs : prendre la case d'entrée",
      "r2q1rk1/pb2bpp1/1p2p2p/2p5/2BPP3/P1P5/1BQ2PPP/R4RK1 w - - 1 16",
      `{ Petrosian – Fischer, finale des Candidats 1971, 8e partie. Petrosian a un beau centre. Fischer l'attaque, ouvre la colonne c et entre par c3. Trait aux Blancs. [%csl Rd4,Re4] }
      16. Qe2 { Développement. }
      16... Rc8 { La colonne c. [%cal Gc8c4] }
      17. Bb3 { Le fou se retire. }
      17... b5 { L'aile dame avance. }
      18. f4 { Les Blancs veulent f5. }
      18... Qb6 { Attaque de d4. }
      19. Kh1 { Un coup de sécurité. }
      19... cxd4 { L'ouverture. }
      20. cxd4 { Repris. }
      20... b4 { Les Noirs échangent pour ouvrir des lignes. [%cal Gb4a3] }
      21. axb4 { Pris. }
      21... Bxb4 { Repris. La case c3 est à prendre. [%csl Yc3] }
      22. d5 { Petrosian ferme la diagonale du fou b7. }
      22... Bc3 { Échange. [%csl Gc3] }
      23. Bxc3 { Accepté. }
      23... Rxc3 { La tour est entrée. [%csl Gc3] }
      24. Bc2 { Une erreur. Ba2 gardait l'équilibre. }
      24... exd5 { Le centre s'effondre. }
      25. e5 { Fermer la diagonale était la dernière idée. }
      25... Re3 { La tour attaque la dame et e5. [%csl Ge3] }
      26. Qd2 { Attaque de la tour. }
      26... d4 { Un pion passé, protégé, et la tour e3 aussi. [%csl Gd4] }
      27. Rab1 { Attaque de la dame. }
      27... Qa6 { Attaque de f1. }
      28. Rf2 { L'ordinateur préfère prendre d4. }
      28... Rd8 { Tout soutient le pion d. [%cal Gd8d4] }
      29. Kg1 { Défense. }
      29... Be4 { Le bon échange : ce fou bloquait en d3. [%cal Ge4c2] }
      30. Bxe4 { Accepté. }
      30... Rxe4 { Attaque de e5 et f4. }
      31. h3 { Un trou. }
      31... d3 { Il avance. [%csl Gd3] }
      32. Rb3 { Attaque de d3. }
      32... Qc4 { Défense et attaque. [%cal Gc4b3] }
      33. Rb2 { Recul. }
      33... Rdd4 { Les Noirs doublent d'une façon originale. }
      34. g3 { Défense de f4. }
      34... Rd5 { Attaque de e5. }
      35. Kh2 { Le roi s'écarte. }
      35... Rb5 { La tour change de colonne. [%cal Gb5b2] }
      36. Ra2 { Refus, et attaque de a7. }
      36... Rb1 { Elle entre au fond. [%csl Gb1] }
      37. g4 { Un dernier trou. }
      37... Re2 { L'invasion. [%csl Ge2] }
      38. Rxe2 { Pris. }
      38... dxe2 { Le pion est à un pas. [%csl Ge2] }
      39. Qxe2 { Forcé. }
      39... Qxf4+ { Échec. Les Blancs abandonnent. }
      40. Kg2 { S'ils reculent, }
      40... Rb3 { h3 tombe. [%cal Gb3h3] }
      41. Qf2 { Les dames se touchent. }
      41... Qe4+ { Refus. }
      42. Kh2 { Recul. }
      42... Qxe5+ { Un pion, puis un autre. Fischer a échangé chaque pièce qui défendait, et gardé celles qui entraient. }`,
    ),
    chapter(
      "Un avantage d'espace qui grandit",
      "r2qrbk1/1bp2pp1/p2p1n1p/1p2p3/2nPP3/2P2NNP/PPB2PP1/R1BQR1K1 w - - 9 15",
      `{ Fischer – Gligoric, Rovinj/Zagreb 1970. Une espagnole. Les Blancs ferment le centre et l'aile dame. Puis tout va à droite. Trait aux Blancs. [%csl Rc4] }
      15. b3 { Le cavalier est chassé. }
      15... Nb6 { Il recule. }
      16. a4 { L'aile dame. }
      16... c5 { Contre-attaque. }
      17. d5 { Le centre se ferme. Les Blancs ont plus d'espace. [%csl Gd5] }
      17... c4 { Les Noirs cherchent d3. }
      18. b4 { Fischer ferme aussi à gauche. }
      18... Bc8 { Le fou revient. }
      19. Be3 { Attaque de b6. }
      19... Bd7 { Développement. }
      20. a5 { L'aile dame est morte. Plus aucun contre-jeu noir. [%csl Ga5,Gb4] }
      20... Nc8 { Recul. }
      21. Qd2 { Vers h6. [%cal Gd2h6] }
      21... Nh7 { Les Noirs veulent échanger des pièces. }
      22. Kh2 { Le roi libère la première rangée. }
      22... Be7 { Vers g5. }
      23. Nf5 { Un cavalier fort. [%csl Gf5] }
      23... Bg5 { Échange. }
      24. Nxg5 { Accepté. }
      24... hxg5 { Les pions noirs sont doublés, et la colonne h s'ouvrira. }
      25. g4 { Fischer fixe g5. [%cal Gg4f5] }
      25... g6 { Le cavalier est chassé. }
      26. Ng3 { Il recule. }
      26... f6 { Défense de g5. }
      27. Rh1 { Le plan : la colonne h. [%csl Gh1] [%cal Gh1h7] }
      27... Rf8 { Imprécis. Le roi devait venir en f7. }
      28. Kg2 { Le roi dégage la colonne. }
      28... Rf7 { Défense de la septième rangée. }
      29. f3 { Tout est solide. }
      29... Nf8 { Défense. }
      30. h4 { L'ouverture. [%cal Gh4g5] }
      30... gxh4 { Pris. }
      31. Rxh4 { Une tour entre. }
      31... Rh7 { Échange proposé. }
      32. Rah1 { La deuxième arrive. [%cal Gh1h4] }
      32... Rxh4 { Accepté. }
      33. Rxh4 { La colonne est blanche. }
      33... g5 { La tour est chassée. }
      34. Rh6 { Elle entre au lieu de reculer. [%csl Gh6] }
      34... Kg7 { L'erreur : le roi attaque la tour, mais elle va se donner. Be8 tenait mieux. }
      35. Rxf6 { Les Noirs abandonnent. [%csl Gf6] }
      35... Qxf6 { Si la dame prend, }
      36. Nh5+ { une fourchette. [%cal Gh5g7,Gh5f6] }
      36... Kg6 { Le roi sort. }
      37. Nxf6 { La dame tombe. }
      37... Kxf6 { Pris. }
      38. Bxg5+ { Et un pion. Fermer une aile, puis ouvrir l'autre : l'adversaire n'a jamais eu de contre-jeu. }`,
    ),
    chapter(
      "Rendre du matériel pour simplifier",
      "r1b2rk1/pp3pbp/n2q4/3p4/8/PNNQB1pP/1PP5/2KR2R1 w - - 0 21",
      `{ Fischer – Reshevsky, match 1961, 2e partie. Les Blancs ont l'initiative. Pour la transformer en gain, Fischer va donner une tour, puis gagner la dame. Trait aux Blancs. [%csl Rg7,Rg8] }
      21. Nxd5 { Le cavalier prend le centre. }
      21... Kh8 { Le roi se cache. }
      22. Bf4 { Attaque de la dame. [%cal Gf4d6] }
      22... Qg6 { Elle propose l'échange. }
      23. Qd2 { Refus : l'attaque vaut plus. }
      23... Bxh3 { Un pion. }
      24. Rxg3 { Un pion aussi, et la dame est attaquée. }
      24... Bg4 { Bouché. }
      25. Rh1 { Toutes les pièces blanches jouent. [%cal Gh1h7] }
      25... Rfe8 { Développement. }
      26. Ne3 { Attaque de g4. }
      26... Qe4 { L'erreur. Le roi reste sans défenseur. Rad8 tenait mieux. }
      27. Qh2 { Menace sur h7. [%cal Gh2h7] }
      27... Be6 { Le fou couvre g8. Bd7 était moins mauvais. }
      28. Rxg7 { La tour prend le gardien. [%csl Gg7] }
      28... Kxg7 { Pris. }
      29. Qh6+ { La dame entre. [%cal Gh6g7] }
      29... Kg8 { Forcé en pratique. }
      30. Rg1+ { La deuxième tour. }
      30... Qg6 { La dame doit se donner. }
      31. Rxg6+ { Fischer prend. }
      31... fxg6 { Une dame et trois pièces contre deux tours et deux pièces : il faut encore gagner proprement. }
      32. Nd4 { Attaque du fou. [%cal Gd4e6] }
      32... Rad8 { Contre-attaque. }
      33. Be5 { Menace de mat sur g7. [%cal Gh6g7,Ge5g7] }
      33... Rd7 { Défense. }
      34. Nxe6 { Une pièce. }
      34... Rxe6 { Attaque du fou. }
      35. Ng4 { Protégé. Et f6 est visé. [%cal Gg4f6] }
      35... Rf7 { Défense. }
      36. Qg5 { La dame évite les ennuis. }
      36... Rf1+ { Un dernier échec. }
      37. Kd2 { Le roi sort. }
      37... h5 { Contre-attaque. }
      38. Qd8+ { Les Noirs abandonnent. }
      38... Rf8 { S'ils bouchent, }
      39. Nh6+ { un échec d'abord. }
      39... Kh7 { Le roi attaque le cavalier. }
      40. Qxf8 { Une tour. }
      40... Rxe5 { Une pièce. }
      41. Nf7 { Et la tour e5 est attaquée. Convertir, ce n'est pas garder tout son matériel. C'est garder ce qui gagne. }`,
    ),
    chapter(
      "À retenir",
      "r1b1k2r/pp1nqppp/2p2n2/b3p3/2BP4/P1N1PN2/1PQB1PPP/R3K2R w KQkq - 0 11",
      `{ Quand tu es mieux : enlève d'abord le contre-jeu. Échange les pièces actives de l'adversaire. Ouvre un deuxième front.

      Et reste précis jusqu'au bout.

      Dernier test : Botvinnik – Euwe, championnat du monde 1948. Les Blancs ont deux fous endormis. Comment les réveiller ? Trait aux Blancs. [%csl Gc4,Gd2] }
      11. O-O { Le roi d'abord. }
      11... O-O { Pareil. }
      12. Rae1 { Les Blancs préparent e4 ou f4. }
      12... Bc7 { Le fou soutient e5. }
      13. Ne4 { Échange. }
      13... Nxe4 { Accepté. }
      14. Qxe4 { La dame vise h7. }
      14... a5 { De l'espace. }
      15. Ba2 { Le fou garde sa diagonale vers f7. [%cal Ga2f7] }
      15... Nf6 { Attaque de la dame. }
      16. Qh4 { Elle reste active. }
      16... e4 { Le cavalier est chassé. }
      17. Ne5 { Le cavalier attaque f7 et c6. Un pion va être donné. }
      17... Bxe5 { Les Noirs prennent. Mais ils perdent leur fou des cases noires. }
      18. dxe5 { Reprise. }
      18... Qxe5 { Un pion. }
      19. Bc3 { Le deuxième fou se réveille avec gain de temps. [%csl Gc3,Ga2] }
      19... Qe7 { Recul. }
      20. f3 { La réponse : ouvrir la position. Les deux fous adorent ça. [%cal Gf3e4] }
      20... Nd5 { Attaque de c3 et e3. }
      21. Qxe7 { Botvinnik échange les dames. L'avantage reste, le danger disparaît. }
      21... Nxe7 { Reprise. }
      22. fxe4 { Le pion est repris. }
      22... b6 { Développement du fou. }
      23. Rd1 { La colonne ouverte. [%cal Gd1d8] }
      23... Ng6 { Le cavalier surveille e5. }
      24. Rd6 { La tour entre. [%csl Gd6] }
      24... Ba6 { Attaque de la tour. }
      25. Rf2 { Défense et pression sur f7. }
      25... Bb5 { Le fou tient c6. }
      26. e5 { Les pions avancent. }
      26... Ne7 { Défense de d5. }
      27. e4 { Ils avancent ensemble. }
      27... c5 { Les Noirs cherchent de l'air. }
      28. e6 { La percée. L'ordinateur préfère prendre b6, mais les Blancs gagnent aussi. [%cal Ge6f7] }
      28... f6 { Refus. }
      29. Rxb6 { Un pion, et le fou est attaqué. }
      29... Bc6 { L'erreur finale. Bd3 résistait. }
      30. Rxc6 { La qualité, pour ouvrir. [%csl Gc6] }
      30... Nxc6 { Pris. }
      31. e7+ { L'échec du fou a2. [%cal Ga2g8] }
      31... Rf7 { Bouché. }
      32. Bd5 { Les deux fous. Les Noirs abandonnent. [%cal Gd5f7,Gd5c6] }
      32... Nxe7 { S'ils prennent le pion, }
      33. Bxa8 { une tour tombe. }
      33... Rf8 { Contre-attaque. }
      34. Bd5+ { Le fou sort avec échec. }
      34... Nxd5 { Pris. }
      35. exd5 { Une pièce et un pion passé de plus. Les fous ont tout fait, une fois la position ouverte. }`,
    ),
  ],
};
