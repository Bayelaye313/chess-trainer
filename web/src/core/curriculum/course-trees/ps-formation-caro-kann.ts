import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la formation Caro-Kann : le pion blanc d4 contre les pions noirs c6 et e6.
 * Sources : étude Lichess « Structures de pions » de Li-Pokamp (srjMsNnC) et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const FORMATION_CARO_KANN: CourseTree = {
  chapters: [
    chapter(
      "Comment naît cette structure",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Voici la structure de la Caro-Kann. Elle vient aussi de la Scandinave, de la Slave et du gambit dame refusé. Regarde surtout quels pions disparaissent. }
      1. e4 { Les Blancs prennent le centre. }
      1... c6 { Les Noirs préparent d5 avec un pion. }
      2. d4 { Le deuxième pion central. }
      2... d5 { Le défi. }
      3. Nc3 { Le pion e4 est protégé. }
      3... dxe4 { Les Noirs échangent leur pion d5. }
      4. Nxe4 { Les Blancs n'ont plus de pion e, les Noirs n'ont plus de pion d. La structure est née. [%csl Gd4,Rc6] }
      4... Nd7 { Ils soutiennent le cavalier qui va venir en f6. }
      5. Nf3 { Développement. }
      5... Ngf6 { Ils proposent l'échange. }
      6. Nxf6+ { Accepté. }
      6... Nxf6 { Reprise. }
      7. Bd3 { Le fou vise l'aile roi. }
      7... Bg4 { Le fou noir sort avant de fermer la porte avec e6. }
      8. c3 { Les Blancs soutiennent d4. }
      8... e6 { Le schéma final. Les Blancs ont plus d'espace. Leurs plans : un cavalier en e5, ou le pion en c5 pour tenir d6. Le plan noir : pousser c6-c5 pour attaquer d4. [%cal Gf3e5,Gc3c4,Rc6c5] [%csl Ge5,Yd6] }`,
    ),
    chapter(
      "Plan blanc : le cavalier en e5 et l'aile roi",
      "r1bqkb1r/pp2pppp/2p2n2/8/3P4/5N2/PPP2PPP/R1BQKB1R w KQkq - 0 7",
      `{ Karpov contre Hort, 1978. Les Blancs ont le pion d4, il soutient la case e5. Un cavalier s'y installe et l'aile roi avance derrière lui. [%csl Ge5] }
      7. Ne5 { La case clé. Aucun pion noir ne la contrôle pour l'instant. [%csl Ge5] }
      7... Bf5 { Le fou sort. }
      8. c3 { Le pion d4 est solide, on peut attaquer. }
      8... e6 { Les Noirs ferment. }
      9. g4 { Le pion attaque le fou. [%cal Gg4f5] }
      9... Bg6 { Il recule. }
      10. h4 { Menace de l'enfermer avec h5. [%cal Gh4h5] }
      10... h5 { Les Noirs l'empêchent. }
      11. g5 { Le cavalier est chassé à son tour. }
      11... Nd5 { Il va au centre. }
      12. Nxg6 { On échange le fou : les pions noirs vont se doubler. }
      12... fxg6 { Les pions e6 et g6 sont affaiblis. [%csl Re6,Rg6] }
      13. Qc2 { La dame attaque g6. }
      13... Kf7 { Le roi doit défendre un pion. Mauvais signe. }
      14. Rh3 { La tour passe par la troisième rangée. [%cal Gh3f3] }
      14... Ne7 { Le cavalier revient couvrir f5. }
      15. Bc4 { Le fou vise e6. }
      15... Nf5 { Les Noirs bouchent la colonne f. }
      16. Rf3 { La tour fixe le cavalier devant son roi. }
      16... Qd7 { Une défense trop lente. }
      ( 16... Ke7 { Le roi devait déjà quitter la colonne f. La position restait difficile. } )
      17. Rxf5+ { Le sacrifice. Le bouchon saute. }
      17... gxf5 { Accepté. }
      18. Qxf5+ { La dame entre avec échec. Le roi noir n'a plus un seul pion devant lui. }
      18... Ke7 { Le roi part au centre. }
      19. Qe4 { La dame garde l'œil sur e6. [%csl Re6] }
      19... Re8 { Les Noirs protègent. }
      20. Bf4 { Le dernier fou arrive. }
      20... Kd8 { Le roi continue sa fuite. }
      21. Qe5 { La dame prend la diagonale. }
      21... Rg8 { Les Noirs défendent g7. }
      22. O-O-O { La tour entre en jeu. }
      22... g6 { Ils essaient de sortir leur fou. }
      23. Re1 { Toutes les pièces visent e6. [%cal Ge1e6,Gc4e6] }
      23... Bg7 { Une erreur, mais la position était déjà perdue. }
      ( 23... b5 { Chasser le fou résistait un peu plus. } )
      24. Qb8+ { L'échec à longue portée. }
      24... Ke7 { Les Noirs gardent la tour, et ouvrent la porte. }
      ( 24... Qc8 { S'interposer évitait la suite immédiate. } )
      25. Rxe6+ { Le pion visé depuis le début tombe. Les Noirs abandonnent ici. Voici pourquoi. }
      25... Qxe6 { S'ils prennent avec la dame… }
      26. Qc7+ { … la dame blanche reste avec échec. }
      26... Kf8 { Le roi recule. }
      27. Bd6+ { Le fou suit. }
      27... Qe7 { La dame s'interpose. }
      28. Bxe7+ { Elle tombe, et l'attaque continue. Retiens l'ordre : le cavalier en e5 d'abord, les pions ensuite. }`,
    ),
    chapter(
      "Plan blanc : c5, puis un cavalier en d6",
      "r1bqr1k1/pp2bppp/2p1pn2/8/2PPNB2/6P1/PP3PBP/R2Q1RK1 w - - 3 13",
      `{ Ivanisevic contre Ascic, 2007. Les Noirs veulent pousser c6-c5. Les Blancs vont l'interdire pour toujours. [%csl Yc5,Yd6] }
      13. c5 { Le verrou. Les Noirs ne pourront plus jouer c5. En échange, la case d5 leur appartient. [%csl Gd6,Rd5] }
      13... Nd5 { Les Noirs prennent leur case. }
      14. Bd6 { Le fou entre sur la case que le pion c5 protège. [%cal Gc5d6] }
      14... b6 { Ils attaquent la chaîne. }
      15. Qa4 { La dame vise c6. }
      15... b5 { Le pion gagne un temps, mais n'attaque plus c5. Le verrou est définitif. }
      16. Qc2 { La dame repart. }
      16... a5 { Les Noirs avancent leur aile dame. }
      17. Rfe1 { On centralise. }
      17... Bf8 { Ils veulent échanger la pièce gênante. }
      18. Bxf8 { D'accord : une autre pièce prendra la place. }
      18... Rxf8 { Reprise. }
      19. Nd6 { Un cavalier en d6, protégé par un pion, au milieu du camp noir. Aucune pièce ne peut le chasser. [%csl Gd6] }
      19... Rb8 { La tour s'écarte. }
      20. Be4 { Le fou vise h7 et le cavalier d5. }
      20... h6 { Une petite faiblesse de plus. }
      21. Qd2 { La dame la regarde. }
      21... Bd7 { Le fou noir est enfermé derrière ses pions. [%csl Rd7] }
      22. Bxd5 { Les Blancs échangent la seule bonne pièce noire. }
      22... cxd5 { Compare : un cavalier géant contre un fou sans avenir. }
      23. Rac1 { Tout est prêt. }
      23... Qc7 { Les Noirs attendent. }
      24. g4 { L'attaque peut partir : l'aile dame et le centre sont fermés. }
      24... f6 { Ils ouvrent leur roi pour respirer. }
      25. f4 { Les pions avancent ensemble. }
      25... b4 { Trop loin du roi. }
      26. f5 { On ouvre les lignes. }
      26... exf5 { Échange. }
      27. gxf5 { La colonne g s'ouvre pour les Blancs. }
      27... Be8 { Le fou cherche une sortie. }
      28. Re3 { La tour monte. }
      28... Rd8 { Les Noirs regardent le cavalier. }
      29. Rce1 { Les tours doublent sur la colonne e. [%cal Ge1e8] }
      29... Bc6 { Une erreur. }
      ( 29... Bh5 { Le fou devait rester près de son roi. } )
      30. Qg2 { La dame prend la colonne g. }
      30... Rd7 { Ils défendent g7. }
      31. Qg6 { Dame et cavalier entourent le roi. }
      31... Qa7 { La dame quitte la défense. }
      32. Re8 { La tour entre sur la dernière rangée. Le cavalier d6 garde e8. }
      32... Rxd6 { Les Noirs suppriment enfin le cavalier. Trop tard. }
      33. R8e7 { Mat en g7 est menacé. [%cal Ge7g7] }
      33... Qxe7 { Il faut donner la dame. }
      34. Rxe7 { Et la menace revient. }
      34... Rf7 { Dernier essai. }
      35. Qxf7+ { Les Noirs abandonnent. }
      35... Kh8 { Le roi se cache. }
      36. Qxg7# { Mat. Le verrou en c5 a donné la case d6, et la case d6 a donné la partie. }`,
    ),
    chapter(
      "Plan blanc : c4 et la pression sur b7",
      "r2q1rk1/pp3ppp/n1p1pb2/8/2PP1B2/P2Q1N1P/1P3PP1/3RR1K1 b - - 0 15",
      `{ Bronstein contre Tipary, 1949. Les Blancs ont les pions c4 et d4. Les Noirs n'ont poussé ni c5 ni e5 : ils manquent d'air. Regarde comment on punit la passivité. }
      15... Nc7 { Le cavalier couvre d5, sans rien menacer. }
      16. Ne5 { Encore la case e5. [%csl Ge5] }
      16... Rc8 { Les Noirs attendent. }
      17. Qb3 { La dame attaque b7. [%cal Gb3b7] }
      17... Rb8 { La tour est liée à un pion. }
      18. Qe3 { La dame libère la troisième rangée pour la tour. }
      18... Rc8 { Les Noirs vont et viennent. C'est le signe d'un camp sans plan. }
      19. Rd3 { La tour monte. }
      19... Be7 { Ils soutiennent f8. }
      20. Rb3 { Elle attaque b7. [%cal Gb3b7] }
      20... Rb8 { La tour revient défendre. }
      21. Qg3 { Dame et fou regardent vers b8, derrière le cavalier e5. [%cal Gf4b8] }
      21... Bh4 { Le fou chasse la dame. }
      22. Qh2 { Elle garde la même diagonale. Un départ du cavalier e5 devient très dangereux. }
      22... Bg5 { Les Noirs veulent échanger, et tombent dans une fourchette. }
      ( 22... Ra8 { Quitter la diagonale perdait moins. } )
      23. Bxg5 { Échange. }
      23... Qxg5 { La dame reprend. }
      24. Nd7 { Fourchette sur les deux tours. [%cal Gd7b8,Gd7f8] }
      24... Qd8 { La dame attaque le cavalier. }
      25. Nxb8 { La tour tombe. }
      25... Qxb8 { Reprise. }
      26. Qd6 { La dame s'invite. Elle propose un échange qui attaque aussi le cavalier c7. }
      26... Rd8 { La tour attaque la dame, mais oublie la dame noire. }
      ( 26... h6 { Il fallait donner de l'air au roi, avec une qualité de moins. } )
      27. Rxb7 { Le pion visé depuis dix coups. Les Noirs abandonnent. }
      27... Qc8 { Si la dame prend en b7, la tour d8 tombe avec échec. Elle recule donc. }
      28. Rxc7 { Une pièce de plus. }
      28... Qb8 { Ils clouent la tour. }
      29. Qxc6 { Encore un pion. Les Blancs ont une tour de plus. Sans c5 ni e5, les Noirs ont étouffé. }`,
    ),
    chapter(
      "Plan noir : c5 contre le pion d4",
      "2rq1rk1/pb3ppp/1ppbpn2/8/2PP3Q/1P3N2/PB2BPPP/R4RK1 b - - 2 14",
      `{ Schlosser contre Van Wely, 2012. Trait aux Noirs. Leur fou est en b7, leur tour en c8 : tout est prêt pour la poussée libératrice. [%cal Rc6c5] }
      14... c5 { La voilà. Le fou b7 voit jusqu'à g2 et le pion d4 est attaqué. [%cal Rb7g2,Rc5d4] }
      15. Rad1 { Les Blancs soutiennent d4. }
      15... Ne4 { Le cavalier prend la case centrale et propose l'échange des dames. }
      16. Qxd8 { Accepté. Les Noirs n'ont plus rien à craindre. }
      16... Rfxd8 { La tour reprend et arrive au centre. }
      17. Nd2 { Les Blancs échangent encore. }
      17... Nxd2 { D'accord. }
      18. Rxd2 { Reprise. }
      18... Be5 { Le fou cloue d4 devant le fou b2. }
      19. Rfd1 { Tout le monde défend d4. [%csl Rd4] }
      19... Bf4 { Le fou chasse la tour. }
      20. Rc2 { Elle s'écarte. }
      20... Be4 { Encore un temps gagné. }
      21. Bd3 { Les Blancs s'interposent. }
      21... Bxd3 { Échange. }
      22. Rxd3 { Reprise. }
      22... Rd7 { Les Noirs vont doubler sur la colonne d. }
      23. g3 { Le fou est chassé. }
      23... Be5 { Il revient sur le pion d4. }
      24. d5 { Les Blancs poussent. Leur pion passé sera-t-il fort ou faible ? [%csl Yd5] }
      24... Bxb2 { On échange d'abord : moins il y a de pièces, plus le pion est faible. }
      25. Rxb2 { Reprise. }
      25... exd5 { On l'isole. }
      26. cxd5 { Le pion d5 est passé, mais seul. }
      26... Kf8 { Le roi noir vient le bloquer. }
      27. Rbd2 { Protégé. }
      27... Re8 { Une tour sur la colonne ouverte. }
      28. Kg2 { Le roi blanc suit. }
      28... Ke7 { Vers d6. }
      29. Re3+ { Cet échec aide surtout le roi noir. }
      ( 29. d6+ { Pousser le pion le gardait dangereux. } )
      29... Kd8 { Il recule d'un pas. }
      30. Kf3 { Les Blancs jouent avec leur roi. }
      30... Rde7 { On échange les défenseurs du pion. }
      31. h4 { Ils gagnent de l'espace. }
      31... Kd7 { Le roi reprend sa route. }
      32. Kf4 { Le roi blanc avance aussi. }
      32... Kd6 { Le blocage est en place, le pion ne bougera plus. [%csl Gd6,Rd5] }
      33. g4 { Contre-jeu. }
      33... b5 { La majorité noire se met en marche. [%cal Gb5b4] }
      34. g5 { Course. }
      34... Re5 { La tour attaque d5. }
      35. h5 { Encore. }
      35... g6 { Les Noirs fixent. }
      36. h6 { Le pion est loin de son camp. }
      36... Rf5+ { Un échec utile. }
      37. Kg4 { Le roi s'éloigne du centre. }
      37... Ree5 { Les deux tours visent d5. }
      38. Rxe5 { Échange. }
      38... Rxe5 { Le pion n'a plus qu'un défenseur, et le roi noir l'attaque aussi. }
      39. f4 { Ils attaquent la tour. }
      39... Rxd5 { Le pion tombe. Les Noirs ont un pion de plus, un roi actif et une majorité prête à courir. Ils ont gagné onze coups plus tard. Tout a commencé par c5. }`,
    ),
    chapter(
      "Plan noir : la case d5, si c5 arrive trop tôt",
      "3r1rk1/pp2bppp/q1pnpn2/4N1B1/2PP4/P1NR3P/1P2QPP1/3R2K1 w - - 5 19",
      `{ Chajes contre Capablanca, 1915. Tu as vu la force de c5. Voici le revers : si le cavalier noir s'installe en d5, le pion d4 devient une cible. }
      19. c5 { Le cavalier d6 est attaqué, mais aucune pièce blanche ne peut occuper d6. Les Blancs donnent d5 pour rien. [%csl Rd5] }
      19... Nf5 { Le cavalier attaque d4. [%cal Rf5d4] }
      20. Qf3 { La dame se met à l'abri du regard de a6. }
      20... Nd5 { La case idéale. }
      21. Nxd5 { Échange. }
      21... Rxd5 { Une tour sur la case forte. Le pion d4 a deux attaquants. [%cal Rd5d4,Rf5d4] }
      22. Bxe7 { Les Blancs simplifient. }
      22... Nxe7 { Reprise. }
      23. Qe4 { La dame défend. }
      23... Ng6 { Le cavalier veut échanger la belle pièce e5. }
      24. f4 { Les Blancs la gardent, mais leurs cases se vident. }
      24... Rfd8 { La pression monte sur d4. [%csl Rd4] }
      25. Kh2 { Le roi s'écarte. }
      25... Nxe5 { On supprime le défenseur. }
      26. fxe5 { Le pion d4 ne peut plus être soutenu par un pion. }
      26... b6 { Le coup de rupture. La chaîne est attaquée à sa pointe. [%cal Rb6c5] }
      27. cxb6 { Les Blancs lâchent leur verrou. Garder c5 perdait moins. }
      27... axb6 { Le chemin est ouvert pour c5. }
      28. Rg3 { Ils cherchent une attaque. }
      28... c5 { La poussée que le pion blanc devait empêcher. La dame a6 voit maintenant jusqu'à f1. [%cal Ra6f1] }
      29. Qh4 { La dame attaque la tour d8 et vise le roi. }
      29... g6 { Un simple pas suffit. }
      30. Rf1 { La tour se pose sur la diagonale de la dame noire. }
      ( 30. Qf6 { Il fallait tenir, avec une mauvaise position. } )
      30... Qxf1 { Les Blancs abandonnent. Si leur dame prend en d8, la tour d5 reprend. }`,
    ),
    chapter(
      "À retenir",
      "r3k2r/1q1b1p2/2p1p2p/2PnR3/1p1PB2p/pP3Q2/P2B1PP1/4R1K1 w kq - 4 29",
      `{ Côté blanc : un cavalier en e5, ou le verrou c5 pour occuper d6. Côté noir : la poussée c5, ou un cavalier en d5 quand les Blancs l'offrent. Dans tous les cas, la passivité perd.

      Dernier test, Spassky contre Perez, 1964. Le roi noir est resté au centre. Aux Blancs de jouer : quelle pièce noire tient tout ? [%csl Yd5,Re8] }
      29. Rxd5 { Le cavalier d5 fermait la colonne et la diagonale. On le supprime. [%cal Ge4c6] }
      29... exd5 { Les Noirs prennent avec le mauvais pion : la colonne e s'ouvre. }
      ( 29... O-O-O { Mettre le roi à l'abri rendait la pièce, mais évitait le pire. } )
      30. Bxd5+ { Échec à la découverte de la tour e1, et le fou attaque c6. [%cal Ge1e8,Gd5c6] }
      30... Be6 { Le fou s'interpose. }
      31. Bxc6+ { Le fou prend avec échec et attaque la dame. }
      31... Qxc6 { Elle doit prendre. }
      32. Qxc6+ { La dame est gagnée. Le pilier d5 enlevé, toute la structure est tombée. }`,
    ),
  ],
};
