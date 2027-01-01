import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la formation Bénoni asymétrique : la majorité centrale blanche contre la majorité noire de l'aile dame.
 * Sources : étude Lichess « Structures de pions » de Li-Pokamp (srjMsNnC) et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const BENONI_ASYMETRIQUE: CourseTree = {
  chapters: [
    chapter(
      "Comment naît cette structure",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ La Bénoni moderne crée un déséquilibre dès le début. Compte les pions de chaque côté à la fin. }
      1. d4 { Le centre. }
      1... Nf6 { Contrôle de e4. }
      2. c4 { L'espace. }
      2... c5 { L'attaque du centre. }
      3. d5 { Les Blancs avancent. }
      3... e6 { Deuxième coup contre d5. }
      4. Nc3 { Soutien. }
      4... exd5 { Échange. }
      5. cxd5 { Reprise avec le pion c : voilà le déséquilibre. }
      5... d6 { Les Noirs bloquent le pion. }
      6. e4 { Les Blancs ont une majorité au centre : e et f contre f. [%csl Ge4,Gd5] }
      6... g6 { Le fou ira sur la grande diagonale. }
      7. Nf3 { Développement. }
      7... Bg7 { Il regarde jusqu'à b2. }
      8. Be2 { Développement. }
      8... O-O { Le roi est à l'abri. }
      9. O-O { Pareil. }
      9... Re8 { La tour vise e4. }
      10. Nd2 { Le cavalier part vers c4, d'où il attaquera d6. Plan blanc : la poussée e5. Plan noir : la poussée b5. Celui qui réussit la sienne en premier gagne souvent. [%cal Gd2c4,Ge4e5,Rb7b5] [%csl Rd6] }`,
    ),
    chapter(
      "Plan blanc : f4, puis e5",
      "r1bqrbk1/1p3p1p/p2p1np1/2pP4/P1N1P3/2N5/1PQ1BPPP/R4RK1 w - - 2 16",
      `{ Akopian contre Pantsulaia, 2013. Le cavalier est déjà en c4 : il attaque d6. Il manque un pion pour pousser e5. [%cal Ge4e5] }
      16. f4 { Le voilà. Deux pions regardent e5. }
      16... Nd7 { Les Noirs surveillent la case. }
      17. Rae1 { La tour se place derrière le pion e. [%cal Ge1e5] }
      17... Rb8 { Ils préparent b5. }
      18. a5 { On le freine : b5 permettra une prise en passant. }
      18... Qc7 { Un coup trop lent. }
      ( 18... b5 { Il fallait jouer tout de suite la poussée. } )
      19. e5 { La rupture. Les lignes s'ouvrent quand les pièces blanches sont prêtes. [%csl Ge5] }
      19... b5 { Les Noirs répondent enfin, trop tard. }
      20. axb6 { Prise en passant. }
      20... Nxb6 { Le cavalier reprend, et quitte e5. }
      21. Ne4 { L'autre cavalier arrive au centre. Il vise d6 et f6. [%cal Ge4d6,Ge4f6] }
      21... Bf5 { Le fou le cloue devant la dame. }
      22. Nf6+ { Le cavalier part avec échec, le clouage ne sert à rien. }
      22... Kg7 { Le roi avance. }
      23. Qc3 { La dame se met derrière le pion e5, face au roi. [%cal Gc3g7] }
      23... dxe5 { Les Noirs ouvrent la diagonale. }
      24. fxe5 { La colonne f s'ouvre aussi. Les Noirs abandonnent. [%cal Gf1f7] }
      24... Kh8 { Le roi se cache. }
      25. d6 { Le pion passé avance et attaque la dame. [%csl Gd6] }
      25... Qd8 { Elle recule. }
      26. Nxe8 { Et la tour tombe. La poussée e5 a donné une case, une diagonale, une colonne et un pion passé. }`,
    ),
    chapter(
      "Plan blanc : un cavalier en f5",
      "r1bqr1k1/p4pbp/1p1p2p1/2pPn2n/P3P3/R1N5/1PQNBPPP/2B2RK1 w - - 2 14",
      `{ Petrosian contre Rashkovsky, 1976. Le cavalier noir est venu en h5. Les Blancs ont un beau fou en e2. Le garder ? [%csl Yh5] }
      14. Bxh5 { Petrosian le donne pour abîmer les pions du roi. }
      14... gxh5 { La case f5 n'est plus gardée par un pion. [%csl Gf5,Rh5] }
      15. Nd1 { Le cavalier part vers e3, puis f5. [%cal Gd1e3,Ge3f5] }
      15... Ba6 { Les Noirs attaquent la tour f1. }
      16. Rh3 { La tour a3 file à l'aile roi, et laisse l'autre en prise. }
      16... Bxf1 { Pris. }
      17. Nxf1 { Les Blancs ont une qualité de moins. Leurs cavaliers ont des cases. }
      17... b5 { Les Noirs lancent leur majorité. }
      18. Nde3 { Vers f5. }
      18... bxa4 { Ils prennent un pion. }
      19. Nf5 { La case rêvée. [%csl Gf5] }
      19... Ng6 { Ils protègent leur roi. }
      20. Rxh5 { Le pion affaibli tombe. }
      20... Be5 { Le fou bouche le centre. }
      21. g3 { On contrôle f4 et h4. }
      21... Rb8 { Une tour sur la colonne ouverte. }
      22. N1e3 { Le deuxième cavalier arrive. [%cal Ge3g4] }
      22... a3 { Un pion pour ouvrir. }
      23. bxa3 { Accepté. }
      23... Qb6 { La dame noire part à l'aile dame. Le roi reste seul. }
      24. Qd2 { La dame blanche regarde h6 et g5. [%cal Gd2h6] }
      24... Qb3 { Trop loin. }
      25. Ng4 { Attaque du fou e5 et de la case h6. }
      25... Rb7 { Ils défendent la septième rangée. }
      26. Kg2 { Un coup calme : le roi sort de la première rangée. }
      26... Qc4 { La dame attaque e4. }
      ( 26... Qa4 { Elle tenait un peu mieux la position. } )
      27. Nxe5 { Le défenseur des cases noires disparaît. }
      27... Qxe4+ { Les Noirs prennent avec échec. }
      28. f3 { La dame est attaquée. }
      28... Qxe5 { Elle prend le cavalier. Regarde la tour h5 derrière le cavalier f5. [%cal Gh5e5] }
      29. Nh6+ { Échec, et la tour attaque la dame. [%cal Gh6g8,Gh5e5] }
      29... Kf8 { Le roi doit bouger. }
      30. Rxe5 { La dame est gagnée. }
      30... Rxe5 { Les Noirs ont deux tours. }
      31. Ng4 { Le cavalier en attaque une. }
      31... Ree7 { Les Noirs abandonnent. Une case, f5, valait plus qu'une tour. }`,
    ),
    chapter(
      "Plan noir : h5-h4, puis b5",
      "r2qr1k1/1b1n1pbp/pp1p1np1/2pP4/P3P3/2N1BPN1/1P1QB1PP/R3K2R b KQ - 0 14",
      `{ Vranesic contre Stein, 1964. Le cavalier blanc est en g3 : c'est une invitation. Trait aux Noirs. [%csl Yg3] }
      14... h5 { Le pion va le chasser. [%cal Gh5h4] }
      15. Bg5 { Les Blancs clouent. }
      15... h4 { Il doit partir. }
      16. Nf1 { Le cavalier recule. }
      16... Nf8 { Les Noirs se regroupent. }
      17. Qc2 { Un coup lent. }
      ( 17. Bh6 { Échanger le fou g7 était plus gênant pour les Noirs. } )
      17... h3 { Le pion abîme l'aile roi blanche. [%csl Rg2,Rh2] }
      18. g4 { Les Blancs ferment. }
      18... N8h7 { Le fou est attaqué. }
      19. Be3 { Il recule. }
      19... Rb8 { Changement d'aile : b5 se prépare. [%cal Gb6b5] }
      20. Rd1 { La tour quitte la colonne a, au mauvais moment. }
      ( 20. Qd2 { La dame visait h6 et h3. } )
      20... Bc8 { Le fou vise g4 et soutient b5 plus tard. }
      21. Ng3 { Retour. }
      21... Nd7 { Le cavalier vise e5. }
      22. O-O { Enfin le roque. }
      22... Ne5 { La grande case noire. [%csl Ge5] }
      23. Rb1 { Les Blancs regardent b5. }
      23... b5 { La poussée arrive. [%csl Gb5] }
      24. axb5 { Échange. }
      24... axb5 { Reprise. }
      25. Nxb5 { Ils gagnent un pion. }
      25... Ba6 { Et les Noirs gagnent des lignes : colonne b et diagonale a6-f1. [%cal Ga6e2,Gb8b2] }
      26. Na3 { Le cavalier recule. }
      26... Bxe2 { Échange. }
      27. Qxe2 { Reprise. }
      27... Rb3 { La tour s'installe. Le pion est bien compensé. [%cal Gb3f3] }
      28. Bd2 { Le fou quitte e3, et f3 devient faible. }
      ( 28. f4 { Il fallait chasser le cavalier e5. } )
      28... Ng5 { Deux cavaliers et une tour visent f3. [%cal Gg5f3,Ge5f3,Gb3f3] }
      29. Bxg5 { Ils échangent un attaquant. }
      29... Qxg5 { La dame arrive avec lui. }
      30. Nc4 { Ils veulent échanger l'autre. }
      30... Nxc4 { D'accord. }
      31. Qxc4 { Reprise. }
      31... Reb8 { Les deux tours sur la colonne b. [%cal Gb8b2] }
      32. Qc1 { Ils proposent l'échange des dames. }
      32... Qxc1 { Accepté : l'attaque continue sans elles. }
      33. Rbxc1 { Reprise. }
      33... Rxb2 { La deuxième rangée est noire. }
      34. Rfd1 { Les Blancs attendent. }
      34... Rg2+ { Le pion h3 soutient la tour. Les Blancs abandonnent. [%cal Gh3g2] }
      35. Kh1 { Le roi va au coin. }
      35... Rbb2 { Deux tours sur la deuxième rangée et un fou libre d'aller en d4. Le petit pion du début, arrivé en h3, tient encore toute l'attaque. }`,
    ),
    chapter(
      "Plan noir : b4, puis f5",
      "r3r3/2nq1pbk/pp1p2pp/2pP4/P3P3/2N2PB1/1P1Q2PP/4RRK1 b - - 3 23",
      `{ Eljanov contre Radjabov, 2008. Trait aux Noirs. Leur majorité est prête. Suis ensuite le pion d5, privé de son soutien. [%csl Rd5] }
      23... b5 { La majorité avance. [%cal Gb5b4] }
      24. f4 { Les Blancs lancent la leur, mais ouvrent la diagonale vers leur roi. }
      ( 24. a5 { Fixer l'aile dame gardait l'équilibre. } )
      24... b4 { Le cavalier c3, gardien de d5 et e4, est chassé. }
      25. Nd1 { Il recule. }
      25... f5 { Le deuxième coup de pioche : e4 est attaqué. [%cal Gf5e4] }
      26. exf5 { Échange. }
      26... Qxf5 { Le pion d5 est maintenant isolé. [%csl Rd5] }
      27. Ne3 { Les Blancs attaquent la dame. }
      27... Rxe3 { On donne la qualité pour les cases noires. }
      28. Rxe3 { Reprise. }
      28... Bd4 { Le clouage. La tour ne peut plus bouger sans danger. [%cal Gd4g1] }
      29. Bf2 { Les Blancs la défendent. }
      29... Bxe3 { On récupère. }
      30. Bxe3 { Reprise. }
      30... Nxd5 { Le pion d5 tombe. [%csl Gd5] }
      31. Rd1 { Ils attaquent le cavalier. }
      31... Re8 { Et le fou e3 est attaqué à son tour. }
      32. Bf2 { Il recule. }
      32... Nxf4 { Un deuxième pion. }
      33. Qxd6 { Les Blancs reprennent un pion et oublient leur roi. }
      ( 33. Be3 { Attaquer le cavalier résistait mieux. } )
      33... Qe4 { Mat en g2 est menacé. Les Blancs abandonnent. [%cal Ge4g2] }
      34. Qxf4 { Pour éviter le mat, les Blancs donnent leur dame. }
      34... Qxf4 { Fini. Un pion chassé par b4, un autre cassé par f5 : le centre blanc a disparu. }`,
    ),
    chapter(
      "À retenir",
      "r2qr1k1/1p4b1/p2p3p/2pPnpp1/P3P3/R7/1P2QPPP/1BB1R1K1 w - - 0 22",
      `{ Les Blancs veulent e5, un cavalier en c4 puis f5 si la case se libère, et ils freinent b5 avec le pion a. Les Noirs veulent b5, un cavalier en e5, et f5 quand le pion d5 est mal soutenu.

      Dernier test, Smyslov contre Tatai, 1972. Les Noirs ont avancé leurs pions f et g. Leur roi est découvert. Comment ouvrir la colonne f ? [%csl Rg8] }
      22. f4 { Le pion attaque la chaîne et le cavalier e5. [%cal Gf4g5,Gf4e5] }
      22... gxf4 { Échange. }
      23. Bxf4 { Le fou sort avec un temps. }
      23... Ng4 { Le cavalier s'échappe. }
      24. Rf1 { La tour prend la colonne. [%cal Gf1f7] }
      24... Qf6 { La dame défend f5. }
      25. h3 { On chasse le cavalier. }
      25... Qd4+ { Un échec avant de partir. }
      26. Kh1 { À l'abri. }
      26... Ne5 { Une case naturelle, mais le roi reste seul. }
      ( 26... Nf6 { Le cavalier devait couvrir son roi. } )
      27. Rg3 { L'autre tour arrive par la troisième rangée. [%cal Gg3g7] }
      27... Nf7 { Il revient. }
      28. Qh5 { La dame attaque f7. [%cal Gh5f7] }
      28... fxe4 { Les Noirs ouvrent la colonne f : c'est la fin. }
      29. Be3 { Double effet : la dame est attaquée et la tour f1 voit f7. Les Noirs abandonnent. [%cal Ge3d4,Gf1f7] }
      29... Qe5 { La dame se sauve… }
      30. Qxf7+ { … et le cavalier tombe avec échec. }
      30... Kh8 { Le coin. }
      31. Qg6 { Dame, tour et fou entourent le roi. La majorité centrale ne sert pas qu'à faire un pion passé : elle ouvre aussi le roi. }`,
    ),
  ],
};
