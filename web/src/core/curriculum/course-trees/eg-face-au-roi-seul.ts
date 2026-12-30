import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours « Face au roi seul » : chaque ligne va jusqu'au mat, à la promotion ou
 * à la nulle, un commentaire par coup.
 * Chaque coup est contrôlé par la base de finales de Lichess.
 * Positions de départ : étude Lichess g57WZOXL, sauf les chapitres ajoutés ; textes et suites
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const FACE_AU_ROI_SEUL: CourseTree = {
  chapters: [
    chapter(
      "Dame et roi : le mat rapide",
      "8/8/8/8/3k4/8/8/2QK4 w - - 0 1",
      `{ Ici ton roi est proche. Au lieu d'enfermer d'abord et de marcher ensuite, la dame et le roi avancent ensemble : c'est plus rapide.
La dame garde l'habitude du saut de cavalier, mais elle choisit le côté qui pousse l'adversaire vers ton roi. }
1. Qc2 { À un saut de cavalier de d4. La 2e rangée et la colonne c sont fermées. }
Kd5 { Il s'éloigne. }
2. Qc3 { Même mouvement : la cage monte avec lui. }
Ke4 { Il tente le côté roi. }
3. Qd2 { Encore un saut de cavalier. La colonne d est fermée. }
Ke5 { Il monte. }
4. Qd7 { La dame passe derrière lui. Elle ferme la 7e rangée et la colonne d : il ne peut plus fuir vers le haut, il devra revenir vers ton roi. }
Ke4 { Il redescend. }
5. Qe6+ { Échec : le roi noir est poussé là où se trouve le tien. }
Kd3 { Il se retrouve presque contre ton roi. }
6. Qe5 { Un saut de cavalier, de nouveau. Il ne lui reste que la gauche. }
Kc4 { Il s'y dirige. }
7. Kc2 { Ton roi entre en jeu : il ferme b3, c3 et d3. }
Kb4 { Vers le bord. }
8. Qd5 { La dame ferme la 5e rangée. Le roi noir n'a plus que la colonne a. }
Ka4 { Au bord. }
9. Kc3 { Ton roi ferme b4 et b3. Il reste a3 au roi noir : pas de pat. }
(9. Qc5 { Le coup « qui serre » est une faute : a3, a5, b4 et b5 sont gardées par la dame, b3 par ton roi. Pat. [%csl Ra3,Ra5,Rb4,Rb5,Rb3] })
Ka3 { La seule case. }
10. Qb3# { La dame se colle au roi, protégée par le tien : mat en dix coups. }`,
    ),
    chapter(
      "Tour et roi : du centre au mat",
      "8/8/8/8/8/3k4/8/2RK4 w - - 0 1",
      `{ La boîte, mais en partant du pire cas : le roi noir est au centre, collé à tes pièces.
Tu vas voir trois gestes revenir : réduire la boîte, protéger la tour avec le roi, et attendre un coup quand il faut. }
1. Rc2 { La tour se met à l'abri de ton roi et ferme la 2e rangée. }
Ke3 { Il reste au centre. }
2. Rd2 { La colonne d est fermée, ton roi protège la tour. }
Ke4 { Il s'accroche au milieu. }
3. Ke2 { Le roi fait un pas, sans lâcher la tour. }
Kf4 { Il s'écarte pour ne pas se retrouver face au tien. }
4. Rd4+ { La boîte se réduit d'un coup : la 4e rangée est fermée. Si le roi attaque la tour, le tien viendra la protéger. }
Kf5 { Il recule. }
5. Kd3 { Le roi vient protéger la tour. }
Ke5 { Il l'attaque : elle est déjà défendue. }
6. Ke3 { Face à face : c'est à lui de céder. }
Kf5 { Il cède la colonne e. }
7. Re4 { La tour la prend aussitôt, protégée par ton roi. }
Kg5 { Trois colonnes, puis deux. }
8. Rf4 { La colonne f est fermée. }
Kh5 { Il touche le bord. }
9. Kf3 { Le roi revient derrière sa tour. }
Kg5 { Il attaque la tour, toujours protégée. }
10. Kg3 { Face à face encore : il doit repartir sur la colonne h. }
Kh5 { Au bord. }
11. Rg4 { La colonne g est fermée. Il ne quittera plus la colonne h. }
Kh6 { Il monte. }
12. Kf4 { Ton roi monte avec lui en gardant la tour. }
Kh5 { Il attaque la tour. }
13. Kf5 { Elle reste protégée, et ton roi ferme g6 et g5. }
Kh6 { Il remonte. }
14. Rg1 { Le coup d'attente : la tour s'éloigne sur sa colonne et passe le trait. Elle vise déjà h1. }
Kh7 { Sur h5, ce serait mat tout de suite par la tour en h1. }
15. Kf6 { On le suit. }
Kh8 { Dans le coin. }
16. Kf7 { Ton roi ferme g8 et g7. h7 reste libre, donc pas de pat. }
Kh7 { Les rois sont face à face. }
17. Rh1# { Échec sur le côté : mat. Tout au long du chemin, la tour était protégée ou hors d'atteinte. }`,
    ),
    chapter(
      "Deux fous contre roi seul",
      "8/8/8/8/4k3/8/8/3BBK2 w - - 0 1",
      `{ Deux fous côte à côte forment un mur en diagonale que le roi ne peut pas franchir. Avec l'aide de ton roi, ce mur le pousse au bord, puis dans un coin. N'importe lequel : à vous trois, vous contrôlez les deux couleurs. }
1. Bd2 { Le premier fou sort et ferme la diagonale vers e3 et f4. }
Kd4 { Il reste au centre, c'est sa meilleure défense. }
2. Bc2 { Les fous sont côte à côte : le mur est construit. [%cal Gc2h7,Gd2h6] }
Kc4 { Il longe le mur. }
3. Ke2 { Rien ne presse : le mur tient, ton roi arrive. }
Kd4 { Il attend. }
4. Bb3 { Le fou ferme c4 et d5 : le roi doit reculer. }
Kc5 { Il recule. }
5. Kd3 { Ton roi prend d4 et c4. }
Kb5 { Vers le bord. }
6. Kd4 { Il gagne une rangée de plus. }
Kc6 { Il monte. }
7. Bb4 { Le fou ferme c5 et d6. }
Kb5 { Il attaque le fou. }
8. Bc5 { Protégé par ton roi. Les cases noires de gauche sont fermées. }
Kc6 { Il recule encore. }
9. Ba4+ { L'autre fou prend la diagonale a4-e8 avec échec. }
Kb7 { Vers la 7e rangée. }
10. Kd5 { Ton roi monte à son tour. }
Kc7 { Il cherche de l'air. }
11. Bb5 { Un coup d'attente qui garde la diagonale. C'est à lui de céder. }
Kb7 { Il cède. }
12. Kd6 { Ton roi ferme c7 et c6. }
Kc8 { Sur la dernière rangée. Il n'en sortira plus. }
13. Kc6 { b7, c7 et d7 sont fermées. }
Kd8 { Il glisse de l'autre côté. }
14. Kb6 { Ton roi choisit le coin a8 et l'y attend. }
Kc8 { d7 et e8 sont gardées par le fou b5. }
15. Be7 { Le fou ferme d8 : la porte de droite est close. }
Kb8 { Il est poussé vers le coin. }
16. Ba6 { L'autre fou ferme c8 et b7. }
Ka8 { Le coin. }
17. Bb7+ { Premier échec, protégé par ton roi. }
Kb8 { Le seul coup. }
18. Bd6# { Le deuxième fou mate : le premier garde a8 et c8, lui garde c7, ton roi garde a7. }`,
    ),
    chapter(
      "Fou et cavalier : le mat en entier",
      "4k3/8/8/8/8/8/3B4/4KN2 w - - 0 1",
      `{ Le mat complet, depuis le milieu de l'échiquier, contre la meilleure défense. Le pire cas demande 33 coups : la règle des 50 coups te laisse donc une petite marge, pas plus.
Ton fou est sur cases noires. Les coins où l'on peut mater sont donc a1 et h8. Le roi noir le sait : il va courir vers un coin clair.
Trois temps : prendre le centre, le pousser au bord, puis le conduire dans le bon coin. [%csl Ga1,Gh8,Ra8,Rh1] }
1. Ke2 { Premier temps : le roi au centre. Sans lui, les deux petites pièces ne font rien. }
Kd7 { Lui aussi vient au centre. }
2. Kd3 { Il avance. }
Kd6 { Il résiste. }
3. Kd4 { Ton roi a la meilleure place de l'échiquier. }
Kc6 { Il doit s'écarter. }
4. Ne3 { Le cavalier rejoint. Il garde d5 et c4. }
Kd6 { Il attend. }
5. Nc4+ { Le cavalier ferme d6, e5 et b6. }
Kd7 { Le voilà repoussé. }
6. Bc1 { Un coup d'attente : c'est à lui de choisir un côté. }
Kc6 { Il choisit la gauche, vers le coin clair a8. }
7. Bf4 { Le fou ferme d6, c7 et b8. Retiens le partage : le fou garde les cases noires, le roi et le cavalier s'occupent des claires. }
Kb7 { Il recule. }
8. Kc5 { Deuxième temps : on le pousse au bord. }
Ka7 { Il longe le bord. }
9. Nb6 { Le cavalier ferme a8 et c8 : le coin clair est interdit. }
Ka6 { Il n'a plus que la colonne a. }
10. Kc6 { Ton roi ferme b5 et b7. }
Ka7 { Aller. }
11. Bh2 { Un coup d'attente sur la même diagonale. }
Ka6 { Retour. }
12. Bb8 { Le fou ferme a7 : il ne remontera plus. Troisième temps : direction a1, le bon coin. }
Ka5 { Il descend. }
13. Nd5 { Le cavalier garde b4 et b6 : il l'empêche de quitter le bord. }
Ka4 { Il court vers le bas. }
14. Be5 { Le fou prend la grande diagonale noire : a1, b2 et c3 sont à lui. }
Kb3 { Il tente de s'échapper par le centre. C'est le moment où l'on croit avoir tout perdu. }
15. Ne3 { Le cavalier ferme c2, c4 et d1 : la fuite s'arrête là. }
Kb4 { Il revient. }
16. Kb6 { Ton roi descend de l'autre côté. }
Ka4 { Il attend. }
17. Bc3 { Le fou ferme b4 et a5. }
Kb3 { Il l'attaque. }
18. Be1 { Il recule sur la même diagonale et garde les mêmes cases. }
Ka4 { Aller. }
19. Bd2 { Un coup d'attente : c'est encore à lui de céder. }
Kb3 { Retour. }
20. Ka5 { Ton roi ferme a4 et b4. }
Ka3 { Il descend. }
21. Be1 { On attend encore, sans rien lâcher. }
Kb2 { Il descend encore. }
22. Ka4 { Ton roi suit : a3 et b3 sont fermées. }
Ka2 { Il touche le coin. }
23. Nd1 { Le cavalier ferme b2 et c3. }
Ka1 { Dans le bon coin. }
24. Kb3 { Ton roi ferme a2, b2 et c2. }
Kb1 { Il n'a plus que a1, b1 et c1. }
25. Bd2 { Le fou ferme c1. }
Ka1 { Deux cases. }
26. Bc1 { Un temps d'attente, le fou prépare a3. }
Kb1 { Il revient. }
27. Ba3 { Il garde c1 et vise b2. }
Ka1 { Dernier aller. }
28. Bb2+ { Le fou donne échec, protégé par ton roi et le cavalier. }
Kb1 { La seule case. }
29. Nc3# { Le cavalier mate : le fou garde a1 et c1, ton roi garde a2 et c2.
Si 29 coups te semblent longs, apprends d'abord la manœuvre en W du cours « Mats de force écrasante » : c'est la partie la plus utile. }`,
    ),
    chapter(
      "Deux cavaliers ne forcent pas le mat",
      "7k/8/4N1K1/5N2/8/8/8/8 w - - 0 1",
      `{ Deux cavaliers peuvent donner mat, mais seulement si l'adversaire se trompe. Voici pourquoi : au moment de fermer la dernière case, on fait pat.
Regarde bien le quatrième coup noir, tout se joue là. }
1. Nf8 { Le cavalier ferme h7. }
Kg8 { Le seul coup. }
2. Nd7 { Il ferme f8. Le roi noir va et vient dans le coin. }
Kh8 { Le seul coup. }
3. Nd6 { L'autre cavalier s'approche de f7, la case du mat. }
Kg8 { Le seul coup. }
4. Nf6+ { Échec. Le roi noir a deux cases : h8 et f8. L'une perd, l'autre annule. }
Kh8 { La faute. Dans le coin, il s'enferme tout seul. }
(4... Kf8 { La bonne défense : il sort du coin. } 5. Nf5 { Pour le retenir, il faut garder e7 et g7… et il n'a plus aucune case. Pat. Si on le laisse sortir, il n'y a pas de mat non plus : la partie est nulle. })
5. Nf7# { Mat, mais offert.
La leçon : si l'adversaire n'a plus que son roi, ne garde pas deux cavaliers en espérant gagner. Garde plutôt un pion. Et si c'est toi qui défends, évite le coin. }`,
    ),
    chapter(
      "La règle du carré : le pion passe",
      "8/8/8/8/8/P5k1/8/7K w - - 0 1",
      `{ Un pion court, un roi le poursuit. Inutile de compter les coups : trace un carré.
Un côté va du pion à sa case de promotion : ici de a3 à a8, soit six cases. Le carré s'étend donc jusqu'à la colonne f. Si le roi noir est dedans, ou y entre à son tour, il rattrape le pion. Sinon, le pion passe.
Il est en g3, juste dehors, et c'est à toi de jouer. [%csl Gf3,Gf8,Ga8] }
1. a4 { Le pion avance et le carré rétrécit : il ne va plus que jusqu'à la colonne e. }
Kf4 { Il lui manque une colonne. }
2. a5 { Le carré s'arrête en d. }
Ke5 { Toujours une colonne de retard. }
3. a6 { Il s'arrête en c. }
Kd6 { Encore une. }
4. a7 { Il s'arrête en b. }
Kc7 { Il voulait jouer en b7 : trop tard d'un coup. }
5. a8=Q { Promotion. Tu pouvais le savoir dès le premier coup, sans rien calculer. Il reste à mater avec la dame et le roi : chapitre 1. }`,
    ),
    chapter(
      "La règle du carré : le roi arrive",
      "8/8/8/8/8/P5k1/8/7K b - - 0 1",
      `{ La même position, mais c'est aux Noirs de jouer. Le carré va jusqu'à la colonne f, et le roi peut y entrer tout de suite. Un seul coup change le résultat.
Tu joues les Noirs. }
1... Kf4 { Il entre dans le carré : la nulle est assurée. }
2. a4 { Le carré rétrécit d'une colonne… }
Ke5 { … et le roi aussi. Il avance en diagonale, c'est le chemin le plus court. }
3. a5 { Même course. }
Kd6 { Il est toujours dans le carré. }
4. a6 { Le pion se rapproche. }
Kc7 { Le roi aussi. }
5. a7 { Dernier pas avant la promotion. }
Kb7 { À temps : a8 est gardée et le pion va tomber. }
6. Kg2 { Le roi blanc est trop loin pour le défendre. }
Kxa7 { Le pion est pris, il ne reste que les rois : nulle.
Attention à une exception : un pion sur sa case de départ peut avancer de deux cases. Trace alors le carré comme s'il était déjà une case plus haut. }`,
    ),
    chapter(
      "L'opposition et les cases clés",
      "8/4k3/8/8/3KP3/8/8/8 w - - 0 1",
      `{ Deux rois face à face, une case entre eux : celui qui doit jouer cède le passage. On dit que l'autre a l'opposition.
Pour gagner avec un seul pion, ton roi doit passer DEVANT lui et atteindre une case clé. Pour un pion en e4, ce sont d6, e6 et f6. [%csl Gd6,Ge6,Gf6] }
1. Ke5 { Le roi d'abord, le pion ensuite. Les rois sont face à face et c'est aux Noirs de jouer : tu as l'opposition. }
(1. e5 { Pousser le pion devant son roi gâche tout. } Ke6 { Le roi noir bloque. } 2. Ke4 { On protège le pion. } Ke7 { Il recule tout droit, prêt à prendre l'opposition. } 3. Kd5 { On essaie de contourner. } Kd7 { Face à face. } 4. e6+ { Il faut bien avancer. } Ke7 { Il bloque. } 5. Ke5 { On garde le pion. } Ke8 { Tout droit en arrière, le seul bon coup. } 6. Kd6 { On avance. } Kd8 { Face à face encore. } 7. e7+ { Le pion passe avec échec : mauvais signe. } Ke8 { Il bloque. } 8. Ke6 { Pour garder le pion, on enferme le roi noir. Pat : nulle. })
Kd7 { Il cède d'un côté… }
2. Kf6 { … et ton roi passe de l'autre. f6 est une case clé : le gain est assuré. }
Ke8 { Il revient devant le pion. }
3. e5 { Maintenant le pion peut avancer : ton roi est déjà devant. }
Kf8 { Il se remet face au tien. }
4. e6 { Le pion rejoint son roi. }
Ke8 { Il bloque la promotion. }
5. e7 { Le pion arrive en 7e SANS échec : bon signe. Le roi noir doit s'écarter. }
Kd7 { Forcé. }
6. Kf7 { Ton roi garde e8. }
Kd6 { Il n'y a plus rien à faire. }
7. e8=Q { Promotion.
Le repère à garder : un pion qui arrive en 7e sans échec gagne, avec échec il annule. }`,
    ),
    chapter(
      "La triangulation : perdre un coup exprès",
      "2k5/8/p1P5/P2K4/8/8/8/8 w - - 0 1",
      `{ Regarde cette position. Si c'était aux Noirs de jouer, ils devraient céder et tu gagnerais. Mais c'est à toi.
La solution : revenir ici en trois coups pendant que le roi noir n'en fait que deux. Ton roi dessine un triangle : d5, d4, c4, d5. Le roi noir, coincé par ton pion c6, n'a pas la place d'en faire autant. [%cal Gd5d4,Gd4c4,Gc4d5] }
1. Kd4 { Premier côté du triangle. }
(1. Kd6 { Foncer ne donne rien. } Kd8 { Face à face, et c'est à toi de jouer. } 2. c7+ { Le pion passe avec échec : mauvais signe. } Kc8 { Il bloque. } 3. Kc6 { Pat. })
Kd8 { Il attend. }
2. Kc4 { Deuxième côté. }
Kc8 { Il attend encore : il n'a que deux cases utiles. }
3. Kd5 { Troisième côté. La même position qu'au départ, mais cette fois c'est aux Noirs de jouer. }
Kd8 { S'il va ici, ton roi prend d6. }
(3... Kc7 { S'il va ici, ton roi passe par l'autre côté. } 4. Kc5 { Face à face. } Kc8 { Il doit céder. } 5. Kb6 { Le pion a6 est perdu. } Kb8 { Il défend la promotion. } 6. Kxa6 { Deux pions de plus. } Kc7 { Il attaque le pion c6. } 7. Kb5 { On le protège. } Kc8 { Il attend. } 8. a6 { Les deux pions avancent ensemble : la partie est gagnée. })
4. Kd6 { L'opposition, au bon moment cette fois. }
Kc8 { Il cède. }
5. c7 { Le pion arrive en 7e sans échec : bon signe. }
Kb7 { Forcé. }
6. Kd7 { Ton roi garde c8. }
Ka7 { Un dernier piège. }
7. Kc6 { Le coup précis : ton roi enferme le roi noir et laisse a8 libre. }
(7. c8=Q { La promotion automatique est pat : a8, b8, b7 et b6 sont gardées, et le pion a6 est bloqué. [%csl Ra8,Rb8,Rb7,Rb6] })
Ka8 { La seule case. }
8. c8=Q+ { Maintenant la dame arrive avec échec. }
Ka7 { Forcé. }
9. Qb7# { Mat. Perdre un coup exprès a rapporté la partie. }`,
    ),
    chapter(
      "À retenir",
      "4k3/8/3K4/4P3/8/8/8/8 w - - 0 1",
      `{ Dame, tour, deux fous : le mat est forcé. Fou et cavalier aussi, dans un coin de la couleur du fou. Deux cavaliers : non.
Un pion court seul : trace le carré. Le roi est dedans ou y entre à son tour, il le rattrape.
Un pion et son roi : le roi passe devant, prend l'opposition, et le pion suit.
En 7e sans échec, tu gagnes. En 7e avec échec, c'est nulle.
Si c'est à toi de jouer au mauvais moment, dessine un triangle.
Dernier test : quel coup gagne ? Aux Blancs de jouer. }
1. Ke6 { Le roi d'abord : face à face, et c'est aux Noirs de céder. }
(1. e6 { Le pion d'abord, et c'est nulle. } Kd8 { Face à face. } 2. e7+ { Avec échec : mauvais signe. } Ke8 { Il bloque. } 3. Ke6 { Pat. })
Kd8 { Il cède. }
2. Kf7 { Ton roi garde e8, e7 et e6 : la route est libre. }
Kd7 { Il essaie encore. }
3. e6+ { Le pion avance, protégé. }
Kd6 { Il ne peut plus l'arrêter. }
4. e7 { En 7e, sans échec au roi. }
Kd7 { Trop tard. }
5. e8=Q+ { Promotion avec échec, protégée par le roi. }`,
    ),
  ],
};
