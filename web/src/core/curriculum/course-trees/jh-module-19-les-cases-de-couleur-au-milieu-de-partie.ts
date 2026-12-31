import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur les cases de couleur au milieu de partie : repérer la couleur abandonnée et y installer ses pièces.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const CASES_COULEUR_MILIEU: CourseTree = {
  chapters: [
    chapter(
      "Prendre les cases noires avec la dame",
      "r1b2rk1/pp2qppp/4pn2/4n3/2N5/6P1/PP1QPPBP/2R2RK1 w - - 0 14",
      `{ Kasparov – Petrosian, Bugojno 1982. Les Noirs ont échangé leur fou des cases noires. Qui gardera d6, c5 et e5 ? Trait aux Blancs. [%csl Rc5,Rd6,Re5] }
      14. Nxe5 { Le cavalier prend un poste sur une case noire. [%csl Ge5] }
      14... Nd5 { Un cavalier au centre, mais il sera chassé. }
      15. Rfd1 { La colonne d. [%cal Gd1d8] }
      15... Nb6 { Il recule tout seul. }
      16. Qa5 { La dame prend une case noire à son tour. Elle surveille c5, c7 et d8. [%csl Ga5] }
      16... g6 { Une fenêtre. Mais f6 et h6 sont aussi des cases noires. [%csl Rf6,Rh6] }
      17. Rd3 { Les Blancs préparent le doublement. }
      17... Nd5 { Le cavalier revient. }
      18. e4 { Il est chassé pour de bon. }
      18... Nb6 { Retour. Les Noirs n'arrivent pas à sortir le fou c8 : b7 tomberait. [%csl Rc8] [%cal Gg2b7] }
      19. Bf1 { Un joli coup. Le fou change de diagonale. }
      19... Re8 { Attente. Chasser le cavalier avec le pion f était mieux. }
      20. Rdd1 { Tout est protégé, et les Noirs manquent de coups. }
      20... Rf8 { Attente. }
      21. a3 { Kasparov ne se presse pas. [%csl Ga3] }
      21... Kg7 { Attente. }
      22. b3 { Encore un petit coup. }
      22... Kg8 { Attente. }
      23. a4 { La menace est d'avancer en a5 après un départ de la dame. [%cal Ga4a5] }
      23... Rd8 { La tour cherche l'échange, et c'est la faute. }
      24. Qc5 { La dame sur la case faible, et les Noirs abandonnent : tout est attaqué à la fois. [%csl Gc5] [%cal Gc5e7,Gc5c8,Gc5b6] }
      24... Qxc5 { Si les Noirs prennent, }
      25. Rxd8+ { d'abord cet échec, }
      25... Qf8 { la dame doit revenir, }
      26. Rxf8+ { elle tombe, }
      26... Kxf8 { les Noirs reprennent, }
      27. Rc7 { et la tour entre sur la septième rangée. Il manque une seule pièce aux Noirs dans cette partie : leur fou des cases noires. }`,
    ),
    chapter(
      "Un cavalier que personne ne chasse",
      "r2qr1k1/1p3ppp/p4n2/2bP1bB1/1n6/N1N2B2/PP3PPP/R2Q1RK1 w - - 9 15",
      `{ Karpov – Kasparov, championnat du monde 1985, 16e partie. Les Blancs ont un pion de plus en d5. Mais la case d3 n'est gardée par aucun pion. Trait aux Blancs. [%csl Rd3] }
      15. Qd2 { Les Blancs se développent. }
      15... b5 { Le cavalier a3 n'a plus la case c4. [%csl Ra3] }
      16. Rad1 { Un coup naturel, et la case d3 est prise. }
      16... Nd3 { Voilà la pieuvre. Le cavalier est soutenu par le fou f5, et il coupe le camp blanc en deux. [%csl Gd3] [%cal Gf5d3] }
      17. Nab1 { Le cavalier recule. Avancer le pion b résistait mieux. }
      17... h6 { Le fou est questionné. }
      18. Bh4 { Il garde le clouage. }
      18... b4 { L'autre cavalier est chassé aussi. }
      19. Na4 { Au bord. [%csl Ra4,Rb1] }
      19... Bd6 { Le fou vise h2 et le roi. [%cal Gd6h2] }
      20. Bg3 { Les Blancs échangent. }
      20... Rc8 { La tour prend la colonne ouverte. [%cal Gc8c1] }
      21. b3 { Les Blancs soutiennent a4. Mais c3 et d3 sont faibles. }
      21... g5 { Kasparov prend aussi de l'espace. La case f4 est retirée aux Blancs. [%csl Gg5] }
      22. Bxd6 { Échange. }
      22... Qxd6 { Repris. }
      23. g3 { Pour respirer. }
      23... Nd7 { L'autre cavalier garde les cases où l'on pourrait attaquer d3. [%cal Gd7c5,Gd7e5] }
      24. Bg2 { Le cavalier en b2 était nécessaire pour échanger la pieuvre. }
      24... Qf6 { La dame garde b2 et f2 en vue. [%cal Gf6b2] }
      25. a3 { Les Blancs cherchent une ligne. }
      25... a5 { Soutenu. }
      26. axb4 { Ouvert. }
      26... axb4 { Repris. b4 garde a3 et c3. [%csl Ga3,Gc3] }
      27. Qa2 { La dame n'a plus de bonne place. }
      27... Bg6 { Un coup tranquille. Les Noirs ont tout leur temps. }
      28. d6 { Un pion rendu pour gagner une case. }
      28... g4 { L'étau se resserre : ce pion garde f3 et h3. [%csl Gf3,Gh3] }
      29. Qd2 { Attaque de h6. }
      29... Kg7 { Défendu. }
      30. f3 { Les Blancs veulent respirer. Mais ils ouvrent leur roi. [%csl Rg1] }
      30... Qxd6 { Un pion revient. }
      31. fxg4 { Pris. }
      31... Qd4+ { La diagonale noire est à la dame. [%cal Gd4g1] }
      32. Kh1 { Le roi dans le coin. }
      32... Nf6 { Le deuxième cavalier rejoint l'attaque. [%cal Gf6e4] }
      33. Rf4 { Une dernière défense. La dame en f4 résistait mieux. }
      33... Ne4 { Un deuxième poste, lui aussi soutenu par le fou g6. [%csl Gd3,Ge4] }
      34. Qxd3 { Karpov donne la dame pour en finir avec la pieuvre. }
      34... Nf2+ { Fourchette. }
      35. Rxf2 { Forcé. }
      35... Bxd3 { La dame est gagnée. }
      36. Rfd2 { Les Blancs attaquent le fou. }
      36... Qe3 { La dame le défend et entre dans la position. [%csl Ge3] }
      37. Rxd3 { Le fou tombe, mais la tour quitte la première rangée. }
      37... Rc1 { Les tours arrivent sur la première rangée. [%cal Gc1h1] }
      38. Nb2 { Une défense insuffisante. }
      38... Qf2 { Attaque de b2 et de g2. Trois pièces noires entourent le roi. [%cal Gf2g2,Gf2b2] }
      39. Nd2 { Les Blancs lâchent. }
      39... Rxd1+ { Pris avec échec. }
      40. Nxd1 { Repris. }
      40... Re1+ { Les Blancs abandonnent. Le cavalier d3 a tenu dix-huit coups. Pendant ce temps, trois pièces blanches n'ont pas joué. }`,
    ),
    chapter(
      "Une couleur pour le roi",
      "8/8/p2k1p2/1p1p2pp/3P3P/P3NPP1/1P3K2/1b6 w - - 2 46",
      `{ Karpov – Kasparov, championnat du monde 1984, 9e partie. Les Noirs ont un fou de cases blanches, et la plupart de leurs pions sont aussi sur des cases blanches. Donc les cases noires sont libres. Pour qui ? Pour le roi blanc ! Trait aux Blancs. [%csl Ra6,Rb5,Rd5,Rb1] }
      46. b4 { Les pions noirs sont fixés sur la couleur de leur fou. [%csl Gb4] }
      46... gxh4 { Les Noirs croient gagner un pion ou fermer l'aile. }
      47. Ng2 { Le coup célèbre ! Karpov ne reprend pas : il veut une route pour son roi. [%csl Gg2] }
      47... hxg3+ { Les Noirs prennent. }
      48. Kxg3 { Le roi blanc a maintenant f4, h4 et g5 devant lui. [%csl Gf4,Gh4] }
      48... Ke6 { Le roi noir vient garder. }
      49. Nf4+ { Le cavalier attaque d5 et h5. }
      49... Kf5 { Attaque du cavalier. }
      50. Nxh5 { Un pion revient, et f6 est attaqué. }
      50... Ke6 { Défense. }
      51. Nf4+ { Encore un échec. }
      51... Kd6 { Il garde d5. }
      52. Kg4 { Et maintenant le roi entre. [%cal Gg4h5,Gh5g6] }
      52... Bc2 { Le fou ne peut rien garder sur les cases noires. }
      53. Kh5 { Il avance. }
      53... Bd1 { Attaque de f3. }
      54. Kg6 { Karpov laisse le pion. Le roi en g4 était plus précis, mais les Noirs restent en danger. [%csl Gg6] }
      54... Ke7 { Défense de f6. }
      55. Nxd5+ { Un pion. }
      55... Ke6 { Attaque du cavalier. }
      56. Nc7+ { Il s'en va avec échec. }
      56... Kd7 { Attaque encore. }
      57. Nxa6 { Et un autre. }
      57... Bxf3 { Le fou prend enfin quelque chose. }
      58. Kxf6 { Le dernier obstacle est tombé. Les Blancs ont deux pions de plus. [%csl Gb4,Gd4] }
      58... Kd6 { Le roi noir bloque. }
      59. Kf5 { Il revient aider. }
      59... Kd5 { Attaque de d4. }
      60. Kf4 { Il contourne. }
      60... Bh1 { Le fou garde la longue diagonale. }
      61. Ke3 { d4 est protégé. [%cal Ge3d4] }
      61... Kc4 { Le roi noir attaque. }
      62. Nc5 { Le cavalier se place sur une case noire. [%csl Gc5] }
      62... Bc6 { Défense de b5. }
      63. Nd3 { Il se promène. }
      63... Bg2 { Attente. }
      64. Ne5+ { Échec. }
      64... Kc3 { Il s'écarte. }
      65. Ng6 { Il cherche une meilleure route. }
      65... Kc4 { Retour. }
      66. Ne7 { Il garde d5. }
      66... Bb7 { L'erreur : le fou devait rester au coin, en h1. }
      67. Nf5 { Vers d6. [%cal Gf5d6] }
      67... Bg2 { Les Noirs n'arrivent plus à tenir b5. }
      68. Nd6+ { Échec, et b5 est attaqué. }
      68... Kb3 { Le roi attaque a3. }
      69. Nxb5 { Le dernier pion noir tombe. }
      69... Ka4 { Attaque de b5 et a3. }
      70. Nd6 { Les Noirs abandonnent. Les pions passés sont trop nombreux. Regarde la couleur de tes pions avant une finale : elle dira où passera le roi adverse. }`,
    ),
    chapter(
      "Les deux fous et un pion faible",
      "8/1p3k1p/np2p1p1/n2p1p2/P2PP1P1/2K2PB1/7P/5B2 w - - 0 40",
      `{ Botvinnik – Bronstein, championnat du monde 1951, 23e partie. Botvinnik est mené d'un point à deux parties de la fin. Il a deux fous. Les pions d5 et b7 sont sur des cases blanches. Trait aux Blancs. [%csl Rb7,Rd5,Gf1] }
      40. gxf5 { Les lignes s'ouvrent pour les fous. }
      40... gxf5 { Repris. Reprendre avec l'autre pion était meilleur. }
      41. Bd3 { Le fou regarde f5 et a6. }
      41... Kg6 { Défense. }
      42. Bd6 { L'autre fou prend une case noire au cœur du camp noir. [%csl Gd6] }
      42... Nc6 { Le cavalier attaque d4. }
      43. Bb1 { Un coup subtil : ce fou ira en a2. [%cal Gb1a2,Ga2d5] }
      43... Kf6 { Le roi se rapproche. }
      44. Bg3 { L'ordinateur le juge un peu lent, mais la pression reste. }
      44... fxe4 { Échange. }
      45. fxe4 { Repris. d5 est attaqué deux fois. [%cal Ge4d5] }
      45... h6 { Une faiblesse de plus. }
      46. Bf4 { Attaque de h6. }
      46... h5 { Le pion passe lui aussi sur une case blanche. [%csl Rh5] }
      47. exd5 { Échange. }
      47... exd5 { Repris. Trois cibles blanches : b7, d5, h5. [%csl Rb7,Rd5,Rh5] }
      48. h4 { h5 est fixé. }
      48... Nab8 { Le cavalier mal placé cherche une issue. }
      49. Bg5+ { Échec. }
      49... Kf7 { Le roi recule. }
      50. Bf5 { Le fou s'installe. [%csl Gf5] }
      50... Na7 { Un cavalier au bord. }
      51. Bf4 { Attaque du cavalier b8. }
      51... Nbc6 { Il se sauve. }
      52. Bd3 { Le fou vise h5 par e2. [%cal Gd3e2,Ge2h5] }
      52... Nc8 { Les Noirs regroupent. }
      53. Be2 { Attaque de h5. }
      53... Kg6 { Défendu par le roi. }
      54. Bd3+ { Échec. }
      54... Kf6 { Il recule. }
      55. Be2 { Encore. }
      55... Kg6 { Retour. }
      56. Bf3 { Et maintenant deux cibles : d5 et h5. [%cal Gf3d5,Gf3h5] }
      56... N6e7 { Défense. }
      57. Bg5 { Les Noirs abandonnent. Aucun de leurs cavaliers ne peut bouger sans perdre un pion. }
      57... Nc6 { Si celui-ci s'en va, }
      58. Bxd5 { d5 tombe. }
      58... Kf5 { Le roi attaque, }
      59. Bf3 { le fou recule en gardant h5 sous la main. }
      59... Nd6 { Les Noirs se défendent, }
      60. Bc1 { et les fous attendent leur heure. Des pions fixés sur une couleur : le bon fou les attaque tous. }`,
    ),
    chapter(
      "Bloquer un fou, passer sur l'autre couleur",
      "2r2k2/1p2ppbp/p1rpbnp1/3N2B1/2P1P3/1P3P2/P2KB1PP/2R4R w - - 5 18",
      `{ Karpov – Kavalek, Nice 1974. Le fou noir g7 est beau. Le plan de Karpov : lui fermer l'échiquier, puis jouer sur les cases blanches. Trait aux Blancs. [%csl Rg7] }
      18. Be3 { Le fou se retire. }
      18... Nd7 { Le cavalier vise c5. }
      19. h4 { Un pion pour ouvrir ou bloquer l'aile roi. }
      19... Bxd5 { Les Noirs donnent leur fou des cases blanches. Retiens-le. [%csl Re6,Rg8] }
      20. exd5 { Repris. }
      20... R6c7 { La tour recule. }
      21. h5 { Menace d'ouvrir. [%cal Gh5g6] }
      21... Kg8 { Le roi vient garder h7. }
      22. f4 { Le centre avance. Le fou g7 perd e5. }
      22... Nc5 { Attaque de b3. }
      23. Bg4 { Attaque de la tour sur les cases blanches. [%cal Gg4c8] }
      23... Ne4+ { Échec. }
      24. Kd3 { Le roi attaque. }
      24... f5 { Défendu, mais e6 s'affaiblit. [%csl Re6] }
      25. Bf3 { Le fou attaque le cavalier. }
      25... b5 { Les Noirs cherchent du jeu. }
      26. g4 { Karpov ouvre l'aile roi aussi. }
      26... bxc4+ { Échange. }
      27. Rxc4 { Repris. }
      27... Rxc4 { Échange. }
      28. bxc4 { Repris. }
      28... Nc5+ { Échec. }
      29. Bxc5 { Le fou donne sa vie pour le cavalier. Il reste des fous de couleurs opposées. [%csl Gf3,Rg7] }
      29... Rxc5 { Repris. }
      30. h6 { Le fou g7 est chassé vers le fond. [%csl Gh6] }
      30... Bf8 { Il n'en sortira plus. [%csl Rf8] }
      31. Kc3 { Le roi garde c4. }
      31... fxg4 { Pris. }
      32. Bxg4 { Le fou retrouve ses cases blanches. [%cal Gg4e6] }
      32... Kf7 { Le roi essaie de fermer e6. }
      33. Be6+ { Trop tard. [%csl Ge6] }
      33... Kf6 { Prudent. }
      34. Bg8 { Le fou entre jusqu'au fond, sur des cases que personne ne garde. [%cal Gg8h7] }
      34... Rc7 { Il fallait ouvrir avec le pion e. }
      35. Bxh7 { Un pion. }
      35... e6 { Les Noirs libèrent leur roi. }
      36. Bg8 { Le pion h va passer. }
      36... exd5 { Pris. }
      37. h7 { À un pas. [%csl Gh7] }
      37... Bg7 { Prendre en c4 avec échec était nécessaire. }
      38. Bxd5 { Le fou garde h1, g8 et c4. [%csl Gd5] }
      38... Bh8 { Le fou noir devient un simple bouchon. [%csl Rh8] }
      39. Kd3 { Le roi revient. }
      39... Kf5 { Attaque de f4. }
      40. Ke3 { Défendu. }
      40... Re7+ { Échec. }
      41. Kf3 { Il s'approche. }
      41... a5 { Attente. }
      42. a4 { Bloqué. }
      42... Rc7 { Défense active. }
      43. Be4+ { Échec sur une case blanche. }
      43... Kf6 { Il recule. }
      44. Rh6 { La tour attaque g6. [%cal Gh6g6] }
      44... Rg7 { Tout est cloué à la défense. }
      45. Kg4 { Les Noirs abandonnent. Le roi va entrer en g5, et la tour et le fou noirs ne peuvent plus bouger. }`,
    ),
    chapter(
      "Des pions qui enferment les fous",
      "r2qkb1r/1p1bpp2/p2p1p1p/8/3QP3/5N2/PPP2PPP/RN3RK1 w kq - 0 10",
      `{ Ivantchouk – Kasparov, Linares 1991. Les Noirs ont les deux fous, les Blancs deux cavaliers. Le plan blanc : tout fermer sur les cases blanches. Trait aux Blancs. [%csl Gc4,Ge4] }
      10. c4 { Un étau : c4 et e4 gardent d5. [%csl Gd5] }
      10... e6 { Les Noirs gardent d5 aussi. }
      11. Nc3 { Développement. }
      11... Rc8 { Attaque de c4. }
      12. Kh1 { Un coup prudent. }
      12... h5 { Les Noirs cherchent du jeu à droite. }
      13. a4 { De l'espace à gauche. }
      13... h4 { Ils continuent. }
      14. h3 { Bloqué. [%csl Gh3] }
      14... Be7 { Le fou sort, mais ses propres pions le gênent. [%csl Rd6,Re7,Rf6] }
      15. b4 { Encore de l'espace. }
      15... a5 { Kasparov essaie d'obtenir la case c5. }
      16. b5 { Refusé. Le fou d7 est enfermé à son tour. [%csl Rd7] }
      16... Qc7 { Attaque de c4. }
      17. Nd2 { Défendu. Le cavalier rêve de c4 et de b6. [%cal Gd2c4] }
      17... Qc5 { Échange proposé. }
      18. Qd3 { Refusé. }
      18... Rg8 { La colonne g. }
      19. Rae1 { Les Blancs couvrent e4. }
      19... Qg5 { Attaque de g2. }
      20. Rg1 { Défendu. }
      20... Qf4 { Attaque de f2. }
      21. Ref1 { Défendu. Les Noirs attaquent, mais ne percent pas. }
      21... b6 { Pour garder c5... mais b6 devient une cible. [%csl Rb6] }
      22. Ne2 { La dame est chassée. }
      22... Qh6 { Elle est loin de l'aile dame. [%csl Rh6] }
      23. c5 { Le sacrifice qui ouvre c4 pour le cavalier. [%csl Gc4] }
      23... Rxc5 { Accepté. }
      24. Nc4 { Voilà le rêve. Il attaque b6, d6 et a5. [%csl Gc4] [%cal Gc4b6,Gc4d6,Gc4a5] }
      24... Kf8 { Le roi s'écarte. }
      25. Nxb6 { Un pion, et le fou d7 est attaqué. }
      25... Be8 { Il recule. Les deux fous sont au fond. [%csl Re7,Re8] }
      26. f4 { Les Blancs ferment aussi la route de la dame. }
      26... f5 { Les Noirs ouvrent enfin. }
      27. exf5 { Pris. }
      27... Rxf5 { Repris. }
      28. Rc1 { La colonne c est libre. [%cal Gc1c8] }
      28... Kg7 { La dame en g6 défendait mieux. }
      29. g4 { Attaque de la tour. }
      29... Rc5 { Échange proposé. }
      30. Rxc5 { Accepté. }
      30... dxc5 { Repris. }
      31. Nc8 { Le cavalier attaque e7. [%csl Gc8] [%cal Gc8e7] }
      31... Bf8 { Il recule. Prendre en b5 donnait plus de chances. }
      32. Qd8 { La dame entre par la colonne libre. [%csl Gd8] [%cal Gd8e8] }
      32... Qg6 { Défense. }
      33. f5 { Les Blancs chassent la dame. }
      33... Qh6 { Elle recule. En f6, elle aurait échangé. }
      34. g5 { Encore. [%csl Gg5] }
      34... Qh5 { Attaque du cavalier e2. }
      35. Rg4 { Défense et attaque de h4. }
      35... exf5 { Prise naturelle, mais trop lente. }
      36. Nf4 { Le cavalier attaque la dame. [%cal Gf4h5] }
      36... Qh8 { Elle finit dans le coin. [%csl Rh8] }
      37. Qf6+ { Toutes les cases noires autour du roi sont vides. [%csl Gf6] }
      37... Kh7 { Forcé. }
      38. Rxh4+ { Les Noirs abandonnent. }
      38... Bh6 { Le fou essaie de bouger, }
      39. Rxh6# { et c'est mat. Kasparov avait les deux fous. Ils n'ont jamais eu une seule bonne diagonale. }`,
    ),
    chapter(
      "À retenir",
      "r4rk1/5ppp/pqbp1b2/1p2pP2/4P3/1BNQ4/PPP3PP/R4R1K w - - 0 16",
      `{ Regarde trois choses. Sur quelle couleur sont les pions adverses ? Quel fou a disparu ? Quelle case peux-tu occuper sans être chassé ?

      Puis installe une pièce : souvent un cavalier, parfois la dame ou même le roi.

      Dernier test. Fischer – Gadia, Mar del Plata 1960. Une seule case compte ici. Trouve le bon échange. Trait aux Blancs. [%csl Gd5] }
      16. Bd5 { Oui. Le fou c6 est le seul gardien de d5. On l'échange. [%cal Gd5c6] }
      16... Rac8 { Les Noirs acceptent. }
      17. Bxc6 { Fait. }
      17... Rxc6 { Repris. Il reste aux Noirs un fou des cases noires, qui ne verra jamais d5. [%csl Rf6,Gd5] }
      18. Rad1 { Une petite préparation. }
      18... Rfc8 { Les tours doublent. }
      19. Nd5 { Le cavalier est installé pour toujours. Il attaque b6. [%csl Gd5] }
      19... Qd8 { Elle recule. }
      20. c3 { Les Noirs n'ont plus de cible sur la colonne c. }
      20... Be7 { Attente. }
      21. Ra1 { Le deuxième front : a4. [%cal Ga1a4] }
      21... f6 { Une grosse faute : les cases blanches autour du roi s'ouvrent. [%csl Re6,Rg8] }
      22. a4 { Le levier. }
      22... Rb8 { Une dernière erreur. }
      23. Nxe7+ { Les Noirs abandonnent. }
      23... Qxe7 { S'ils reprennent, }
      24. Qd5+ { la dame prend la même case, avec échec ! [%csl Gd5] [%cal Gd5g8,Gd5c6] }
      24... Kh8 { Le roi s'écarte, }
      25. Qxc6 { et la tour tombe. Une seule case, d'abord pour le fou, puis pour le cavalier, puis pour la dame. }`,
    ),
  ],
};
