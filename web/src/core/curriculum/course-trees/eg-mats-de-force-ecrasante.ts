import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours « Mats de force écrasante » : chaque ligne va jusqu'au mat, un
 * commentaire par coup. Chaque coup est contrôlé par la base de finales
 * de Lichess.
 * Positions de départ : étude Lichess EXprT7yo (d'après le cours de finales de Jeremy Silman), sauf les chapitres ajoutés ; textes et suites
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const MATS_DE_FORCE_ECRASANTE: CourseTree = {
  chapters: [
    chapter(
      "L'escalier : dame et tour",
      "8/8/3k4/8/8/3K4/5Q2/6R1 w - - 0 1",
      `{ Avec deux pièces lourdes, tu n'as pas besoin de ton roi. Chacune ferme une rangée, à tour de rôle, et le roi adverse monte l'escalier jusqu'au bord.
La règle tient en une phrase : une pièce garde la rangée fermée pendant que l'autre donne échec sur la suivante. }
1. Qf5 { La dame ferme la 5e rangée. Le roi noir ne pourra plus jamais redescendre. Pas d'échec ici, et c'est voulu : on ferme d'abord, on chasse ensuite. [%cal Gf5a5,Gf5h5] }
Kc6 { Il reste où il peut : les rangées 6, 7 et 8. }
2. Rg6+ { La tour prend la 6e rangée avec échec. La dame tient toujours la 5e, donc le roi ne peut que reculer. [%cal Gg6a6] }
Kc7 { Une marche de perdue. }
3. Qf7+ { C'est au tour de la dame : elle saute par-dessus la tour et prend la 7e rangée. La tour garde la 6e derrière elle. [%cal Gf7a7] }
Kd8 { Le roi est sur la dernière rangée. Il n'y a plus de marche. }
4. Rg8# { La tour donne échec sur la 8e rangée, la dame ferme la 7e : mat.
Quatre coups, sans le roi blanc. Le même escalier marche avec deux tours ou deux dames. }`,
    ),
    chapter(
      "L'escalier : deux tours",
      "8/8/8/8/8/4k3/6R1/6RK w - - 0 1",
      `{ Même idée avec deux tours, mais avec une difficulté de plus : une tour ne se défend pas seule contre le roi. S'il s'approche, il faut l'envoyer loin, sur la même ligne.
Cette fois on descend l'escalier par les colonnes, de la colonne e vers la colonne a. }
1. Re1+ { Échec, et la colonne e est fermée. Le roi part vers la gauche. [%cal Ge1e8] }
Kd3 { Il reste près des tours pour les gêner. }
2. Rg8 { L'autre tour s'éloigne avant de travailler. De loin, elle garde toute sa force et le roi ne peut plus l'attaquer. }
Kd2 { Le roi attaque la tour e1. }
3. Re7 { On ne la défend pas, on la glisse au bout de la même colonne. La colonne e reste fermée : rien n'est perdu. [%cal Ge7e1] }
Kd3 { Les deux tours sont hors d'atteinte. L'escalier peut commencer. }
4. Rd8+ { La colonne d est prise avec échec, la colonne e reste fermée par l'autre tour. }
Kc4 { Une colonne de moins. }
5. Rc7+ { À l'autre tour. Elles se dépassent à chaque coup. }
Kb5 { Encore une. }
6. Rb8+ { La colonne b est prise. Il ne reste que la colonne a. }
Ka6 { Attention : le roi contrôle maintenant a7 et b7. }
7. Rcb7 { Le petit coup qu'on oublie. La tour se colle au roi, mais sa jumelle en b8 la protège. Au prochain coup elle ira en a7, hors de portée du roi. }
(7. Ra7+ { L'échec automatique est une faute : la case a7 touche le roi. } Kxa7 { Il prend la tour, et attaque déjà l'autre en b8. Regarde toujours si la case de l'échec touche le roi. })
Ka5 { Le seul coup : les cases de la colonne b sont gardées. }
8. Ra7# { Échec sur la colonne a, et la tour b8 ferme la colonne b : mat. }`,
    ),
    chapter(
      "La dame et le roi : la méthode sûre",
      "8/8/8/3k4/8/8/8/6QK w - - 0 1",
      `{ La dame seule ne mate pas : il lui faut le roi. Mais elle peut enfermer l'adversaire toute seule, puis attendre que ton roi arrive.
L'astuce : place toujours ta dame à un saut de cavalier du roi noir. Elle ne donne pas échec, elle réduit sa cage. Ensuite, copie chacun de ses coups. }
1. Qe3 { De d5 à e3, c'est un saut de cavalier. Le roi noir perd la colonne e et la 3e rangée. [%csl Ge3] }
Kc4 { Il bouge d'une case en diagonale. }
2. Qd2 { La dame fait le même mouvement : une case en diagonale. Elle est encore à un saut de cavalier. }
Kc5 { Il monte. }
3. Qd3 { Elle monte aussi. La colonne d est fermée. }
Kc6 { Il monte encore. }
4. Qd4 { Même copie. La cage n'a plus que trois colonnes. }
Kb5 { Il descend en diagonale. }
5. Qc3 { La dame aussi : la colonne c est fermée. }
Kb6 { Vers le haut. }
6. Qc4 { Vers le haut. }
Kb7 { Toujours plus près du bord. }
7. Qc5 { Le roi n'a plus que les colonnes a et b, tout en haut. }
Ka6 { Il touche le bord. }
8. Qb4 { La colonne b est fermée. Le roi vit maintenant sur une seule colonne. }
Ka7 { Il monte. }
9. Qb5 { Dernière copie. Il ne lui reste que deux cases, a7 et a8. }
Ka8 { STOP. Le roi est dans le coin : c'est ici que tout le monde se trompe. }
10. Kg2 { On arrête de copier. La dame est parfaite en b5 : le roi noir fait des allers-retours entre a8 et a7, et ton roi a tout son temps. }
(10. Qb6 { Copier une fois de trop : a7, b7 et b8 sont gardées, et le roi n'est pas en échec. C'est pat, partie nulle avec une dame de plus. [%csl Ra7,Rb7,Rb8] })
Ka7 { Il n'a rien d'autre. }
11. Kf3 { Ton roi traverse l'échiquier en diagonale. }
Ka8 { Aller. }
12. Ke4 { Encore. }
Ka7 { Retour. }
13. Kd5 { Encore. }
Ka8 { Aller. }
14. Kc6 { Le roi est arrivé : il protège b7. Le roi noir peut encore jouer en a7, il n'y a donc pas de pat. }
Ka7 { Forcé. }
15. Qb7# { La dame se colle au roi, protégée par le tien : mat.
Quinze coups sans rien calculer. Ce n'est pas le plus court, c'est le plus sûr quand il te reste dix secondes. }`,
    ),
    chapter(
      "La tour et le roi : la boîte",
      "8/8/2k5/8/8/5R2/6K1/8 w - - 0 1",
      `{ La tour ne contrôle pas les diagonales : ici, ton roi travaille autant qu'elle.
Imagine une boîte. La tour en est le mur, ton roi pousse, et la boîte rétrécit. Une seule chose à vérifier avant chaque coup : ma tour est-elle en sécurité ? }
1. Rf5 { Le mur est posé sur la 5e rangée. Le roi noir est enfermé dans les trois rangées du haut. [%cal Gf5a5,Gf5h5] }
Kd6 { Il va vers la tour. }
2. Kf3 { Le mur tient tout seul, ton roi en profite pour venir. }
Kc6 { Il tourne en rond. }
3. Ke4 { Ton roi arrive derrière le mur, et il protège la tour. }
Kd6 { Il menace d'aller en e6 pour l'attaquer. }
4. Rh5 { Un coup d'attente. La tour glisse sur la même rangée : le mur ne bouge pas, mais c'est aux Noirs de jouer, et ils doivent céder du terrain. }
Kc6 { S'il allait en e6, il se mettrait face à ton roi et reculerait au coup suivant. }
5. Rd5 { La boîte se referme d'un coup : le mur passe sur la colonne d, et ton roi en e4 protège la tour. [%csl Ga6,Gb6,Gc6,Ga7,Gb7,Gc7,Ga8,Gb8,Gc8] }
Kb6 { Il ne reste que neuf cases. }
6. Kd4 { Le roi suit. Il garde la tour et s'approche. }
Kc6 { Il attaque la tour, pour rien : elle est protégée. }
7. Kc4 { Même méthode : le roi passe devant, la tour reste protégée. }
Kb6 { Il recule. }
8. Rc5 { La boîte perd une colonne. Ton roi en c4 protège. }
Ka6 { Deux colonnes, puis une. }
9. Rb5 { Encore une colonne. Le roi noir ne quittera plus la colonne a. }
Ka7 { Il s'éloigne de la tour. }
10. Rb1 { La tour garde la colonne b de loin. Elle laisse la place à ton roi, qui va finir le travail. }
Ka6 { Il essaie de redescendre. }
11. Kc5 { Le roi ferme b5 et b6. }
Ka7 { Il remonte. }
12. Kc6 { On le suit. }
Ka8 { Dans le coin. }
13. Kc7 { Le bon coup : a7 reste libre, donc pas de pat, et les Noirs n'ont que lui. }
(13. Rb7 { La tour se colle trop tôt : a7 et b8 sont gardées, le roi n'est pas en échec. Pat. [%csl Ra7,Rb8] })
Ka7 { Les deux rois sont face à face, avec une case entre eux. C'est l'image à reconnaître. }
14. Ra1# { Ton roi ferme b6, b7 et b8, la tour ferme la colonne a : mat.
Rois face à face, échec de la tour sur le côté : presque tous les mats à la tour finissent ainsi. }`,
    ),
    chapter(
      "La dame contre un fou",
      "8/8/3b4/6k1/8/8/2K5/Q7 w - - 0 1",
      `{ Une dame bat toujours un fou seul. Le fou ne contrôle qu'une couleur : on fait passer le roi et la dame par l'autre.
Le plan : fermer une colonne, amener le roi, puis chercher l'échec qui gagne le fou. }
1. Qf1 { La colonne f est fermée. Le roi noir ne quittera plus l'aile roi. }
Be5 { Le fou se place au centre pour gêner ton roi. }
2. Kd3 { Le roi avance sur une case claire : le fou, sur cases noires, ne peut rien y faire. }
Kg6 { Il attend. }
3. Ke4 { Encore une case claire, et le fou est attaqué. }
Bf6 { Il se rapproche de son roi. }
4. Qg1+ { Un échec pour décider où ira le roi. }
Kf7 { Il reste près du fou. }
5. Kf5 { Ton roi attaque le fou et prend g6 et e6. }
Ke7 { Il doit le défendre. }
6. Qc5+ { La dame se rapproche avec échec : elle ne perd aucun temps. }
Kf7 { Il protège toujours le fou. }
7. Qc4+ { Elle prend la diagonale, et le roi s'éloigne du centre. }
Kg7 { Il protège encore le fou. }
8. Qc7+ { L'échec sur la 7e rangée : le fou va tomber. }
Be7 { Il s'interpose et se perd. C'est la défense la plus longue. }
9. Qxe7+ { Le fou est pris. Il reste dame et roi contre roi, avec ton roi déjà en place. }
Kh6 { Le roi est au bord. Il est presque enfermé : méfie-toi. }
10. Qa7 { La dame recule sur la même rangée. Elle garde la 7e et laisse h5 au roi noir. }
(10. Qf7 { Trop près : g7, h7, g6, g5 et h5 sont toutes gardées, sans échec. Pat, et la dame n'aura servi à rien. [%csl Rg7,Rh7,Rg6,Rg5,Rh5] })
Kh5 { La seule case. }
11. Qh7# { Échec sur la colonne h, ton roi ferme g4, g5 et g6 : mat. }`,
    ),
    chapter(
      "Fou et cavalier : la manœuvre en W",
      "6k1/5N2/5K2/8/4B3/8/8/8 w - - 0 1",
      `{ Le plus difficile des mats de base. Une règle commande tout : on ne mate que dans un coin de la couleur du fou.
Ton fou est sur cases claires. Les coins clairs sont a8 et h1. Le roi noir s'est réfugié près de h8, un coin noir : il faut le conduire jusqu'en a8, le long de la dernière rangée.
Le trajet du cavalier dessine un W : f7, e5, d7, c5, b7. S'il tente de s'échapper en route, le fou et le roi le ramènent : c'est la ligne principale ici, la plus difficile. [%csl Gf7,Ge5,Gd7,Gc5,Gb7,Ra8] }
1. Bf5 { Un coup d'attente : le fou garde h7, le cavalier garde h8. Le roi noir doit partir du mauvais coin. }
Kf8 { Le seul coup. }
2. Bh7 { Le fou ferme g8 : le retour vers h8 est interdit. }
Ke8 { Il part vers la gauche. }
3. Ne5 { Deuxième pointe du W. Le cavalier garde d7 et f7. }
Kd8 { La défense la plus longue : il tente de s'échapper par c7. }
(3... Kf8 { S'il revient, le chemin est plus court. } 4. Nd7+ { Troisième pointe du W, avec échec. } Ke8 { Forcé. } 5. Ke6 { Ton roi suit, une rangée plus bas. } Kd8 { Il file. } 6. Kd6 { Face à face. } Ke8 { Il tente de revenir. } 7. Bg6+ { Le fou ferme e8 et f7. } Kd8 { Il repart. } 8. Nc5 { Quatrième pointe : b7 et d7 sont gardées. } Kc8 { Vers le bon coin. } 9. Bc2 { Le fou change de diagonale. } Kd8 { Il hésite. } 10. Ba4 { Il ferme e8 et d7. } Kc8 { Toujours vers la gauche. } 11. Bd7+ { Échec, protégé par le cavalier et le roi. } Kb8 { Plus que le coin. } 12. Kc6 { Le roi vient fermer b7. } Ka7 { Il cherche une sortie. } 13. Kc7 { b8 et b6 sont fermées. } Ka8 { Dans le bon coin. } 14. Kb6 { a7 et b7 sont gardées. } Kb8 { Son dernier coup. } 15. Na6+ { Le cavalier ferme b8. } Ka8 { Forcé. } 16. Bc6# { Le fou mate sur la grande diagonale claire. })
4. Ke6 { Ton roi suit une rangée plus bas. On accepte qu'il sorte un instant : la nasse est prête. }
Kc7 { Il semble s'échapper. }
5. Nd7 { Troisième pointe du W. Le cavalier ferme b6, b8 et c5. }
Kb7 { Il cherche une sortie par la gauche. }
6. Bd3 { Le fou revient sur la diagonale f1-a6. }
Kc6 { Il tente de repasser au centre. }
7. Ba6 { Le fou ferme b7, b5 et c8. Il n'y a plus de passage à gauche. }
Kc7 { Il recule. }
8. Bb5 { Le fou protège le cavalier et garde c6. Le roi noir doit retourner sur la dernière rangée. }
Kd8 { Il y retourne. }
9. Nb6 { Le cavalier ferme c8 et d7. }
Kc7 { Il l'attaque. }
10. Nd5+ { Il s'écarte avec échec, sans perdre de temps. }
Kd8 { Retour sur la rangée. }
11. Kd6 { Face à face : ton roi ferme c7, d7 et e7. }
Kc8 { Vers le coin a8. C'est ce qu'on veut. }
12. Ke7 { Un petit détour pour passer derrière lui, en d7. }
Kb7 { Il descend. }
13. Kd7 { Ton roi ferme c8, c7 et c6. }
Kb8 { Il est contre le coin. }
14. Ba6 { Le fou ferme b7 et c8. }
Ka7 { Il l'attaque. }
15. Bc8 { Le fou reste sur sa diagonale, protégé par ton roi. b7 et a6 sont fermées. }
Kb8 { Deux cases lui restent, bientôt une. }
16. Nb4 { Le cavalier se place à un saut de c6 : c'est de là qu'il matera. }
Ka7 { Il recule. }
17. Kc7 { Ton roi ferme b8 et b6. }
Ka8 { Dans le bon coin. }
18. Bb7+ { Le fou donne échec, protégé par ton roi. Il garde a6. }
Ka7 { La seule case. }
19. Nc6# { Le cavalier mate : le fou ferme a8 et a6, le roi ferme b8 et b6.
Rejoue ce chapitre plusieurs fois avec « Jouer les coups ». Cette méthode ne se trouve pas pendant une partie, elle se retient. }`,
    ),
    chapter(
      "À retenir",
      "k7/8/2K5/8/8/8/8/1R6 w - - 0 1",
      `{ Deux pièces lourdes : l'escalier, sans le roi. Une ligne fermée, un échec sur la suivante.
La dame : à un saut de cavalier du roi, puis on copie ses coups. Dès qu'il est dans le coin, on arrête et on amène le roi.
La tour : une boîte dont elle est le mur. Le roi pousse, et le mat vient quand les rois sont face à face.
Fou et cavalier : le bon coin est celui de la couleur du fou, et le cavalier dessine un W.
Avant chaque coup près du bord, une seule question : lui reste-t-il une case ? Sinon c'est pat.
Dernier test, avec la tour. Aux Blancs de jouer. }
1. Kc7 { a7 reste libre, donc pas de pat, et les rois vont se faire face. }
(1. Rb7 { Pat : a7 et b8 sont gardées, et il n'y a pas d'échec. })
Ka7 { Forcé. }
2. Ra1# { Les rois face à face, l'échec sur le côté : mat. }`,
    ),
  ],
};
