import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur le zugzwang : du plus simple au zugzwang positionnel.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const ZUGZWANG_POSITIONNEL: CourseTree = {
  chapters: [
    chapter(
      "Celui qui joue perd",
      "8/8/6K1/4p3/4P3/2k5/8/8 w - - 0 1",
      `{ Commençons par la forme la plus pure. Deux rois, deux pions bloqués. Chaque roi veut prendre le pion de l'autre. Attention : le premier roi arrivé au contact n'est pas toujours le gagnant. Trait aux Blancs. [%csl Ge4,Re5] }
      1. Kf6 { Le roi attaque e5, mais il reste à distance. Aller en f5 serait une faute grave. [%cal Gf6e5] }
      ( 1. Kf5 { S'il se précipite, } 1... Kd4 { les deux pions sont attaqués et défendus, et c'est aux Blancs de jouer. Leur roi doit partir, et e4 tombe. } )
      1... Kd4 { Les Noirs attaquent e4. }
      2. Kf5 { Maintenant seulement. La position est la même, mais c'est aux Noirs de jouer. [%csl Gf5,Rd4] }
      2... Kc5 { Le roi noir doit lâcher son pion. Il aurait voulu passer son tour, mais les échecs ne le permettent pas. }
      3. Kxe5 { Le pion tombe. }
      3... Kc6 { Le roi revient. }
      4. Ke6 { Le roi blanc passe devant son pion. C'est gagné. [%csl Ge6] [%cal Ge4e8] }
      4... Kc7 { Si les Noirs insistent, }
      5. Ke7 { le roi garde les cases, }
      5... Kc6 { et ne craint rien, }
      6. e5 { le pion n'a plus qu'à courir. Ce moment où tout coup est mauvais s'appelle le zugzwang. }`,
    ),
    chapter(
      "Perdre un temps exprès",
      "1k6/1r6/2K5/Q7/8/8/8/8 w - - 0 1",
      `{ Dame contre tour, une position étudiée par Philidor au XVIIIe siècle. Si c'était aux Noirs de jouer, ils perdraient vite. Mais c'est aux Blancs ! Il faut donc retrouver la même position, avec le trait à l'adversaire. [%csl Gc6,Ga5,Rb7,Rb8] }
      1. Qe5+ { Un échec pour commencer le détour. [%cal Ge5b8] }
      1... Ka7 { Le roi va dans le coin. }
      ( 1... Ka8 { L'autre case mène au même résultat : } 2. Qa1+ { un échec, } 2... Kb8 { le roi revient, } 3. Qa5 { et la position est là. } )
      2. Qa1+ { Encore un échec. [%cal Ga1a7] }
      2... Kb8 { Il revient. }
      3. Qa5 { Et voilà : la même position, mais c'est aux Noirs de jouer. La dame a pris trois coups pour un trajet nul. [%csl Ga5] }
      3... Rb1 { La tour doit quitter son roi. Partout, elle finira par se faire prendre par un double. [%csl Rb1] }
      ( 3... Kc8 { Si le roi bouge, } 4. Qa6 { la tour est clouée, et elle tombe. [%cal Ga6b7,Ga6c8] } )
      4. Qd8+ { La chasse commence. }
      4... Ka7 { Une seule case. }
      5. Qd4+ { La dame se rapproche. }
      5... Ka8 { Le roi va au coin. }
      6. Qh8+ { Un échec de loin. }
      6... Ka7 { Il ressort. }
      7. Qh7+ { Double attaque : le roi et la tour sont sur les lignes de la dame. [%cal Gh7a7,Gh7b1] }
      7... Kb8 { Le roi s'écarte, }
      8. Qxb1+ { et la tour tombe. Aucune menace n'a été jouée. Il a suffi de rendre le trait. }`,
    ),
    chapter(
      "Garder un coup d'attente",
      "8/5pkp/p1b5/4p3/2p5/2N2PP1/PP3K2/8 w - - 1 31",
      `{ Cardoso – Fischer, New York 1957. Une finale avec un cavalier contre un fou. Regarde les pions blancs a2 et b2 : ils n'ont pas encore bougé. Ce sont des réserves de coups, et elles vont décider. Trait aux Blancs. [%csl Ga2,Gb2,Ra6] }
      31. Ke3 { Le roi se centralise. }
      31... h5 { Les Noirs fixent l'aile roi. }
      32. a3 { Les Blancs dépensent un coup de réserve. }
      32... Kg6 { Le roi noir avance. }
      33. Ne4 { L'erreur. L'échange mène à une finale de pions perdue. Placer le cavalier en d1 tenait mieux. }
      33... Bxe4 { Fischer accepte tout de suite. }
      34. Kxe4 { Repris, avec attaque de e5. [%cal Ge4e5] }
      34... f5+ { Fischer laisse e5 ! Il gagne un temps. [%csl Gf5] }
      35. Kxe5 { Pris. Quatre pions contre quatre. }
      35... Kg5 { Les rois se font face, avec le pion f5 entre eux. [%csl Gg5,Re5] }
      36. a4 { Les Blancs essaient d'attendre. }
      36... a5 { Et les Noirs répondent. C'est aux Blancs de jouer, et ils abandonnent : aucun coup n'est bon. [%csl Re5,Rf3,Rg3,Rb2] }
      37. g4 { Si le pion g avance, }
      37... hxg4 { les Noirs prennent, }
      38. f4+ { un échec, }
      38... Kh4 { le roi noir passe, }
      39. Kxf5 { le pion f tombe, }
      39... g3 { mais celui de g court. [%cal Gg3g1] }
      40. Ke5 { le roi ouvre la route à son pion f, }
      40... g2 { à une case, }
      41. b3 { un dernier essai, }
      41... cxb3 { pris, }
      42. f5 { les Blancs courent aussi, }
      42... g1=Q { trop tard. À égalité de pions, Fischer a gagné parce qu'il avait encore un coup d'attente. }`,
    ),
    chapter(
      "Le pion doublé qui sauve un temps",
      "8/p6p/p1k3p1/2pp1p2/2P2P2/bP1K1P1P/3B4/8 w - - 0 36",
      `{ Cobo – Smyslov, La Havane 1962. Les Noirs ont deux pions doublés sur la colonne a. D'habitude, c'est une faiblesse. Ici, ce sera leur réserve de coups. Trait aux Blancs. [%csl Ga6,Ga7] }
      36. Be3 { Le fou attaque c5. [%cal Ge3c5] }
      36... d4 { Smyslov avance avec gain de temps. }
      37. Bd2 { Le fou recule. }
      37... Bb4 { Échange proposé : la finale de pions est bonne pour les Noirs. [%cal Gb4d2] }
      38. Bxb4 { Les Blancs acceptent. }
      38... cxb4 { Le pion b4 devient très gênant : il fixe b3. [%csl Gb4,Rb3] }
      39. Kxd4 { Les Blancs regagnent un pion. }
      39... a5 { Le premier pion a avance. }
      40. c5 { Les Blancs créent un pion passé. }
      40... a4 { Le pion se sacrifie. [%cal Ga4b3] }
      41. bxa4 { Les Blancs prennent. Maintenant, b4 est passé. [%csl Gb4] }
      41... a5 { Et voici le frère jumeau : il protège b4. [%csl Ga5] [%cal Ga5b4] }
      42. Kc4 { Le roi doit surveiller b4, et défendre c5. }
      42... h6 { Un petit coup d'attente. }
      43. h4 { Les Blancs attendent aussi. }
      43... h5 { Le dernier coup d'attente est noir. Tous les pions sont bloqués, et le roi blanc doit bouger. Les Blancs abandonnent. [%csl Rc4] }
      44. Kd4 { Si le roi va au centre, }
      44... b3 { le pion passe devant lui, }
      45. Kc3 { il revient, }
      45... Kxc5 { et le roi noir prend c5. }
      46. Kxb3 { Les Blancs aussi se servent, }
      46... Kd4 { mais le roi noir entre par le centre. [%cal Gd4e3,Ge3f3] }
      47. Kb2 { Le roi blanc est loin, }
      47... Ke3 { et les pions f tombent. Avant une finale de pions, compte les coups d'attente de chaque camp. }`,
    ),
    chapter(
      "Enlever les derniers coups",
      "3Q4/p5k1/1p2p1p1/2p1Pq1p/5P2/5K2/PPP3P1/8 w - - 0 33",
      `{ Geller – Naglis, Moscou 1970. Les dames sont encore là. Geller va les échanger, puis enlever aux Noirs leurs derniers coups utiles, un par un. Trait aux Blancs. [%csl Ge5,Rg6,Rh5] }
      33. Qe7+ { Un échec qui pose une question. }
      33... Qf7 { La mauvaise réponse. Le roi en h8 gardait l'égalité : les Noirs auraient encore eu des échecs. }
      34. Qxf7+ { Geller échange. }
      34... Kxf7 { Reste une finale de pions. Le pion e5 enlève f6 et d6 au roi noir. [%csl Ge5,Rd6,Rf6] }
      35. c4 { Très important : l'aile dame se bloque. }
      35... Kg7 { Le roi noir défend. }
      36. Kg3 { Le roi blanc va en h4. [%cal Gg3h4] }
      36... a6 { Les Noirs préparent b6-b5. }
      37. Kh4 { Le roi vise h5 et g5. [%cal Gh4g5,Gh4h5] }
      37... Kh6 { Il est arrêté. Mais ce roi ne peut plus bouger sans céder g5. [%csl Rh6,Gg5] }
      38. a4 { Geller interdit b6-b5. }
      38... a5 { L'aile dame est complètement fermée. Compte les coups des Noirs. }
      39. g4 { Le coup final. Les Noirs abandonnent : ils doivent ouvrir la porte eux-mêmes. [%csl Gg4] }
      39... hxg4 { S'ils prennent, }
      40. Kxg4 { le roi reprend, et c'est encore aux Noirs de jouer, }
      40... Kg7 { le roi doit reculer, }
      41. Kg5 { les Blancs entrent. [%csl Gg5] [%cal Gg5g6] }
      41... Kf7 { Il défend, }
      42. Kh6 { ils contournent, }
      42... Kf8 { il n'y a plus de défense, }
      43. Kxg6 { g6 tombe, }
      43... Kg8 { le roi résiste, }
      44. Kf6 { les Blancs visent e6, }
      44... Kh7 { le roi noir est écarté, }
      45. Kxe6 { et les deux pions passent. Bloquer, attendre, entrer : trois étapes. }`,
    ),
    chapter(
      "Toutes les pièces, aucun coup",
      "rn1q1rk1/pbp1bppp/1p2pn2/3p4/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1 w - - 0 8",
      `{ Sämisch – Nimzowitsch, Copenhague 1923. On l'appelle « l'immortelle du zugzwang ». Ici, il reste presque toutes les pièces. Nimzowitsch va leur enlever leurs cases, une par une. Trait aux Blancs. }
      8. Ne5 { Un bon cavalier, mais il sera échangé. }
      8... c6 { Les Noirs soutiennent d5. }
      9. cxd5 { Un échange qui aide les Noirs. Prendre le centre avec e4 était meilleur. }
      9... cxd5 { La structure est symétrique. Tout dépendra des pièces. }
      10. Bf4 { Le fou sort. }
      10... a6 { Les Noirs préparent b7-b5. }
      11. Rc1 { La colonne c. }
      11... b5 { Première restriction : le cavalier c3 perd les cases b5 et a4. [%csl Ra4,Gb5,Rc3] }
      12. Qb3 { La dame regarde d5. }
      12... Nc6 { Développement, avec attaque du cavalier e5. }
      13. Nxc6 { Échange. }
      13... Bxc6 { Les Noirs ferment la colonne c. [%csl Gc6] }
      14. h3 { Un coup sans but. Quand on joue sans plan, on aide l'adversaire. }
      14... Qd7 { Développement. }
      15. Kh2 { Encore un coup sans but. }
      15... Nh5 { Le fou est chassé. [%cal Gh5f4] }
      16. Bd2 { Il recule. }
      16... f5 { Deuxième restriction : e4 est interdit aux Blancs. [%csl Ge4] }
      17. Qd1 { La dame recule aussi. Compte les pièces blanches encore actives. }
      17... b4 { Troisième restriction. [%cal Gb4c3] }
      18. Nb1 { Le cavalier n'a plus que sa case de départ. [%csl Rb1] }
      18... Bb5 { Le fou prend la diagonale. [%cal Gb5e2] }
      19. Rg1 { La tour se met derrière son propre roi. Elle s'enferme. [%csl Rg1] }
      19... Bd6 { L'autre fou vise g3. [%cal Gd6g3] }
      20. e4 { Les Blancs cherchent de l'air, avec une attaque à la découverte sur h5. [%cal Gd1h5] }
      20... fxe4 { Nimzowitsch donne une pièce ! }
      21. Qxh5 { Accepté. Mais la colonne f est ouverte. }
      21... Rxf2 { La tour entre. Elle attaque d2 et g2. [%csl Gf2] [%cal Gf2d2,Gf2g2] }
      22. Qg5 { La dame défend d2. }
      22... Raf8 { La deuxième tour arrive. [%cal Gf8f2] }
      23. Kh1 { Le roi se cache dans le coin. }
      23... R8f5 { La dame est chassée. [%cal Gf5g5] }
      24. Qe3 { Une erreur. En h4, la dame respirait encore. }
      24... Bd3 { Le fou lui prend ses dernières cases, et il attaque le cavalier b1. La menace est la tour en e2. L'ordinateur la joue même tout de suite. [%cal Gf2e2] }
      25. Rce1 { La tour garde e2. }
      25... h6 { Un simple coup d'attente, et les Blancs abandonnent. Regarde leurs pièces : le cavalier n'a pas de case sûre, le fou g2 non plus, la tour g1 est enfermée. [%csl Rb1,Rg1,Rg2,Re3] }
      26. a3 { Il reste quelques coups de pion, }
      ( 26. Kh2 { Si le roi revient, } 26... R5f3 { la dame est attaquée et n'a plus de case. [%cal Gf3e3] } )
      26... a5 { les Noirs attendent, }
      27. a4 { encore un, }
      27... Qf7 { ils attendent encore, }
      28. Na3 { et une pièce doit se donner. }
      28... bxa3 { C'est cela, un zugzwang positionnel. L'ordinateur trouve que les Blancs avaient encore quelques coups, mais aucun ne changeait le résultat. }`,
    ),
    chapter(
      "À retenir",
      "2n5/p4k2/1pN3p1/1P2K1P1/2P5/8/8/8 w - - 5 60",
      `{ Pour préparer un zugzwang, fais trois choses. Compte les coups utiles de l'adversaire. Enlève-les un par un. Garde pour toi un coup d'attente.

      Et ne te presse pas : une menace trop rapide lui rend parfois un coup à jouer.

      Dernier test. Alekhine – Sequeira, simultanée, Hong Kong 1933. Les pions sont à égalité, mais le cavalier blanc est très actif. Trouve le coup du roi. Trait aux Blancs. [%csl Gc6,Rf7] }
      60. Kd5 { Oui. Le roi garde d6 et soutient le cavalier. [%csl Gd5] }
      60... Ne7+ { Les Noirs proposent l'échange. C'est exactement ce qu'il faut calculer. }
      61. Nxe7 { Alekhine accepte, car il a compté jusqu'au bout. }
      61... Kxe7 { Repris. Voici le moment de choisir la bonne case. }
      62. Ke5 { Le roi se place face à l'autre. C'est aux Noirs de jouer, et ils abandonnent. Si c'était aux Blancs, la partie serait nulle ! [%csl Ge5,Re7] }
      62... Kd7 { Le roi noir doit céder un côté, }
      63. Kf6 { les Blancs entrent par ce côté-là. [%cal Gf6g6] }
      63... Kd6 { Il contre-attaque, }
      64. Kxg6 { mais g6 tombe, }
      64... Ke5 { le roi noir vise c4, }
      65. Kf7 { les Blancs libèrent leur pion, }
      65... Kd4 { encore un pas, }
      66. Ke6 { un coup de précision, }
      66... Ke3 { trop tard, }
      67. g6 { le pion court, }
      67... Ke4 { le roi ne le rattrapera pas, }
      68. g7 { et c'est fini. Même matériel, même position : seul le trait a changé le résultat. }`,
    ),
  ],
};
