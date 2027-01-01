import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la forteresse : une position inférieure que l'adversaire ne peut pas forcer.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const FORTERESSE_DEFENSIVE: CourseTree = {
  chapters: [
    chapter(
      "Le mauvais coin du fou",
      "8/8/4k3/7P/6K1/3B4/8/8 b - - 0 1",
      `{ Une forteresse est une position où tu as moins de matériel, mais où l'adversaire ne peut entrer nulle part. Voici la plus simple.

      Les Blancs ont un fou et un pion de plus. Le pion h fait dame en h8, une case noire. Leur fou est de cases blanches. Le roi noir doit juste atteindre h8. Trait aux Noirs. [%csl Gh8,Yd3] }
      1... Kf7 { Le seul coup. Le roi court vers le coin. [%cal Gf7g7,Gg7h8] }
      ( 1... Kf6 { Une case trop loin ! } 2. h6 { Le pion coupe la route du coin. } 2... Kf7 { Le roi revient. } 3. Bh7 { Le fou ferme g8 : les Noirs perdent. } )
      2. Kg5 { Le roi blanc le suit. }
      2... Kg7 { Le roi noir touche au but. }
      3. h6+ { Un échec. }
      3... Kh8 { Il y est. Rien ne le délogera. [%csl Gh8] }
      4. Kg6 { Le roi blanc serre. }
      4... Kg8 { Le roi noir oscille entre g8 et h8. }
      5. Bc4+ { Le fou chasse de g8. }
      5... Kh8 { Il revient en h8. }
      6. Bd5 { Pat. Le fou contrôle g8, jamais h8. Une pièce entière de plus ne suffit pas. }`,
    ),
    chapter(
      "Tour contre fou : le bon coin",
      "5k2/8/5K2/8/2b5/8/8/7R b - - 0 1",
      `{ La tour contre le fou, sans pions. Le défenseur doit aller dans un coin. Lequel ? Le coin de la couleur opposée à celle de son fou. Le fou est de cases blanches : le bon coin est h8, une case noire. Trait aux Noirs. [%csl Gh8,Yc4] }
      1... Kg8 { Direction h8. Seuls les coups de roi font nulle ici : un coup de fou perdrait. }
      2. Rh4 { La tour attaque le fou. }
      2... Bb3 { Il reste loin, sur sa diagonale. }
      3. Rg4+ { Un échec pousse le roi. }
      3... Kh8 { Dans le bon coin. [%csl Gh8] }
      4. Rg3 { La tour cherche un clouage. }
      4... Bc2 { Le fou garde les cases h7 et g6. [%cal Gc2h7] }
      5. Rc3 { Attaque. }
      5... Bh7 { Le fou se blottit contre son roi. [%csl Gh7] }
      6. Rc8+ { L'échec sur la dernière rangée. }
      6... Bg8 { Il s'interpose. Le roi noir n'a plus de coup, et le fou est cloué. [%csl Gg8] }
      7. Kg6 { Pat. C'est toute la défense : dans le bon coin, le clouage du fou donne pat au lieu de gagner. }`,
    ),
    chapter(
      "Tour contre fou : le mauvais coin",
      "6k1/8/6K1/2b5/8/8/8/3R4 w - - 0 1",
      `{ La même finale, avec un fou de cases noires. Le roi noir est en g8, près de h8. Mais h8 est maintenant de la couleur du fou. C'est le mauvais coin. Trait aux Blancs. [%csl Rh8,Yc5] }
      1. Rd8+ { L'échec. }
      1... Bf8 { Le fou s'interpose. Il est cloué. [%csl Rf8] }
      2. Rb8 { Un simple coup d'attente sur la même rangée. [%cal Gb8f8] }
      2... Kh8 { Le roi doit bouger : il n'est pas pat, h8 est libre. }
      3. Rxf8# { Mat. Une seule différence avec le chapitre précédent : la couleur du coin. Retiens-la avant d'y aller. }`,
    ),
    chapter(
      "La dame arrêtée par un pion",
      "8/8/8/8/3qk3/5R2/6P1/6K1 w - - 0 1",
      `{ Une dame contre une tour et un pion. Les Blancs défendent. Leur pion est resté en g2. La tour fait la navette entre f3 et h3, toujours protégée par le pion. Trait aux Blancs. [%csl Gf3,Gh3,Gg2] [%cal Gg2f3,Gg2h3] }
      1. Kh2 { Le roi reste collé à son pion. }
      1... Qh8+ { Un échec. }
      2. Kg1 { Il va et vient entre g1, h1 et h2. }
      2... Qe5 { La dame prend les cases centrales. }
      3. Rh3 { La tour change de case. Elle reste protégée. [%csl Gh3] }
      3... Kf4 { Le roi noir s'approche. }
      4. Rf3+ { Il est chassé : la tour coupe la colonne f. [%cal Gf3f8] }
      4... Kg4 { Il insiste. }
      5. Rh3 { La tour revient. Le roi noir ne peut pas la prendre : g2 la protège. }
      5... Qe1+ { Un échec. }
      6. Kh2 { Rien de changé. }
      6... Qe4 { La dame vise g2. }
      7. Rg3+ { La tour chasse encore le roi. }
      7... Kf4 { Il repart. }
      8. Rh3 { Le mur est refait. }
      8... Qe5 { La dame cherche autre chose. }
      9. Kg1 { Nulle. Le roi noir ne franchira jamais la troisième rangée. Une bonne forteresse a deux coups d'attente sûrs. }`,
    ),
    chapter(
      "La même idée contre le bord",
      "1k6/1p6/2r5/8/3K4/Q7/8/8 w - - 0 1",
      `{ Vue par les Noirs. Le pion est resté en b7 et protège la tour en c6 ou en a6. Le roi reste derrière. Trait aux Blancs. [%csl Gb7,Gc6,Ga6] [%cal Gb7c6,Gb7a6] }
      1. Kd5 { Le roi blanc attaque la tour. }
      1... Kc7 { Elle est protégée deux fois. Tranquille. }
      ( 1... Rh6 { Quitter le mur perd. } 2. Qf8+ { Double attaque : le roi et la tour. } 2... Ka7 { Le roi bouge. } 3. Qxh6 { La tour est perdue. } )
      2. Qe7+ { Un échec. }
      2... Kb8 { Le roi recule sur ses cases. }
      3. Qe8+ { Encore. }
      3... Ka7 { Il a toujours une case. }
      4. Qe3+ { Encore. }
      4... Ka8 { Une autre. }
      5. Kd4 { Les Blancs n'ont pas avancé d'un pas. }
      5... Ra6 { La tour change de case, toujours gardée par le pion b7. Nulle. Règle : tant que rien ne t'oblige, ne bouge ni le pion ni la tour hors du mur. [%csl Ga6] }`,
    ),
    chapter(
      "Les fous opposés : le barrage",
      "8/4k3/4b3/3PP3/4KB2/8/8/8 b - - 0 1",
      `{ Deux pions liés de plus pour les Blancs. Fous de couleurs opposées. Le fou noir doit tenir sous pression les cases où les pions veulent passer. Trait aux Noirs. [%csl Yd5,Ye5,Ge6] }
      1... Bf7 { Le fou recule, mais continue d'attaquer d5. [%cal Gf7d5] }
      ( 1... Bd7 { Il cesse d'attaquer d5. } 2. Bg5+ { Les Blancs gagnent du temps. } 2... Kf7 { Le roi s'écarte. } 3. Bh4 { Les pions pourront avancer ensemble : c'est perdu. } )
      2. Kd4 { Le roi blanc protège d5. }
      2... Bg8 { Le fou attend sur la même diagonale. [%csl Gg8] }
      3. Kc5 { Il prépare d6. }
      3... Kd7 { Le roi se place devant les pions. }
      ( 3... Bf7 { Un coup d'attente de trop. } 4. Kc6 { Le roi blanc passe, et les pions gagnent. } )
      4. Kb6 { Il cherche à contourner. }
      4... Bf7 { Attente. }
      5. Kc5 { Retour. }
      5... Bg8 { Attente. }
      6. Bg5 { Le fou blanc prend d8 et e7. }
      6... Bf7 { Toujours là. }
      7. d6 { Le pion avance. Mais les deux pions sont maintenant sur cases noires. [%csl Yd6,Ye5] }
      7... Be6 { Le roi et le fou tiennent les cases blanches e6 et d7. Nulle. Tant que d5 est attaqué, le pion e ne peut pas avancer sans être pris. [%csl Ge6,Gd7] }`,
    ),
    chapter(
      "Construire la forteresse en pleine partie",
      "5rk1/p3npb1/1p2p1p1/4P1B1/2rP2PP/1R3q2/P3NK2/7R w - - 0 9",
      `{ Hawkins – Gormally, 2008. Une vraie partie, cette fois. Les Blancs n'ont pas l'initiative. Leur plan : pousser le pion h jusqu'en h7. Il ne fera pas dame, mais il condamnera le fou noir à rester en h8. [%csl Gh4,Yg7] }
      9. Rxf3 { On reprend la dame. }
      9... Nd5 { Le cavalier noir domine le centre. }
      10. h5 { Le plan démarre. [%cal Gh4h5,Gh5h6] }
      10... gxh5 { Pris. }
      11. gxh5 { Repris. Le pion h est passé. }
      11... Kh7 { Le roi noir vient le bloquer. }
      12. h6 { Il gagne un temps sur le fou. }
      12... Bh8 { Le fou se cache dans le coin. Il n'en sortira presque plus. [%csl Rh8] }
      13. Nf4 { Les Blancs échangent le meilleur cavalier noir. }
      13... Rc2+ { Un échec d'abord. }
      14. Kg3 { Le roi avance sans peur. }
      14... Rg8 { Clouage sur la colonne g. }
      15. Kh4 { Il sort du clouage et protège g5. }
      15... Nxf4 { Échange. }
      16. Rxf4 { La tour attaque f7. [%cal Gf4f7] }
      16... Rg2 { Les Noirs attaquent g5. }
      17. Rxf7+ { Un pion et un échec. }
      17... Kg6 { Le roi attaque la tour. }
      18. h7 { Le verrou est en place. [%csl Gh7,Rh8] }
      18... Ra8 { La tour quitte g8, où elle était attaquée. }
      19. Re7 { Les Blancs visent e6. }
      19... Rxg5 { Les Noirs prennent le fou. }
      20. Rxe6+ { Un pion en échange, avec échec. }
      20... Kf5 { Le roi attaque la tour. }
      21. Rf1+ { Un échec intermédiaire. }
      21... Kxe6 { Une tour. }
      22. Kxg5 { Une tour. Il reste tour contre tour et fou. Le fou h8 est prisonnier du pion h7. [%csl Rh8,Gh7] }
      22... Rd8 { Les Noirs attaquent d4. }
      23. Rf4 { Protégé. }
      23... b5 { Les Noirs avancent leur majorité. }
      24. Kh6 { Le roi s'approche du fou h8. }
      24... a5 { Les pions courent. }
      25. Rg4 { La tour prépare g8. [%cal Gg4g8] }
      25... b4 { Ils courent toujours. }
      26. Rg8 { La tour attaque le fou et la tour noire. [%cal Gg8h8,Gg8d8] }
      26... Ke7 { Le roi protège d8. }
      27. Kg5 { Le roi blanc retourne vers les pions. }
      27... a4 { Encore un pas. }
      28. Kf5 { Il protège e5. }
      28... b3 { La percée. }
      29. axb3 { Pris. }
      29... axb3 { Un pion passé noir. }
      30. Ke4 { Le roi s'approche. [%cal Ge4d3,Gd3c3] }
      30... b2 { À une case de la promotion. }
      31. Rg1 { La tour revient l'arrêter. }
      31... Rb8 { Les Noirs le soutiennent. }
      32. Rb1 { Bloqué. [%csl Gb1] }
      32... Ke6 { Le roi vient aider. }
      33. Kd3 { Celui des Blancs aussi. }
      33... Kd5 { Il attaque d4. }
      34. Kc3 { Le pion b2 est perdu. }
      34... Rc8+ { Un dernier échec. }
      35. Kxb2 { Le danger principal a disparu. }
      35... Kxd4 { Les Noirs reprennent un pion, mais leur fou reste lié à h7. L'ordinateur donne l'égalité, et la partie a fini nulle. Les Blancs ont tenu avec un fou de moins parce qu'une pièce noire ne jouait pas. }`,
    ),
    chapter(
      "À retenir",
      "8/8/8/3k4/6KP/8/6B1/8 b - - 0 1",
      `{ Quand tu es moins bien, demande-toi : par où peut-il entrer ? Ferme ces cases, puis attends.

      Garde deux coups d'attente sûrs. Ne pousse pas tes pions sans raison. Connais les coins : celui du fou, celui du pion h.

      Si c'est toi qui attaques, cherche la percée avant que le mur soit fini.

      Dernier test : le pion h fait dame en h8, le fou g2 est de cases blanches. Un seul coup sauve les Noirs. Lequel ? [%csl Gh8,Yg2] }
      1... Ke6 { Le seul coup. Le roi sort de l'échec dans la direction du coin. [%cal Ge6f7,Gf7g7] }
      ( 1... Ke5 { On croit centraliser. C'est perdu : le roi n'atteindra plus h8 à temps. } )
      2. Kg5 { Le roi blanc lui coupe la route de f6. }
      2... Kf7 { Il passe par f7. }
      3. h5 { Le pion avance. }
      3... Kg7 { Le roi est arrivé. }
      4. h6+ { Un échec. }
      4... Kh8 { La forteresse est fermée. [%csl Gh8] }
      5. Kg6 { Le roi serre. }
      5... Kg8 { Une attente. }
      6. Bd5+ { Le fou chasse. }
      6... Kh8 { Retour. }
      7. h7 { Pat. Tu connais maintenant le mur le plus utile de toutes les finales. }`,
    ),
  ],
};
