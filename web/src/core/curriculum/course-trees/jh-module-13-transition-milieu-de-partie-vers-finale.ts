import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur l'échange des dames : quand passer en finale, et quand l'éviter.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const TRANSITION_FINALE: CourseTree = {
  chapters: [
    chapter(
      "Une finale dès le huitième coup",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ L'échange des dames n'attend pas toujours le quarantième coup. Voici la défense berlinoise de l'espagnole. Chacun sait ce qu'il aura dans la finale. }
      1. e4 { Le centre. }
      1... e5 { Pareil. }
      2. Nf3 { Attaque de e5. }
      2... Nc6 { Défense. }
      3. Bb5 { L'espagnole. }
      3... Nf6 { La berlinoise. Les Noirs attaquent e4. }
      4. O-O { Les Blancs laissent e4. }
      4... Nxe4 { Pris. }
      5. d4 { Ouverture. }
      5... Nd6 { Le cavalier attaque le fou. }
      6. Bxc6 { Il se donne contre le cavalier. }
      6... dxc6 { Reprise. Les pions c sont doublés. [%csl Rc6,Rc7] }
      7. dxe5 { Le cavalier est attaqué. }
      7... Nf5 { Il s'en va. }
      8. Qxd8+ { Les dames disparaissent. Avant de le faire, il faut savoir compter. }
      8... Kxd8 { Le roi ne roquera plus. Aile roi : quatre pions blancs contre trois, donc un futur pion passé. Aile dame : la majorité noire est doublée. En échange, les Noirs ont deux fous. Voilà les trois questions à te poser : les pions, les pièces, les rois. [%csl Ge5,Gc8,Gf8] }`,
    ),
    chapter(
      "Le roi le plus rapide",
      "r4rk1/pp4pp/2n2qb1/1N1pp3/5P2/3P1NP1/PP1Q3P/R3R1K1 w - - 0 18",
      `{ Capablanca – Réti, New York 1924. Capablanca va échanger les dames et presque tout le reste. Il a vu une chose avant les autres : son roi arrivera le premier. Trait aux Blancs. [%csl Gg1] }
      18. Nc3 { Le cavalier recule en attaquant d5. }
      18... d4 { Les Noirs gagnent de l'espace. Mais ce pion devra être gardé. [%csl Rd4] }
      19. Ne4 { Le cavalier attaque la dame. }
      19... Bxe4 { Échange. }
      20. Rxe4 { Reprise. La tour vise d4. [%cal Ge4d4] }
      20... exf4 { Les Noirs prennent. }
      21. Rxf4 { Repris. La tour attaque la dame et d4. }
      21... Qd6 { Défense. }
      22. Re1 { La deuxième tour arrive. }
      22... Rxf4 { Échange. }
      23. Qxf4 { Capablanca propose les dames. }
      23... Qxf4 { Accepté. Tout va dépendre des rois. }
      24. gxf4 { Les pions blancs sont abîmés : f et h isolés. Et pourtant ce sont surtout les Noirs qui devront défendre. d4 est loin de ses amis. [%csl Rd4] }
      24... Kf8 { Le roi se rapproche. }
      25. Re4 { La tour attaque d4 et coupe le roi. [%csl Ge4] }
      25... Re8 { Opposition. }
      26. Kf2 { Le roi monte. }
      26... h6 { Un coup de trop. Le roi devait se presser. }
      27. Ne5 { Le cavalier propose un échange. }
      27... Nxe5 { Accepté. }
      28. fxe5 { Le pion e5 est passé. [%csl Ge5] }
      28... Kf7 { Le roi vient. }
      29. Kf3 { Le blanc aussi. Il défend e4. }
      29... Rd8 { La tour garde d4. }
      30. Rg4 { Attaque de g7 et d4. [%cal Gg4g7,Gg4d4] }
      30... g5 { Défense, mais ce pion devient une cible. }
      31. h4 { Tout de suite. [%cal Gh4g5] }
      31... Kg6 { Le roi protège. }
      32. hxg5 { Échange. }
      32... hxg5 { Reprise. }
      33. Ke4 { Le roi est au centre. Il attaque d4 et soutient e5. [%csl Ge4] }
      33... Kh5 { Le roi noir chasse la tour, en s'éloignant du pion passé. }
      34. Rg1 { Elle recule. Elle vise g5. }
      34... Kh4 { Une erreur : Kg6 devait revenir. }
      35. e6 { Le pion part. }
      35... g4 { Celui des Noirs aussi. }
      36. e7 { Attaque de la tour. Les Noirs abandonnent. [%cal Ge7d8] }
      36... Re8 { Si elle bloque, }
      37. Kf5 { le roi attaque g4 par derrière. }
      37... Rxe7 { Les Noirs prennent. }
      38. Rxg4+ { Un échec. }
      38... Kh3 { Attaque de la tour. }
      39. Rxd4 { Un pion, puis un autre. }
      39... Rh7 { La tour s'active. }
      40. Ra4 { Et a7 tombe à son tour. Capablanca a accepté des pions laids, parce que son roi était mieux placé. }`,
    ),
    chapter(
      "Échanger pour jouer contre un pion",
      "r2q1rk1/p4ppp/n4n2/2p5/2p5/P3PN2/5PPP/R1BQ1RK1 w - - 0 14",
      `{ Geller – Keres, match des Candidats 1962. Keres a des pions c doublés, mais passés. Il propose les dames : sans elles, ses cavaliers n'auront plus rien à craindre. Trait aux Blancs. [%csl Rc4,Yc5] }
      14. Qa4 { Attaque du cavalier et de c4. [%cal Ga4a6,Ga4c4] }
      14... Nc7 { Il se sauve et rend le pion. }
      15. Qxc4 { Pris. }
      15... Qd5 { Voilà l'idée. La dame propose l'échange. [%cal Gd5c4] }
      16. Qc2 { Refus. }
      16... Ne6 { Le cavalier garde c5. [%cal Ge6c5] }
      17. Bb2 { Développement. }
      17... Qe4 { Keres insiste. [%csl Ge4] }
      18. Rfc1 { Geller accepte. }
      18... Qxc2 { Échange. }
      19. Rxc2 { Attaque de c5. Mais il est bien gardé. }
      19... Nd5 { Un cavalier au centre. [%csl Gd5,Ge6] }
      20. Be5 { Le fou vise g7. }
      20... Rfd8 { Développement. }
      21. Kf1 { Le roi approche : c'est une finale. }
      21... f6 { Le fou est chassé. }
      22. Bg3 { Il recule. Il n'a plus grand-chose à attaquer. }
      22... Rd7 { Les tours vont doubler. }
      23. Nd2 { Vers c4 ou e4. }
      23... Rc8 { Défense de c5. }
      24. Rac1 { Attaque de c5. [%cal Gc1c5] }
      24... Nb6 { Le cavalier garde a4 et c4. }
      25. Ne4 { Troisième attaquant. }
      25... Na4 { Troisième défenseur. }
      26. Rc4 { Attaque du cavalier. }
      26... Nb6 { Retour, avec attaque. }
      27. R4c3 { La tour recule. }
      27... Rd5 { La tour prend la cinquième rangée. [%cal Gd5c5] }
      28. Ke2 { Le roi vient. }
      28... f5 { Le cavalier est chassé. }
      29. Nd2 { Il recule. }
      29... Re8 { Keres change d'aile. }
      30. Rd3 { Les Blancs échangent. }
      30... f4 { Le fou est attaqué. [%cal Gf4g3,Gf4e3] }
      31. Rxd5 { Échange. }
      31... Nxd5 { Reprise. }
      32. exf4 { Pris. }
      32... Nexf4+ { Un échec. Les cavaliers dansent autour du roi. [%csl Gd5,Gf4] }
      33. Kf3 { Le roi attaque f4. }
      33... Nd3 { Le cavalier attaque f2 et la tour. [%cal Gd3c1,Gd3f2] }
      34. Rc4 { Défense. }
      34... h5 { Un coup calme. Il menace h4. }
      35. Re4 { La faute, dans une position presque égale. Bd6 tenait. }
      35... Ne1+ { Un échec, et la tour e4 est protégée par le roi seulement. Les Blancs abandonnent. [%cal Ge1f3,Ge8e4] }
      36. Ke2 { Si le roi attaque le cavalier, }
      36... Nc3+ { une fourchette. [%cal Gc3e2,Gc3e4] }
      37. Kxe1 { Il en prend un, }
      37... Nxe4 { l'autre prend la tour. }
      38. Bf4 { Le fou se sauve. }
      38... Nc3+ { Une qualité de plus. Les dames gênaient les cavaliers. Sans elles, ils ont tout contrôlé. }`,
    ),
    chapter(
      "Refuser de défendre, et mieux finir",
      "rnbqr1k1/ppp2ppp/8/3p4/4n3/2PN4/PPP1BPPP/R1BQ1RK1 w - - 0 9",
      `{ Edward Lasker – Marshall, Lake Hopatcong 1926. L'échange des dames a lieu très tôt. Les pions noirs vont être doublés. Mais Marshall a les pièces actives. Trait aux Blancs. [%csl Ge4,Rd5] }
      9. Nf4 { Attaque de d5. }
      9... c6 { Défense. }
      10. Be3 { Développement. }
      10... Nd6 { Le cavalier se replie, la tour e8 respire. [%cal Ge8e3] }
      11. Bd3 { Attaque de h7. }
      11... Bf5 { Marshall échange les attaquants. }
      12. Qf3 { Les Blancs veulent autre chose. }
      12... Be4 { Attaque de la dame. [%cal Ge4f3] }
      13. Qh3 { Elle vise h7. }
      13... Qd7 { L'échange, au bon moment. [%cal Gd7h3] }
      14. Bc5 { Attaque du cavalier. Mais le fou s'avance loin. }
      14... Qxh3 { Les dames partent. }
      15. Nxh3 { Le cavalier est au bord : première conséquence. [%csl Rh3] }
      15... Nc4 { Attaque de b2. }
      16. Bxc4 { Les Blancs échangent. }
      16... dxc4 { Des pions doublés. Mais le fou e4 domine, et le cavalier h3 est loin de tout. [%csl Ge4] }
      17. Rac1 { Défense de c2. Une tour passive : deuxième conséquence. }
      17... Nd7 { Développement avec attaque. }
      18. Bd4 { Le fou recule. }
      18... h6 { Contre Ng5. }
      19. Rfd1 { Développement. }
      19... Bf5 { Attaque de h3 et c2. }
      20. Nf4 { Le cavalier sort. }
      20... g5 { Il est chassé. [%cal Gg5f4] }
      21. Nh5 { Vers f6. }
      21... Bg4 { La fourchette : le cavalier et la tour. [%cal Gg4h5,Gg4d1] }
      22. Be3 { L'erreur. Ng7 posait plus de problèmes. }
      22... Re7 { La tour se met à l'abri de l'échec en f6 et garde d7. }
      23. Rxd7 { Les Blancs donnent la qualité. Si la tour reprend, un échec en f6 fait une fourchette. }
      23... Bxd7 { Pris. }
      24. h4 { Ils ouvrent. }
      24... gxh4 { Pris. }
      25. Bxh6 { Un pion. }
      25... Bf5 { Le fou garde ses cases et attaque c2. }
      26. Rd1 { Un échec en f6 résistait mieux. }
      26... Re6 { Attaque du fou. }
      27. Bg5 { Il se sauve. }
      27... Bg4 { Encore la fourchette. Les Blancs abandonnent. [%cal Gg4h5,Gg4d1] }
      28. f3 { S'ils attaquent le fou, }
      28... Bxh5 { une pièce tombe. }
      29. Bxh4 { Un pion. }
      29... Rf8 { La tour défend la dernière rangée. }
      30. Kf2 { Le roi sort. }
      30... Bg6 { Une tour de plus contre un pion. Les pions doublés n'ont pas compté. Les pièces mal placées, si. }`,
    ),
    chapter(
      "Simplifier avec un petit plus",
      "r1bn1rk1/2q1bppp/p2p1n2/1ppPp3/4P3/2P2N1P/PPBN1PP1/R1BQR1K1 w - - 1 14",
      `{ Capablanca – Vidmar, New York 1927. Capablanca voit une suite d'échanges. Au bout, il aura un pion de plus et les pions noirs seront faibles. Trait aux Blancs. [%csl Rb5,Yd5] }
      14. a4 { Attaque de b5. }
      14... b4 { Les Noirs avancent. }
      15. Nc4 { Le cavalier prend la case libérée. [%csl Gc4] }
      15... a5 { Pour garder b4. }
      16. Nfxe5 { Une petite combinaison : si le pion d6 prend, le pion d5 avance. [%cal Gc4d6] }
      16... Ba6 { Les Noirs attaquent c4. }
      17. Bb3 { Défense. }
      17... dxe5 { Une pièce, pour l'instant. }
      18. d6 { La fourchette. [%cal Gd6c7,Gd6e7] }
      18... Bxd6 { Le fou prend. }
      19. Qxd6 { Capablanca propose les dames. Il pouvait garder la tension, mais il a compté la finale. }
      19... Qxd6 { Accepté. }
      20. Nxd6 { Le cavalier est fort. e5 et c5 sont faibles. [%csl Re5,Rc5,Ra5] }
      20... Nb7 { Échange proposé. }
      21. Nxb7 { Accepté. }
      21... Bxb7 { Attaque de e4. }
      22. cxb4 { Un pion. }
      22... cxb4 { Repris. Les Noirs ont trois faiblesses : a5, b4 et e5. [%csl Ra5,Rb4,Re5] }
      23. f3 { e4 est solide. Le fou b7 ne mord sur rien. }
      23... Rfd8 { Développement. }
      24. Be3 { Le fou va attaquer a5. [%cal Ge3b6] }
      24... h6 { Un trou. }
      25. Red1 { La colonne ouverte. }
      25... Bc6 { Attaque de a4. }
      26. Rac1 { Attaque du fou. }
      26... Be8 { Il recule. }
      27. Kf2 { Le roi au centre. }
      27... Rxd1 { Échange. }
      28. Rxd1 { Les Blancs gardent la seule colonne ouverte. }
      28... Rc8 { L'autre pour les Noirs. }
      29. g4 { Les Blancs gagnent de l'espace. L'ordinateur préfère prendre a5 sans attendre. }
      29... Bd7 { Attaque de a4 et g4. }
      30. Bb6 { Attaque de a5. [%cal Gb6a5] }
      30... Be6 { Échange proposé. }
      31. Bxe6 { Accepté. }
      31... fxe6 { Encore un pion faible. [%csl Re6,Re5] }
      32. Rd8+ { Le bon échange : la tour noire était la meilleure défense. }
      32... Rxd8 { Accepté. }
      33. Bxd8 { Le fou attaque a5 et f6. }
      33... Nd7 { Défense. }
      34. Bxa5 { Un pion. }
      34... Nc5 { Contre-attaque. }
      35. b3 { Un pion donné pour aller plus vite. }
      35... Nxb3 { Pris. }
      36. Bxb4 { Un autre pion. }
      36... Nd4 { Attaque de f3. }
      37. a5 { Le pion passé part. Les Noirs abandonnent. [%csl Ga5] }
      37... Nb5 { S'il veut l'arrêter, }
      38. Ke3 { le roi arrive. }
      38... Nd4 { Retour. }
      39. Kd3 { Attaque du cavalier. }
      39... Nxf3 { Il prend un pion. }
      40. a6 { Le cavalier est trop loin. }
      40... Kh7 { Rien à faire. }
      41. a7 { Le pion passe. Compte les échanges : presque toutes les pièces y sont passées. Chacun a rapproché Capablanca d'un pion passé. }`,
    ),
    chapter(
      "Entrer en finale avec l'attaque",
      "rn1q1rk1/pppnppbp/6p1/8/2QPP1b1/2N1BN2/PP3PPP/R3KB1R w KQ - 3 9",
      `{ Smyslov – Botvinnik, championnat du monde 1957, 6e partie. Botvinnik échange les dames pour casser la pression. Mais la pression continue sans elles. Trait aux Blancs. [%csl Gc4,Yg4] }
      9. O-O-O { Smyslov soutient d4. }
      9... Nc6 { Attaque de d4. L'ordinateur préfère d'autres coups. }
      10. h3 { Le fou est chassé. }
      10... Bxf3 { Il prend. }
      11. gxf3 { Les Blancs ont deux fous et un centre large. [%csl Gd4,Ge4] }
      11... Nb6 { Attaque de la dame. }
      12. Qc5 { Elle s'installe et gêne tout. [%csl Gc5] }
      12... f5 { Botvinnik attaque le centre. }
      13. Ne2 { Défense de d4. }
      13... Qd6 { L'échange. Il espère respirer. }
      14. e5 { Smyslov ne perd pas de temps. }
      14... Qxc5+ { Les dames disparaissent. }
      15. dxc5 { Le pion attaque le cavalier. Les pions blancs avancent en bloc. }
      15... Nc4 { Attaque de e5 et e3. }
      16. f4 { Protection. }
      16... Rfd8 { Développement. }
      17. Bg2 { La grande diagonale. [%cal Gg2b7] }
      17... Nxe3 { Les Noirs échangent un fou. }
      18. fxe3 { Reprise. Le fou g7, lui, est mangé par e5. [%csl Rg7] }
      18... Nb4 { Attaque de a2. }
      19. Bxb7 { Un pion. }
      19... Rab8 { Attaque du fou. }
      20. c6 { Une pièce protégée et un pion très avancé. [%csl Gc6] }
      20... Kf7 { Le roi s'approche. }
      21. Nd4 { Le cavalier entre. }
      21... e6 { Les Noirs gardent f5. }
      22. Nb5 { Attaque de c7 et a7. [%cal Gb5c7,Gb5a7] }
      22... Nd5 { L'erreur. g5 était nécessaire. }
      23. Rxd5 { Smyslov donne la qualité pour garder l'initiative. }
      23... exd5 { Pris. }
      24. Nxc7 { Attaque de d5. [%cal Gc7d5] }
      24... Rdc8 { Les Noirs cherchent à rendre du matériel. }
      25. Bxc8 { Pris. }
      25... Rxc8 { Attaque du cavalier. }
      26. Nxd5 { Il se sauve avec un pion. }
      26... Rxc6+ { Repris. La poussière retombe : deux pions de plus pour les Blancs. }
      27. Kd2 { Le roi sort. }
      27... Ke6 { Attaque du cavalier. }
      28. Nc3 { Il recule. Botvinnik abandonne : le fou g7 n'a aucun avenir. [%csl Rg7] }
      28... Bf8 { S'il change de diagonale, }
      29. Kd3 { le roi blanc avance. }
      29... g5 { Les Noirs cassent. }
      30. Ne2 { Le cavalier garde f4. }
      30... Ra6 { Attaque de a2. }
      31. Nd4+ { Un échec, et f5 est attaqué. Échanger les dames n'enlève pas les problèmes. Il faut d'abord régler les problèmes. }`,
    ),
    chapter(
      "À retenir",
      "r4rk1/pb1n1ppp/3Pp3/6q1/1p1B4/1B6/PPP3PP/R2Q1RK1 w - - 1 17",
      `{ Avant chaque échange de dames, trois questions : quels pions sont faibles ? Quelles pièces jouent ? Quel roi arrive le premier ?

      Si tu es mieux sur les trois, échange. Si tu es pressé seulement de souffler, méfie-toi.

      Dernier test : Fischer – Olafsson, Stockholm 1962. Les Blancs ont un pion en d6. Avec ou sans les dames, qui est mieux ? Trait aux Blancs. [%csl Gd6] }
      17. Qe2 { Attaque de e6. }
      17... Bd5 { Les Noirs proposent l'échange des fous. }
      18. Rad1 { Développement. }
      18... Bxb3 { Échange. }
      19. axb3 { Reprise. La tour a8 devra garder a7. }
      19... e5 { Les Noirs attaquent le fou. }
      20. Qb5 { Une contre-attaque : d7, e5 et b4. [%cal Gb5d7,Gb5e5,Gb5b4] }
      20... a6 { L'erreur. Rac8 défendait mieux. }
      21. Qxd7 { Pris. Les Blancs vont perdre le fou d4, mais le compte est bon. }
      21... exd4 { Repris. }
      22. Qf5 { La réponse : les dames doivent partir. Un pion passé vaut plus quand personne ne menace le roi. [%cal Gf5g5] }
      22... Qxf5 { Accepté. }
      23. Rxf5 { La tour est active. }
      23... Rfd8 { Blocage. }
      24. Rxd4 { Un pion. d6 est protégé. [%csl Gd6] }
      24... Rac8 { Attaque de c2. }
      25. Rf2 { Défense. }
      25... a5 { Protection de b4. }
      26. Rfd2 { Les tours derrière le pion. [%cal Gd2d6] }
      26... f6 { Le roi veut venir. }
      27. Rc4 { Échange proposé, et b4 est attaqué. Sans tour, le pion passe. }
      27... Kf7 { Le roi approche. }
      28. Rc7+ { La septième rangée, avec échec. [%csl Gc7] }
      28... Kg6 { Le roi fuit. }
      29. Re7 { Attaque de g7. }
      29... h5 { Une fuite. }
      30. d7 { Le pion est à un pas. }
      30... Rc7 { L'erreur dans une position difficile. Rb8 tenait mieux. }
      31. c4 { Une deuxième idée : le pion c est protégé et passé. }
      31... Kh7 { Une nouvelle erreur. Prendre en passant résistait mieux. }
      32. h4 { Plus de contre-jeu. }
      32... Kg6 { Les Noirs attendent. }
      33. Rd5 { Attaque de h5 et a5. Les Noirs abandonnent. [%cal Gd5h5,Gd5a5] }
      33... f5 { S'ils protègent h5, }
      34. Rd6+ { les Blancs entrent. }
      34... Kh7 { Le roi recule. }
      35. Kf2 { Le roi blanc arrive tranquillement. }
      35... a4 { Un dernier essai. }
      36. bxa4 { Et deux pions passés. Une fois les dames parties, le pion d6 a tout décidé. }`,
    ),
  ],
};
