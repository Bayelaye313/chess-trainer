import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur l'échange de pièces : savoir quoi échanger, quoi garder, et ce qui reste après.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const ECHANGE_DE_PIECES: CourseTree = {
  chapters: [
    chapter(
      "Échanger sa bonne pièce contre la seule bonne pièce adverse",
      "2r1kb1r/p3pppp/6b1/4N3/1P4P1/P3P3/1B3P1P/R3K2R w KQk - 1 18",
      `{ Rubinstein – Duras, Vienne 1908. Les dames sont parties et les Blancs ont un pion de plus. Leur cavalier e5 est magnifique. Le fou g6 est la seule pièce noire active. Le fou f8, lui, est enfermé. [%csl Ge5,Rg6,Yf8]

      Pose-toi toujours la même question : après l'échange, que reste-t-il à chacun ? }
      18. Nxg6 { Les Blancs donnent leur beau cavalier. Pourquoi ? Parce que le fou g6 était la seule pièce noire qui jouait. [%cal Ge5g6] }
      18... hxg6 { Il reste aux Noirs un fou f8 sans avenir immédiat. }
      19. Bd4 { Le fou blanc, lui, trouve une grande diagonale. Il attaque a7. [%cal Gd4a7] }
      19... a6 { Le pion se met à l'abri. }
      20. Kd2 { Sans les dames, le roi peut rester au centre. Il relie les tours. }
      20... f6 { Les Noirs préparent e5 pour chasser le fou. }
      21. Rac1 { Deuxième échange proposé. Les Blancs veulent la seule colonne ouverte. [%csl Gc1] }
      21... Rxc1 { Les Noirs acceptent. }
      22. Rxc1 { Et c'est une tour blanche qui occupe la colonne c. La tour h8 et le fou f8 n'ont toujours pas joué. }
      22... e5 { Les Noirs gagnent un temps sur le fou. }
      23. Bc5 { Troisième échange proposé. Le fou f8 allait enfin sortir : on ne lui en laisse pas l'occasion. [%cal Gc5f8] }
      23... Rxh2 { Les Noirs reprennent un pion. Le matériel est maintenant égal. }
      24. Bxf8 { Les Blancs échangent quand même. Ils ont compté ce qui reste. }
      24... Kxf8 { Il reste une tour chacun et cinq pions chacun. Mais regarde l'aile dame : deux pions blancs contre un seul. [%csl Ga3,Gb4,Ra6] }
      25. Ke2 { Le roi protège f2. La tour est libre de partir. }
      25... e4 { Les Noirs prennent la case f3 au roi blanc. }
      26. Rc6 { La tour active attaque a6. [%cal Gc6a6] }
      26... Rg2 { La tour noire cherche ses propres pions. }
      27. Rxa6 { Un pion chacun, mais celui des Blancs libère deux pions passés liés. [%csl Ga3,Gb4] }
      27... Rxg4 { Égalité de matériel, encore. Les pions, eux, ne se valent pas. }
      28. Ra7 { La tour gêne le roi noir, qui ne peut plus passer par la 7e rangée. }
      28... Rg1 { Elle veut passer derrière les pions. }
      29. b5 { Les pions passés partent. }
      29... Rb1 { La tour arrive derrière eux. }
      30. a4 { Ils se soutiennent : a4 protège b5. }
      30... g5 { Les Noirs n'ont pas assez vite un pion passé. }
      31. Rb7 { La tour se place derrière son propre pion. [%cal Gb7b5] }
      31... Ra1 { Les Noirs attaquent a4. }
      32. b6 { Les Blancs l'abandonnent. Un seul pion suffit s'il va au bout. }
      32... Rxa4 { Un pion de pris. }
      33. Ra7 { La tour propose un échange impossible. Sur Rxa7, bxa7 et le pion fait dame. [%cal Ga7a4] }
      33... Rb4 { Les Noirs l'évitent et se placent derrière le pion. }
      34. b7 { Encore une case. }
      34... g4 { Les Noirs n'ont plus de défense. }
      35. Ra8+ { L'échec dégage la case b8. }
      35... Kf7 { Le roi s'écarte. }
      36. b8=Q { Dame. }
      36... Rxb8 { Les Noirs doivent donner leur tour. }
      37. Rxb8 { Une tour contre quelques pions : c'est gagné. }
      37... Ke6 { Le roi noir vient aider ses pions. }
      38. Re8+ { La tour l'éloigne. }
      38... Kf5 { Il reste près de e4. }
      39. Kf1 { Les Noirs abandonnent. Voici pourquoi. }
      39... g3 { Les pions avancent en désespoir de cause. }
      40. fxg3 { Un de moins. }
      40... g5 { Un autre s'avance. }
      41. Kf2 { Le roi blanc arrête tout. }
      41... Kg6 { Le roi noir recule. }
      42. Rxe4 { Trois échanges, trois bonnes réponses : à chaque fois, les Noirs gardaient la moins bonne pièce ou les moins bons pions. }`,
    ),
    chapter(
      "Échanger le gardien du roi",
      "rnbq1rk1/4ppbp/p1p2np1/8/3Pp2P/1BN1BP2/PP1Q2P1/2KR2NR w - - 0 12",
      `{ Spassky – Evans, Olympiade de Varna 1962. Les Noirs ont roqué derrière leur fou g7. Ce fou garde f6, h6 et g7 : c'est le gardien du roi. S'il disparaît, toutes les cases noires autour du roi deviennent libres. [%csl Yg7,Rf6,Rh6] }
      12. h5 { On ouvre d'abord la colonne h. [%cal Gh4h5,Gh1h7] }
      12... exf3 { Les Noirs prennent des pions. }
      13. hxg6 { Les Blancs ne comptent plus les pions, mais les lignes. }
      13... hxg6 { La colonne h est ouverte. [%cal Gh1h8] }
      14. Bh6 { Le coup du plan : échanger le gardien. L'ordinateur préfère reprendre d'abord en f3, mais l'idée est juste. [%cal Gh6g7] }
      14... fxg2 { Un pion de plus pour les Noirs, à une case de la promotion. }
      15. Rh4 { La tour échappe au pion g2 et prépare le doublement sur la colonne h. }
      15... Ng4 { Le cavalier bouche la quatrième rangée et attaque h6. }
      16. Bxg7 { Le gardien disparaît. }
      16... Kxg7 { Le roi doit reprendre lui-même. Il n'a plus de fou devant lui. [%csl Rg7,Rf6,Rh6] }
      17. Qxg2 { La dame reprend le pion et attaque g4. [%cal Gg2g4] }
      17... Nh6 { Le cavalier essaie de remplacer le fou. Il le fait mal. }
      18. Nf3 { Une pièce de plus vers e5 et g5. }
      18... Nf5 { Le cavalier attaque la tour h4. }
      19. Rh2 { Elle recule sur la colonne, prête à être doublée. }
      19... Qd6 { Les Noirs surveillent les cases noires. La dame fait le travail d'un fou : c'est cher payé. }
      20. Ne5 { Le cavalier s'installe et vise g6 et f7. [%cal Ge5g6,Ge5f7] }
      20... Nd7 { Les Noirs veulent l'échanger. }
      21. Ne4 { L'autre cavalier arrive avec un gain de temps sur la dame. [%cal Ge4d6] }
      21... Qc7 { Elle s'éloigne des cases f6 et h6. }
      22. Rdh1 { Les deux tours sont sur la colonne h. [%cal Gh2h7] }
      22... Rg8 { Les Noirs font de la place à leur roi. }
      23. Rh7+ { L'entrée. }
      23... Kf8 { Le roi fuit. }
      24. Rxf7+ { Un pion et une case de moins. }
      24... Ke8 { Il court vers le centre. }
      25. Qxg6 { La dame entre à son tour. La tour f7 menace de donner des échecs découverts. [%cal Gg6e8] }
      25... Nxe5 { Les Noirs prennent un cavalier. Trop tard. }
      26. Rf8+ { Les Noirs abandonnent. Voici la fin. }
      26... Kd7 { Le roi s'enfuit par d7. }
      27. Qe8# { Mat. L'échange de dix coups plus tôt ne gagnait rien en matériel. Il retirait au roi son meilleur défenseur. }`,
    ),
    chapter(
      "Laisser à l'adversaire son mauvais fou",
      "r5k1/p2pn1pp/1p2pp2/3n4/3P1N2/P3BKP1/1PR2P1P/8 b - - 0 22",
      `{ Price – Capablanca, Hastings 1929. Les Noirs ont un pion de plus. Les Blancs ont un fou de cases noires. Capablanca va organiser l'échange de tout le reste, pour ne garder que son cavalier contre ce fou. Trait aux Noirs. [%csl Ye3,Gd5] }
      22... Kf7 { Les dames sont parties : le roi se rapproche du centre. }
      23. Nxd5 { Les Blancs échangent les cavaliers. }
      23... Nxd5 { Le cavalier noir est au centre et aucun pion blanc ne peut le chasser. [%csl Gd5] }
      24. Bf4 { Le fou cherche de l'air. }
      24... Ke7 { Le roi garde les cases d'entrée. }
      25. Bd2 { Il se replace. }
      25... d6 { Les pions noirs prennent les cases e5 et c5. }
      26. g4 { Les Blancs gagnent de l'espace. }
      26... Kd7 { Le roi garde c7 et c8 : la tour blanche n'entrera pas. }
      27. h4 { Un pion blanc de plus sur case noire. Le fou est gêné par ses propres pions. [%csl Rh4,Rd4] }
      27... h6 { Préparation. }
      28. Kg3 { Le roi soutient g4. }
      28... f5 { Les Noirs fixent les pions blancs. }
      29. g5 { Encore une case noire occupée. }
      29... h5 { L'aile roi est fermée. Les pions noirs f5 et h5 sont sur cases blanches : le fou ne pourra jamais les attaquer. [%csl Gf5,Gh5] }
      30. f4 { Quatre pions blancs sur la couleur de leur fou. C'est la définition du mauvais fou. [%csl Rd4,Rf4,Rg5,Rh4] }
      30... Rc8 { Maintenant seulement, Capablanca propose l'échange des tours. }
      31. Rxc8 { Les Blancs acceptent. }
      31... Kxc8 { Il ne reste que cavalier contre mauvais fou. C'est exactement ce que les Noirs voulaient. }
      32. Kf3 { Le roi blanc revient. }
      32... Kd7 { Le roi noir part vers les cases blanches. }
      33. Ke2 { Même direction. }
      33... Kc6 { En route vers d5. }
      34. a4 { Les Blancs empêchent b5. }
      34... Ne7 { Le cavalier laisse sa place au roi. [%cal Gc6d5] }
      35. Be1 { Le fou protège h4. Il ne fait plus rien d'autre. }
      35... Kd5 { Le roi attaque d4. Aucune pièce blanche ne peut lui disputer cette case blanche. [%cal Gd5d4] }
      36. Kd3 { Le roi blanc défend. }
      36... Nc6 { Deuxième attaquant sur d4. [%cal Gc6d4] }
      37. Bg3 { Le fou défend f4, mais pas d4. }
      37... e5 { Les Noirs ouvrent la route à leur pion. }
      38. dxe5 { Les Blancs prennent. }
      38... dxe5 { Les Blancs abandonnent. La suite montre pourquoi. }
      39. Bh2 { Le fou reste derrière ses pions. }
      39... e4+ { Un pion passé protégé, sur case blanche. }
      40. Ke3 { Le roi le bloque. }
      40... Kc4 { Le roi noir entre par le côté. [%csl Gc4] }
      41. g6 { Les Blancs cherchent une ligne pour leur fou. }
      41... Ne7 { Le cavalier va cueillir le pion. }
      42. Bg3 { Attente. }
      42... Nxg6 { Deux pions de plus, et le fou n'attaque toujours rien. Avant d'échanger, regarde les pions : c'est eux qui disent quelle pièce sera bonne. }`,
    ),
    chapter(
      "Échanger jusqu'à une case faible",
      "rq3rk1/2p2ppp/p1n1b3/3pP3/2B1n3/4QN2/PP3PPP/RN1R2K1 w - - 1 15",
      `{ Keres – Euwe, championnat du monde 1948. Les Noirs ont un fou en e6, enfermé derrière le pion d5. Les Blancs ont un cavalier qui rêve de d4. Compte les pièces que Keres échange, et regarde celles qui restent. [%csl Ye6,Gd4] }
      15. Bb3 { Le fou évite d'être pris par le pion d. }
      15... Na5 { Le cavalier noir vient l'échanger. }
      16. Nbd2 { Les Blancs échangent eux aussi un cavalier. }
      16... Nxd2 { Accepté. }
      17. Rxd2 { La tour est développée au passage. }
      17... Nxb3 { Deuxième échange. }
      18. axb3 { Il reste aux Blancs le cavalier f3, aux Noirs le fou e6. [%csl Gf3,Re6] }
      18... Rc8 { Les Noirs préparent c5, pour ne pas garder un pion arriéré en c7. }
      19. Rc1 { Les Blancs surveillent. }
      19... c5 { Les Noirs le poussent quand même : ils donnent un pion pour se libérer. }
      20. Rxc5 { Pris. }
      20... Rxc5 { Une paire de tours s'en va. }
      21. Qxc5 { La dame garde les cases noires. }
      21... Qxb3 { Les Noirs reprennent leur pion. Le matériel est égal. }
      22. Nd4 { Voilà la case. Aucun pion noir ne peut chasser ce cavalier, et le fou e6 ne contrôle que des cases blanches. [%csl Gd4,Re6] }
      22... Qb7 { La dame doit reculer. }
      23. h3 { Un trou d'air pour le roi. Rien ne presse. }
      23... Rd8 { Les Noirs protègent d5. }
      24. Kh2 { Le roi quitte la première rangée. }
      24... g6 { Les Noirs mettent leurs pions sur la couleur de leur fou. }
      25. f4 { Les Blancs soutiennent e5. }
      25... h5 { Encore un pion sur case blanche. Les cases f6 et h6 restent sans défenseur. [%csl Rf6,Rh6] }
      26. Rd3 { La tour cherche une ligne. }
      26... Qd7 { Défense. }
      27. Qb6 { Elle vise a6. [%cal Gb6a6] }
      27... Ra8 { La tour devient un simple garde du corps. }
      28. Ra3 { Deuxième attaquant. }
      28... Qa7 { Les Noirs proposent les dames. }
      29. Qb4 { Les Blancs refusent. La dame blanche est bien plus active que la noire. }
      29... Qd7 { Retour. }
      30. Qa5 { Pression sur a6 et d8. }
      30... Bf5 { Le fou sort enfin. }
      31. Rc3 { La tour prend la colonne ouverte. [%cal Gc3c8] }
      31... Ra7 { Une tour passive de plus. }
      32. Rc5 { Elle attaque d5. }
      32... Be4 { Le fou défend d5 depuis e4. }
      33. Qc3 { La dame et la tour dominent la colonne c. }
      33... Qe7 { L'erreur. La dame et la tour a7 tombent dans la portée du cavalier. }
      34. Nc6 { Fourchette : la dame e7 et la tour a7. Les Noirs abandonnent. [%cal Gc6e7,Gc6a7] }
      34... Qh4 { La dame s'échappe avec une menace. }
      35. Nxa7 { Une tour de plus. }
      35... Qf2 { Un dernier essai. }
      36. Rc8+ { Échec. }
      36... Kh7 { Le roi se cache. }
      37. Qg3 { La dame défend tout. Le cavalier que Keres avait gardé a tout fait : il a dominé, puis il a gagné la tour. }`,
    ),
    chapter(
      "Échanger les tours pour gagner la finale",
      "3r4/2k5/8/2K5/2P5/8/8/3R4 w - - 0 1",
      `{ Une tour et un pion contre une tour. La plupart des coups font nulle ici. Un seul gagne : l'échange. Avant de le jouer, imagine la position sans les tours. Où est ton roi ? [%csl Gc5] }
      1. Rxd8 { Le seul coup qui gagne. [%cal Gd1d8] }
      ( 1. Rh1 { Garder les tours laisse aux Noirs assez de jeu : la position est nulle. } )
      1... Kxd8 { Le roi noir a dû quitter la case c7. Le roi blanc est devant son pion : il va passer. }
      2. Kb6 { Le roi prend les cases b7 et c7. C'est lui qui avance, pas le pion. [%csl Gb7,Gc7] }
      2... Kc8 { Le roi noir se met devant. }
      3. c5 { Le pion suit. }
      3... Kb8 { Les Noirs gardent l'opposition le plus longtemps possible. }
      4. c6 { Encore. }
      4... Kc8 { Il revient devant le pion. }
      5. c7 { Le roi noir doit céder. }
      5... Kd7 { Il n'a pas d'autre case. }
      6. Kb7 { Le pion fait dame au prochain coup. Un échange de tours se juge sur la finale de pions qu'il crée. }`,
    ),
    chapter(
      "Le même échange, avec le roi trop loin",
      "3r4/4k3/8/8/2P5/2K5/8/3R4 w - - 0 1",
      `{ Presque la même position. Cette fois le roi blanc est derrière son pion et le roi noir est plus près. Échange les tours et regarde. [%csl Rc3,Yc4] }
      1. Rxd8 { L'échange qui gagnait tout à l'heure. }
      1... Kxd8 { Le roi blanc est encore loin des cases d'entrée b6, c6 et d6. [%csl Rb6,Rc6,Rd6] }
      2. Kd4 { Il s'approche. }
      2... Kc8 { Le seul coup qui fait nulle. Le roi noir attend de voir où va le roi blanc. }
      ( 2... Kd7 { Ce coup naturel perd ! } 3. Kd5 { Les Blancs ont l'opposition. } 3... Kc7 { Le roi recule. } 4. Kc5 { Toujours l'opposition. } 4... Kd7 { Il cède un côté. } 5. Kb6 { Le roi blanc passe devant son pion : c'est gagné. } )
      3. Kc5 { Le roi blanc avance. }
      3... Kc7 { Les rois sont face à face et c'est aux Blancs de jouer. [%csl Yc5,Yc7] }
      4. Kb5 { Il contourne. }
      4... Kb7 { Les Noirs se remettent en face. }
      5. c5 { Le pion doit avancer, faute de mieux. }
      5... Kc7 { Devant le pion. }
      6. c6 { Encore. }
      6... Kc8 { Tout droit en arrière. }
      7. Kb6 { Le roi blanc s'approche. }
      7... Kb8 { En face, toujours. }
      8. c7+ { Dernier essai. }
      8... Kc8 { Le roi noir s'arrête devant. }
      9. Kc6 { Pat. Une case de différence pour le roi et le même échange ne donne plus que la nulle. }`,
    ),
    chapter(
      "À retenir",
      "5rk1/p4qbp/b3p3/3pPp2/3N1B1Q/2r5/P4PPP/R3R1K1 w - - 6 26",
      `{ Avant chaque échange, réponds à trois questions.

      Qui perd sa meilleure pièce ? Qui garde les bons pions pour ce qui reste ? Et si tout s'échange, qui gagne la finale ?

      Si tu attaques ou si tu as plus d'espace, garde les pièces. Si tu défends, cherche à en échanger.

      Dernier test : Bronstein – Marini, Mar del Plata 1960. Le roi noir est gardé par le fou g7. Le fou a6, lui, regarde dans le vide. Quel échange proposes-tu ? Trait aux Blancs. [%csl Yg7] }
      26. Bh6 { L'échange du gardien. Les Noirs garderont leur moins bon fou. [%cal Gh6g7] }
      26... Rc4 { Les Noirs attaquent le cavalier d4. }
      27. Rad1 { On le protège. }
      27... Bc8 { Le fou revient. Tous les pions noirs du centre sont sur sa couleur. [%csl Rc8,Re6,Rd5,Rf5] }
      28. Bxg7 { Le bon fou noir s'en va. }
      28... Qxg7 { La dame garde le roi à elle seule. }
      29. f4 { Le centre est fermé. Le cavalier d4 ne craint plus rien. }
      29... a6 { Les Noirs attendent. }
      30. Re3 { La tour monte pour attaquer sur la colonne g. }
      30... Qa7 { Clouage sur le cavalier. }
      31. Red3 { On le protège. }
      31... Kh8 { Le roi quitte la colonne g. }
      32. h3 { Une case pour le roi blanc. }
      32... Qf7 { Retour en défense. }
      33. Rg3 { La tour est en place. [%cal Gg3g8] }
      33... Bd7 { Le fou ne trouve pas mieux. }
      34. Kh2 { Le roi sort de tous les échecs. }
      34... Ra4 { Les Noirs cherchent du jeu. }
      35. a3 { Protégé. }
      35... Rc4 { Retour. }
      36. Qh6 { Les cases noires autour du roi sont vides de défenseurs. [%csl Gh6,Gf6] }
      36... Rcc8 { Tout le monde défend. }
      37. Rb1 { Une deuxième porte d'entrée. }
      37... Rb8 { Les Noirs la disputent. }
      38. Rxb8 { Encore un échange : une tour qui défendait s'en va. }
      38... Rxb8 { Reprise. }
      39. Nf3 { Le cavalier part vers g5. }
      39... Qf8 { Les Noirs proposent les dames. }
      40. Ng5 { Les Noirs abandonnent. Leur fou d7 n'aura servi à rien. [%cal Gg5h7,Gg5f7] }
      40... Qg7 { La dame défend h7. }
      41. Qh5 { Les Blancs gardent leur dame : ils attaquent. [%cal Gh5f7] }
      41... Be8 { Le fou défend f7. }
      42. Qh4 { La pression continue. }
      42... Qe7 { Défense. }
      43. Qh6 { Les Noirs sont paralysés. Le bon échange a été fait quinze coups plus tôt. }`,
    ),
  ],
};
