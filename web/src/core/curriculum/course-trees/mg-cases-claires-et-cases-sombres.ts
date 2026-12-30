import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours « Cases claires et cases sombres » : reconnaître un complexe de cases faibles et y entrer.
 * Sources des positions : étude Lichess « Light and dark squares » de NoseKnowsAll et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const CASES_CLAIRES_ET_SOMBRES: CourseTree = {
  chapters: [
    chapter(
      "Un complexe de cases faibles",
      "4k3/1p3p2/2p1p1p1/3p3p/3PP3/2P2P2/1P4PP/4K3 w - - 0 1",
      `{ Tous les pions noirs sont sur cases claires. Ils ne contrôlent donc que des cases claires : les cases sombres n'ont plus de gardien. C'est ce qu'on appelle un complexe de cases faibles. [%csl Rd6,Re5,Rf6,Rg5] }
      1. Kf2 { Le roi blanc vise les trous : f4, puis e5 ou g5. }
      1... Ke7 { Le roi noir garde les entrées. }
      2. Ke3 { Encore un pas vers f4. }
      2... g5 { La réparation : un pion se met sur une case sombre et ferme f4. Avec peu de pièces, la faiblesse se soigne. [%csl Gg5,Gf4] }
      3. f4 { Les Blancs insistent. }
      3... Kf6 { Le roi défend g5. }
      4. h3 { Ils cherchent une ouverture. }
      4... g4 { Fermé. }
      5. hxg4 { Échange. }
      5... hxg4 { Aucun roi ne peut entrer : la position est équilibrée. Des cases faibles ne font mal que si des pièces peuvent s'y installer. La suite le prouve. }`,
    ),
    chapter(
      "Les mêmes cases, avec un fou et un cavalier",
      "2b1k3/1p3pn1/2p1p1p1/2Np3p/3PP3/2P2PB1/1P4PP/4K3 w - - 0 1",
      `{ Les mêmes pions, avec des pièces mineures. Le fou blanc est sur cases sombres. Le fou noir est sur cases claires, comme ses pions. Tu devines la suite. [%csl Gg3,Rc8] }
      1. Be5 { Le fou s'installe au centre des cases faibles et attaque le cavalier. }
      1... Kf8 { Le roi doit le défendre. }
      2. Na4 { Le cavalier vise une autre case sombre. [%cal Ga4b6] }
      2... Bd7 { Le fou essaie de sortir. }
      3. Nb6 { Il est chassé. }
      3... Be8 { Il se retrouve derrière ses propres pions. }
      4. Bf6 { Le fou fixe tout : les pions noirs ne pourront plus se mettre sur cases sombres. [%csl Gf6] }
      4... Kg8 { Les Noirs n'ont que des coups de roi. }
      5. Kf2 { Le roi blanc peut venir en promenade. Personne ne peut l'arrêter. }
      5... Kh7 { Attente. }
      6. Ke3 { Première étape. }
      6... Kg8 { Attente. }
      7. Kf4 { Case sombre. }
      7... Kh7 { Attente. }
      8. Ke5 { Case sombre. Le roi marche sur les trous. [%csl Ge5] }
      8... Kg8 { Attente. }
      9. Kd6 { Encore une. }
      9... Kh7 { Attente. }
      10. Ke7 { Le fou noir est attaqué et n'a plus de case. }
      10... Nf5+ { Les Noirs donnent leur cavalier pour gagner du temps. }
      11. exf5 { Pris. }
      11... gxf5 { Reprise. }
      12. Kxe8 { Le fou tombe. }
      12... Kg6 { Le roi attaque le fou blanc. }
      13. Nd7 { Protégé. Les Blancs ont deux pièces de plus. Ils n'ont fait que marcher sur les cases que les pions noirs avaient abandonnées. }`,
    ),
    chapter(
      "Les mêmes cases, avec les dames et les tours",
      "2brk3/1p2qpn1/2p1p1p1/2Np3p/3PP3/2P1QPB1/RP4PP/4K3 w - - 0 1",
      `{ On ajoute les pièces lourdes. Cette fois, les cases sombres mènent droit au roi. Par où entrer ? }
      1. Qh6 { La dame passe par la case sombre h6 et attaque le cavalier. [%cal Ge3h6] }
      1... Qf8 { La dame noire défend, mais elle abandonne la diagonale. }
      2. Bc7 { Le fou frappe sur une autre case sombre. }
      2... Ke7 { Le roi soutient sa tour. }
      3. Bxd8+ { La tour tombe. }
      3... Kxd8 { Reprise. }
      4. Ra8 { La tour arrive et cloue le fou. Elle n'a pas de couleur, elle va partout. [%cal Ra8d8] }
      4... Kc7 { Le roi protège son fou. }
      5. Qf4+ { La dame revient sur la diagonale sombre. }
      5... Qd6 { Les Noirs s'interposent. }
      6. Rxc8+ { La tour enlève le défenseur. }
      6... Kxc8 { Le roi reprend et lâche sa dame. }
      7. Qxd6 { La dame est gagnée. }
      7... h4 { Il n'y a plus rien à faire. }
      8. Qd7+ { Échec : le cavalier en c5 protège la dame. }
      8... Kb8 { Seule case. }
      9. Qxb7# { Mat. Plus il y a de pièces, plus des cases faibles coûtent cher. }`,
    ),
    chapter(
      "Le pion g6 qui ouvre la porte",
      "3q1rk1/1bpn1ppp/1b1p1n2/1p2pNB1/3PP3/1BP2N1P/1P3PP1/Q3R1K1 b - - 1 20",
      `{ Trait aux Noirs. Un cavalier gênant en f5 : on a envie de le chasser avec un pion. Mais le fou noir de cases sombres est loin, en b6. [%csl Rb6,Rf5] }
      1... g6 { L'erreur. Les cases f6 et h6 n'ont plus de gardien. Placer la dame en a8 gardait une position jouable. [%csl Rf6,Rh6] }
      2. Nh6+ { Le cavalier entre aussitôt. }
      2... Kg7 { Le roi doit garder lui-même les cases sombres. }
      3. Qc1 { La dame vient sur la diagonale. [%cal Gc1h6] }
      3... Qa8 { Trop loin de son roi. }
      4. Bxf6+ { On échange le défenseur. }
      4... Nxf6 { Reprise. }
      5. Nf5+ { Le retour du cavalier. Il est sur une case claire et attaque les cases sombres : c'est toujours ainsi. [%csl Gg7,Gh6] }
      5... gxf5 { Les Noirs prennent. }
      6. Qg5+ { La dame arrive. }
      6... Kh8 { Le roi se cache. }
      7. Qxf6+ { La pièce est rendue, avec échec. }
      7... Kg8 { Retour. }
      8. Ng5 { Le deuxième cavalier apporte la menace : dame h6, puis mat en h7. Les Noirs abandonnent. Voici la fin. }
      8... Bd5 { Les Noirs couvrent la diagonale du fou. }
      9. Qh6 { Mat en h7 au prochain coup. [%cal Gh6h7] }
      9... Rd8 { Ils donnent la case f8 à leur roi. }
      10. Bxd5 { On garde l'attaque sur f7. }
      10... Qxd5 { La dame reprend. }
      11. exd5 { Elle tombe. }
      11... exd4 { Un dernier coup. }
      12. Qxh7+ { Le roi est chassé. }
      12... Kf8 { Seule case. }
      13. Qxf7# { Mat. Un seul pas de pion devant le roi a suffi. }`,
    ),
    chapter(
      "Sacrifie, sacrifie, mate",
      "1rbqr1k1/3nppbp/2pp1np1/7P/pp1PP1P1/4BPN1/PPPQ4/1K1R1BNR w - - 1 14",
      `{ Une partie de NoseKnowsAll contre un roque avec fou en g7. Ce fou est le gardien des cases sombres. Première étape : l'échanger. [%csl Rg7] }
      1. Bh6 { Le fou propose l'échange, soutenu par la dame. }
      1... b3 { Les Noirs attaquent de leur côté. C'est une course. }
      2. cxb3 { Les Blancs prennent. }
      2... axb3 { Reprise. }
      3. a3 { La bonne réaction : l'aile dame reste fermée. }
      3... Nf8 { Le cavalier défend h7. }
      4. Bxg7 { Le gardien disparaît. }
      4... Kxg7 { Le roi prend sa place. }
      5. hxg6 { La colonne h s'ouvre. }
      5... fxg6 { Les Noirs gardent h7 protégé. }
      6. Qh6+ { La dame prend la case abandonnée. [%csl Gh6] }
      6... Kg8 { Le roi recule. }
      7. N1e2 { Les Blancs ne se pressent pas : ils amènent le dernier cavalier. }
      7... Be6 { Le fou vient aider. }
      8. Nf4 { Il vise e6 et g6. }
      8... Bf7 { Les Noirs couvrent g6, mais laissent f5. }
      9. Nf5 { Premier sacrifice : mat en g7 si on n'y touche pas. [%cal Gh6g7,Gf5g7] }
      9... gxf5 { Forcé. }
      10. gxf5 { La colonne g s'ouvre. }
      10... e5 { Les Noirs cherchent de l'air. }
      11. Bc4 { Le fou attaque f7 et fait place aux tours. }
      11... Bxc4 { Une prise qui perd vite. }
      12. Rdg1+ { La tour entre avec échec. }
      12... Ng6 { Le cavalier se dévoue. }
      13. Rxg6+ { Deuxième sacrifice. }
      13... hxg6 { La colonne h est ouverte aussi. }
      14. Qxg6+ { Toutes les pièces sont là. }
      14... Kf8 { Le roi fuit. }
      15. Ne6+ { Encore un cadeau, pour ouvrir la dernière ligne. }
      15... Bxe6 { Pris. }
      16. fxe6 { Le pion menace la case f7. }
      16... Rxe6 { Les Noirs prennent tout. }
      17. Rh8+ { La tour frappe. }
      17... Ke7 { Seule case. }
      18. Qg7# { Mat sur une case sombre : celle que gardait le fou échangé au début. }`,
    ),
    chapter(
      "Échanger le bon gardien dès l'ouverture",
      "rnbqk2r/pp4pp/2pbpn2/3p1p2/2PP4/1P3NP1/P3PPBP/RNBQ1RK1 b kq - 0 7",
      `{ Le mur hollandais, ou « Stonewall ». Les Noirs ont quatre pions sur cases claires. C'est solide, mais les cases sombres, surtout e5, dépendent d'un seul fou : celui de d6. [%csl Re5,Rd6] }
      1... O-O { Les Noirs roquent. }
      2. Ba3 { Les Blancs vont chercher ce fou. [%cal Ga3d6] }
      2... Bxa3 { L'échange est difficile à éviter. }
      3. Nxa3 { Le cavalier est au bord, mais pas pour longtemps. }
      3... Qe7 { La dame l'attaque et surveille les cases sombres. }
      4. Nc2 { Il revient par une bonne route. }
      4... Nbd7 { Les Noirs gardent e5 avec un cavalier. }
      5. Qc1 { La dame va, elle aussi, sur les cases sombres. }
      5... Ne4 { Les Noirs prennent leur case forte. }
      6. Qa3 { Encore un échange de gardien. }
      6... Qxa3 { Les dames disparaissent. }
      7. Nxa3 { Il ne reste aux Noirs ni fou ni dame pour couvrir les cases sombres. }
      7... Nc3 { Le cavalier tente une visite. }
      8. Rfe1 { Le pion est protégé. }
      8... a5 { Les Noirs gagnent de l'espace. }
      9. Nb1 { Le visiteur est prié de sortir. L'avantage blanc est petit mais durable : la case e5 et un fou noir enfermé en c8. C'est un avantage qu'on garde toute la partie. [%csl Ge5,Rc8] }`,
    ),
    chapter(
      "L'exception : affaiblir sans danger",
      "r2q1rk1/1p2ppbp/2bp1np1/p7/2PBP3/2N2P2/PP1QB1PP/2R2RK1 b - - 1 13",
      `{ Trait aux Noirs. Faut-il échanger le fou en g7, gardien du roi ? D'habitude non. Mais regarde qui pourrait attaquer : aucune pièce blanche n'est tournée vers le roi. Et les cases sombres faibles, ici, sont blanches. [%csl Rd4,Rc5] }
      1... Nd7 { Les Noirs proposent l'échange et visent c5. [%cal Gd7c5] }
      2. Bxg7 { Accepté. }
      2... Kxg7 { Le roi est très bien là. }
      3. Rfd1 { Les Blancs regardent d6. }
      3... Qb6+ { La dame prend une diagonale sombre. }
      4. Qd4+ { Les Blancs échangent. }
      4... Qxd4+ { Accepté : sans les dames, le roi noir ne craint plus rien. }
      5. Rxd4 { Compare les pièces mineures. }
      5... Nc5 { Le cavalier a une case parfaite. Le fou blanc, lui, est bloqué par ses pions c4 et e4. [%csl Gc5,Re2] }
      6. b3 { Les Blancs soutiennent leurs pions. }
      6... h5 { Les Noirs prennent de l'espace. }
      7. h4 { Les Blancs les freinent. }
      7... f5 { Attaque du centre. }
      8. exf5 { Échange. }
      8... Rxf5 { La tour s'active. }
      9. Kf2 { Le roi approche. }
      9... Raf8 { La position est égale, et facile à jouer pour les Noirs. Un complexe faible n'est un problème que si l'adversaire a les pièces pour l'exploiter. }`,
    ),
    chapter(
      "Fedoseev – Carlsen : tout donner pour les cases sombres",
      "r1bq1r2/pp2p1bk/3p2p1/P2Pnp1p/4P2P/R1N1BP2/1P1QBP2/4K2R b K - 3 16",
      `{ Fedoseev – Carlsen, 2021, trait aux Noirs. Les Blancs voudraient avancer un pion en f4 pour chasser le cavalier. Carlsen va payer très cher pour l'interdire. [%csl Ge5,Rf4] }
      1... f4 { Un pion offert. Il prend la case f4 avant les Blancs. }
      2. Bxf4 { Les Blancs acceptent. }
      2... Bd7 { Carlsen se développe comme si de rien n'était. }
      3. Nd1 { Le cavalier part vers e3. }
      3... Rxf4 { Et maintenant une tour contre le fou de cases sombres ! Les Blancs n'en ont plus. }
      4. Qxf4 { Pris. }
      4... Bh6 { Le fou noir n'a plus de rival. [%csl Gh6] }
      5. Qg3 { La dame recule. }
      5... Qf8 { La dame noire rejoint les cases sombres. }
      6. Ne3 { Le cavalier bouche la diagonale. }
      6... Bf4 { Le fou s'installe avec gain de temps. [%csl Gf4,Ge5] }
      7. Qg2 { Tous les pions blancs sont sur cases claires : ils gênent leurs propres pièces. }
      7... Rc8 { La dernière tour prend la colonne ouverte. }
      8. Rc3 { Les Blancs proposent l'échange. }
      8... Rxc3 { Accepté. }
      9. bxc3 { Reprise. }
      9... Qc8 { La dame entre par la même colonne. }
      10. c4 { Le pion passe sur une case claire de plus. }
      10... b5 { Carlsen ouvre l'aile dame. }
      11. axb6 { Prise en passant. }
      11... axb6 { La colonne a s'ouvre. }
      12. Qg1 { La faute. Le petit roque gardait la position en équilibre. }
      12... Qa8 { La dame va entrer. [%cal Ga8a2] }
      13. Kf1 { Le roi reste au centre. }
      13... Qa2 { Elle est dans la place. }
      14. Ng2 { Le cavalier attaque le fou. }
      14... Qa1+ { Un échec pour remettre les pièces blanches à leur place. }
      15. Ne1 { Retour forcé, ou presque. }
      15... Qb2 { Carlsen améliore sa dame sans se presser. }
      16. Ng2 { Les Blancs ne peuvent que tourner. }
      16... Qc1+ { Encore. }
      17. Ne1 { Encore. }
      17... Qd2 { La meilleure case. La dame, le fou et le cavalier règnent sur les cases sombres. [%csl Gd2,Gf4,Ge5] }
      18. Qg2 { La dame blanche reste enfermée. }
      18... Kg7 { Le roi se met à l'abri. }
      19. Rg1 { Les Blancs cherchent du jeu contre g6. }
      19... Kf8 { Il s'éloigne tranquillement. }
      20. Qh1 { Voilà où en est la dame blanche. [%csl Rh1] }
      20... e6 { L'heure d'ouvrir le jeu a sonné. }
      21. Rg3 { Une défense de trop : avancer la tour en g5 résistait mieux. }
      21... exd5 { Ouverture. }
      22. exd5 { Reprise. }
      22... Bf5 { L'autre fou prend une diagonale. }
      23. Rg1 { La tour recule. }
      23... Kf7 { Coup tranquille : les Blancs n'ont rien. }
      24. Rg3 { Aller-retour. }
      24... Nd7 { Le cavalier se replace pour finir. }
      25. Rg5 { La tour se sacrifie, faute de mieux. }
      25... Bxg5 { Carlsen prend. }
      26. hxg5 { Reprise. }
      26... Ne5 { Les Blancs abandonnent. Leur dame est en h1, leur roi étouffe, et une pièce manque. Un pion et une tour pour une couleur entière. }`,
    ),
    chapter(
      "À retenir",
      "r3n1k1/p1q2pb1/bpp1p1p1/3p2QN/5P2/1P2P3/1BPP2PP/1K5R w - - 0 1",
      `{ Regarde la couleur des pions. S'ils sont tous sur la même, l'autre couleur est faible. Cherche alors son gardien, souvent un fou, et échange-le. Puis entre avec tes pièces. Et chez toi, n'avance pas les pions du roque sans raison.

Dernier test. Les pions noirs sont sur cases claires autour du roi. Qui est le gardien, et que fais-tu ? [%csl Rg7] }
      1. Nxg7 { On élimine le gardien. [%cal Gb2g7] }
      1... Nxg7 { Le cavalier prend sa place. }
      2. Qf6 { La dame et le fou sur la grande diagonale : mat en g7 au prochain coup. [%cal Gf6g7,Gb2f6] }
      2... Kf8 { Le roi veut s'enfuir. }
      3. Qxg7+ { La pièce est rendue. }
      3... Ke7 { Il court. }
      4. Qf6+ { La dame le poursuit sur les cases sombres. }
      4... Kd7 { Encore un pas. }
      5. Qxf7+ { Un pion de plus et un roi à découvert. Gardien échangé, cases prises : la méthode est complète. }`,
    ),
  ],
};
