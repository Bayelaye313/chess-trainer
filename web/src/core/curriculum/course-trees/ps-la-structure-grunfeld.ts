import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la structure Grünfeld : le duo central d4 et e4 contre la majorité noire de l'aile dame.
 * Sources : étude Lichess « Structures de pions » de Li-Pokamp (srjMsNnC) et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const STRUCTURE_GRUNFELD: CourseTree = {
  chapters: [
    chapter(
      "Comment naît cette structure",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Dans la Grünfeld, les Noirs laissent le centre aux Blancs, puis l'attaquent. Suis les pions c et d. }
      1. d4 { Le premier pion central. }
      1... Nf6 { Les Noirs le contrôlent de loin. }
      2. c4 { L'espace. }
      2... g6 { Le fou ira en g7. }
      3. Nc3 { Les Blancs préparent e4. }
      3... d5 { L'idée de la Grünfeld : frapper tout de suite. }
      4. cxd5 { Échange. }
      4... Nxd5 { Le cavalier reprend. }
      5. e4 { Le grand centre. }
      5... Nxc3 { Les Noirs échangent avant d'être chassés. }
      6. bxc3 { Le pion b devient un pion c. }
      6... Bg7 { Le fou vise d4. [%cal Rg7d4] }
      7. Nf3 { Les Blancs défendent. }
      7... c5 { Deuxième coup contre d4. [%cal Rc5d4] }
      8. Rb1 { La tour quitte la diagonale et regarde b7. }
      8... O-O { Le roi est à l'abri. }
      9. Be2 { Développement. }
      9... cxd4 { L'échange qui fixe la structure. }
      10. cxd4 { Les Blancs ont deux pions au centre contre un. Les Noirs ont deux pions à l'aile dame contre un. Chacun veut son pion passé : d4-d5 pour les Blancs, a et b pour les Noirs. La colonne c est ouverte pour les deux. [%csl Gd4,Ge4,Ra7,Rb7] [%cal Gd4d5,Rb7b5] }`,
    ),
    chapter(
      "Plan blanc : d5 et le pion passé",
      "r2q1rk1/p3ppbp/1pn3p1/8/3PP3/5N2/P3QPPP/1RB2RK1 w - - 1 15",
      `{ So contre Flores Rios, 2012. Les Blancs sont développés. C'est le moment de pousser. [%cal Gd4d5] }
      15. d5 { Le pion gagne de l'espace et chasse le cavalier. [%csl Gd5] }
      15... Nd4 { Les Noirs échangent. }
      16. Nxd4 { D'accord. }
      16... Bxd4 { Reprise. }
      17. Rd1 { La tour attaque le fou et soutient le pion. }
      17... Bg7 { Il recule. }
      18. Ba3 { Le fou vise e7. [%cal Ga3e7] }
      18... Be5 { Le fou noir vient garder la case devant le pion. }
      19. Rbc1 { La tour prend la colonne ouverte. }
      19... Qd7 { La dame bloque d7. }
      20. Rc6 { Une case forte, protégée par le pion d5. [%cal Gd5c6] }
      20... Rfc8 { Les Noirs contestent. }
      21. Qc2 { La colonne reste blanche. }
      21... e6 { Ils attaquent le pion. Il va devenir passé. }
      22. g3 { Une fuite pour le roi, sans se presser. }
      22... exd5 { Échange. }
      23. exd5 { Plus aucun pion noir ne peut l'arrêter. [%csl Gd5] }
      23... h5 { Les Noirs donnent de l'air à leur roi. }
      24. Re1 { La tour attaque le fou e5. }
      24... Re8 { Il est défendu. }
      25. d6 { Un pas de plus. Le pion coupe les Noirs en deux. }
      25... Rec8 { La tour revient sur la colonne c, une erreur. }
      26. Rc7 { La tour entre, protégée par le pion. [%cal Gd6c7] }
      26... Rxc7 { Les Noirs échangent. }
      27. dxc7 { Le pion est à un pas de la promotion. }
      27... Qxc7 { La dame doit le prendre. Elle ne tient plus que par miracle. }
      28. Qe4 { Double attaque : la tour a8 et le fou e5. [%cal Ge4a8,Ge4e5] }
      28... Re8 { Les Noirs défendent tout d'un seul coup. }
      29. Bb2 { Le fou e5 est cloué devant sa tour. On attaque encore. [%cal Gb2e5] }
      29... Bxb2 { Il prend, et libère la colonne. }
      30. Qxe8+ { La tour tombe. }
      30... Kg7 { Le roi s'écarte. }
      31. Re7 { La tour attaque la dame et vise f7. }
      31... Qc1+ { Un échec. }
      32. Kg2 { À l'abri. }
      32... Qc4 { La dame défend f7. }
      33. Rxa7 { La majorité noire commence à fondre. }
      33... Qd5+ { Encore un échec. }
      34. f3 { Une barrière. }
      34... Qc4 { Retour à la défense. }
      35. Qe4 { On propose l'échange des dames. Les Blancs ont une tour contre un fou, et ont gagné quelques coups plus tard. Le pion d a disparu, mais c'est lui qui a tout fait gagner. }`,
    ),
    chapter(
      "Plan blanc : h4-h5 et l'attaque du roi",
      "r1b2rk1/pp2ppbp/2n3p1/q7/2BPP3/4B3/P3NPPP/2RQ1K1R b - - 2 12",
      `{ Shirov contre Ernst, 1991. Le centre tient tout seul. Les Blancs ont renoncé au roque : leur tour h1 est déjà sur la bonne colonne. [%cal Gh1h8] }
      12... Bd7 { Les Noirs se développent. }
      13. h4 { Le pion part. Aucun cavalier noir n'est en f6 pour l'arrêter. [%cal Gh4h5] }
      13... Rfc8 { Ils jouent sur la colonne c. }
      14. h5 { Deuxième pas. L'échange en g6 ouvrira la colonne. }
      14... Nd8 { Le cavalier recule, trop passif. }
      15. f3 { Le centre est soutenu. }
      15... Bb5 { Les Noirs échangent les fous. }
      16. Bxb5 { D'accord. }
      16... Qxb5 { Reprise. }
      17. Kf2 { Le roi se met à l'abri à la main, et la tour h1 reste en place. }
      17... Rxc1 { Échange. }
      18. Qxc1 { La dame reprend. }
      18... Nc6 { Le cavalier revient. Deux temps perdus. }
      19. Qb1 { On propose l'échange, ou on chasse la dame. }
      19... Qa6 { Elle garde les pièces. }
      20. hxg6 { On ouvre la colonne. }
      20... hxg6 { La tour h1 voit jusqu'à h8. [%cal Gh1h8] }
      21. e5 { Le fou g7 est enfermé. Les cases autour du roi changent de propriétaire. [%csl Rg7,Gf6] }
      21... Rd8 { Les Noirs visent d4. }
      22. a4 { Une petite question à la dame. }
      22... Na5 { Le cavalier s'éloigne du roi. C'est la faute. }
      ( 22... Qxa4 { Il fallait prendre le pion, la position restait à peu près égale. } )
      23. Qe4 { La dame passe à l'aile roi. [%cal Ge4h4] }
      23... Rc8 { Une tour active, mais un défenseur de moins. }
      ( 23... Nc6 { Le retour du cavalier tenait mieux. } )
      24. Bh6 { On échange le gardien du roi. [%cal Gh6g7] }
      24... Bh8 { Il l'évite. }
      25. Bg5 { Le fou attaque e7 et laisse la place à la dame. }
      25... Qe6 { La dame accourt. }
      26. Qh4 { Mat en h8 est menacé. Les Noirs abandonnent. [%cal Gh4h8] }
      26... Bg7 { Si le fou se cache… }
      27. Bxe7 { … le pion e7 tombe, le roi n'a plus la case f8, et mat en h7 est menacé. }
      27... Qxe7 { Il faut donner la dame. }
      28. Qxe7 { Fini. Le plan tient en trois mots : h4, h5, échange. Les pièces arrivent ensuite par la colonne. }`,
    ),
    chapter(
      "Plan noir : le pion passé de l'aile dame",
      "2r3k1/pb1q1pbp/1p2p1p1/4P1B1/1n1PB2P/4Q1N1/P4PP1/2R3K1 w - - 1 22",
      `{ Vovk contre Volokitin, 2012. Les Blancs ont rêvé d'une attaque. Les Noirs échangent tout et gagnent la finale. [%csl Ga7,Gb6] }
      22. Rxc8+ { Échange des tours. }
      22... Qxc8 { Les Noirs sont contents : chaque échange les rapproche de leur finale. }
      23. Bf6 { Les Blancs visent encore le roi. }
      23... Bxe4 { On supprime une pièce d'attaque. }
      24. Bxg7 { Échange. }
      24... Kxg7 { Le roi n'a plus rien à craindre. }
      25. Nxe4 { Reprise. }
      25... Nd5 { Un cavalier au centre, sur une case qu'aucun pion ne peut attaquer. [%csl Gd5] }
      26. Nd6 { Le cavalier blanc entre aussi. }
      26... Qc3 { On propose l'échange des dames. }
      27. Qxc3 { Les Blancs acceptent. }
      27... Nxc3 { Le pion a2 est attaqué. [%cal Rc3a2] }
      28. Nc8 { Contre-attaque sur a7 et b6. }
      28... a5 { Le pion se sauve en avançant. }
      29. Nxb6 { Un pion pour les Blancs. }
      29... Nxa2 { Un pion pour les Noirs. Il leur reste un pion a passé. [%csl Ga5] }
      30. Kf1 { Le roi blanc part à sa rencontre. }
      30... Nc3 { Le cavalier soutient l'avance. }
      31. Nc4 { Il attaque a5. }
      31... a4 { Le pion avance encore. }
      32. Na3 { Le cavalier blanc est obligé de faire le gardien. [%csl Ra3] }
      32... Kh6 { Le roi noir entre en jeu. }
      33. g4 { Les Blancs l'arrêtent. }
      33... Kg7 { Il fait demi-tour. Rien ne presse. }
      34. Ke1 { Le roi blanc veut chasser le cavalier. }
      34... h5 { Deuxième front. Un seul roi ne peut pas être partout. }
      35. Kd2 { Il attaque le cavalier et s'éloigne de l'aile roi. }
      ( 35. gxh5 { Il fallait prendre et rester près des pions. } )
      35... g5 { Le cavalier est laissé en prise. Regarde le pion h. [%cal Gh5h4] }
      36. hxg5 { Les Blancs prennent le pion. }
      36... h4 { Un deuxième pion passé, loin du roi blanc. [%csl Gh4,Ga4] }
      37. Ke1 { Le roi revient en courant. }
      ( 37. Kxc3 { S'il prend le cavalier… } 37... h3 { … le pion passe et personne ne le rattrape. } )
      37... h3 { Encore un pas. }
      38. Kf1 { Juste à temps pour h2. }
      38... Kg6 { Le roi noir vient chercher les pions. }
      39. f4 { Les Blancs les défendent. }
      39... Nd5 { Le cavalier les attaque. }
      40. Kf2 { Dernière défense. }
      40... Nxf4 { Les Blancs abandonnent. Leur cavalier garde a4, leur roi garde h3, et personne ne garde le reste. }`,
    ),
    chapter(
      "Plan noir : la pression sur le centre",
      "r5k1/1pqbppb1/p5p1/2P5/4P3/1PBQ4/4NPP1/4K2R b K - 2 20",
      `{ Spassky contre Stein, 1964. Les Blancs ont échangé un pion central : ils ont un pion en c5 au lieu de d4. Leur roi n'a pas roqué. Trait aux Noirs. [%csl Re1,Rc5] }
      20... e5 { Le fou g7 garde un œil sur le centre, et la case d4 est contrôlée. [%csl Gd4] }
      21. b4 { Les Blancs protègent c5. }
      21... Rd8 { La tour prend la colonne ouverte avec un temps sur la dame. [%cal Rd8d3] }
      22. Qg3 { Elle part. }
      22... Bb5 { Le fou attaque le cavalier et retient le roi au centre. }
      23. f4 { Trop ambitieux avec un roi au milieu. }
      ( 23. Qg5 { La dame devait revenir aider son roi. } )
      23... Qd7 { Menace d'entrer sur la colonne d. [%cal Rd7d1] }
      24. Kf2 { Le roi quitte la première rangée. }
      24... Bxe2 { On supprime le défenseur de d4. }
      25. Kxe2 { Le roi se retrouve encore au centre. }
      25... a5 { La majorité de l'aile dame s'en mêle. [%cal Ra5b4] }
      26. Kf2 { Il fuit. }
      26... axb4 { Le pion attaque le fou. }
      27. Bxe5 { Les Blancs cherchent une issue. }
      27... Bxe5 { Échange. }
      28. fxe5 { Le roi blanc n'a plus d'abri. }
      28... Qd4+ { La dame entre par la case d4. }
      29. Kf3 { Le roi part à l'aventure. }
      ( 29. Qe3 { S'interposer résistait mieux. } )
      29... Qd3+ { Encore un échec. }
      30. Kf4 { Il avance. }
      30... Qd2+ { Et encore un. }
      31. Kg4 { Il est en territoire noir. }
      31... Rd4 { La tour arrive par la même colonne. [%cal Rd4e4] }
      32. Rf1 { Contre-menace sur f7. }
      32... Rxe4+ { Le pion central tombe avec échec. }
      33. Kh3 { La mauvaise case. }
      ( 33. Rf4 { Il fallait couper la quatrième rangée, en perdant du matériel. } )
      33... Qh6+ { Les Blancs abandonnent. Il reste un coup. }
      34. Qh4 { Seule défense. }
      34... Qxh4# { Mat. Un grand centre demande un roi en sécurité. }`,
    ),
    chapter(
      "À retenir",
      "3rkr2/pb1nppb1/1pp1n1p1/6Pp/3PP2P/2N1BN1B/PP3P2/2KRR3 w - - 7 19",
      `{ Le duo d4-e4 n'est fort que s'il avance au bon moment : d5 pour un pion passé, ou e5 et h5 contre le roi. Les Noirs échangent les pièces, prennent les colonnes ouvertes et gardent leurs pions a et b pour la finale.

      Dernier test, Stein contre Keres, 1971. Les dames sont échangées. Le roi noir est en e8, une tour blanche le regarde. Quel pion pousses-tu ? [%cal Ge1e8] }
      19. d5 { La percée, qui attaque le cavalier e6. [%cal Gd5e6] }
      19... cxd5 { Les Noirs prennent. }
      20. exd5 { La colonne e s'ouvre devant le roi noir. [%cal Ge1e7] }
      20... Nc7 { Un recul naturel, et perdant. }
      ( 20... Ndc5 { Il fallait donner des cases aux pièces, au prix d'une position inférieure. } )
      21. Bf4 { Le fou attaque le cavalier. }
      21... Rc8 { Protégé. }
      22. Rxe7+ { Le sacrifice. Le pion d va faire le reste. }
      22... Kxe7 { Le roi prend. }
      23. d6+ { Fourchette de pion sur le roi et le cavalier. [%cal Gd6e7,Gd6c7] }
      23... Ke8 { Le roi recule. }
      24. dxc7 { La pièce est reprise et le pion est à un pas de la dame. }
      24... f5 { Les Noirs ferment la diagonale du fou h3. }
      25. gxf6 { Prise en passant. }
      25... Nxf6 { Reprise. }
      26. Bxc8 { Le fou prend la tour. }
      26... Bxc8 { Reprise. }
      27. Rd8+ { La tour entre, soutenue par le pion c7. [%cal Gc7d8] }
      27... Kf7 { Le roi sort. }
      28. Ng5+ { Les cavaliers arrivent. }
      28... Kg8 { Retour. }
      29. Bd6 { Le fou attaque la tour f8. }
      29... Re8 { Elle s'échappe. }
      30. Nd5 { Toutes les pièces blanches attaquent. Les Noirs ont abandonné. Un seul pas du pion d a ouvert toute la position. }`,
    ),
  ],
};
