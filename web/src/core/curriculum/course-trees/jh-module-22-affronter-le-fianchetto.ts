import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur le fou de fianchetto : l'échanger, fermer sa diagonale, ou attaquer son abri.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const AFFRONTER_FIANCHETTO: CourseTree = {
  chapters: [
    chapter(
      "Fou en h6, pion en h5",
      "rnbqk2r/1p2ppbp/p1pp1np1/8/2PPP3/2N1BP2/PP4PP/R2QKBNR w KQkq - 0 7",
      `{ Spassky – Evans, Olympiade de Varna 1962. Les Noirs ont mis leur fou en g7. Il défend le roi et regarde toute la diagonale. Le plan des Blancs tient en deux idées : échanger ce fou avec Fh6, et ouvrir la colonne h avec h4-h5. Trait aux Blancs. [%csl Rg7] [%cal Ge3h6,Gh2h4] }
      7. Qd2 { La dame se place derrière le fou. La batterie vise h6. [%cal Gd2h6] }
      7... b5 { Les Noirs jouent à l'aile dame. }
      8. O-O-O { Le roi blanc part de l'autre côté. Il pourra lancer ses pions roi sans s'affaiblir. [%csl Gc1] }
      8... bxc4 { Les Noirs ouvrent des lignes. }
      9. Bxc4 { Le fou reprend et regarde f7. [%cal Gc4f7] }
      9... O-O { Les Noirs roquent là où les Blancs voulaient attaquer. }
      10. h4 { Le pion part vers h5. Le roi blanc est en c1, donc ce pion ne lui manquera pas. [%cal Gh4h5,Gh5g6] }
      10... d5 { La bonne réaction : répondre au centre. }
      11. Bb3 { Le fou recule sur la même diagonale. }
      11... dxe4 { Les Noirs prennent. }
      12. h5 { Les Blancs n'ont pas le temps de reprendre. [%cal Gh5g6] }
      12... exf3 { Les Noirs prennent encore. Cela ouvre des lignes vers leur propre roi. }
      13. hxg6 { La colonne h s'ouvre. [%cal Gh1h7] }
      13... hxg6 { Les Noirs reprennent. }
      14. Bh6 { Les Blancs échangent le défenseur. L'ordinateur préférait reprendre d'abord en f3. [%cal Gh6g7] }
      14... fxg2 { Un pion près de la dame, qui attaque la tour. [%cal Gg2h1] }
      15. Rh4 { La tour monte, prête à doubler. [%csl Gh4] }
      15... Ng4 { Le cavalier gêne la tour et attaque le fou. }
      16. Bxg7 { Le fou de g7 n'existe plus. Regarde les cases autour du roi : f6 et h6 n'ont plus de vrai gardien. [%csl Rf6,Rh6] }
      16... Kxg7 { Le roi reprend. Il est maintenant à découvert. }
      17. Qxg2 { La dame prend le pion et attaque le cavalier. [%cal Gg2g4] }
      17... Nh6 { La mauvaise défense. Occuper la colonne avec la tour en h8 tenait beaucoup mieux. }
      18. Nf3 { Le cavalier entre dans l'attaque. }
      18... Nf5 { Les Noirs attaquent la tour. }
      19. Rh2 { Elle recule sur sa colonne. [%cal Gd1h1] }
      19... Qd6 { La dame vient aider. }
      20. Ne5 { Le cavalier vise f7 et g6. [%cal Ge5f7,Ge5g6] }
      20... Nd7 { Les Noirs attaquent ce cavalier, mais trop tard. }
      21. Ne4 { Encore une pièce, avec attaque sur la dame. }
      21... Qc7 { Elle s'écarte. }
      22. Rdh1 { Les tours doublent sur la colonne h. Les cases h7 et h8 appartiennent aux Blancs. [%csl Gh1,Gh2] [%cal Gh2h7] }
      22... Rg8 { Le roi prépare sa fuite en f8. }
      23. Rh7+ { L'entrée. [%cal Gh7g7] }
      23... Kf8 { Le roi court. }
      24. Rxf7+ { Le pion f7 tombe, grâce au fou b3. [%cal Gb3f7] }
      24... Ke8 { Encore un pas. }
      25. Qxg6 { La dame entre à son tour, et menace de tout prendre. [%cal Gg6g8] }
      25... Nxe5 { Les Noirs prennent un cavalier. }
      26. Rf8+ { Une découverte : la dame donne aussi échec. Les Noirs abandonnent. [%cal Gg6e8,Gf8e8] }
      26... Kd7 { Le roi n'a que cette fuite raisonnable, }
      27. Qe8# { et c'est mat. Tout a commencé par l'échange du fou de g7. }`,
    ),
    chapter(
      "Quand le fou enfermé se réveille",
      "r1bq1rk1/1pp1npbp/3p2p1/p2Pp3/1PP1Pn2/2N2N2/P4PPP/R1BQRBK1 w - - 0 12",
      `{ Kramnik – Kasparov, Tilbourg 1997. Le fou g7 regarde... son propre pion e5. Tant que e5 et d5 restent en place, il dort. Kasparov voudra le réveiller avec f5-f4. Trait aux Blancs. [%csl Rg7,Re5,Gd5] }
      12. bxa5 { Les Blancs échangent à l'aile dame, leur terrain. }
      12... Rxa5 { Les Noirs reprennent. }
      13. Nd2 { Le cavalier soutient c4 et regarde b3. }
      13... c5 { Les Noirs ferment. }
      14. a4 { Une base pour le cavalier en b5. [%csl Gb5] }
      14... Ra6 { La tour se cache et défend d6. }
      15. Ra3 { Une tour qui servira des deux côtés, le long de la troisième rangée. [%cal Ga3h3] }
      15... g5 { Kasparov soutient f4. }
      16. g3 { Kramnik chasse le cavalier. [%cal Gg3f4] }
      16... Nh3+ { Il préfère s'échanger. }
      17. Bxh3 { Les Blancs prennent. }
      17... Bxh3 { Les Noirs ont les deux fous, mais celui de g7 dort encore. }
      18. Qh5 { La dame attaque g5 et h3. [%cal Gh5g5,Gh5h3] }
      18... Qd7 { Le fou est défendu. }
      19. Qxg5 { Un pion. }
      19... h6 { La dame est chassée. }
      20. Qe3 { Elle revient, avec h6 et c5 en vue. }
      20... f5 { Voilà le jeu noir. Le fou g7 veut de l'air. [%cal Gf5f4] }
      21. Qe2 { Une case plus sûre. }
      21... f4 { L'attaque commence. }
      22. Nb5 { Le cavalier prend sa case et vise d6. [%csl Gb5] [%cal Gb5d6] }
      22... Kh7 { Le roi quitte la colonne g. }
      23. gxf4 { Les Blancs ouvrent, une décision discutable : le fou va respirer. }
      23... exf4 { La diagonale s'est ouverte d'un coup. Le fou g7 voit jusqu'à a1. [%csl Gg7] [%cal Gg7a1] }
      24. Kh1 { Le roi libère la colonne g pour la tour. }
      24... Bg4 { Attaque de la dame. }
      25. Nf3 { Le cavalier se met entre les deux. }
      25... Ng6 { Vers e5, la case que le pion vient de quitter. [%cal Gg6e5] }
      26. Rg1 { La tour attaque le fou. Et derrière lui, il y a toute la colonne g. [%cal Gg1g4] }
      26... Bxf3+ { Une erreur. Les Noirs donnent le fou qui gardait les cases blanches. }
      27. Qxf3 { La dame blanche est active d'un coup. }
      27... Ne5 { Le cavalier prend la belle case, avec attaque sur la dame. }
      28. Qh5 { Elle passe du bon côté. [%cal Gh5h6] }
      28... Qf7 { Les Noirs proposent les dames. }
      29. Qh3 { Refusé. Sans dames, le roi noir serait tranquille. }
      29... Nxc4 { Un pion de trop. Le cavalier quitte la défense. Il fallait une tour en g8. }
      30. Rf3 { Enfin, la tour a3 arrive à l'aile roi, par la troisième rangée. [%cal Gf3f4] }
      30... Be5 { Le fou défend f4, mais il quitte son roi. C'est une nouvelle faute. [%csl Rg7] }
      31. Nc7 { Le cavalier attaque la tour et vise e6. [%cal Gc7a6,Gc7e6] }
      31... Rxa4 { La tour se sauve en prenant. }
      32. Bxf4 { Tout s'ouvre, et les Noirs abandonnent. }
      32... Bxf4 { S'ils prennent le fou, }
      33. Ne6 { le cavalier attaque la tour et le fou. }
      33... Rg8 { La tour cherche un échange, }
      34. Rxg8 { les Blancs prennent, et le fou f4 reste attaqué deux fois. Un fianchetto sans son fou ne protège plus personne. }`,
    ),
    chapter(
      "Laisser le fou regarder son pion",
      "rnbr2k1/pp3pbp/2p3p1/3Pp3/4P3/4BP2/PP4PP/R3KBNR w KQ - 0 11",
      `{ Botvinnik – Tal, championnat du monde 1961, 13e partie. Botvinnik a choisi une méthode calme : échanger en e5, puis échanger les dames. Regarde le fou g7 : son pion e5 est fixé juste devant lui. Trait aux Blancs. [%csl Rg7,Re5,Ge4] }
      11. Bc4 { Le fou défend d5. }
      11... b5 { Les Noirs le chassent. }
      12. Bb3 { Il reste sur la diagonale. }
      12... Bb7 { Attaque de d5. }
      13. O-O-O { Sans dames, ce roque ne craint pas grand-chose. La tour soutient d5. [%cal Gd1d5] }
      13... c5 { Une décision importante. Les Noirs auraient dû prendre en d5. Maintenant, les Blancs ont un pion passé défendu. [%csl Gd5] }
      14. Bc2 { Le fou recule pour laisser passer les pions. }
      14... Nd7 { Développement. }
      15. Ne2 { Vers c3. [%cal Ge2c3] }
      15... Bf8 { Le coup est un aveu : le fou n'avait rien à faire en g7. [%csl Rf8] }
      16. Nc3 { Attaque de b5. [%cal Gc3b5] }
      16... a6 { Défendu. }
      17. b3 { Les Blancs freinent c5-c4. }
      17... Rac8 { Les Noirs insistent. }
      18. Bd3 { Encore une pression sur b5. }
      18... Nb6 { Le cavalier regarde d5. }
      19. Be2 { Le fou libère la colonne d. }
      19... Rd6 { Blocage du pion d. }
      20. Kb2 { Le roi se prépare. Il est une pièce de défense. }
      20... f5 { Tal cherche du jeu. }
      21. Rc1 { La tour fait face à c5. [%cal Gc1c5] }
      21... Rf6 { Une imprécision : la tour ne bloque plus. }
      22. a4 { Botvinnik attaque la chaîne b5-c5. [%cal Ga4b5] }
      22... bxa4 { Les Noirs prennent. }
      23. bxa4 { Les Blancs aussi. La case b5 est à eux. [%csl Gb5] }
      23... a5 { Les Noirs fixent a4, mais donnent b5 pour toujours. }
      24. Kc2 { Le roi laisse la colonne b à ses tours. }
      24... c4 { Les Noirs ouvrent une diagonale pour le fou f8. }
      25. Rb1 { Attaque du cavalier. [%cal Gb1b6] }
      25... Bb4 { Il attaque le cavalier c3. }
      26. Na2 { Il s'écarte et attaque le fou. [%cal Ga2b4] }
      26... Bc5 { Tal propose l'échange. }
      27. Bxc5 { Accepté. L'ancien fou de fianchetto disparaît, sans avoir joué un rôle. }
      27... Rxc5 { Repris. }
      28. Nc3 { Le cavalier revient garder a4 et b5. }
      28... Bc8 { Le fou cherche la case d7. }
      29. Rb2 { Les tours vont doubler. [%cal Gh1b1] }
      29... Bd7 { Attaque de a4. }
      30. Rhb1 { Les Blancs laissent le pion et prennent la colonne. [%csl Gb1,Gb2] [%cal Gb2b8] }
      30... Bxa4+ { Les Noirs se servent. }
      31. Nxa4 { Échange. }
      31... Nxa4 { Repris, avec attaque de la tour b2. }
      32. Rb8+ { Mais la tour entre avec échec. [%cal Gb8g8] }
      32... Kg7 { Le roi avance. }
      33. R1b7+ { Les deux tours sont dans la place. }
      33... Rf7 { Le seul moyen de défendre. }
      34. d6 { Le pion passé se met en route. [%csl Gd6] [%cal Gd6d8] }
      34... Rxb7 { Échange. }
      35. Rxb7+ { Une tour blanche reste sur la septième. }
      35... Kf6 { Le roi veut arrêter le pion. }
      36. Rxh7 { Un pion tombe. }
      36... Rc8 { Une défense passive. }
      37. d7 { À une case de la dame. }
      37... Rd8 { Bloqué, mais la tour est condamnée à rester là. [%csl Rd8] }
      38. Bxc4 { Encore un pion. }
      38... Nc5 { Attaque de d7. }
      39. Rf7+ { Un échec pour gagner du temps. }
      39... Kg5 { Forcé. }
      40. Bb5 { Le fou défend le pion d7. [%cal Gb5d7] }
      40... fxe4 { Les Noirs se raccrochent. }
      41. fxe4 { Repris. Les Noirs abandonnent. }
      41... Rb8 { S'ils attaquent le fou, }
      42. Re7 { la tour garde le pion et vise e5. }
      42... Kf4 { Le roi noir s'approche, }
      43. Bc6 { tout reste défendu. }
      43... Nxd7 { Les Noirs doivent donner une pièce, }
      44. Rxd7 { et la finale est gagnée. Botvinnik n'a jamais attaqué le fou g7. Il lui a juste laissé son pion e5 devant les yeux. }`,
    ),
    chapter(
      "Enfermer le fou dans le coin",
      "r1br2k1/ppq1ppbp/2n3p1/2p5/2BPP3/2P1B3/P3NPPP/2RQ1RK1 w - - 8 12",
      `{ Geller – Smyslov, Candidats 1965, 5e partie. Une défense Grünfeld. Le fou g7 presse d4. Geller ne va pas seulement défendre : il attaque les pions qui entourent ce fou. Trait aux Blancs. [%csl Rg7,Gd4] [%cal Gf2f4,Gf4f5] }
      12. f4 { Le pion prépare f5. [%cal Gf4f5] }
      12... e6 { Les Noirs s'y opposent. }
      13. Kh1 { Le roi quitte la diagonale de la dame et du fou. }
      13... b6 { Développement du fou c8. }
      14. f5 { Quand même ! Un pion offert pour ouvrir la colonne f. [%csl Gf5] [%cal Gf1f7] }
      14... Na5 { Attaque du fou. }
      15. Bd3 { Il regarde le roi. }
      15... exf5 { Les Noirs prennent. }
      16. exf5 { Repris. Le pion f5 attaque g6, la maison du fou. [%cal Gf5g6] }
      16... Bb7 { Le fou prend la grande diagonale. }
      17. Qd2 { Le plan connu : dame et fou vers h6. [%cal Gd2h6] }
      17... Re8 { La tour gêne le fou e3. }
      18. Ng3 { Le cavalier vise e4 et f6. [%cal Gg3e4] }
      18... Qc6 { Une menace contre g2. [%cal Gc6g2] }
      19. Rf2 { Défendu, et la tour prépare le doublement. }
      19... Rad8 { Les Noirs pressent d4. }
      20. Bh6 { Le fou propose l'échange. [%cal Gh6g7] }
      20... Bh8 { Smyslov refuse. Mais dans le coin, ce fou enlève une case à son roi. [%csl Rh8,Rg8] }
      21. Qf4 { La dame se tourne vers le roi. [%cal Gf4f7] }
      21... Rd7 { Défense de f7. }
      22. Ne4 { Le cavalier vise f6 et d6. [%cal Ge4f6] }
      22... c4 { Les Noirs chassent le fou. }
      23. Bc2 { Il reste sur la bonne diagonale. [%cal Gc2h7] }
      23... Rde7 { Attaque du cavalier e4. Garder la dame plus près aurait mieux tenu. }
      24. Rcf1 { Geller laisse le cavalier. Toutes ses pièces visent f7. [%cal Gf1f7,Gf4f7] }
      24... Rxe4 { Les Noirs le prennent et attaquent la dame. }
      25. fxg6 { La dame aussi est laissée ! [%csl Gg6] [%cal Gg6f7,Gg6h7] }
      25... f6 { Le seul moyen de tenir un peu. }
      ( 25... Rxf4 { Si les Noirs prennent la dame, } 26. gxh7# { c'est mat. Le fou h8 et le fou h6 enlèvent toutes les cases au roi. [%csl Rg8,Rh8] } )
      26. Qg5 { La dame garde l'attaque. La placer en g3 était encore plus fort. }
      26... Qd7 { Défense de g7 et h7. }
      27. Kg1 { Un coup calme : g2 n'est plus menacé avec échec. }
      27... Bg7 { Le fou revient, trop tard. L'ordinateur préfère mettre le fou b7 en c6, mais tout est déjà très difficile. }
      28. Rxf6 { La colonne f livre son gain. [%cal Gf6f8] }
      28... Rg4 { Attaque de la dame. }
      29. gxh7+ { Un échec d'abord. }
      29... Kh8 { Le roi rejoint le coin où était son fou. [%csl Rh8] }
      30. Bxg7+ { Le fou de fianchetto disparaît enfin. }
      30... Qxg7 { Repris. }
      31. Qxg4 { Les Noirs abandonnent. Compte ce qui reste. }
      31... Be4 { S'ils cherchent une astuce, }
      32. Bxe4 { le fou prend, }
      32... a6 { les Noirs n'ont plus rien, }
      33. Qxg7+ { et les Blancs simplifient. }
      33... Kxg7 { Le roi reprend, }
      34. Rf7+ { la tour suit, et tout est fini. Le fou g7 avait trois ennemis : un pion f, un fou en h6 et un coin trop étroit. }`,
    ),
    chapter(
      "Le danger : une diagonale ouverte",
      "r1b2rk1/pp1n1pbp/1qpp2p1/4p1B1/2PPP1n1/2N2NP1/PP3PBP/R2Q1RK1 w - - 4 11",
      `{ Botvinnik – Smyslov, championnat du monde 1954, 14e partie. Cette fois, regarde ce qui arrive quand on laisse le fou g7 s'ouvrir. Pour l'instant, le pion e5 bouche la diagonale. Trait aux Blancs. [%csl Rg7,Re5] }
      11. h3 { Les Blancs chassent le cavalier. }
      11... exd4 { Smyslov laisse la pièce et ouvre la diagonale. [%csl Gg7] [%cal Gg7d4] }
      12. Na4 { Un coup intermédiaire contre la dame. }
      12... Qa6 { Elle attaque le cavalier et c4. [%cal Ga6a4,Ga6c4] }
      13. hxg4 { Les Blancs prennent le cavalier. }
      13... b5 { Et voilà la réponse : le cavalier a4 est attaqué, il n'a pas de bonne case. [%cal Gb5a4] }
      14. Nxd4 { Les Blancs prennent au centre. }
      14... bxa4 { La pièce est rendue. }
      15. Nxc6 { Botvinnik gagne un pion. }
      15... Qxc6 { La dame prend. }
      16. e5 { Un coup rusé : le fou g2 attaque la dame, et derrière elle la tour. [%cal Gg2c6,Gg2a8] }
      16... Qxc4 { Smyslov laisse la tour ! Il compte sur ses fous. }
      17. Bxa8 { Les Blancs la prennent. Leur propre fou de fianchetto a quitté le roi. [%csl Rg1] }
      17... Nxe5 { La diagonale du fou g7 est libre pour de bon. Le cavalier vise f3. [%cal Gg7b2,Ge5f3] }
      18. Rc1 { Attaque de la dame. }
      18... Qb4 { Elle s'écarte. }
      19. a3 { Encore attaquée. }
      19... Qxb2 { Elle prend un pion, soutenue de loin par le fou g7. [%cal Gg7b2] }
      20. Qxa4 { Les Blancs reprennent un pion. }
      20... Bb7 { Le fou attaque a8. Le combat se joue sur les cases blanches autour du roi blanc. [%cal Gb7a8] }
      21. Rb1 { La faute décisive. Il fallait échanger les fous en b7, et la partie restait égale. }
      21... Nf3+ { Smyslov donne sa dame ! [%cal Gf3g1] }
      22. Kh1 { Le roi s'écarte. }
      22... Bxa8 { Le fou prend la grande diagonale blanche. [%csl Ga8] [%cal Ga8h1] }
      23. Rxb2 { Les Blancs prennent la dame. }
      23... Nxg5+ { Un échec à la découverte du fou a8, et un fou de gagné. [%cal Ga8h1] }
      24. Kh2 { Le roi sort. }
      24... Nf3+ { Encore un échec, pour revenir sur la bonne case. }
      25. Kh3 { Le roi monte. }
      25... Bxb2 { Le fou g7 encaisse. Compte : tour et trois pièces légères contre dame et tour. [%csl Gb2,Ga8] }
      26. Qxa7 { Les Blancs prennent un pion et attaquent a8. }
      26... Be4 { Le fou se place au centre. }
      27. a4 { Leur seul espoir : le pion passé. }
      27... Kg7 { Smyslov ne se presse pas. }
      28. Rd1 { Attaque de d6. }
      28... Be5 { Les deux fous au centre. Ils contrôlent tout. [%csl Ge4,Ge5] }
      29. Qe7 { Une perte de temps. La dame serait mieux près de son roi. }
      29... Rc8 { La tour entre dans l'attaque. [%cal Gc8c2] }
      30. a5 { Le pion court. }
      30... Rc2 { La tour vise f2. [%cal Gc2f2] }
      31. Kg2 { Le roi défend f2. }
      31... Nd4+ { Une nouvelle découverte, celle du fou e4. [%cal Ge4g2] }
      32. Kf1 { Forcé ou presque. }
      32... Bf3 { Attaque de la tour d1. [%cal Gf3d1] }
      33. Rb1 { Elle s'écarte. }
      33... Nc6 { Le cavalier attaque la dame et a5. Les Blancs abandonnent. [%cal Gc6e7,Gc6a5] }
      34. Qg5 { La dame s'écarte, }
      34... Nxa5 { et le dernier espoir disparaît. Les Blancs ont ouvert la porte au fou g7, puis leur fou g2 est parti chercher une tour. }`,
    ),
    chapter(
      "Un pion en e5 ferme la porte",
      "1rbqr1k1/1ppn1pbp/p2p1np1/4p3/2PP4/BPN1P1P1/P3NPBP/R2Q1RK1 w - - 0 11",
      `{ Botvinnik – Smyslov, championnat du monde 1954, 16e partie. Les deux joueurs ont un fou de fianchetto, et ces fous ne se regardent pas. Le fou g7 vise vers a1 ; celui des Blancs vise b7. La question : qui bloquera l'autre ? Trait aux Blancs. [%csl Gg2,Rg7] [%cal Rg7a1,Gg2b7] }
      11. dxe5 { Botvinnik ouvre le centre. }
      11... Nxe5 { Les Noirs reprennent avec une pièce. }
      12. c5 { Une rupture. Le fou a3 soutient le pion, qui attaque d6. [%cal Gc5d6] }
      12... dxc5 { Les Noirs prennent. Un peu trop obéissant. }
      13. Bxc5 { Le fou est au centre. }
      13... b6 { Chassé. }
      14. Qxd8 { L'échange des dames. Les Blancs visent la finale. }
      14... Rxd8 { Repris. }
      15. Bd4 { Le fou se met face à celui de g7. Un fou en d4 bloque la diagonale. [%csl Gd4] [%cal Gd4g7] }
      15... Re8 { La tour soutient e5. }
      16. e4 { Les Blancs prennent le centre. }
      16... Bb7 { Le deuxième fou noir vise e4. }
      17. f4 { Les pions avancent. Le cavalier est chassé. [%cal Gf4e5] }
      17... Neg4 { Une imprécision : il sera chassé encore. }
      18. h3 { Voilà. }
      18... c5 { Les Noirs contre-attaquent le fou. }
      19. Bxf6 { Botvinnik donne son fou contre un cavalier. Pourquoi ? Attends deux coups. }
      19... Nxf6 { Les Noirs reprennent. }
      20. e5 { Voici la raison. Le pion chasse le cavalier et ferme la diagonale. Le fou g7 regarde un mur. [%csl Ge5,Rg7] [%cal Ge5f6] }
      20... Bxg2 { Échange des fous des cases blanches. }
      21. Kxg2 { Compte : le dernier fou du plateau est noir, et il est enfermé. }
      21... Nd7 { Attaque de e5. }
      22. Rad1 { La tour attaque le cavalier. [%cal Gd1d7] }
      22... Nf8 { Il recule tout au fond. }
      23. Rd6 { La tour entre et vise b6. [%csl Gd6] [%cal Gd6b6] }
      23... Ne6 { Les Noirs s'activent. }
      24. Ne4 { Le cavalier rejoint la fête. Il vise f6, la case que le fou ne garde plus. [%cal Ge4f6] }
      24... Red8 { Les Noirs cherchent les échanges. }
      25. Rfd1 { La colonne d appartient aux Blancs. }
      25... Bf8 { Le fou s'échappe et attaque la tour. }
      26. Rxd8 { Échange. }
      26... Rxd8 { Repris. }
      27. Rxd8 { Encore. }
      27... Nxd8 { Reste un cavalier de chaque côté, plus un cavalier blanc contre un fou. }
      28. Nf6+ { Un échec sur la case faible. [%csl Gf6] }
      28... Kg7 { Le roi avance. }
      29. Nd5 { Attaque de b6. [%cal Gd5b6] }
      29... b5 { Il avance. }
      30. Nc7 { Attaque de a6. [%cal Gc7a6] }
      30... g5 { Smyslov cherche des échanges de pions. }
      31. Kf3 { Le roi entre dans le jeu. }
      31... gxf4 { Échange. }
      32. gxf4 { Repris. Le mur e5-f4 tient toujours. }
      32... c4 { Les Noirs créent un pion passé. }
      33. bxc4 { Les Blancs prennent. }
      33... bxc4 { Les Noirs aussi. }
      34. Nxa6 { Un pion de plus, et un pion passé sur la colonne a. [%csl Ga2] }
      34... f6 { Enfin, les Noirs attaquent le mur. Trop tard. }
      35. Nc7 { Le cavalier revient. }
      35... fxe5 { Échange. }
      36. fxe5 { Repris. }
      36... Kg6 { Le roi noir vise e5. }
      37. Ke4 { Le roi blanc est le premier. }
      37... Kg5 { Il part vers h3. }
      38. a4 { Le pion passé démarre. [%cal Ga4a8] }
      38... Kh4 { Les Noirs cherchent un pion. }
      39. a5 { Il avance. }
      39... Nc6 { Attaque de a5 et e5. }
      40. a6 { Il avance encore. }
      40... Kxh3 { Un pion pris, mais le temps manque. }
      41. Nb5 { Le cavalier garde a7 et surveille c3. [%cal Gb5c3,Gb5a7] }
      41... c3 { Un dernier essai. }
      42. Nbxc3 { Pris. }
      42... Kg4 { Le roi revient. }
      43. Nd4 { Attaque du cavalier c6. [%cal Gd4c6] }
      43... Na7 { Il bloque. }
      44. Nd5 { Les cavaliers dominent. }
      44... h5 { Le dernier espoir. }
      45. Nf6+ { Un dernier échec, et les Noirs abandonnent. }
      45... Kh4 { Le roi reste près de son pion, }
      46. Nf5+ { un autre échec, }
      46... Kh3 { il s'écarte, }
      47. Nxh5 { et le pion tombe. Il reste deux pions passés aux Blancs. Le coup e4-e5 avait tout décidé. }`,
    ),
    chapter(
      "À retenir",
      "2rqk2r/pp1bppbp/3p1np1/n7/3NP3/1BN1BP2/PPPQ2PP/R3K2R w KQk - 5 11",
      `{ Contre un fianchetto, tu as deux bons outils. Échanger le fou : une dame derrière le tien, puis Fh6. Ou fermer sa diagonale avec un pion solide.

      Une fois le fou parti, regarde les cases de sa couleur : f6 et h6. Et avant de pousser h4-h5, vérifie que ton propre roi n'aura pas besoin de ce pion.

      Dernier test. Bykhovsky – Stein, Kislovodsk 1964. Les Noirs jouent un Dragon, et leur fou g7 est leur meilleure pièce. Trouve le coup. Trait aux Blancs. [%csl Rg7] [%cal Gd2h6] }
      11. Bh6 { Oui. Tout de suite, avant que l'attaque noire commence. [%cal Gh6g7] }
      11... O-O { Les Noirs roquent quand même. }
      12. Bxg7 { Le meilleur défenseur disparaît. }
      12... Kxg7 { Le roi reprend. }
      13. h4 { Le deuxième outil. Le roi blanc est encore au centre et n'a pas besoin de ce pion. [%cal Gh4h5] }
      13... e5 { Les Noirs chassent le cavalier, mais d6 et d5 deviennent faibles. [%csl Rd5,Rd6] }
      14. Nde2 { Il recule. }
      14... Be6 { Échange proposé. }
      15. h5 { Le pion arrive au contact. [%cal Gh5g6] }
      15... Qe7 { Une perte de temps. Prendre le fou b3 était bien meilleur. }
      16. hxg6 { La colonne h s'ouvre. [%cal Gh1h7] }
      16... fxg6 { Les Noirs reprennent. }
      17. Bxe6 { Les Blancs échangent le fou qui gardait d5. }
      17... Qxe6 { Repris. }
      18. Nd5 { Le cavalier saute sur la case faible. En partant, il démasque la dame : elle attaque a5. [%csl Gd5] [%cal Gd2a5,Gd5f6] }
      18... Nxd5 { Les Noirs prennent. }
      19. exd5 { Repris, avec attaque sur la dame. Le cavalier a5 est toujours en l'air. [%cal Gd5e6,Gd2a5] }
      19... Qf7 { Elle s'écarte. }
      20. Qxa5 { Une pièce de plus. }
      20... Rxc2 { Les Noirs cherchent du jeu. }
      21. Rc1 { Les Blancs échangent les attaquants. [%cal Gc1c2] }
      21... Rfc8 { Une deuxième tour en renfort. }
      22. Rxc2 { Une tour. }
      22... Rxc2 { Repris. }
      23. Qd8 { La dame entre par les cases noires, celles que le fou gardait. [%csl Gd8] [%cal Gd8d6] }
      23... Rxb2 { Un pion. }
      24. Kf2 { La tour h1 est libre de passer. [%cal Gh1c1] }
      24... h5 { Les Noirs attendent. }
      25. Rc1 { Elle va vers c7 ou c8. [%cal Gc1c8] }
      25... Qf4 { Un dernier espoir. }
      26. Rc8 { La dame et la tour attaquent la dernière rangée. [%cal Gc8h8] }
      26... Kh6 { Le roi sort. }
      27. Qe7 { Le mat est menacé en h8, et les Noirs abandonnent. [%cal Gc8h8] }
      27... Qh4+ { S'ils donnent échec, }
      28. Qxh4 { la dame blanche prend. Échange le fou, ouvre la colonne, entre par ses cases : c'est toute la leçon. }`,
    ),
  ],
};
