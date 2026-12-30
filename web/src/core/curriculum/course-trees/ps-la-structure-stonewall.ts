import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la structure Stonewall : le mur noir c6, d5, e6 et f5.
 * Sources : étude Lichess « Structures de pions » de Li-Pokamp (srjMsNnC) et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const STRUCTURE_STONEWALL: CourseTree = {
  chapters: [
    chapter(
      "Comment naît cette structure",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Stonewall veut dire « mur de pierre ». Les Noirs posent quatre pions sur cases claires. Tu vas voir ce que ce mur protège, et ce qu'il abandonne. }
      1. d4 { Le pion central. }
      1... e6 { Les Noirs gardent plusieurs ouvertures possibles. }
      2. c4 { L'espace. }
      2... f5 { La défense hollandaise : ils contrôlent e4. }
      3. g3 { Le fou ira en g2. }
      3... Nf6 { Une pièce de plus sur e4. }
      4. Bg2 { En place. }
      4... d5 { Le mur commence. }
      5. Nf3 { Développement. }
      5... c6 { Le mur est fini. [%csl Rc6,Rd5,Re6,Rf5] }
      6. O-O { Le roi est à l'abri. }
      6... Bd6 { Le bon fou noir, celui qui n'est pas gêné par ses pions. [%csl Gd6] }
      7. b3 { Les Blancs veulent l'échanger avec Fa3. }
      7... Qe7 { Les Noirs l'empêchent. }
      8. Ne5 { La case que le mur ne contrôle pas. [%csl Ge5] }
      8... O-O { Tout est en place. Les Blancs jouent pour e5. Les Noirs ont e4 et l'aile roi. Leur problème : le fou c8, enfermé derrière ses pions. [%csl Ge5,Ye4,Rc8] }`,
    ),
    chapter(
      "Plan blanc : le cavalier en e5 et la colonne g",
      "r4rk1/pp1bq1pp/n1p1pn2/3p1p2/2PP1b2/1PN3PN/P1Q1PPBP/3R1RK1 w - - 0 12",
      `{ Rubinstein contre Kmoch, 1922. Les Noirs viennent d'échanger leur bon fou en f4. Aux Blancs de reprendre. }
      12. gxf4 { Avec le pion : e5 est tenu pour toujours et la colonne g s'ouvre. [%csl Ge5] [%cal Gf4e5] }
      12... Kh8 { Le roi quitte la colonne. }
      13. Kh1 { Les Blancs libèrent g1 pour une pièce. }
      13... h6 { Les Noirs préparent g5. }
      14. Qd2 { La dame soutient f4. }
      14... Nh7 { Toujours pour g5. }
      15. Ng1 { Le cavalier va vers f3, puis e5. [%cal Gg1f3,Gf3e5] }
      15... g5 { La poussée, mais elle ouvre aussi leur propre roi. }
      16. Nf3 { En route. }
      16... Rg8 { Les Noirs prennent la colonne. }
      17. Ne5 { L'arrivée. Aucun pion noir ne pourra le chasser. [%csl Ge5] }
      17... Raf8 { Ils se regroupent. }
      18. Qe3 { La dame se rapproche de h3. }
      18... Qg7 { La dame noire vise g2. }
      19. Rg1 { Les Blancs s'opposent. }
      19... Rf6 { La tour défend la sixième rangée. }
      20. Qh3 { La dame surveille h6 et f5. }
      20... Nb8 { Le cavalier noir cherche un chemin vers e5. }
      21. Na4 { Le deuxième cavalier part aussi. [%cal Ga4c5] }
      21... Be8 { Le mauvais fou essaie de sortir. }
      22. Nc5 { Une autre case faible. }
      22... b6 { Il est chassé. }
      23. Ncd3 { Il va soutenir son camarade. Deux cavaliers pour une case. [%cal Gd3e5] }
      23... g4 { Les Noirs ferment la colonne g. }
      24. Qh4 { La dame garde l'aile roi. }
      24... Nf8 { Regroupement. }
      25. f3 { On rouvre. [%cal Gf3g4] }
      25... Nbd7 { Le cavalier attaque enfin e5. }
      26. Nxc6 { Le cavalier e5 récolte : si le fou le prend, le pion c4 prend en d5 et tout s'ouvre. }
      26... Ng6 { Les Noirs attaquent la dame. }
      27. Qf2 { Elle recule. }
      27... Ndf8 { Ils se défendent. }
      28. Nce5 { Le cavalier revient sur sa case avec un pion de plus. [%csl Ge5] }
      28... h5 { Un coup d'attaque sans attaque. }
      29. cxd5 { Le mur se casse. }
      29... Qh6 { La dame s'approche. }
      30. e3 { Le pion f4 est protégé. }
      30... Rg7 { Les Noirs doublent. }
      31. Rc1 { La colonne c est aux Blancs. }
      31... g3 { Un sacrifice désespéré. }
      32. hxg3 { Pris. }
      32... exd5 { Reprise. }
      33. Bh3 { Les Noirs abandonnent. Ils ont deux pions de moins et n'ont jamais pu toucher le cavalier e5. }`,
    ),
    chapter(
      "Plan blanc : casser le mur avec g4",
      "rnbq1rk1/pp2b1pp/2p1pn2/3p1p2/2PP1B2/2N1PN2/PPQ2PPP/R3KB1R w KQ - 1 8",
      `{ Ivanchuk contre Wessman, 1987. Ici, les Blancs n'ont pas encore roqué. Ils attaquent le mur par le côté. }
      8. h3 { La préparation. [%cal Gg2g4] }
      8... Ne4 { Les Noirs occupent leur case. [%csl Re4] }
      9. g4 { Le pion f5 est attaqué. S'il disparaît, le cavalier e4 perd son soutien. [%cal Gg4f5] }
      9... Bb4 { Le fou cloue le cavalier. }
      10. Rc1 { Protégé. }
      10... g5 { Les Noirs répondent sur l'aile roi, devant leur propre roi. }
      11. Bxb8 { Les Blancs échangent le fou attaqué. }
      11... Rxb8 { Reprise. }
      12. Bd3 { Le fou vise e4 et f5. }
      12... Qf6 { La dame attaque f3, mais laisse passer une chance. }
      ( 12... fxg4 { Ouvrir la position était favorable aux Noirs. } )
      13. Ne5 { Le cavalier sur sa case. [%csl Ge5] }
      13... Nxc3 { Échange. }
      14. bxc3 { Reprise. }
      14... Bd6 { Le fou attaque le cavalier. }
      15. f4 { On le soutient. }
      15... gxf4 { Échange. }
      16. exf4 { Reprise. }
      16... Bxe5 { Les Noirs donnent leur bon fou. Leurs cases noires restent sans gardien. }
      ( 16... dxc4 { Il fallait d'abord ouvrir le centre. } )
      17. fxe5 { Le pion remplace le cavalier. [%csl Ge5] }
      17... Qh4+ { Un échec. }
      18. Qf2 { On propose l'échange des dames. }
      18... Qxf2+ { Accepté. }
      19. Kxf2 { Même sans dames, le roi noir est découvert. }
      19... fxg4+ { Découverte de la tour f8. }
      20. Ke2 { Le roi s'écarte. }
      20... dxc4 { Les Noirs gagnent un pion. }
      21. Be4 { La diagonale e4-h7 s'ouvre. [%cal Ge4h7] }
      21... g3 { Ils essaient de fermer la colonne g. }
      22. Rcg1 { Les tours arrivent. }
      22... Bd7 { Le mauvais fou se développe enfin. }
      23. Rxg3+ { La colonne g est blanche. }
      23... Kh8 { Le coin. }
      24. Rg4 { La tour prépare h4. [%cal Gg4h4] }
      24... Rf7 { Les Noirs protègent h7. }
      25. Rhg1 { Le roi ne pourra plus sortir par la colonne g. }
      25... Rbf8 { Ils doublent sur la colonne f. }
      26. Rh4 { Tour et fou visent h7. [%cal Gh4h7,Ge4h7] }
      26... Rg8 { Ils veulent échanger. }
      27. Rf1 { Une question à la tour f7 : elle garde h7. }
      27... Rxf1 { Elle répond mal. }
      ( 27... Rgg7 { La septième rangée protégée, la partie continuait. } )
      28. Rxh7# { Mat. La tour est protégée par le fou, et la tour g8 bloque la fuite de son roi. }`,
    ),
    chapter(
      "Plan noir : réveiller le fou c8",
      "r3brk1/1p2q1pp/p1n1p3/b2pNp2/1P1Pn3/P1N1P3/1B2BPPP/2RQ1RK1 b - - 0 17",
      `{ Aronian contre Tomashevsky, 2013. Le fou de cases claires est passé par d7, puis e8. Regarde-le devenir la meilleure pièce. Trait aux Noirs. [%csl Ge8] }
      17... Bc7 { L'autre fou recule et vise le cavalier e5. }
      18. Nxe4 { Les Blancs éliminent le cavalier fort. }
      18... fxe4 { Le pion reprend et ouvre deux choses : la colonne f et la diagonale e8-h5. [%cal Gf8f2,Ge8h5] }
      19. Qb3 { La dame vise d5. }
      19... Bxe5 { On supprime le cavalier. }
      20. dxe5 { Reprise. }
      20... Qg5 { La dame passe à l'aile roi. }
      21. Kh1 { Le roi quitte la colonne g. }
      21... Bh5 { Le « mauvais fou » est dehors. [%csl Gh5] [%cal Gh5e2] }
      22. f3 { Les Blancs coupent la diagonale. }
      22... Qh6 { Menace contre h2 et e3. }
      23. Rce1 { Ils défendent. }
      23... exf3 { On ouvre. }
      24. gxf3 { Le roi blanc perd un pion de protection. }
      24... Rf7 { Les tours vont doubler. [%cal Gf7f3] }
      25. Bc1 { Ils ramènent le fou. }
      25... Bg6 { Le fou change de diagonale. }
      26. e4 { Les Blancs veulent respirer. }
      26... Qh3 { Deux attaquants sur f3. [%cal Gh3f3,Gf7f3] }
      27. exd5 { Ils prennent un pion. }
      27... Nd4 { Le cavalier attaque la dame et le fou. }
      28. Qd1 { Elle défend tout, en apparence. }
      28... Nxe2 { On supprime le défenseur de f3. }
      29. Qxe2 { Reprise. }
      29... Bh5 { Le fou revient, avec une cible. [%cal Gh5f3] }
      30. Kg1 { Le roi quitte la colonne h. }
      30... Bxf3 { Le pion tombe. }
      31. Qf2 { Les Blancs clouent le fou. }
      31... Qg4+ { L'échec règle le problème. }
      32. Qg3 { Échange proposé. }
      32... Qxg3+ { Accepté. }
      33. hxg3 { Reprise. }
      33... Bxd5 { Un pion de plus et un fou magnifique. Les Noirs ont gagné la finale. Le trajet à retenir : d7, e8, h5. }`,
    ),
    chapter(
      "Plan noir : b6, puis e5",
      "r4rk1/pb1q2pp/1ppbp3/3p1p2/2PPn3/1P1N2P1/P3PPBP/R1BQ1RK1 w - - 0 14",
      `{ Shirov contre Ivanchuk, 1992. Les Noirs ont mis leur fou en b7. Ils veulent transformer le mur en centre mobile. }
      14. f3 { Les Blancs chassent le cavalier. }
      14... Nf6 { Il recule. }
      15. c5 { Ils attaquent b6 et le fou. }
      15... bxc5 { Échange. }
      16. Nxc5 { Le cavalier attaque la dame et le fou b7. }
      16... Bxc5 { On l'échange. }
      17. dxc5 { Le pion d4 a disparu : la case e5 n'est plus gardée. }
      17... e5 { Le mur se met en marche. Pions d5, e5 et f5 côte à côte. [%csl Gd5,Ge5,Gf5] }
      18. e4 { Les Blancs frappent trop vite. Leur fou g2 va mourir derrière ce pion. }
      ( 18. Bh3 { Attaquer f5 gardait l'équilibre. } )
      18... Ba6 { Le fou enfermé prend la grande diagonale vers f1. [%cal Ga6f1] }
      19. Re1 { La tour s'écarte. }
      19... fxe4 { On ouvre la colonne f. }
      20. fxe4 { Reprise. }
      20... d4 { Un pion passé et protégé. [%csl Gd4] }
      21. Qd2 { Les Blancs essaient de le bloquer. }
      21... Ng4 { Le cavalier vise e3 et f2. [%cal Gg4f2,Gg4e3] }
      22. Bh3 { Ils clouent le cavalier devant la dame. }
      22... h5 { Il est protégé. }
      23. Ba3 { Développement tardif. }
      23... Qf7 { La dame prend la colonne f. [%cal Gf7f2] }
      24. Bb4 { Un fou loin de son roi. }
      ( 24. Bc1 { Il devait revenir défendre. } )
      24... Rae8 { Toutes les pièces noires jouent. }
      25. Ba5 { Il attaque du vide. }
      25... Re6 { La tour montera en f6. }
      26. Bf1 { Les Blancs proposent un échange. }
      26... Nf2 { Le cavalier entre et menace un échec en h3. }
      27. Bxa6 { Ils prennent la pièce. }
      27... Qf3 { Mat en h1 est menacé. Les Blancs abandonnent. [%cal Gf3h1] }
      28. Qxf2 { S'ils donnent la dame… }
      28... Qxf2+ { … elle est prise avec échec. }
      29. Kh1 { Le roi se cache. }
      29... Qf3+ { L'attaque continue avec la tour e6 en renfort. Le mur n'est pas fait pour rester immobile. }`,
    ),
    chapter(
      "À retenir",
      "4br2/3kr3/2p1p2p/1pPpPpRP/pP1N1P1K/P3P3/8/6R1 w - - 0 52",
      `{ Les Blancs veulent la case e5, l'échange du bon fou noir et une ouverture sur le côté avec g4. Les Noirs veulent la case e4, un fou c8 qui sort par e8 ou par b7, et un jour la poussée e5.

      Dernier test, Cvitan contre Doric, 2006. Un cavalier s'est échangé en e5, un pion l'a remplacé. Il enferme le fou e8. Les Blancs ont la colonne g : par où entrer ? [%csl Ge5,Re8] [%cal Gg1g8] }
      52. Rg8 { La tour entre au fond. On échange une paire de tours. [%cal Gg8f8] }
      52... Ref7 { Les Noirs protègent, mais lâchent la septième rangée. }
      ( 52... Rxg8 { Échanger d'abord résistait mieux. } )
      53. Rxf8 { Échange. }
      53... Rxf8 { Reprise. }
      54. Rg7+ { L'autre tour entre avec échec. }
      54... Rf7 { Ils s'opposent. }
      55. Rg6 { Deux pions sont attaqués : e6 et h6. [%cal Gg6e6,Gg6h6] }
      55... Re7 { Ils défendent e6. }
      56. Rxh6 { Un pion, et le pion h est passé. }
      56... Rg7 { Contre-jeu. }
      57. Rxe6 { Encore un. Le cavalier d4 protège la tour. }
      57... Rg4+ { Un échec. }
      58. Kh3 { Le roi attaque la tour. }
      58... Rg1 { Elle recule. }
      59. h6 { Le pion court et les Noirs abandonnent. Leur fou, enfermé par ses propres pions, a regardé toute la partie. }`,
    ),
  ],
};
