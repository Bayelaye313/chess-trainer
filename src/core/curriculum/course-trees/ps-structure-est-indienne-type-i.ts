import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la structure Est-indienne type I : centre bloqué, colonne c ouverte.
 * Sources : étude Lichess « Structures de pions » de Li-Pokamp (srjMsNnC) et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const EST_INDIENNE_TYPE_I: CourseTree = {
  chapters: [
    chapter(
      "Comment naît cette structure",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Le centre est bloqué par d5 et e5, mais une colonne reste ouverte. C'est toute la différence avec les autres Est-indiennes. }
      1. d4 { Le centre. }
      1... Nf6 { Contrôle. }
      2. c4 { L'espace. }
      2... g6 { Le fou ira en g7. }
      3. Nc3 { Développement. }
      3... Bg7 { En place. }
      4. e4 { Le grand centre. }
      4... d6 { Les Noirs l'attaqueront plus tard. }
      5. Nf3 { Développement. }
      5... O-O { Le roi est à l'abri. }
      6. Be2 { Développement. }
      6... e5 { L'attaque du centre. }
      7. O-O { Pareil. }
      7... c6 { Les Noirs regardent d5. }
      8. d5 { Les Blancs ferment. }
      8... cxd5 { L'échange important. }
      9. cxd5 { La colonne c est ouverte et ne se refermera plus. [%csl Yc1,Yc8] }
      9... Nbd7 { Tout tourne autour de cette colonne : c7 pour les tours blanches, c2 pour les tours noires. Les Noirs gardent aussi f5, comme dans toute Est-indienne. [%cal Gc1c7,Rc8c2,Rf7f5] }`,
    ),
    chapter(
      "Plan blanc : la colonne c et l'aile dame",
      "5rk1/pprq1pp1/3p2bp/P2Pp1nn/1P2P3/3QNPP1/3B2BP/R3R1K1 w - - 6 28",
      `{ Wojtaszek contre Swiercz, 2011. Les pions a5 et b4 ont pris l'aile dame. La tour noire est seule en c7. [%csl Ga5,Gb4] }
      28. Rac1 { Les Blancs contestent la colonne. [%cal Gc1c7] }
      28... Rxc1 { Échange. }
      29. Rxc1 { La colonne c est blanche. }
      29... Nh3+ { Les Noirs cherchent du jeu contre le roi. }
      30. Kf1 { Il s'écarte. }
      30... Ng5 { Le cavalier revient. }
      31. Qc2 { La dame soutient la tour. [%cal Gc2c8] }
      31... a6 { Les Noirs ferment b5, mais affaiblissent b6. }
      ( 31... f5 { Il fallait chercher du jeu à l'aile roi. } )
      32. Ke1 { Le roi quitte la zone dangereuse. }
      32... Qb5 { La dame noire entre, seule. }
      33. Qc4 { On propose l'échange. }
      33... Qa4 { Elle refuse et s'éloigne encore de son roi. }
      34. h4 { Le cavalier g5 est attaqué. [%cal Gh4g5] }
      34... Nxe4 { Les Noirs donnent une pièce pour deux pions. }
      35. fxe4 { Accepté. }
      35... Nxg3 { Deuxième pion. }
      36. Kf2 { Le roi attaque le cavalier. }
      36... Nh5 { Il recule. }
      37. b5 { Le pion ferme le retour de la dame noire. [%csl Ra4] }
      37... Qa3 { Elle cherche une sortie. }
      38. Bb4 { Attaquée. }
      38... Qb2+ { Un échec. }
      39. Rc2 { La tour se met entre les deux, avec un temps. }
      39... Qb1 { Encore plus loin. }
      40. Bxd6 { Le pion d6 tombe et la tour f8 est attaquée. Les Noirs abandonnent. [%cal Gd6f8,Gd6e5] }
      40... Ng3 { S'ils cherchent un dernier échec… }
      41. Rc1 { … la dame est chassée une fois de plus. Elle n'a jamais pu revenir. Contrôler la colonne c, c'est couper le plateau en deux. }`,
    ),
    chapter(
      "Plan blanc : le pion a5 et les tours sur la colonne a",
      "r5k1/pp1bqpbp/3p1np1/2rPp3/P3P3/2N3P1/1P1B1PBP/R2Q1RK1 w - - 0 16",
      `{ Kasparov contre Adams, 1995. La tour noire est venue en c5. Est-elle active, ou en danger ? [%csl Yc5] }
      16. a5 { L'aile dame est fixée. Le pion b7 devient une cible. [%csl Rb7] }
      16... Qd8 { Les Noirs visent a5. }
      17. Qb3 { La dame regarde b7. [%cal Gb3b7] }
      17... Ng4 { Contre-jeu. }
      18. h3 { Une question simple. }
      18... Bh6 { Ils échangent au lieu de reculer. }
      19. Bxh6 { D'accord. }
      19... Nxh6 { Le cavalier est au bord. }
      20. Qxb7 { Le pion tombe. }
      20... Rb8 { La dame est attaquée. }
      21. Qxa7 { Encore un pion. }
      21... Rxb2 { Les Noirs récupèrent. }
      22. Na4 { Fourchette sur les deux tours. [%cal Ga4b2,Ga4c5] }
      22... Rxa5 { Ils ripostent : la dame a7 est attaquée. }
      23. Nxb2 { On prend une tour. }
      23... Rxa7 { Ils prennent la dame. }
      24. Rxa7 { On prend l'autre tour. Deux tours contre une dame. }
      24... Bb5 { Le fou protège le plus important. }
      25. Rfa1 { Les tours doublent sur la colonne ouverte. [%cal Ga1a8] }
      25... Qb6 { Double attaque sur a7 et b2. }
      26. Nd1 { Le cavalier se sauve, les tours se protègent. }
      26... Kg7 { Le roi sort de la dernière rangée. }
      27. Ne3 { Le cavalier se rapproche. La position est à peu près égale. }
      27... Ng8 { Le cavalier noir revient. }
      28. Ra8 { La tour passe derrière. }
      28... Nf6 { L'erreur : le fou b5 est seul. }
      ( 28... Bd3 { Il fallait attaquer e4 avec le fou. } )
      29. Rb1 { La tour le cloue devant la dame. [%cal Gb1b6] }
      29... Qc5 { La dame le défend. }
      ( 29... Nd7 { Le cavalier le protégeait mieux. } )
      30. Ra5 { Deux tours sur le fou. Les Noirs abandonnent. [%cal Ga5b5,Gb1b5] }
      30... Qd4 { La dame s'échappe… }
      31. Raxb5 { … et le fou tombe. Dans cette structure, les tours blanches vivent sur les colonnes de l'aile dame. }`,
    ),
    chapter(
      "Plan noir : doubler les tours sur la colonne c",
      "r1r3k1/1p1b1pbp/1q1p1np1/3Pp3/1P2P3/2B2N2/1Q3PPP/1R2RBK1 w - - 3 21",
      `{ Cabrera contre Tal, 1977. Une tour noire est déjà en c8. Regarde la colonne changer de camp. [%cal Gc8c1] }
      21. Rbc1 { Les Blancs s'opposent. }
      21... Bb5 { Les Noirs échangent les fous de cases claires : c2 perdra un gardien. [%csl Gc2] }
      22. Nd2 { Trop passif. }
      ( 22. Bxb5 { Échanger tout de suite évitait le pire. } )
      22... Bh6 { L'autre fou cloue presque le cavalier devant la tour c1. [%cal Gh6c1] }
      23. Rc2 { La tour s'écarte. }
      23... Rc7 { Les Noirs vont doubler. [%cal Ga8c8] }
      24. Nb1 { Le cavalier recule encore. }
      ( 24. Nb3 { Il devait sortir vers a5. } )
      24... Bxf1 { Échange. }
      25. Kxf1 { Le roi reprend. }
      25... Qb5+ { La dame entre par les cases claires. }
      26. Kg1 { Il recule. }
      26... Qd3 { La case du fou disparu. [%csl Gd3] }
      27. f3 { Les Blancs défendent e4. }
      27... Rac8 { Les deux tours sur la colonne. [%cal Gc8c2] }
      28. Kf2 { Le roi se met au centre. }
      28... b5 { Un pion fixe b4 et la case c4. [%csl Gc4] }
      29. Ree2 { Tout le monde défend c2. }
      29... Nd7 { Le cavalier part vers c4. [%cal Gd7b6,Gb6c4] }
      30. Qa3 { Ils proposent l'échange. }
      30... Nb6 { Refusé. }
      31. Ba1 { Le fou se cache. }
      31... Qxc2 { La dame se donne contre deux tours. }
      32. Rxc2 { Prise. }
      32... Rxc2+ { La deuxième rangée est noire. }
      33. Kg3 { Le roi s'enfuit vers le bord. }
      33... Nc4 { Le cavalier arrive. }
      34. Qa6 { La dame blanche attaque b5. }
      34... Ne3 { Elle ne défend plus son roi. [%cal Ge3g2] }
      35. Qxd6 { Un dernier pion. }
      ( 35. Nd2 { Le cavalier fermait la deuxième rangée. } )
      35... Rxg2+ { La porte s'ouvre. }
      36. Kh3 { Le roi monte sur le bord. }
      36... Bf4 { Mat en h2 est menacé. Les Blancs abandonnent. [%cal Gg2h2] }
      37. Qxg6+ { Un échec pour la route. }
      37... hxg6 { Pris. }
      38. d6 { Il n'y a plus de défense. }
      38... Rxh2# { Mat. La colonne c, puis la deuxième rangée, puis le roi : c'est toujours le même chemin. }`,
    ),
    chapter(
      "Plan noir : f5 et les cases noires",
      "2rq1rk1/4n1bp/p2p2pn/1p1Ppp2/1P2P3/N7/P2NQPPP/R1B2RK1 w - - 0 16",
      `{ Suba contre Tal, 1974. Les Noirs ont la colonne c et la colonne f. Où sont les faiblesses blanches ? Sur les cases sombres. [%csl Rd4,Re3,Rf2] }
      16. f3 { Les Blancs soutiennent e4 et ouvrent une diagonale. }
      16... Qb6+ { La dame y va. [%cal Gb6g1] }
      17. Kh1 { Le roi se cache. }
      17... fxe4 { La colonne f s'ouvre. }
      18. fxe4 { Reprise. }
      18... Rxf1+ { Échange. }
      19. Nxf1 { Le cavalier reprend. }
      19... Qd4 { Une dame au centre que personne ne peut chasser. [%csl Gd4] }
      20. Rb1 { La tour protège b2. }
      20... Rf8 { Les Noirs changent de colonne. }
      21. Bxh6 { Les Blancs donnent leur fou de cases sombres. Leurs trous n'ont plus de gardien. }
      21... Bxh6 { Le fou noir devient très fort. [%csl Gh6] }
      22. Nc2 { La dame est attaquée. }
      22... Qf2 { Elle descend. [%csl Gf2] }
      23. Qd3 { Les Blancs évitent l'échange. }
      23... Rc8 { Retour sur la colonne c. [%cal Gc8c2] }
      24. Nfe3 { Ils la couvrent. }
      24... Bf4 { Le fou domine tout. }
      25. a3 { Un coup d'attente. }
      25... Kh8 { Un coup calme. }
      26. Rd1 { Ils attendent encore. }
      26... Ng8 { Le cavalier e7 cherche sa route : g8, puis f6. [%cal Gg8f6] }
      27. Ra1 { Une tour qui ne sait plus où aller. }
      ( 27. g3 { Il fallait attaquer le fou, coûte que coûte. } )
      27... Nf6 { Il attaque e4. [%cal Gf6e4] }
      28. a4 { Les Blancs veulent ouvrir. }
      28... Qh4 { Menace en h2. [%cal Gh4h2] }
      29. g3 { Le pion se jette. }
      29... Bxg3 { Pris. }
      30. Nf1 { Le fou est attaqué. }
      30... Bf4 { Il revient. }
      31. axb5 { Un pion. }
      31... Qf2 { La dame aussi revient. }
      32. Ne1 { Ils perdent la dernière chance. }
      ( 32. Nd4 { Offrir le cavalier fermait des lignes. } )
      32... Rc3 { La tour chasse la dame, gardienne de f1. [%cal Gc3d3] }
      33. Ra2 { Ils attaquent la dame noire. }
      33... Qxe1 { Une pièce tombe et les Blancs abandonnent. Si leur dame prend la tour, la dame noire mate en f1. }`,
    ),
    chapter(
      "À retenir",
      "3q1rk1/2n2pb1/b2p3p/p2Pp1p1/PrN1P3/2N2P2/Q4BPP/2R2RK1 w - - 5 26",
      `{ Demande-toi d'abord : à qui est la colonne c ? Les Blancs veulent c6, c7 et l'aile dame. Les Noirs veulent c2, les cases sombres et la poussée f5. Celui qui perd la colonne échange les tours.

      Dernier test, Tal contre Pietzsch, 1959. Le cavalier blanc est en c4, la tour noire en b4, la dame noire en d8. Quel pion prends-tu ? [%csl Ya5] }
      26. Nxa5 { Le pion, avec une idée : la case c6. [%cal Ga5c6] }
      26... Bxf1 { Les Noirs prennent la tour. }
      27. Nc6 { Fourchette sur la dame et la tour b4. [%cal Gc6d8,Gc6b4] }
      27... Bc4 { Le fou se sauve en attaquant la dame. }
      28. Qd2 { Elle recule sans lâcher la fourchette. }
      28... Qd7 { La dame noire doit partir. }
      29. Nxb4 { La tour tombe. }
      29... Ne8 { Les Noirs se regroupent. }
      30. Nd1 { Les Noirs abandonnent. Le pion a4 est passé et le fou c4 est attaqué par la tour c1. [%cal Gc1c4] [%csl Ga4] }`,
    ),
  ],
};
