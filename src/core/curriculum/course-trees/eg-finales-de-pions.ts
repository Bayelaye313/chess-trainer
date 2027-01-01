import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours « Finales de pions : le duel des rois » : chaque ligne va jusqu'à la
 * promotion ou à la nulle, un commentaire par coup.
 * Chaque coup est contrôlé par la base de finales de Lichess.
 * Positions de départ : étude Lichess LNWy0uSa, sauf les chapitres ajoutés ; textes et suites
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const FINALES_DE_PIONS: CourseTree = {
  chapters: [
    chapter(
      "Roi et pion : tenir la nulle",
      "8/8/5k2/8/8/8/5P2/5K2 w - - 0 1",
      `{ La finale la plus importante de toutes, vue du côté qui défend. Les Noirs font nulle, à une condition : garder l'opposition. Un seul coup de roi mal choisi, et c'est perdu.
Deux règles pour le défenseur : reste face au roi adverse, et quand tu dois reculer, recule tout droit. }
1. Kg2 { Les Blancs cherchent à contourner. }
Kg6 { Trois cases entre les rois, sur la même colonne : c'est l'opposition à distance. Ce coup est le seul qui annule. }
(1... Kf5 { Il avance, c'est naturel, et c'est perdu. } 2. Kf3 { Face à face, et c'est aux Noirs de céder : le roi blanc passera devant son pion. })
2. Kg3 { Il s'approche. }
Kg5 { Une case entre les rois : l'opposition directe. }
3. Kf3 { Il essaie de l'autre côté. }
Kf5 { On suit, toujours en face. }
4. Ke3 { Encore. }
Ke5 { Toujours en face. Le roi blanc ne passera pas devant son pion. }
5. f4+ { Faute de mieux, le pion avance. }
Kf5 { On le bloque. }
6. Kf3 { Le roi protège. }
Kf6 { On recule tout droit, pour pouvoir répondre des deux côtés. }
7. Ke4 { S'il va à gauche… }
Ke6 { … on se met en face. }
8. f5+ { Le pion avance encore. }
Kf6 { On bloque. }
9. Kf4 { Le roi protège. }
Kf7 { Tout droit. }
10. Ke5 { À gauche… }
Ke7 { … en face. }
11. f6+ { Encore un pas. }
Kf7 { On bloque. }
12. Kf5 { Voici le moment critique. }
Kf8 { Tout droit, encore : le seul coup qui annule. }
(12... Ke8 { Un pas de côté, et tout s'écroule. } 13. Ke6 { Cette fois c'est le roi blanc qui a l'opposition. } Kf8 { Il bloque le pion. } 14. f7 { En 7e sans échec : c'est gagné. } Kg7 { Forcé. } 15. Ke7 { La case f8 est gardée, la dame arrive. })
13. Ke6 { À gauche… }
Ke8 { … en face. }
14. f7+ { En 7e avec échec : c'est nulle. }
Kf8 { On bloque une dernière fois. }
15. Kf6 { Pour garder le pion, le roi blanc doit enfermer le roi noir : pat. }`,
    ),
    chapter(
      "Deux pions face à face : contourner",
      "4k3/8/4p3/4P3/8/3K4/8/8 w - - 0 1",
      `{ Les pions se bloquent. Celui dont le roi entre chez l'autre gagne le pion, et la partie.
Ton pion est déjà en 5e rangée : quand tu prendras e6, ton roi sera en 6e, devant son pion. Dans ce cas on gagne toujours, même sans l'opposition. }
1. Kc4 { Le seul coup gagnant. Le roi passe par le côté et garde ses distances. }
(1. Kd4 { Tout droit, on arrive au mauvais moment. } Kd7 { Il attend. } 2. Kc5 { On veut entrer. } Kc7 { Face à face, et c'est à toi de jouer : la porte est fermée. Nulle. })
Kd7 { Il vient garder son pion. }
2. Kb5 { On contourne encore, en diagonale. }
Kc7 { Il ferme la porte de ce côté. }
3. Kc5 { Face à face, et c'est à lui de jouer. }
Kd7 { Il doit céder. }
4. Kb6 { Ton roi passe derrière. }
Ke7 { Il reste près du pion. }
5. Kc7 { Encore une rangée. }
Ke8 { Il tourne autour. }
6. Kd6 { Le pion est attaqué. }
Kf7 { Il le défend. }
7. Kd7 { Toujours attaqué, et le roi noir n'a plus de case pour le défendre. }
Kf8 { Il doit le lâcher. }
8. Kxe6 { Le pion tombe, et ton roi est en 6e devant le sien : c'est gagné. }
Ke8 { Il prend l'opposition, mais elle ne suffit plus. }
9. Kd6 { On passe sur le côté pour ouvrir la route. }
Kd8 { En face. }
10. e6 { Le pion avance. }
Ke8 { Il bloque. }
11. e7 { En 7e sans échec : bon signe. }
Kf7 { Forcé. }
12. Kd7 { Ton roi garde e8. }
Kg7 { Rien à faire. }
13. e8=Q { Promotion. }`,
    ),
    chapter(
      "La course des pions : un roi, deux missions",
      "8/6p1/7k/8/1K6/8/1P6/8 w - - 0 1",
      `{ Chacun a un pion libre. Si tu cours tout droit, les deux arrivent ensemble et c'est nulle.
L'idée : choisir un trajet de roi qui sert à deux choses à la fois. En c5, il accompagne son pion ET se rapproche du pion noir. }
1. Kc5 { Le seul coup gagnant. L'adversaire ne peut pas parer les deux idées. }
(1. Ka5 { Le roi aide son pion, mais il s'éloigne de l'autre. } g5 { Le pion noir part. } 2. b4 { La course est lancée. } g4 { Personne ne peut plus arrêter personne : les deux font dame, nulle. })
g5 { Il court. }
(1... Kg6 { S'il ramène son roi, ton pion est escorté jusqu'au bout. } 2. b4 { Le pion part. } Kf7 { Il court vers lui. } 3. b5 { Encore. } Ke7 { Encore. } 4. Kc6 { Ton roi lui barre la route. } Kd8 { Il essaie par-derrière. } 5. Kb7 { b8 est gardée. } Kd7 { Trop tard. } 6. b6 { Le pion avance, protégé. } Kd6 { Il attend. } 7. Ka7 { Le roi libère le passage. } Kc5 { Il attaque le pion… } 8. b7 { … qui n'est plus là. } Kb4 { Plus rien à faire. } 9. b8=Q+ { Promotion avec échec. Le pion g7 tombera ensuite. })
2. b4 { Ton pion part aussi. }
g4 { Il est en avance d'un coup. }
3. Kd4 { Le retournement : ton roi entre dans le carré du pion noir. Il le rattrape. }
Kg5 { Son roi doit venir l'aider : il ne s'occupe plus de ton pion. }
4. b5 { Ton pion en profite. }
g3 { Il tente sa chance. }
5. Ke3 { Ton roi le tient. }
Kg4 { Il le soutient. }
6. b6 { Ton pion continue tout seul. }
Kh3 { Il prépare l'avance. }
7. b7 { Un pas de la promotion. }
g2 { Lui aussi. }
8. Kf2 { Ton roi garde g1 : son pion ne passera pas. }
Kh2 { Il essaie de chasser ton roi. }
9. b8=Q+ { Ta dame arrive la première, avec échec. }
Kh1 { Dans le coin, derrière son propre pion. }
10. Qh8# { Mat. Le roi blanc a arrêté un pion et aidé l'autre, avec les mêmes coups. }`,
    ),
    chapter(
      "Le pion de réserve : ne le pousse pas trop tôt",
      "8/8/8/k1p5/2P5/1K6/P7/8 w - - 0 1",
      `{ Tu as un pion de plus en a2. Réflexe : le pousser. C'est justement ce qui gâche la victoire.
Ce pion vaut de l'or parce qu'il n'a pas bougé : il garde en réserve des coups d'attente. Le vrai plan est d'aller chercher le pion c5 avec le roi, en faisant le grand tour par la droite. }
1. Ka3 { Le seul coup gagnant. Il repousse le roi noir avant de partir. }
(1. a4 { Le pion part trop tôt : la réserve est vide. } Ka6 { Il attend tranquillement. Le roi noir garde à la fois le pion a et l'entrée : nulle. })
Kb6 { Il recule d'une case. }
2. Kb2 { Ton roi commence le tour. }
Ka5 { Il revient. }
3. Kb3 { Un petit détour, pour que ce soit à lui de jouer. }
Kb6 { Il doit reculer. }
4. Kc3 { Et on repart vers la droite. }
Ka5 { Il espère prendre a4 et b4. }
5. Kd2 { Trop loin pour lui : s'il va en b4, ton roi arrive en d3 et le pion c4 reste protégé. }
Kb6 { Il revient défendre. }
6. Kd3 { On monte. }
Kc6 { Il suit de l'autre côté. }
7. Ke4 { Ton roi veut entrer par d5 ou e5. }
Kd6 { Face à lui, il ferme l'entrée. }
8. a3 { Voilà à quoi servait la réserve : un coup d'attente. Les Noirs n'en ont pas, ils doivent bouger leur roi. }
Ke6 { Il tient encore. }
9. a4 { Un deuxième. }
Kd6 { Il tient toujours. }
10. a5 { Un troisième. Cette fois, il doit céder. }
Kc6 { Il s'écarte pour surveiller le pion a. }
11. Ke5 { Ton roi entre. }
Kb7 { Il court après le pion a5. }
12. Kd5 { Le pion c5 est condamné. }
Ka6 { Chacun prend un pion. }
13. Kxc5 { Mais le tien est le bon : il reste un pion c, avec ton roi devant. }
Kxa5 { L'égalité des pions, en apparence. }
14. Kd6 { Ton roi garde c7 et c5 : la route est libre. }
Ka4 { Il est trop loin. }
15. c5 { Le pion court. }
Ka3 { Il regarde. }
16. c6 { Encore. }
Kb2 { Encore. }
17. c7 { Encore. }
Kc1 { Trop tard. }
18. c8=Q+ { Promotion. Les trois coups d'attente ont gagné la partie. }`,
    ),
    chapter(
      "Le coup d'attente qui gagne le pion f7",
      "8/5p2/5P2/3k4/5K2/5P2/8/8 w - - 0 1",
      `{ Le pion f7 est la cible, ton pion f6 est la faiblesse. Le roi noir les surveille tous les deux.
Tu as une réserve : le pion f3. Il permettra de passer ton tour au moment où celui qui doit jouer perd. }
1. Kf5 { Le seul coup gagnant : on protège f6 et on prend e6 et e5. }
(1. Kg5 { Vouloir f7 tout de suite est une faute. } Ke5 { Le roi noir attaque f6, et tu ne peux plus le garder et avancer à la fois. } 2. f4+ { Un échec pour rien. } Ke6 { f6 et f5 sont sous contrôle : nulle. })
Kd6 { Il reste près de e6. }
2. f4 { Le coup de réserve. Rien ne change, sauf que c'est aux Noirs de jouer. }
Kd5 { Il doit s'éloigner d'une case. }
3. Kg4 { Ton roi repart par l'autre côté, au bon moment. }
Kd6 { Il revient. }
4. Kh5 { On contourne par le bord. }
Ke6 { Il attaque f6. }
5. Kg5 { On le protège, et c'est à lui de jouer. }
Kd5 { Il doit céder. }
6. Kh6 { Direction g7. }
Kd6 { Il court. }
7. f5 { Ton deuxième pion ferme e6. Les pions se soutiennent. }
Kd7 { Il vient défendre f7. }
8. Kg7 { Le pion est attaqué. }
Ke8 { Il le défend. }
9. Kg8 { Et c'est encore à lui de jouer : il n'a plus aucune bonne case. }
Kd7 { Il lâche f7. }
10. Kxf7 { Le pion tombe. }
Kd6 { Trop tard. }
11. Kg6 { On libère la route du pion f6. }
Kd7 { Il revient. }
12. f7 { En 7e. }
Ke7 { Il bloque… }
13. Kg7 { … mais ton roi garde f8. }
Kd6 { C'est fini. }
14. f8=Q+ { Promotion avec échec, et il te reste même un pion. }`,
    ),
    chapter(
      "Un pion passé protégé : défendre",
      "8/8/8/5k2/6pP/6P1/5K2/8 w - - 0 1",
      `{ Les Blancs ont un pion passé en h4, protégé par g3. Le roi noir ne peut pas le prendre et doit rester dans son carré. Cela semble perdu, et pourtant c'est nulle.
Pourquoi ? Parce que le roi noir peut empêcher l'autre roi d'entrer, sans jamais quitter le carré du pion h. Regarde surtout les coups noirs. }
1. Ke3 { Le roi blanc cherche une entrée. }
Ke5 { Face à face. }
2. Kd3 { Il essaie plus loin. }
Kd5 { Face à face encore. Cette case est la dernière du carré du pion h4 : on ne va pas plus à gauche. }
3. Kc3 { Le piège : il t'invite à le suivre. }
Ke5 { Le seul coup. On ne suit pas : on reste dans le carré, prêt à attaquer g3 par e4. }
(3... Kc5 { Suivre par habitude perd. } 4. h5 { Le roi noir est sorti du carré : le pion file. } Kb5 { Il n'est plus dans la course. } 5. h6 { Trois pas, et c'est une dame. })
4. Kc4 { Il avance. }
Ke4 { Face à face, de l'autre côté. Le roi noir menace d'aller en f3 prendre le pion g3. }
5. h5 { Le pion tente sa chance. }
Ke5 { Dans le carré : il sera rattrapé. }
6. h6 { Il continue. }
Kf6 { En diagonale, le plus court chemin. }
7. h7 { Encore. }
Kg7 { Il est rattrapé. }
8. h8=Q+ { Autant le donner avec échec. }
Kxh8 { Il ne reste que g3 contre g4. }
9. Kd4 { Le roi blanc va chercher g4. }
Kg7 { Le roi noir court le défendre. }
10. Ke4 { Il approche. }
Kg6 { Lui aussi. }
11. Kf4 { Le pion est attaqué… }
Kh5 { … et défendu à temps. }
12. Ke4 { Il essaie de faire céder le roi noir. }
Kg5 { Il a toujours une case : nulle. }`,
    ),
    chapter(
      "Deux pions liés contre un : le roi d'abord",
      "8/8/5pk1/8/4PPK1/8/8/8 w - - 0 1",
      `{ Deux pions liés se protègent l'un l'autre. Inutile de les pousser tout de suite : ils tiendront seuls.
Le plan en trois temps : passer le roi du côté où il y a de la place, avancer les pions quand le roi noir recule, et rendre un pion pour prendre f6. }
1. Kf3 { Ton roi part vers la gauche. Les pions n'ont besoin de personne. }
(1. f5+ { Pousser d'abord gâche la victoire. } Kf7 { Il se place devant. } 2. e5 { On force le passage. } fxe5 { Il prend. } 3. f6 { Le pion f reste seul, sans son roi : nulle. })
Kf7 { Il suit. }
2. Ke3 { Encore un pas. }
Ke6 { Il reste devant les pions. }
3. Kd4 { Ton roi est passé de l'autre côté. }
Kd6 { Face à face : pour l'instant, il tient. }
4. f5 { Un coup de pion pour lui rendre le trait. Il doit céder. }
Kc6 { Il recule. }
5. e5 { La percée. }
Kd7 { La défense la plus longue. }
(5... fxe5+ { S'il prend… } 6. Kxe5 { … ton roi est au centre avec un pion passé. } Kd7 { Il revient. } 7. f6 { Le pion avance. } Ke8 { Il se place devant. } 8. Ke6 { Ton roi a l'opposition. } Kf8 { Il cède. } 9. f7 { En 7e sans échec : gagné. } Kg7 { Forcé. } 10. Ke7 { Et la dame arrive. })
6. e6+ { Le pion passe avec échec. }
Kd6 { Il le bloque. }
7. e7 { On le donne. Le roi noir doit aller le chercher loin de f6. }
Kxe7 { S'il refuse, la dame arrive. }
8. Kc5 { Ton roi contourne : c'est lui qui a l'opposition en diagonale. }
Kd7 { Il revient. }
9. Kd5 { Face à face, à lui de jouer. }
Ke7 { Il cède. }
10. Kc6 { On passe par le côté. }
Ke8 { Il recule. }
11. Kd6 { Une rangée de gagnée. }
Kf7 { Il défend f6. }
12. Kd7 { On le presse. }
Kf8 { Il cède encore. }
13. Ke6 { f6 est attaqué. }
Kg7 { Il le défend une dernière fois. }
14. Ke7 { Et c'est à lui de jouer. }
Kg8 { Il doit lâcher. }
15. Kxf6 { Le pion tombe. Ton roi est devant le tien, en 6e : c'est gagné. }
Kf8 { Il prend l'opposition, sans effet. }
16. Ke6 { On ouvre la route. }
Ke8 { En face. }
17. f6 { Le pion avance. }
Kf8 { Il bloque. }
18. f7 { En 7e sans échec : bon signe. }
Kg7 { Forcé. }
19. Ke7 { f8 est gardée. }
Kg6 { Rien à faire. }
20. f8=Q { Promotion. }`,
    ),
    chapter(
      "Deux pions contre un roi : le sacrifice",
      "8/1k6/8/8/8/8/PPK5/8 w - - 0 1",
      `{ Deux pions liés contre un roi seul : c'est gagné, mais le bord de l'échiquier cache deux pats.
On avance les pions côte à côte avec le roi, puis on en donne un pour faire passer l'autre. }
1. b4 { Les pions avancent ensemble. }
Kb6 { Le roi noir se place devant. }
2. a4 { Côte à côte, ils gardent a5, b5 et c5 : le roi noir ne passe pas. }
Ka6 { Il attend. }
3. Kb3 { Le roi vient les rejoindre. }
Kb6 { Il attend. }
4. Kc4 { Ton roi se place à côté d'eux. }
Ka6 { Il ne peut rien prendre : chaque pion protège l'autre à tour de rôle. }
5. a5 { Un pas. }
Ka7 { Il recule. }
6. b5 { Et l'autre. }
Kb7 { Il recule encore. }
7. Kc5 { Ton roi suit. }
Ka7 { Il attend. }
8. a6 { Un pas. }
Ka8 { Dans le coin : à partir d'ici, vérifie chaque fois s'il lui reste un coup. }
9. b6 { Et l'autre. }
Kb8 { Il compte sur le pat. }
10. b7 { Le pion garde a8 et c8. }
Ka7 { Il attaque le pion a6. S'il le prend, l'autre fait dame. }
11. Kc6 { Ton roi garde c7. }
Kb8 { Il est presque enfermé. }
12. a7+ { Le sacrifice. On lui donne une case, donc plus de pat, et on l'attire loin de c7. }
(12. Kb6 { Le coup naturel est pat : a8, c8, a7 et c7 sont toutes gardées. [%csl Ra8,Rc8,Ra7,Rc7] })
Kxa7 { Forcé. }
13. Kc7 { Ton roi garde b8. }
Ka6 { Plus rien à faire. }
14. b8=Q { Promotion. Un pion rendu, une partie gagnée. }`,
    ),
    chapter(
      "Empêcher le pion passé adverse",
      "8/8/2p5/1p3k2/5P2/5K2/1P6/8 w - - 0 1",
      `{ Tu as un pion passé en f4. Les Noirs veulent le leur : avec ...c5 puis ...c4, ils créeraient un pion loin de ton roi, et tu ne pourrais pas être partout.
Avant de jouer ton plan, arrête le sien. }
1. b4 { Le seul coup gagnant. Un seul pion en bloque deux : si c6 avance, b4 le prend. }
(1. Ke3 { Le roi se rapproche, c'est logique, et c'est trop lent. } c5 { Le pion noir part. La victoire s'est envolée. })
Ke6 { Il ne peut plus rien faire à l'aile dame. }
2. Ke4 { Le roi prend l'opposition. }
Kf6 { Il reste devant le pion f. }
3. f5 { Le pion passé avance. Son vrai rôle : attirer le roi noir. }
Kf7 { Il le surveille. }
4. Ke5 { Ton roi monte. }
Ke7 { Face à face. }
5. f6+ { On lui donne le pion pour l'éloigner… }
Kf7 { Il hésite. }
6. Kd6 { … et ton roi part à l'aile dame, où les pions ne peuvent plus bouger. }
Kxf6 { Il prend, mais il est du mauvais côté. }
7. Kxc6 { Un pion. }
Ke7 { Il court. }
8. Kxb5 { Deux pions. Il te reste un pion passé. }
Kd7 { Il revient vite. }
9. Kb6 { Ton roi passe devant son pion : c'est la case clé. }
Kc8 { Il se place devant. }
10. Ka7 { b8 et b7 sont gardées : la route est ouverte. }
Kc7 { Il attend. }
11. b5 { Le pion avance. }
Kc8 { Il attend. }
12. b6 { Encore. }
Kd7 { Rien à faire. }
13. b7 { Encore. }
Kc7 { Il attaque le pion, protégé par ton roi. }
14. b8=Q+ { Promotion. Tout a été décidé au premier coup. }`,
    ),
    chapter(
      "À retenir",
      "8/8/8/8/4k3/8/4P3/4K3 b - - 0 1",
      `{ Le roi d'abord, le pion ensuite. C'est vrai dans tous les chapitres.
L'opposition : face à face, celui qui doit jouer cède.
Pour défendre : reste en face, et recule tout droit.
Garde tes coups de pion en réserve : ils servent à passer ton tour.
Un pion passé sert souvent d'appât : il attire le roi adverse pendant que le tien prend les autres pions.
Près du bord, cherche le pat avant de jouer.
Dernier test, en défense : les Noirs annulent. Comment ? }
1... Ke3 { On reste devant le pion, face au roi blanc : il ne passera pas. }
2. Kd1 { Il essaie de sortir par le côté. }
Kd4 { On garde ses distances, prêt à se mettre en face. }
3. Kd2 { Il monte. }
Ke4 { On reste devant le pion. }
4. e3 { Il doit pousser : son roi n'est pas passé devant. }
Ke5 { Tout droit. }
5. Kd3 { Il avance. }
Kd5 { Face à face : c'est nulle, avec la méthode du chapitre 1. }`,
    ),
  ],
};
