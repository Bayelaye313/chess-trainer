import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la structure Est-indienne ouverte : les Noirs échangent en d4 et jouent sur les colonnes et la grande diagonale.
 * Sources : étude Lichess « Structures de pions » de Li-Pokamp (srjMsNnC) et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const EST_INDIENNE_OUVERTE: CourseTree = {
  chapters: [
    chapter(
      "Comment naît cette structure",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Même départ que l'Est-indienne fermée. Cette fois, les Noirs ouvrent le centre au lieu de le fermer. }
      1. d4 { Le centre. }
      1... Nf6 { Contrôle. }
      2. c4 { L'espace. }
      2... g6 { Le fou ira en g7. }
      3. Nc3 { Développement. }
      3... Bg7 { En place. }
      4. e4 { Le grand centre. }
      4... d6 { Les Noirs attendent. }
      5. Nf3 { Développement. }
      5... O-O { Le roi est à l'abri. }
      6. Be2 { Développement. }
      6... e5 { L'attaque. }
      7. O-O { Pareil. }
      7... exd4 { L'échange : la grande diagonale et la colonne e s'ouvrent. [%cal Rg7b2] }
      8. Nxd4 { Les Blancs gardent c4 et e4. Les Noirs gardent d6. [%csl Gc4,Ge4,Rd6] }
      8... Re8 { La tour vise e4. [%cal Re8e4] }
      9. f3 { Il est protégé. }
      9... Nc6 { Un cavalier contre d4. }
      10. Be3 { Les plans sont clairs. Les Blancs ont de l'espace : f4 et f5 contre le roi, pression sur d6. Les Noirs ont des pièces actives : c5, e5, et les attaques sur c4 et e4. [%cal Gf3f4,Rf6d7] [%csl Rd6,Yc4] }`,
    ),
    chapter(
      "Plan blanc : f4, f5, f6",
      "r1b2rk1/1p3pbp/nqpp2p1/p1n5/P1PNP3/2N1B2P/1P1Q1PP1/1B1R1RK1 w - - 3 15",
      `{ Malakhov contre Jobava, 2012. La dame noire est partie en b6. Le fou g7 est la pièce clé du roi. On va l'enterrer. [%csl Yg7] }
      15. f4 { Le pion part. [%cal Gf4f5] }
      15... Qb4 { Les Noirs attaquent c4 et a4. }
      16. f5 { Deuxième pas. La case e5 est donnée, mais le roi noir est serré. }
      16... Nxa4 { Ils prennent un pion. }
      ( 16... Nd7 { Le cavalier devait venir en e5. } )
      17. f6 { Troisième pas. Le fou n'a plus de vue. [%csl Gf6] }
      17... Bh8 { Il va au coin. Il n'en sortira plus. [%csl Rh8] }
      18. Nc2 { La dame est attaquée à son tour. }
      18... Qb3 { Elle s'enfonce. }
      19. Ba2 { Attaquée encore. [%cal Ga2b3] }
      19... Qxb2 { Encore un pion. }
      20. Nxa4 { Le cavalier est repris, la dame reste en danger. }
      20... Qxa2 { Elle prend un fou, sans chemin de retour. }
      21. Nb6 { Les cases de sortie se ferment. [%csl Ra2] }
      21... Be6 { Le fou défend c4… de travers. }
      22. Ra1 { La chasse se termine. [%cal Ga1a2] }
      22... Qb3 { Dernière case et les Noirs abandonnent. }
      23. Ra3 { La dame est prise au piège. }
      23... Qxc4 { Elle se donne. }
      24. Nxc4 { Gagnée. Le pion f a enfermé le fou, et les pièces blanches ont enfermé la dame. }`,
    ),
    chapter(
      "Plan blanc : contenir l'aile dame, puis attaquer",
      "r1b1rbk1/1p3p1p/2pp2p1/q1n5/2PBPPP1/pPN3NP/Pn1Q2B1/3R1RK1 w - - 9 23",
      `{ Geller contre Seredenko, 1967. Les Noirs ont un pion en a3 et un cavalier en b2, tout au fond. Fort ou perdu ? [%csl Yb2,Ya3] }
      23. Rde1 { La tour évite le cavalier. Il n'a plus rien à attaquer. [%csl Rb2] }
      23... Qd8 { La dame revient vers son roi. }
      24. Rf3 { La tour regarde f7 et d3. [%cal Gf3d3] }
      24... b6 { Les Noirs soutiennent c5. }
      25. f5 { L'espace. [%cal Gf5g6] }
      25... Ra7 { La tour défend la septième rangée. }
      26. Ref1 { Tout est sur la colonne f. [%cal Gf1f7] }
      26... Bg7 { Ils proposent un échange. }
      27. Bxg7 { Oui : ce fou protégeait le roi. }
      27... Kxg7 { Le roi reprend. }
      28. Nb1 { Le pion a3 est attaqué. Le cavalier b2 perdra son soutien. [%cal Gb1a3] }
      28... Kg8 { Le roi recule. }
      29. Kh1 { Un coup calme. }
      29... b5 { Les Noirs se précipitent. }
      ( 29... Qh4 { La dame devait chercher du jeu à l'aile roi. } )
      30. cxb5 { Pris. }
      30... cxb5 { Reprise. }
      31. Nxa3 { Le pion tombe. }
      31... Nbd3 { Le cavalier essaie de sortir. }
      ( 31... Rxa3 { Donner la tour contre le cavalier était plus tenace. } )
      32. Nxb5 { Un deuxième pion. }
      32... Qa5 { Contre-attaque. }
      33. Rxd3 { On donne une tour contre deux cavaliers. }
      33... Nxd3 { Un. }
      34. Qxd3 { Deux. }
      34... Ba6 { Un clouage sur la dame. [%cal Ra6d3] }
      35. a4 { Le cavalier est protégé et les Noirs abandonnent. }
      35... Bxb5 { S'ils échangent… }
      36. axb5 { … le pion b est passé. [%csl Gb5] }
      36... Rb8 { Ils l'attaquent. }
      37. Qxd6 { Et le pion d6, faiblesse de toujours, tombe à son tour. }`,
    ),
    chapter(
      "Plan noir : le cavalier en f4",
      "r2qr1k1/pp3pb1/2ppb1pp/7n/2P1P3/1BN1B2P/PP3PP1/R2QR1K1 b - - 1 16",
      `{ Arutinian contre Efimenko, 2007. Les Blancs n'ont pas de pion f4. Trait aux Noirs : la case leur tend les bras. [%csl Gf4] }
      16... Be5 { Le fou se place devant le cavalier et vise h2. [%cal Ge5h2] }
      17. Qf3 { Les Blancs surveillent f4. }
      17... Qh4 { La dame arrive. [%cal Gh4h3] }
      18. Rad1 { Ils jouent au centre. }
      18... g5 { Le pion soutient f4. [%cal Gg5f4] }
      19. g4 { Ils chassent le cavalier, là où il voulait aller. }
      19... Nf4 { La case. [%csl Gf4] }
      20. Bxf4 { Les Blancs l'échangent aussitôt. }
      20... gxf4 { Le pion remplace le cavalier. Le fou e5 n'a plus de rival sur les cases sombres. [%csl Ge5] }
      21. c5 { Ils cherchent du jeu au centre. }
      21... Bxb3 { Échange. }
      22. axb3 { Reprise. }
      22... dxc5 { Un pion. }
      23. Rd7 { La tour entre. }
      23... Re7 { On s'y oppose. }
      24. Red1 { Les Blancs doublent. }
      24... Rae8 { Tout est tenu. }
      25. Ne2 { Ils visent f4. [%cal Re2f4] }
      25... Qf6 { Il est défendu. }
      26. Kg2 { Attente. }
      26... b6 { L'aile dame est solide. }
      27. R1d2 { Encore une attente. }
      27... a5 { Les Noirs ont un pion de plus et tout le temps. }
      28. Rxe7 { Échange. }
      28... Qxe7 { La dame reprend. }
      29. Nxf4 { Les Blancs perdent patience. }
      ( 29. Nc1 { Il fallait rester derrière et défendre. } )
      29... Qg5 { Le cavalier est cloué sur la protection de la dame, et le pion g4 aussi est visé. [%cal Gg5f4,Ge5f4] }
      30. Kg3 { Le roi vient défendre. }
      30... Re6 { La tour va en f6. [%cal Ge6f6] }
      31. h4 { La dame est chassée. }
      31... Qe7 { Elle attaque e4 et h4. }
      32. Qd1 { Le cavalier perd un défenseur. }
      32... Rf6 { Il est attaqué une fois de plus. [%cal Gf6f4] }
      33. Rd7 { Contre-attaque. }
      33... Bxf4+ { Pris avec échec. Les Blancs abandonnent. [%csl Gf4] }
      34. Kg2 { Le roi recule… }
      34... Qxe4+ { … et le centre tombe. La case f4 a donné un fou, un pion, puis la partie. }`,
    ),
    chapter(
      "Plan noir : les cavaliers en c5 et e5",
      "r1b2rk1/pp1n1pbp/1qpp1np1/8/2PNP3/2N3PP/PP3PB1/R1BQR1K1 b - - 0 11",
      `{ Botvinnik contre Geller, 1969. La dame noire regarde d4, le fou g7 aussi. Trait aux Noirs. [%cal Gb6d4,Gg7d4] }
      11... Re8 { La tour vise e4. [%cal Ge8e4] }
      12. Re2 { Une défense maladroite. }
      12... Ng4 { Le cavalier ouvre la diagonale : d4 est attaqué deux fois. Si le pion h3 le prend, d4 tombe. [%cal Gg7d4,Gb6d4] }
      13. Nc2 { Le cavalier recule. }
      13... Nge5 { La première bonne case. [%csl Ge5] }
      14. Ne3 { Les Blancs défendent c4. }
      14... Nc5 { La deuxième. Les cavaliers visent d3. [%csl Gc5,Ge5] [%cal Gc5d3,Ge5d3] }
      15. b3 { Ils protègent c4 et affaiblissent la grande diagonale. }
      15... Bxh3 { Un pion, grâce au cavalier e5. }
      16. Bd2 { Les Blancs refusent de prendre. }
      ( 16. Bxh3 { S'ils prennent… } 16... Nf3+ { … l'échec ouvre la diagonale du fou g7. } 17. Kg2 { Le roi l'attaque. } 17... Bxc3 { Et la tour a1 est attaquée. } )
      16... Bxg2 { Échange. }
      17. Kxg2 { Le roi reprend. }
      17... h5 { Un pion vers le roi. [%cal Gh5h4] }
      18. Rb1 { La tour quitte la diagonale. }
      18... Qd8 { La dame passe à l'aile roi. [%cal Gd8g5] }
      19. b4 { Un cavalier est chassé. }
      19... Ne6 { Il vise d4 et f4. [%cal Ge6d4,Ge6f4] }
      20. f4 { L'autre aussi. }
      20... Nd3 { Il entre. [%csl Gd3] }
      21. Nf1 { Les Blancs reculent encore. }
      21... a5 { Une ouverture sur l'autre aile. [%cal Ga5b4] }
      22. a3 { Ils soutiennent. }
      22... axb4 { Échange. }
      23. axb4 { Reprise. }
      23... Bxc3 { On supprime le défenseur de e4. }
      24. Bxc3 { Reprise. }
      24... Ndxf4+ { Le sacrifice final et les Blancs abandonnent. [%cal Gf4e2] }
      25. gxf4 { S'ils prennent… }
      25... Nxf4+ { … l'autre cavalier arrive avec une fourchette. }
      26. Kf3 { Le roi l'attaque. }
      26... Nxe2 { La tour tombe. }
      27. Kxe2 { Reprise. }
      27... Rxe4+ { Et la colonne e parle enfin. Les Noirs ont une tour et quatre pions pour deux pièces, et le roi blanc est nu. }`,
    ),
    chapter(
      "À retenir",
      "3q2k1/1b3pbp/3pr1p1/2p5/2P1PB2/p7/Pr1R1PPP/1BQR2K1 b - - 5 24",
      `{ Les Blancs ont l'espace : ils avancent le pion f et évitent les échanges inutiles. Les Noirs ont l'activité : cavaliers en c5 et e5, case f4, grande diagonale. Le premier qui joue sans plan recule.

      Dernier test, Pelletier contre Ivanchuk, 2013. La tour noire est en b2, un pion noir en a3. Trait aux Noirs : comment utiliser le fou g7 ? [%csl Yg7,Gb2] }
      24... Bd4 { Au centre, protégé par le pion c5. Il vise f2. [%cal Gd4f2] [%csl Gd4] }
      25. Rxd4 { Les Blancs donnent la qualité pour s'en débarrasser. }
      ( 25. Re1 { Une défense passive perdait moins. } )
      25... cxd4 { La colonne c s'ouvre. }
      26. Rxd4 { Un pion pour eux. }
      26... Qb6 { La tour d4 est attaquée, et f2 derrière elle. Les Blancs abandonnent. [%cal Gb6d4,Gb6f2] }
      27. c5 { Un pion pour gagner du temps. }
      27... Qxc5 { Ce n'est pas assez : l'échange des dames arrive. }
      28. Qxc5 { Échange. }
      28... dxc5 { La tour est attaquée une fois de plus. }
      29. Rd8+ { Un échec. }
      29... Kg7 { Les Noirs ont une tour contre un fou, et le pion a3 attend sa promotion. }`,
    ),
  ],
};
