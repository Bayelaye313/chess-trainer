import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours « Les fous » : bon ou mauvais, actif ou enfermé.
 * Sources des positions : étude Lichess « Bishops » de NoseKnowsAll et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const LES_FOUS: CourseTree = {
  chapters: [
    chapter(
      "Grischuk – Bauer : bon fou contre mauvais fou",
      "r3k2r/pp1qbp1p/1np1ppb1/8/3P3N/1BP2QP1/PP1B1P1P/R3K2R w KQkq - 1 15",
      `{ Un bon fou circule sur la couleur opposée à celle de tes pions fixés. Un mauvais fou est sur la même couleur qu'eux : ses propres pions l'enferment. Grischuk – Bauer, 2005 : suis le fou blanc de b3 et le fou noir de g6 jusqu'à l'abandon. [%csl Gb3,Rg6] }
      1. O-O { Les Blancs mettent leur roi à l'abri. }
      1... f5 { Le coup qui coûte cher. Les pions noirs se fixent sur les cases claires, celles du fou en g6. [%csl Rf5,Re6,Rg6] }
      2. Ng2 { Le cavalier repart vers une meilleure case. }
      2... Nd5 { Les Noirs ont eux aussi un beau poste au centre. }
      3. Nf4 { Les Blancs proposent d'échanger la seule bonne pièce noire. }
      3... O-O-O { Le roi noir part à l'aile dame. }
      4. Rfe1 { La tour vise le pion e6. }
      4... Nxf4 { Les Noirs échangent leur meilleure pièce : il ne restera que le mauvais fou. }
      5. Bxf4 { Le fou reprend et occupe une belle diagonale vers le roi noir. }
      5... Bd6 { Les Noirs veulent échanger les fous de cases sombres. }
      6. Bxd6 { Les Blancs acceptent avec plaisir. Le duel restant sera leur bon fou contre le mauvais. }
      6... Qxd6 { Compare maintenant : le fou b3 voit loin, le fou g6 se cogne à f5. [%csl Gb3,Rg6] }
      7. Re5 { La tour s'installe au centre, sur une case qu'aucun pion noir ne contrôle commodément. }
      7... Kb8 { Le roi se range. }
      8. Bc4 { Le fou se place librement. Lui a le choix de ses cases. }
      8... Rhe8 { Les Noirs gardent e6. }
      9. Rae1 { Tout le monde sur la faiblesse. }
      9... Re7 { La tour noire devient garde du corps d'un pion. }
      10. b4 { L'attaque commence : les pions montent vers le roi noir. }
      10... Rc7 { Les Noirs se préparent sur la colonne c. }
      11. h4 { Un coup à l'autre bout : le fou g6 est menacé d'être encore plus enfermé. }
      11... h5 { Encore un pion sur une case claire. Le fou noir a perdu une diagonale de plus. }
      12. a4 { Les Blancs jouent sur une aile où ils ont en pratique une pièce de plus. }
      12... Qf8 { La dame se replie. }
      13. Qf4 { La dame blanche prend la diagonale qui mène au roi. }
      13... Rdc8 { Les Noirs se serrent autour de leur roi. }
      14. Bf1 { Le fou va changer de diagonale. }
      14... Bh7 { Le fou noir fait des allers-retours, c'est tout ce qu'il peut faire. }
      15. Be2 { Il vise le pion h5 au passage. }
      15... Bg6 { Retour obligé pour défendre ce pion. }
      16. Bf3 { Destination atteinte : la grande diagonale, droit sur c6 et b7. [%cal Gf3b7] }
      16... Ka8 { Le roi se place par malheur au bout de cette diagonale. }
      17. b5 { La rupture : les Blancs ouvrent la position au bon moment. }
      17... Qa3 { La dame noire cherche des contre-menaces. }
      18. a5 { Un pion offert pour ouvrir encore. La dame n'a pas le temps de le prendre : l'attaque passe d'abord. }
      18... cxb5 { La diagonale du fou s'ouvre complètement. }
      19. Rxb5 { Le pion b7 est attaqué deux fois. }
      19... a6 { Les Noirs tentent de chasser la tour. }
      20. Rxb7 { La tour prend quand même ! }
      20... Rxb7 { Les Noirs reprennent, et leur tour se retrouve clouée par le fou. [%cal Rf3a8] }
      21. Rb1 { On attaque ce qui est cloué. }
      21... Qe7 { La dame accourt pour défendre. }
      22. Rxb7 { Les Blancs échangent sur leur case préférée. }
      22... Qxb7 { Reprendre avec la dame est la seule façon de limiter les dégâts. }
      23. Bxb7+ { Le bon fou gagne la dame. }
      23... Kxb7 { Les Noirs ont une tour et un fou pour la dame, mais quel fou ! }
      24. Qd6 { La dame entre dans la position ouverte. }
      24... Rc6 { La tour s'interpose. }
      25. Qb4+ { Échec, et le pion c est protégé. }
      25... Kc8 { Le roi s'éloigne. }
      26. f4 { Les Noirs abandonnent. Le pion en f4 enferme pour de bon le fou, qui n'a servi à rien de toute la partie. [%csl Rg6] }`,
    ),
    chapter(
      "« Mauvais » ne veut pas dire inactif",
      "r1bqkb1r/pp3ppp/2n1pn2/2pp4/3P1B2/2PBP3/PP1N1PPP/R2QK1NR b KQkq - 0 1",
      `{ Position du système de Londres. Le fou blanc en f4 et le fou noir en c8 sont tous les deux « mauvais » : leurs pions du centre sont sur leur couleur. Pourtant, l'un travaille et l'autre dort. Lequel ferais-tu échanger ? [%csl Gf4,Rc8] }
      1... Bd6 { Les Noirs donnent leur bon fou contre le mauvais fou blanc. C'est juste : le fou en f4 est sorti de sa chaîne et surveille le camp noir. On juge un fou sur ce qu'il fait, pas sur son étiquette. }
      2. Bxd6 { Les Blancs acceptent. }
      2... Qxd6 { La dame noire se développe en reprenant. }
      3. f4 { Sans fou de cases sombres, les Blancs mettent leurs pions sur ces cases. Leur fou en d3 devient très bon. [%csl Gd3,Gf4,Ge3] }
      3... cxd4 { Les Noirs ouvrent une colonne avant d'être serrés. }
      4. cxd4 { Le centre blanc reste solide et garde la case e5. }
      4... Bd7 { Le mauvais fou noir sort d'une case. Il devra trouver mieux. }
      5. Ngf3 { Le cavalier rêve de la case e5. }
      5... O-O { Le roi noir est en sécurité. }
      6. O-O { Le roi blanc aussi. Et le fou noir, que va-t-il devenir ? }
      6... Nb4 { Les Noirs attaquent le bon fou. }
      7. Bb1 { Il recule en gardant sa diagonale vers h7. }
      7... Bb5 { Regarde : le mauvais fou est passé de l'autre côté de ses pions. Il attaque maintenant la tour. [%csl Gb5] }
      8. Re1 { La tour s'écarte. }
      8... Nd3 { Le cavalier vient réclamer l'échange du bon fou. }
      9. Bxd3 { La position est équilibrée. La leçon : un mauvais fou n'est pas une fatalité, il suffit de le faire sortir de la chaîne de pions. }`,
    ),
    chapter(
      "Le mauvais fou qui défend un bon pion",
      "2r1r3/1pqbppkp/3p2p1/3P4/B6P/5P2/1PPQ2PK/3RR3 w - - 0 1",
      `{ Les Noirs proposent l'échange des fous. Les Blancs ont plus d'espace grâce au pion d5. Faut-il prendre en d7 ? [%csl Gd5] }
      1. Bb3 { Non. Avec plus d'espace, on évite les échanges : l'adversaire serré se gêne tout seul. Derrière ses pions, le fou paraît mauvais, mais il tient d5 et c2. [%csl Gb3,Gd5,Gc2] } ( 1. Bxd7 { L'échange soulage les Noirs. } 1... Qxd7 { Ils ont plus de place et une pièce de moins à caser. } )
      1... Qc5 { Les Noirs cherchent des cibles et n'en trouvent pas. }
      2. h5 { Les Blancs ont un plan clair : attaquer le roi. }
      2... e5 { Les Noirs bougent enfin leur pion arriéré. }
      3. h6+ { Le pion s'enfonce avec échec. }
      3... Kf6 { Le roi noir part à l'aventure. }
      4. f4 { Les Blancs ouvrent le jeu contre lui. }
      4... e4 { Les Noirs gardent la position fermée. }
      5. c4 { Le pion d5 est soutenu une fois de plus, et le fou est juste derrière. }
      5... Ke7 { Le roi repasse vers le centre. }
      6. Ba2 { Le fou laisse passer le pion b sans lâcher la chaîne. }
      6... Kd8 { Les Noirs n'ont fait que se défendre. Les Blancs peuvent pousser le pion b quand ils veulent. Un fou « mauvais » qui garde un pion très fort fait un excellent travail. [%cal Gb2b4] }`,
    ),
    chapter(
      "Stein – Schweber : reculer pour renaître",
      "r3kn1r/p1q1npp1/4p3/1p1pP1Np/b1pP3P/2P3PB/2PB1P2/R2Q1RK1 w kq - 0 1",
      `{ Stein – Schweber, 1966. Le fou blanc en d2 est coincé derrière ses pions. Le fou noir en a4 a l'air actif, mais il n'a presque aucune case. Trouve une nouvelle vie au fou blanc. [%csl Rd2,Ra4] }
      1. Bc1 { Un pas en arrière pour changer de diagonale. N'aie jamais peur de reculer une pièce qui ne sert à rien. [%cal Gc1a3] }
      1... g6 { Les Noirs renforcent leurs cases claires et oublient les sombres. }
      2. Ba3 { Voilà le nouveau fou : il traverse tout le camp noir. Aucun fou adverse ne peut s'y opposer. [%cal Ga3f8] }
      2... Nh7 { Les Noirs proposent un échange pour respirer. }
      3. Nf3 { Les Blancs, qui ont plus d'espace, refusent. }
      3... Qd8 { La dame revient garder les cases sombres. }
      4. Qd2 { La dame blanche regarde la même couleur que son fou. }
      4... Kd7 { Le roi noir ne peut pas roquer : le fou garde f8. Il marche. }
      5. Rfb1 { La tour prépare un sacrifice contre l'aile du roi. }
      5... Nf5 { Le cavalier noir bouche les cases claires. }
      6. Bc5 { Le fou s'installe au cœur de la position. [%csl Gc5] }
      6... Kc6 { Le roi noir monte bloquer. C'est très risqué. }
      7. Qc1 { La dame va passer elle aussi par a3. }
      7... Rg8 { Les Noirs ne trouvent pas de plan utile. }
      8. Rxa4 { Une tour pour le mauvais fou noir ! Le but n'est pas le fou, c'est d'ouvrir la colonne b. }
      8... bxa4 { La colonne est ouverte devant le roi. }
      9. Qa3 { La dame attaque a4 et entre dans la danse. }
      9... Qa5 { Les Noirs défendent comme ils peuvent. }
      10. Bxf5 { Les Blancs éliminent le meilleur défenseur. }
      10... Rab8 { Les Noirs préfèrent disputer la colonne b plutôt que reprendre. }
      11. Rxb8 { Échange des tours. }
      11... Rxb8 { La tour noire reste active, mais il manque une pièce. }
      12. Bh3 { Le fou se retire, la pièce est gagnée. }
      12... Kd7 { Le roi noir rebrousse chemin. }
      13. Bb4 { Le fou de cases sombres coupe la dame de son roi. }
      13... Qb5 { La dame cherche un passage. }
      14. Kg2 { Un petit coup de sécurité avant de conclure. }
      14... a5 { Les Noirs chassent le fou. }
      15. Bd6 { Il revient sur sa grande diagonale, en plein camp adverse. }
      15... Rb6 { La tour attaque le fou. }
      16. Qc1 { La dame repart vers l'aile roi. Toutes les cases sombres sont à elle. }
      16... Qb2 { Les Noirs proposent l'échange. }
      17. Qf4 { Refusé : la dame vise f7. [%cal Gf4f7] }
      17... f5 { Le pion s'échappe, mais une nouvelle case s'ouvre. }
      18. Qh6 { La dame attaque le cavalier et le pion g6. }
      18... a3 { Les Noirs courent vers la promotion. }
      19. Qxh7+ { Une deuxième pièce, avec échec. }
      19... Kc6 { Le roi fuit. }
      20. Qc7+ { La dame le poursuit. }
      20... Kb5 { Il s'avance encore. }
      21. Bc5 { Le fou attaque la tour et ferme le retour. }
      21... Ka4 { Le roi veut soutenir son pion. }
      22. Bxb6 { La tour tombe. }
      22... a2 { Le pion est à une case de la dame. }
      23. Bxa5 { Les Blancs peuvent se le permettre : leur attaque est plus rapide. }
      23... Qxc2 { Un pion pris au passage. }
      24. Qb6 { Menace de mat contre le roi. }
      24... Qb1 { Les Noirs couvrent la colonne b. }
      25. Bb4 { Le fou bloque et prépare l'échec en a5. }
      25... a1=Q { Une deuxième dame, mais le roi est perdu. }
      26. Qa5+ { L'échec prévu. }
      26... Kb3 { Le roi noir s'enfonce. }
      27. Nd2+ { Le cavalier entre avec échec et attaque la dame. }
      27... Kc2 { Le roi n'a plus de bonne case. }
      28. Nxb1 { Les Noirs abandonnent. Le fou parti de d2 à c1 a décidé toute la partie. }`,
    ),
    chapter(
      "La course à l'activation",
      "8/1p2rkbp/1R4p1/5p2/2Ppp3/3P2P1/4PPBP/6K1 w - - 0 1",
      `{ Bejtovic – Smith, 2011. Les deux fous butent sur leurs pions. S'il ne restait qu'eux, ce serait sans doute nul. Mais il y a encore les tours : le premier qui réveille son fou aura l'initiative. [%csl Rg2,Rg7] }
      1. g4 { Les Blancs attaquent la chaîne qui enferme leur fou. }
      1... Be5 { Les Noirs activent aussi le leur, contre h2. }
      2. gxf5 { Échange pour ouvrir la diagonale c8-h3. }
      2... gxf5 { Le pion f5 est maintenant isolé de ses voisins utiles. }
      3. Bh3 { Le fou a trouvé une cible. Le pion f5 n'a pas de défenseur, alors que h2 est facile à garder. [%cal Gh3f5] }
      3... f4 { Le pion fuit, mais il laisse e4 sans soutien. }
      4. dxe4 { Les Blancs gagnent un pion. }
      4... f3 { Les Noirs ouvrent des lignes pour créer un pion passé. }
      5. exf3 { Les Blancs prennent. }
      5... d3 { Le pion passé court. }
      6. Kf1 { Le roi se met sur sa route. }
      6... Bxh2 { Les Noirs récupèrent un pion. }
      7. Rb5 { La tour se prépare à passer derrière le pion passé. }
      7... Rc7 { Les Noirs attaquent c4. }
      8. Rd5 { Derrière le pion passé, comme il se doit. }
      8... Rxc4 { Un pion chacun. }
      9. Rxd3 { Les Blancs ont un pion de plus et les pièces les plus actives. Ce n'est pas encore gagné, mais ce sont eux qui jouent pour le gain. Tout vient du premier coup. }`,
    ),
    chapter(
      "Navara : un pion pour une diagonale",
      "1nrq1rk1/1b2bppp/p2pp3/1p6/1P2PP2/P1BP1N2/4N1PP/R3QR1K b - - 0 1",
      `{ Vokac – Navara, 2005, trait aux Noirs. Leur fou en b7 se heurte au pion e4. Combien paierais-tu pour lui ouvrir la diagonale ? [%csl Rb7,Re4] }
      1... d5 { Les Noirs attaquent le pion qui bouche la vue. }
      2. e5 { Les Blancs passent à côté pour garder la position fermée. Mettre la dame en g3 était plus fort. }
      2... d4 { Un pion offert ! La diagonale est ouverte jusqu'au roi blanc. [%cal Gb7g2] }
      3. Nexd4 { Les Blancs prennent. }
      3... Nc6 { Le dernier cavalier se développe avec gain de temps. }
      4. Bb2 { Le fou se met à l'abri de l'échange. }
      4... Nxd4 { Les Noirs simplifient pour dégager leur fou. }
      5. Nxd4 { Le cavalier est au centre, mais regarde la suite. }
      5... Qd5 { La dame et le fou visent ensemble le mat en g2. [%cal Gd5g2] }
      6. Qd2 { Les Blancs défendent g2. }
      6... f5 { Les Noirs verrouillent le centre : le fou blanc en b2 est maintenant enfermé par e5. [%csl Rb2] }
      7. Rac1 { Les tours se disputent la colonne. }
      7... h6 { Une petite sortie pour le roi. }
      8. h3 { Les Blancs font de même. }
      8... Rfd8 { La tour met la pression sur le cavalier. }
      9. Qe2 { La dame sort de la ligne de la tour. }
      9... a5 { Les Noirs attaquent l'autre aile. }
      10. Rxc8 { Échange. }
      10... Rxc8 { Les Blancs ont toujours un pion de plus, et pourtant ce sont les Noirs qui sont mieux. Un fou libre contre un fou enfermé vaut bien un pion. [%csl Gb7,Rb2] }`,
    ),
    chapter(
      "Karpov – Keene : un poste en e6",
      "r2q1r1k/pppnn3/3p3b/3Pp3/4Pp2/2N4P/PPPQBBP1/3R1RK1 w - - 0 18",
      `{ Karpov – Keene, 1977. Les pions blancs d5 et e4 sont sur cases claires : le fou en e2 est « mauvais » selon la règle. Mais les Noirs n'ont plus de fou de cases claires. Où peut-il aller vivre ? [%csl Re2] }
      1. Bg4 { Le fou sort devant ses pions. Il attaque le cavalier et vise e6. [%cal Gg4e6] }
      1... Nf6 { Les Noirs attaquent le fou. }
      2. Be6 { Installé ! Le pion d5 le protège, et aucune pièce noire ne peut l'échanger facilement. Le mauvais fou est devenu un os dans la gorge. [%csl Ge6] }
      2... Ng6 { Les Noirs regroupent leurs cavaliers. }
      3. Qe2 { La dame prend les cases claires du fou : h5 et g4. }
      3... Bg5 { Le fou noir cherche un échange. }
      4. Nb1 { Le cavalier recule pour repartir vers une meilleure route. }
      4... Qe7 { Les Noirs relient leurs tours. }
      5. Rd3 { La tour va jouer sur la troisième rangée. }
      5... Bh4 { Les Noirs forcent un échange de fous. }
      6. Nd2 { Le cavalier rejoint f3. Les Blancs sont nettement mieux : leur fou en e6 coupe le camp noir en deux, et il y restera. }`,
    ),
    chapter(
      "Changer de diagonale pour l'échanger",
      "1r3rk1/3qbppp/p1npbn2/1p2p3/4P3/P1NBN3/1PP2PPP/R2QBR1K b - - 0 1",
      `{ Matsuura – Vescovi, 2009, trait aux Noirs. Le fou en e7 est derrière d6 et e5. Il ne fait rien. Trouve-lui une route. [%csl Re7] }
      1... Bd8 { Deux coups suffisent pour contourner les pions. [%cal Gd8b6] }
      2. Qe2 { Les Blancs relient leurs pièces. }
      2... Bb6 { Le fou respire et attaque le cavalier qui voulait s'installer en d5 ou f5. [%cal Gb6e3] }
      3. f4 { Les Blancs réagissent à l'aile roi. }
      3... Bxe3 { L'ancien mauvais fou s'échange contre une belle pièce. C'est sa meilleure fin possible. }
      4. Qxe3 { La dame reprend. }
      4... Ng4 { Gain de temps sur la dame. }
      5. Qg3 { Elle s'écarte. }
      5... exf4 { Les Blancs reprendront ce pion, et la case e5 sera libre pour un cavalier noir. L'égalité est atteinte : un fou passif en moins, aucun problème en plus. [%csl Ge5] }`,
    ),
    chapter(
      "Morphy : le fou qui interdit le roque",
      "r1b1k1nr/ppp2ppp/1b6/n2q4/3P4/3B1N2/P4PPP/RNBQ1RK1 w kq - 0 11",
      `{ Paul Morphy contre son père Alonzo, 1849. Paul est encore un enfant. Le roi noir est encore au centre : un fou peut l'y enfermer. }
      1. Ba3 { La diagonale qui mène à f8 : les Noirs ne peuvent plus roquer du petit côté. [%cal Ga3f8] }
      1... Be6 { Les Noirs préparent le grand roque. }
      2. Nc3 { Développement avec attaque de la dame. }
      2... Qd7 { Elle recule. }
      3. d5 { Un pion pour ouvrir les lignes contre le roi. }
      3... Bxd5 { Les Noirs prennent. }
      4. Nxd5 { Les Blancs échangent. }
      4... Qxd5 { La dame reprend et tombe dans le piège. Il fallait roquer. }
      5. Bb5+ { Le fou s'écarte avec échec : la dame blanche attaque maintenant la dame noire. [%cal Gd1d5] }
      5... Qxb5 { Les Noirs sauvent leur dame en prenant le fou. }
      6. Re1+ { La tour entre par la colonne ouverte. }
      6... Ne7 { Le cavalier s'interpose, et il est attaqué par le fou en a3. }
      7. Rb1 { Morphy ajoute une pièce avec gain de temps. L'ordinateur prenait tout de suite en e7, mais l'idée est jolie. }
      7... Qa6 { Une mauvaise case. En d7, la dame défendait encore. }
      8. Rxe7+ { Le fou protège la tour. }
      8... Kf8 { Le roi se retrouve sur la diagonale du fou. }
      9. Qd5 { Mat en f7 au prochain coup. [%cal Gd5f7] }
      9... Qc4 { La dame essaie de tout garder. }
      10. Rxf7+ { Échec double : la tour et le fou attaquent ensemble. }
      10... Kg8 { Seule fuite. }
      11. Rf8# { Double échec et mat : la dame par sa diagonale, la tour sur la dernière rangée. Le fou en a3 a tenu le roi du début à la fin. }`,
    ),
    chapter(
      "À retenir",
      "q4rk1/pbr1bppp/1pn1pn2/8/2PP4/P2B1N2/1B1NQPPP/2RR2K1 w - - 0 1",
      `{ Trois questions à poser à chaque fou. Est-il enfermé par ses propres pions ? Si oui, peut-il passer devant eux ou changer de diagonale ? Sinon, un pion sacrifié peut-il lui ouvrir la route ?

Dernier test. Tes deux fous visent le roi noir, mais celui de b2 est bouché. Que joues-tu ? }
      1. d5 { Le pion s'efface et les deux fous voient le roi. [%cal Gb2g7,Gd3h7] }
      1... exd5 { Les Noirs prennent. }
      2. cxd5 { Le pion continue de gêner le cavalier. }
      2... Nxd5 { Le défenseur du roi quitte f6. }
      3. Qe4 { Double attaque : le cavalier et le mat en h7. [%cal Ge4h7,Ge4d5] }
      3... Nf6 { Le cavalier revient défendre. }
      4. Bxf6 { Le fou libéré élimine ce défenseur. }
      4... Bxf6 { Si les Noirs reprennent, c'est fini. Sinon, ils restent avec une pièce de moins. }
      5. Qxh7# { Mat. Un seul pion donné, et les deux fous ont tout fait. }`,
    ),
  ],
};
