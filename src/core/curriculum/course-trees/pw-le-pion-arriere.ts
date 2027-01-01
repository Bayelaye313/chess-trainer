import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur le pion arriéré : reconnaître sa faiblesse, l'attaquer, ou s'en débarrasser.
 * Sources : étude Lichess « Pawn Structure » de Yushan (a8arx17S) et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const PION_ARRIERE: CourseTree = {
  chapters: [
    chapter(
      "Deux pions côte à côte",
      "rnbq1rk1/ppp1ppbp/3p1np1/8/3PP3/2N2N2/PPP1BPPP/R1BQ1RK1 b - - 0 1",
      `{ Deux pions de front contrôlent quatre cases à la suite. C'est leur meilleure position. Que se passe-t-il quand l'un des deux avance ? Trait aux Noirs. [%csl Gd4,Ge4,Yc5,Yd5,Ye5,Yf5] }
      1... c6 { Les Noirs préparent d5. }
      2. h3 { Les Blancs gardent g4. }
      2... Nbd7 { Développement. }
      3. e5 { Le pion e avance. Le pion d4 reste derrière : la case d5 n'est plus contrôlée par un pion. [%csl Rd5,Ge5] }
      3... dxe5 { Échange. }
      4. dxe5 { L'espace reste blanc. }
      4... Nd5 { Le cavalier noir prend la case laissée libre. [%csl Gd5] }
      5. Nxd5 { Les Blancs l'échangent. }
      5... cxd5 { Un pion avancé gagne de l'espace et laisse des cases derrière lui. Le pion qui reste en arrière, sans voisin pour le soutenir, s'appelle un pion arriéré. C'est lui que tu vas étudier. }`,
    ),
    chapter(
      "Quand il devient malade",
      "6k1/5ppp/1pn1p3/3pP3/p1rP4/P4NP1/1P1R1PKP/8 b - - 0 1",
      `{ Le pion d4 ne peut pas avancer. Aucun pion ne peut le protéger. La tour d2 et le cavalier f3 sont condamnés à le garder. Trait aux Noirs. [%csl Rd4] [%cal Rc4d4,Rc6d4] }
      1... Na5 { Les Noirs ne se pressent pas. Le cavalier vise b3 et c4. [%cal Ga5b3] }
      2. h4 { Les Blancs n'ont que des coups de pions. }
      2... g6 { On ferme f5. }
      3. g4 { Encore un. }
      3... Kg7 { Le roi se rapproche. }
      4. Rd3 { La tour ne peut pas quitter d4. [%cal Gd3d4] }
      4... h6 { Tout est solide. }
      5. Nd2 { Le cavalier chasse la tour. }
      5... Rc2 { Elle entre sur la deuxième rangée. [%csl Gc2] }
      6. b3 { Les Blancs s'agitent. }
      6... axb3 { Échange. }
      7. Nxb3 { Le cavalier garde d4. }
      7... Nc4 { Le cavalier noir trouve sa case et attaque a3. [%cal Gc4a3] }
      8. h5 { Dernier essai. }
      8... g5 { Fermé. }
      9. Kg3 { Le roi blanc arrive tard. }
      9... Nxa3 { Un pion de plus. Remarque : ce n'est pas d4 qui est tombé. Le pion arriéré a cloué les défenseurs, et la perte est venue d'ailleurs. }`,
    ),
    chapter(
      "La case devant lui",
      "2rr2k1/pp2qp1p/2np2p1/4p3/4P3/2P1N2P/PP1RQPP1/3R2K1 w - - 0 1",
      `{ Le pion d6 est arriéré : ses voisins sont partis en c et en e. La case d5, devant lui, n'est plus contrôlée par un pion noir. [%csl Rd6,Gd5] }
      1. Nc4 { Troisième attaquant sur d6. [%cal Gc4d6,Gd2d6] }
      1... Rc7 { Les Noirs veulent défendre par d7. }
      2. Nxd6 { Trop tard, le pion tombe. }
      2... Rcd7 { Ils clouent le cavalier. }
      3. Nc4 { Il se retire et découvre les tours. }
      3... Rxd2 { Échange. }
      4. Rxd2 { Reprise. }
      4... Rxd2 { Encore. }
      5. Qxd2 { Un pion net de plus. Les tours sont parties : les Blancs n'ont plus rien à craindre. }
      5... h5 { Les Noirs donnent de l'air à leur roi. }
      6. a4 { Les pions de l'aile dame avancent. }
      6... Kg7 { Attente. }
      7. b4 { La majorité est en marche. Attaquants contre défenseurs : trois contre deux, il suffisait de compter. }`,
    ),
    chapter(
      "Le pousser à temps",
      "2r1r1k1/3bqppp/p4n2/2pP4/P1NpP3/5B1P/3Q1PP1/R3R1K1 w - - 0 1",
      `{ Regarde le pion e4 et le pion d5. Ici, c'est le pion e qui est en retrait. Mais rien ne l'arrête ! [%csl Ge4] [%cal Ge4e5] }
      1. e5 { Il rejoint son voisin. Plus de pion arriéré : un duo énorme, et le cavalier f6 n'a pas de bonne case. [%csl Gd5,Ge5] [%cal Ge5f6] }
      1... Rb8 { Les Noirs contre-attaquent. }
      2. d6 { La dame est chassée. [%cal Gd6e7] }
      2... Qe6 { Elle s'écarte. }
      3. exf6 { Le cavalier tombe. }
      3... Qxf6 { Ils ont un pion en échange, c'est peu. }
      4. Qa5 { La dame vise c5 et d8. }
      4... d3 { Les Noirs poussent leur pion. }
      5. Qc7 { Elle attaque le fou d7. [%cal Gc7d7] }
      5... Be6 { Il s'échappe. }
      6. d7 { Le pion est à un pas de la dame. [%csl Gd7] }
      6... Red8 { Il est arrêté, pour le moment. Un pion arriéré qui peut avancer n'est pas faible : il attend son heure. }`,
    ),
    chapter(
      "Un pion arriéré qui tient bien",
      "2r1r1k1/1pqnbppp/p2pbn2/P3p3/4P3/1NN1B3/1PPQBPPP/R2R2K1 w - - 0 1",
      `{ C'est la structure de la Najdorf. Le pion d6 est arriéré, mais le fou e7, le cavalier et les tours le tiennent sans gêne. Et les Noirs rêvent de d5. [%csl Yd6] [%cal Rd6d5] }
      1. Nc1 { Les Blancs réorganisent leur cavalier. La case d5 est leur priorité. [%csl Gd5] }
      ( 1. f3 { Un coup ordinaire. Voyons si les Noirs peuvent pousser. } 1... d5 { Trop tôt ! La case est gardée par trois Blancs. } 2. exd5 { Ils prennent. } 2... Bf5 { Le fou s'échappe. } 3. d6 { Le pion passé fait une fourchette sur la dame et le fou. } )
      1... Red8 { Les Noirs soutiennent d5. }
      2. h3 { La case g4 est fermée. }
      2... h6 { Un coup prudent. }
      3. Qe1 { La dame évite la colonne d. }
      3... Nc5 { Le cavalier vise e4. [%cal Rc5e4] }
      4. Nd5 { Le blocage. [%csl Gd5] }
      4... Nxd5 { Échange. }
      5. exd5 { Le pion blanc bouche la colonne d. Le pion d6 n'est plus attaquable de face. [%csl Yd6] }
      5... Bd7 { Les Noirs ont des pions e et f à avancer. La position est jouable pour les deux camps. Pour juger un pion arriéré, regarde s'il gêne vraiment ses défenseurs. }`,
    ),
    chapter(
      "Le clouage qui le perd",
      "3r2k1/6pp/2rp4/3Rp3/4P3/5P1P/6P1/3R2K1 w - - 0 1",
      `{ Le pion d6 protège e5. Mais derrière lui, il y a la tour d8. Que vois-tu ? [%cal Gd5d8] [%csl Rd6,Rd8] }
      1. Rxe5 { Le pion d6 est cloué : la tour prend sans risque. }
      1... dxe5 { S'il reprend, il ouvre la colonne. }
      2. Rxd8+ { La tour d8 tombe avec échec. }
      2... Kf7 { Le roi sort. }
      3. Rh8 { La tour reste active et attaque h7. [%cal Gh8h7] }
      3... h6 { Il avance. }
      4. h4 { Un pion de plus pour les Blancs. Le gain demandera du travail, mais le clouage a fait son effet. }`,
    ),
    chapter(
      "La même, bien défendue",
      "3r2k1/3r2pp/3p4/3Rp3/4P3/5P1P/6P1/3R2K1 w - - 0 1",
      `{ Une seule différence : la tour noire est en d7, soutenue par sa voisine. Est-ce que la prise en e5 marche encore ? [%csl Gd7] }
      1. Kf2 { Non. Les Blancs doivent se contenter d'amener leur roi. }
      ( 1. Rxe5 { Le même coup, cette fois perdant. } 1... dxe5 { Pris. } 2. Rxd7 { Les Blancs prennent une tour. } 2... Rxd7 { La voisine reprend. Il manque une tour aux Blancs. } )
      1... Kf7 { Le roi noir vient aider aussi. }
      2. Kg3 { Approche. }
      2... Ke6 { Il protège d6 et libère les tours. [%csl Ge6] }
      3. Rb1 { Les Blancs cherchent une autre cible. }
      3... Rc8 { Les Noirs prennent une colonne. }
      4. Rd2 { Attente. }
      4... Rc4 { La tour est active. La position est égale. Un pion arriéré défendu par le roi ne gêne plus personne. }`,
    ),
    chapter(
      "Attaquer avec un pion",
      "3r2k1/3r1p1p/3p2p1/2pR2P1/2P1P2P/5PK1/8/3R4 w - - 0 1",
      `{ Deux tours contre d6, deux tours pour le défendre. Il manque un attaquant. Un pion peut faire l'affaire. [%cal Gd1d6,Gd8d6] }
      1. e5 { Le pion d6 est attaqué une fois de plus, et il est cloué. [%cal Ge5d6] }
      1... Re8 { Les Noirs attaquent e5. }
      ( 1... dxe5 { S'il prend… } 2. Rxd7 { … la colonne s'ouvre. } 2... Rxd7 { Reprise. } 3. Rxd7 { Une tour entière est gagnée. } )
      2. Rxd6 { Le pion tombe. }
      2... Rde7 { Ils visent e5. }
      3. f4 { Il est protégé. }
      3... Ra7 { Ils cherchent du jeu. }
      4. R6d5 { La tour attaque c5. [%cal Gd5c5] }
      4... Ra2 { Contre-jeu sur la deuxième rangée. }
      5. Rxc5 { Un deuxième pion. }
      5... Rb8 { Ils attendent. }
      6. Kf3 { Le roi se tient près de ses pions passés. La position est gagnée. Quand les pièces sont à égalité, ajoute un pion à l'attaque. }`,
    ),
    chapter(
      "Tout le monde participe",
      "1b1rn1k1/3r4/1pqp1p2/pNpR2p1/P1P1P3/1P1R1PB1/3Q2P1/6K1 w - - 0 1",
      `{ Même idée avec plus de pièces. Les Blancs ont tout aligné : tours, dame, fou, cavalier. [%cal Gd3d6,Gg3d6,Gb5d6] }
      1. e5 { Le coup de pion. [%cal Ge5d6,Ge5f6] }
      1... Rg7 { Les Noirs défendent g5. }
      ( 1... fxe5 { S'il prend avec le pion f… } 2. Bxe5 { … le fou arrive, et d6 est cloué. } )
      2. exf6 { On ouvre l'aile roi. }
      2... Nxf6 { Le cavalier reprend. }
      3. Rxg5 { La tour frappe là où on ne l'attend pas. }
      3... Rxg5 { Pris. }
      4. Qxg5+ { La dame reprend avec échec. }
      4... Kf7 { Le roi sort. }
      5. Be5 { Le pion d6 est cloué devant la tour. Le cavalier f6 est attaqué deux fois. [%cal Gg5f6,Ge5f6] }
      5... d5 { Le pion arriéré avance enfin, dans la panique. }
      6. cxd5 { Pris. }
      6... Nxd5 { Le cavalier reprend, mais il ouvre la diagonale de la dame g5 vers d8. [%cal Gg5d8] }
      7. Qxd8 { La tour d8 tombe. }
      7... Bxe5 { Ils prennent le fou. }
      8. Qxd5+ { Le cavalier aussi. }
      8... Qxd5 { Échange. }
      9. Rxd5 { Une tour et un pion de plus. Tous les défenseurs étaient occupés par d6. }`,
    ),
    chapter(
      "Échanger le bon défenseur",
      "6k1/pp1rbppp/3p4/3Np3/2P1P3/1P3P1P/P5P1/3R3K w - - 0 1",
      `{ Le cavalier d5 est magnifique. Faut-il le garder ? Regarde qui défend d6. [%csl Gd5,Ye7] [%cal Ge7d6] }
      1. Nxe7+ { On échange la belle pièce contre le gardien du pion. }
      1... Rxe7 { Reprise. }
      2. Rxd6 { Il ne restait personne. [%csl Gd6] }
      2... f6 { Les Noirs protègent e5. }
      3. Kg1 { Le roi quitte le coin. }
      3... Rc7 { Ils visent c4. }
      4. Kf1 { Il s'approche. }
      4... Kf7 { Les deux rois s'activent. }
      5. Ke2 { Le roi arrive. }
      5... Ke7 { La tour est chassée. }
      6. Rd5 { Elle garde la colonne et attaque e5. [%cal Gd5e5] }
      6... b6 { Fermé. }
      7. g4 { Les Blancs ont un pion de plus et la meilleure tour. Une case forte sert aussi à récolter : ne t'attache pas à la pièce. }`,
    ),
    chapter(
      "La faute typique : sauter trop tôt en d5",
      "r4rk1/pp3ppp/3pb3/4p3/2P1P3/1PN2P1P/P5P1/R4RK1 w - - 0 1",
      `{ Le cavalier c3 meurt d'envie d'aller en d5. Le fou e6 regarde cette case. Vérifie d'abord ce qui restera après l'échange. [%csl Yd5,Rd6] }
      1. Rfd1 { Le bon coup : la pression d'abord. [%cal Gd1d6] }
      ( 1. Nd5 { L'impatience. } 1... Bxd5 { Les Noirs échangent. } 2. cxd5 { Un pion blanc bouche la case et la colonne. Le pion d6 est sauvé, la position est égale. } )
      1... Rfd8 { Les Noirs défendent. }
      2. Nb5 { Un attaquant de plus. [%cal Gb5d6] }
      2... a6 { Le cavalier est chassé… }
      3. Nxd6 { … sur le pion. }
      3... Rd7 { Ils le clouent. }
      4. Nf5 { Il part en découvrant la tour. [%cal Gd1d7] }
      4... Bxf5 { Échange. }
      5. exf5 { Reprise. }
      5... Rad8 { Les Noirs doublent. }
      6. Rxd7 { Échange. }
      6... Rxd7 { Reprise. }
      7. Re1 { On attaque e5. [%cal Ge1e5] }
      7... f6 { Protégé. }
      8. Kf2 { Un pion de plus. Occupe la case d5 seulement si tu peux y reprendre avec une pièce. }`,
    ),
    chapter(
      "Partie modèle : la case d5",
      "1rbq1rk1/4npb1/3p2p1/pp1Np3/4P3/P1P3P1/1PN2P2/R2QKB1R w KQ - 0 18",
      `{ Shirov contre Illescas, 1994. Une Sicilienne avec le pion d6 arriéré. Suis la case d5 : trois pièces blanches vont s'y succéder. [%csl Gd5,Rd6] }
      18. Nce3 { Un cavalier pour remplacer l'autre. }
      18... Nxd5 { Échange. }
      19. Nxd5 { Le deuxième cavalier. [%csl Gd5] }
      19... Be6 { Le fou vient l'échanger. }
      20. Bh3 { On échange le dernier fou qui garde d5. [%cal Gh3e6] }
      20... Bxd5 { Les Noirs prennent le cavalier. }
      21. Qxd5 { La dame à son tour. Aucun pion n'a bouché la case. [%csl Gd5] }
      21... Qc7 { Défense de d6. }
      22. O-O { Le roi est à l'abri. }
      22... Rfd8 { Encore un défenseur. }
      23. Rfd1 { Les tours arrivent. [%cal Gd1d6] }
      23... Bh6 { Le fou cherche de l'air. }
      24. Bf1 { Celui des Blancs vise b5. [%cal Gf1b5] }
      24... Qb7 { Ils proposent l'échange des dames. }
      25. Qxb7 { D'accord : sans dames, les faiblesses restent. }
      25... Rxb7 { Reprise. }
      26. Rd5 { Une tour, maintenant. [%csl Gd5] [%cal Gd5b5] }
      26... b4 { Les Noirs lâchent leur structure. }
      27. cxb4 { Échange. }
      27... axb4 { Reprise. }
      28. a4 { Un pion passé éloigné. [%csl Ga4] }
      28... Kf8 { Le roi s'approche. }
      29. a5 { Il court. }
      29... Bg5 { Ils cherchent un blocage. }
      30. a6 { Encore. }
      30... Rb6 { Ils l'attaquent. }
      ( 30... Ra7 { Se mettre devant le pion tenait plus longtemps. } )
      31. Rb5 { On échange la tour qui l'arrête. Les Noirs abandonnent. [%cal Gb5b6] }
      31... Rc6 { S'ils évitent l'échange… }
      32. a7 { … le pion est imparable. }
      32... Rcc8 { Ils gardent a8. }
      33. Rxb4 { Et un pion de plus. Le pion d6 est toujours là, il n'a jamais été pris. Il a seulement immobilisé tout le camp noir. }`,
    ),
    chapter(
      "Partie modèle : l'activité avant tout",
      "r4rk1/2qnbppp/pP1p1n2/4pP2/2b1P3/1NN1B3/1PP1B1PP/R2Q1RK1 b - - 0 14",
      `{ Unzicker contre Fischer, 1962. Même pion arriéré en d6. Cette fois, les Noirs ont des colonnes. Trait aux Noirs. [%csl Yd6] [%cal Ga8a1,Gf8c8] }
      14... Nxb6 { Les Noirs ouvrent les lignes. }
      15. Bxb6 { Les Blancs donnent leur bon fou. }
      15... Qxb6+ { Échec. }
      16. Kh1 { Le roi se cache. }
      16... Bb5 { On échange les fous de cases claires. }
      17. Bxb5 { Accepté. }
      17... axb5 { La colonne a s'ouvre. [%cal Ga8a1] }
      18. Nd5 { Le cavalier prend la case. }
      18... Nxd5 { On l'échange tout de suite. }
      19. Qxd5 { La dame est belle en d5, mais elle ne menace rien. }
      19... Ra4 { La tour attaque e4 et b4. [%cal Ga4e4] }
      20. c3 { Les Blancs ferment. }
      20... Qa6 { La colonne a devient noire. }
      21. h3 { Une case pour le roi. }
      21... Rc8 { L'autre tour prend la colonne c. [%cal Gc8c3] }
      22. Rfe1 { Ils défendent e4. }
      22... h6 { Un coup tranquille : rien ne presse. }
      23. Kh2 { Attente. }
      23... Bg5 { Le fou, gardien de d6, devient actif. [%csl Gg5] }
      24. g3 { Une nouvelle faiblesse. }
      ( 24. Kh1 { Le roi devait rester loin de la diagonale. } )
      24... Qa7 { Une autre diagonale. [%cal Ga7g1] }
      25. Kg2 { Il revient. }
      25... Ra2 { La tour entre. [%cal Ga2b2] }
      26. Kf1 { Il fuit du mauvais côté. }
      ( 26. Rxa2 { Échanger les tours résistait bien mieux. } )
      26... Rxc3 { Un coup superbe et les Blancs abandonnent. Si le pion b2 prend, la tour a2 voit f2 et la dame mate là. [%csl Gc3] }
      27. Nd4 { Un cavalier pour fermer la diagonale. }
      27... Rxa1 { On prend. }
      28. bxc3 { Ils prennent. }
      28... Rxe1+ { Encore. }
      29. Kxe1 { Reprise. }
      29... exd4 { Une pièce de plus. Le pion d6 était « faible », mais aucune pièce blanche n'a eu le temps de l'attaquer. }`,
    ),
    chapter(
      "À retenir",
      "r3r1k1/p4pbp/3p2p1/4p3/1P2P3/5N2/PR3PPP/R5K1 b - - 0 1",
      `{ Un pion arriéré est faible si la case devant lui est à l'adversaire et si ses défenseurs sont passifs. Pour l'attaquer : aligne les pièces, échange ses gardiens, ajoute un pion. Pour le défendre : reste actif et cherche le moment de l'avancer.

      Dernier test. Trait aux Noirs. Le pion d6 est arriéré, et la case d5 n'est gardée que par e4. Que joues-tu ? [%csl Yd6] [%cal Yd6d5] }
      1... d5 { Tout de suite ! Le pion arriéré disparaît. [%csl Gd5] }
      ( 1... Rad8 { Défendre passivement laisse aux Blancs le temps de doubler sur la colonne d. } )
      2. Nd2 { Les Blancs soutiennent e4. }
      ( 2. exd5 { S'ils prennent… } 2... e4 { … le pion e attaque le cavalier et ouvre la diagonale du fou g7 vers la tour b2. } 3. Nd2 { Le cavalier se sauve. } 3... Bxb2 { Et la tour tombe. } )
      2... dxe4 { Échange. }
      3. Rc1 { Ils prennent la colonne c. }
      3... f5 { Le pion est protégé. [%csl Ge4,Gf5] }
      4. b5 { Les Blancs avancent de leur côté. }
      4... Rac8 { On conteste la colonne. Les Noirs ont un pion de plus et n'ont plus aucune faiblesse. Le meilleur remède au pion arriéré, c'est de le faire avancer. }`,
    ),
  ],
};
