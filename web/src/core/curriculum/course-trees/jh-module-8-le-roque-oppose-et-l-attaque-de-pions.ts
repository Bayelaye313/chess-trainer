import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur les roques opposés : une course où chaque coup compte.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const ROQUES_OPPOSES: CourseTree = {
  chapters: [
    chapter(
      "Comment naît la course",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ La sicilienne dragon. C'est l'école des roques opposés. Regarde le dernier coup de chaque camp : tout change. }
      1. e4 { Le centre. }
      1... c5 { Les Noirs contestent d4. }
      2. Nf3 { Développement. }
      2... d6 { Les Noirs ouvrent leur fou c8. }
      3. d4 { Ouverture. }
      3... cxd4 { Échange. La colonne c s'ouvre pour les Noirs. }
      4. Nxd4 { Reprise. }
      4... Nf6 { Attaque de e4. }
      5. Nc3 { Défense. }
      5... g6 { Le fou ira en g7. Mais ce pion donnera une prise à l'attaque blanche. [%csl Yg6] }
      6. Be3 { Les Blancs préparent la dame en d2. }
      6... Bg7 { La grande diagonale. [%cal Gg7b2] }
      7. f3 { Le pion garde e4 et g4. Il soutiendra aussi g4. }
      7... Nc6 { Développement. }
      8. Qd2 { Le grand roque est prêt, et l'échange des fous par Bh6 aussi. [%cal Ge3h6] }
      8... O-O { Les Noirs vont à droite. }
      9. Bc4 { Le fou vise f7 et empêche d5. }
      9... Bd7 { Une case pour la tour. }
      10. O-O-O { Les Blancs vont à gauche. La course commence. Chacun peut lancer ses pions sans découvrir son propre roi. Les Blancs jouent h4-h5. Les Noirs jouent sur la colonne c. [%cal Gh2h4,Gh4h5] }
      10... Rc8 { Les trois règles : compte les coups. Ouvre une ligne avant l'autre. Ne perds pas un temps à prendre un pion qui ne compte pas. [%cal Gc8c3] }`,
    ),
    chapter(
      "La course type",
      "2rq1rk1/pp1bppbp/3p1np1/8/2nNP2P/1BN1BP2/PPPQ2P1/2KR3R w - - 5 13",
      `{ Karpov – Kortchnoï, finale des Candidats 1974, 2e partie. Les Blancs vont donner un pion pour ouvrir la colonne h. Puis ils retirent un par un les défenseurs du roi. Trait aux Blancs. [%csl Rg8] }
      13. Bxc4 { Le cavalier noir était trop fort. }
      13... Rxc4 { La tour menace de se donner en c3. [%cal Gc4c3] }
      14. h5 { Le pion part. Karpov ne perd pas un coup à le préparer. }
      14... Nxh5 { Pris. La colonne h est ouverte. [%cal Gh1h7] }
      15. g4 { Le cavalier est chassé avec gain de temps. }
      15... Nf6 { Il recule. }
      16. Nde2 { Un coup calme et profond. Il protège c3. Le sacrifice de qualité en c3 ne fera plus mal. [%cal Ge2c3] }
      16... Qa5 { Les Noirs attaquent a2. }
      17. Bh6 { Le deuxième défenseur. [%cal Gh6g7] }
      17... Bxh6 { Échange. }
      18. Qxh6 { La dame est en h6. Il ne reste qu'un gardien : le cavalier f6. [%csl Rf6] [%cal Gh6h7] }
      18... Rfc8 { Les Noirs doublent sur c3. }
      19. Rd3 { Encore une défense de c3. La dame est libre d'attaquer. [%cal Gd3c3] }
      19... R4c5 { La tour vient défendre par la cinquième rangée. }
      20. g5 { Une ligne se ferme, l'autre s'ouvre. }
      20... Rxg5 { Pris. }
      21. Rd5 { La tour coupe la cinquième rangée et attaque la dame. [%csl Gd5] [%cal Gd5a5] }
      21... Rxd5 { Échange. }
      22. Nxd5 { Le cavalier vise f6. [%cal Gd5f6] }
      22... Re8 { Défense de e7. }
      23. Nef4 { L'autre cavalier vient. Une position encore défendable. }
      23... Bc6 { Mais ici, Kortchnoï se trompe. Il fallait garder le fou vers e6. }
      24. e5 { Le coup qui ferme la cinquième rangée. La dame a5 ne défend plus. [%csl Ge5] }
      24... Bxd5 { Les Noirs prennent un cavalier. }
      25. exf6 { Le dernier gardien tombe. [%cal Gh6h7] }
      25... exf6 { Reprise. }
      26. Qxh7+ { Voilà la colonne h. }
      26... Kf8 { Le roi fuit. }
      27. Qh8+ { Les Noirs abandonnent. }
      27... Ke7 { S'il avance, }
      28. Nxd5+ { les Blancs prennent avec échec. }
      28... Qxd5 { La dame reprend. }
      29. Re1+ { Un échec sur la colonne ouverte. }
      29... Qe5 { Bouché. }
      30. Rxe5+ { Pris. }
      30... dxe5 { Une dame contre une tour. Un pion donné en h5, trois gardiens retirés : la recette n'a pas vieilli. }`,
    ),
    chapter(
      "Le même plan, sans pitié",
      "r4rk1/p3ppbp/3pbnp1/qp6/3BP3/1BN2P2/PPPQ2PP/2KR3R w - - 0 13",
      `{ Fischer – Larsen, Portorož 1958. Fischer a dit de cette attaque qu'on la joue presque les yeux fermés : ouvrir la colonne h, sacrifier, mater. Suis le nombre de coups. Trait aux Blancs. [%cal Gh2h4] }
      13. Kb1 { Un coup de sécurité. Il protège a2. }
      13... b4 { Les Noirs arrivent les premiers ? }
      14. Nd5 { Le cavalier s'échange. Il ne perd pas de temps à reculer. }
      14... Bxd5 { Échange. }
      15. Bxd5 { Le fou est très fort. exd5 était possible aussi. }
      15... Rac8 { Attaque de c2. }
      16. Bb3 { Le fou ferme la colonne b et garde c2. L'attaque noire s'arrête net. [%csl Gb3] }
      16... Rc7 { Les Noirs doublent. }
      17. h4 { La course. [%cal Gh4h5] }
      17... Qb5 { La dame laisse passer le pion a. }
      18. h5 { Pas de préparation par g4 : la prise en h5 affaiblit le roi noir. }
      18... Rfc8 { Les Noirs jouent leur plan. }
      19. hxg6 { Ouverture. }
      19... hxg6 { La colonne h est aux Blancs. [%cal Gh1h8] }
      20. g4 { Ce pion va chasser le cavalier f6. [%cal Gg4g5] }
      20... a5 { Les Noirs ont besoin de a4. Encore deux coups. }
      21. g5 { Un seul pour les Blancs. [%cal Gg5f6] }
      21... Nh5 { Le cavalier ferme la colonne. }
      22. Rxh5 { La tour se donne. La colonne se rouvre, et le roi perd son pion g. L'ordinateur préfère échanger les fous d'abord. [%csl Gh5] }
      22... gxh5 { Pris. Il fallait échanger en d4 d'abord. }
      23. g6 { La cible est f7. [%cal Gg6f7,Gb3f7] }
      23... e5 { La diagonale du fou b3 reste ouverte. Bxd4 était mieux. }
      24. gxf7+ { Échec. }
      24... Kf8 { Le roi s'écarte. Rxf7 résistait plus. }
      25. Be3 { Le fou garde sa force. }
      25... d5 { Un pion pour fermer. }
      26. exd5 { Pris. }
      26... Rxf7 { Les Noirs prennent aussi. }
      27. d6 { Le pion ouvre la diagonale du fou b3 et avance. [%csl Gd6] [%cal Gb3f7] }
      27... Rf6 { La tour bloque. }
      28. Bg5 { Elle est attaquée. [%cal Gg5f6] }
      28... Qb7 { Défense de la septième rangée. }
      29. Bxf6 { La tour tombe. }
      29... Bxf6 { Reprise. }
      30. d7 { Le pion menace c8 et l'échec en d6. [%cal Gd7c8,Gd2d6] }
      30... Rd8 { Bloqué. }
      31. Qd6+ { Les Noirs abandonnent. [%cal Gd6f8] }
      31... Be7 { S'ils bouchent, }
      32. Qh6# { mat. Les Noirs avaient encore besoin de a4-a3. Ils n'ont jamais eu ces deux coups. }`,
    ),
    chapter(
      "Une erreur, et la course est finie",
      "r2q1rk1/4bppp/p1bppn2/1p6/4P1PP/2N1BP2/PPPQ4/2KR1B1R w - - 0 13",
      `{ Short – Ljubojevic, Reykjavik 1987. Les pions g et h avancent. Les Noirs répondent au centre par d5 : c'est la bonne réaction. Mais ils se trompent d'un coup. Trait aux Blancs. [%cal Gg4g5] }
      13. g5 { Le cavalier est chassé. }
      13... Nd7 { Il recule. }
      14. Ne2 { Les Blancs évitent b4 et amènent le cavalier. }
      14... d5 { Une attaque sur l'aile se combat au centre. [%csl Gd5] }
      15. Nd4 { Attaque de c6 et e6. [%cal Gd4c6,Gd4e6] }
      15... Bb7 { Recul. }
      16. Bh3 { Il vise e6. h5 était plus tranchant. [%cal Gh3e6] }
      16... Ne5 { Le cavalier attaque f3 et vise c4. [%cal Ge5f3,Ge5c4] }
      17. Qe1 { La dame évite la fourchette en f3. }
      17... Nc4 { Il est arrivé. }
      18. f4 { Les Blancs avancent encore. }
      18... Nxe3 { Échange. }
      19. Qxe3 { Reprise. }
      19... Qa5 { Attaque de a2. }
      20. Kb1 { Défense. }
      20... dxe4 { Un pion pris. La position est équilibrée. }
      21. Nxe6 { Le cavalier entre. [%csl Ge6] }
      21... Rfe8 { L'erreur. Il fallait prendre : fxe6. Dans une course, on ne laisse pas un cavalier à côté de son roi. }
      22. h5 { Le pion arrive. [%cal Gh5h6] }
      22... Bd8 { Le fou se retire. Bc8 était mieux. }
      23. Rd7 { La septième rangée. [%cal Gd7b7,Gd7f7] }
      23... Bc6 { Attaque de la tour. }
      24. Qd4 { La menace est Qxg7 mat. [%cal Gd4g7,Ge6g7] }
      24... Bf6 { Bouché. }
      25. gxf6 { Pris. }
      25... Bxd7 { Pris aussi. }
      26. Qxd7 { Deux pièces contre une tour. }
      26... Qb6 { Attaque du cavalier e6. }
      27. Nxg7 { Le mur est tombé. [%csl Rg8] }
      27... Red8 { La dame est attaquée. Kf8 tenait un peu plus. }
      28. Qg4 { Un échec à la découverte menace. [%cal Gg4g8] }
      28... Kh8 { Le roi se cache. }
      29. Ne8 { Un coup superbe. La menace est Qg7 mat, et le cavalier garde f6. Les Noirs abandonnent. [%cal Gg4g7,Ge8f6] }
      29... Qxf6 { S'ils prennent, }
      30. Nxf6 { la dame tombe. }
      30... Rg8 { Une dernière défense. }
      31. Nxg8 { Et la tour aussi. Les Noirs ont été rapides, sauf une fois. }`,
    ),
    chapter(
      "Les Noirs gagnent la course",
      "r2q1rk1/1b2bppp/p2ppn2/1p6/3BP1P1/2N2P2/PPPQ3P/1K1R1B1R w - - 2 13",
      `{ Topalov – Kasparov, Amsterdam 1995. Cette fois, regarde les pions a et b noirs. Et regarde le cavalier c3, qui garde le roi b1 : il va être chassé. Trait aux Blancs. [%csl Rb1] [%cal Gb5b4] }
      13. h4 { Les Blancs avancent. }
      13... Rc8 { Les Noirs prennent la colonne c. [%cal Gc8c2] }
      14. g5 { Le cavalier est chassé. }
      14... Nd7 { Il va en e5 et c4. [%cal Gd7e5,Ge5c4] }
      15. Rg1 { Trop lent. a3 freinait les Noirs. }
      15... b4 { Le cavalier c3 est chassé. }
      16. Ne2 { Il recule. Le roi est seul. }
      16... Ne5 { Attaque de f3 et c4. }
      17. Rg3 { Une défense de f3. La tour joue un rôle de défenseur : mauvais signe. }
      17... Nc4 { Le cavalier attaque la dame. [%csl Gc4] }
      18. Qc1 { Trop passif. Prendre b4 tenait mieux. }
      18... e5 { Le fou est chassé. }
      19. Bf2 { Il recule. }
      19... a5 { Le deuxième pion part. [%cal Ga5a4] }
      20. Bg2 { Les Blancs n'ont plus d'attaque du tout. Compte leurs menaces : zéro. }
      20... Ba6 { Le fou regarde e2 et d3 derrière le cavalier. [%cal Ga6e2] }
      21. Re1 { Défense de e2. }
      21... a4 { Il arrive. }
      22. Bh3 { La tour c8 est attaquée. }
      22... Rc6 { Elle monte. Elle peut aller en b6 ou en d6. }
      23. Qd1 { La dame revient défendre. }
      23... d5 { Le centre s'ouvre à son tour. [%cal Gd5e4] }
      24. exd5 { Pris. }
      24... Rd6 { La tour attaque d5. [%cal Gd6d5] }
      25. f4 { Un essai. }
      25... Rxd5 { La tour entre au centre et attaque la dame. }
      26. Rd3 { Les Blancs veulent échanger. }
      26... Na3+ { Un échec qui découvre le fou a6. [%csl Ga3] [%cal Ga6d3] }
      27. bxa3 { Pris. }
      27... Bxd3 { La tour tombe. }
      28. cxd3 { Reprise. }
      28... Rxd3 { La dame est attaquée, le roi est nu. Les Blancs abandonnent. [%cal Gd3d1] }
      29. Qxa4 { Si elle prend a4, }
      29... Rxh3 { le fou h3 tombe. }
      30. axb4 { Encore un pion. }
      30... Qd3+ { Et la dame entre. Les pions a et b, le cavalier, le fou : tout est allé vers le même roi. }`,
    ),
    chapter(
      "Une course sans tactique longue",
      "rn1q1rk1/pbp2pp1/1p3b1p/3p4/3P4/2N1PN2/PPQ2PPP/R3KB1R w KQ - 0 11",
      `{ Uhlmann – Spassky, Moscou 1967. Les Blancs roquent du grand côté contre un roi solide, avec un fou noir déjà en f6. Ils attaquent trop vite. Spassky répond coup pour coup. Trait aux Blancs. [%csl Gf6,Gb7] }
      11. O-O-O { Le roque est risqué : la colonne c va s'ouvrir. }
      11... c5 { Tout de suite. [%cal Gc5d4] }
      12. g4 { Les Blancs foncent. }
      12... cxd4 { Ouverture. [%cal Ga8c8] }
      13. exd4 { Reprise. }
      13... Nc6 { Attaque de d4. [%cal Gc6d4,Gf6d4] }
      14. h4 { Les Blancs courent. Ils ne s'occupent plus du centre. }
      14... g6 { Un coup calme : h7 n'est plus une cible. [%csl Gg6] }
      15. g5 { Ouverture. }
      15... hxg5 { Pris. }
      16. h5 { Un deuxième pion offert. }
      16... Kg7 { Le roi garde lui-même les cases noires. La colonne h servira aux Noirs aussi. [%csl Gg7] }
      17. hxg6 { Échange. }
      17... fxg6 { Reprise. Le pion g5 va chasser le cavalier f3. [%cal Gg5g4] }
      18. Bb5 { Développement. }
      18... g4 { Le cavalier est attaqué. [%cal Gg4f3] }
      19. Qd2 { La faute : la dame rêve de h6 et laisse le cavalier. Rhg1 tenait mieux. }
      19... gxf3 { Pris. }
      20. Qh6+ { La dame arrive. }
      20... Kf7 { Elle ne trouve rien. [%csl Gf7] }
      21. Qh7+ { Encore un échec. }
      21... Bg7 { Bouché. La dame est au bout du monde. }
      22. Rh3 { Une dernière menace, sur f3. }
      22... Rh8 { La dame est enfermée. Les Blancs abandonnent. [%cal Gh8h7] }
      23. Rxf3+ { S'ils cherchent un échec, }
      23... Qf6 { les Noirs bloquent. }
      24. Rxf6+ { Pris. }
      24... Kxf6 { Et la dame h7 est toujours attaquée. Les Blancs ont couru sans regarder leur cavalier f3. Dans une course, compte aussi les coups de l'adversaire. }`,
    ),
    chapter(
      "À retenir",
      "r1r3k1/1pqnbppp/p2pb3/4p1Pn/4P3/1NN1BP2/PPPQ3P/1K1R1B1R w - - 1 14",
      `{ Roques opposés : c'est une course. Compte les coups des deux camps. Ouvre une ligne, même au prix d'un pion.

      Retire les gardiens du roi un par un. Et si l'adversaire attaque, réponds au centre.

      Dernier test : Shirov – Gelfand, New Delhi 2000. Le cavalier b3 va être attaqué par a5-a4. Où doit-il aller ? Trait aux Blancs. [%csl Yb3] }
      14. Nd5 { Les Blancs prennent d'abord le centre. }
      14... Bxd5 { Échange. }
      15. exd5 { La colonne e s'ouvrira. Le pion bloque d6. }
      15... Nb6 { Le pion d5 est attaqué. [%cal Gb6d5] }
      16. Rg1 { La tour regarde g7. }
      16... a5 { Les Noirs avancent. }
      17. a3 { Une case pour respirer. }
      17... a4 { Le cavalier est attaqué. }
      18. Nc5 { La réponse : en avant. Le cavalier se donne. [%csl Gc5] }
      18... dxc5 { Pris. }
      19. d6 { La fourchette. Le pion attaque la dame et le fou. [%cal Gd6c7,Gd6e7] }
      19... Bxd6 { Le fou prend. }
      20. Qxd6 { La pièce est récupérée, et la dame est au cœur du camp noir. [%csl Gd6] }
      20... Nf4 { Les Noirs ferment. }
      21. Bxf4 { Échange. }
      21... exf4 { Reprise. }
      22. Bb5 { Le fou garde e8. La tour g1 n'a plus qu'à venir en e1. [%cal Gb5e8] }
      22... g6 { L'erreur. Rab8 défendait mieux. }
      23. Rge1 { La colonne e. [%cal Ge1e8] }
      23... Ra5 { Une deuxième erreur : il fallait prendre en d6. }
      24. Re8+ { Au fond. [%csl Ge8] }
      24... Rxe8 { Forcé en pratique. }
      25. Qxc7 { La dame noire est prise. }
      25... Rxb5 { Une tour, un cavalier et une tour contre dame et tour. }
      26. Qxb7 { Le pion b7 aussi. Les Noirs abandonnent. [%cal Gb7b6] }
      26... Rb8 { S'ils attaquent la dame, }
      27. Qxb8+ { elle prend, tout simplement. }
      27... Nc8 { Bouché. }
      28. Rd8+ { L'autre tour arrive. }
      28... Kg7 { Le roi monte. }
      29. Qe5+ { Et le mat suit. Si le cavalier avait reculé, les Noirs auraient eu le temps de jouer leur attaque. }`,
    ),
  ],
};
