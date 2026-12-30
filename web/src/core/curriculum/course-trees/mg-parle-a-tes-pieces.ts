import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours « Parle à tes pièces » : trouver un plan en améliorant la pièce la plus malheureuse.
 * Sources des positions : étude Lichess « Talk to your pieces » de NoseKnowsAll et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const PARLE_A_TES_PIECES: CourseTree = {
  chapters: [
    chapter(
      "Un pion n'est pas une pièce",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ « Parler à ses pièces », c'est demander à chacune : es-tu bien placée ? où voudrais-tu aller ? Avant de commencer, une précision : un pion n'est pas une pièce. On ne « développe » pas un pion. Voici ce que coûte la confusion. }
      1. e4 { Les Blancs ouvrent des lignes à leur dame et à leur fou. }
      1... e5 { Les Noirs aussi. }
      2. Nf3 { Une pièce sort et attaque un pion. }
      2... f6 { « Je défends et je développe un pion. » Non : aucune pièce n'est sortie, la case du cavalier est prise et le roi est affaibli. [%csl Re8,Rg6,Rf7] } ( 2... Nc6 { La bonne défense : une pièce sort et protège le pion en même temps. } )
      3. Nxe5 { Les Blancs punissent tout de suite. }
      3... fxe5 { Prendre est le pire choix. }
      4. Qh5+ { La dame entre par la diagonale ouverte. [%cal Gh5e8] }
      4... g6 { Les Noirs s'interposent. } ( 4... Ke7 { Le roi essaie de fuir. } 5. Qxe5+ { Il est poursuivi. } 5... Kf7 { Il se retrouve au milieu. } 6. Bc4+ { Et chaque pièce blanche sort avec échec. } )
      5. Qxe5+ { Fourchette : le roi et la tour. [%cal Ge5e8,Ge5h8] }
      5... Qe7 { La dame protège le roi, pas la tour. }
      6. Qxh8 { Une tour et un pion pour le cavalier. }
      6... d6 { Les Noirs voudraient enfermer la dame. }
      7. Nc3 { Les Blancs développent leurs pièces, tout simplement. }
      7... Nf6 { La dame a perdu une route. }
      8. d4 { Elle en garde d'autres, et le fou c1 arrive. Les Blancs gagnent. La leçon : c'est une pièce qu'il fallait sortir au deuxième coup. }`,
    ),
    chapter(
      "La tour demande une colonne",
      "rn1q1rk1/pp3ppp/2p2nb1/3p4/3P4/2PB1NB1/PPQ2PPP/R4RK1 w - - 0 1",
      `{ Position calme, aucune tactique. C'est le moment de parler à tes pièces. Le fou, la dame, le cavalier vont bien. Et la tour en f1 ? Elle est derrière un pion. Que te demande-t-elle ? [%csl Rf1] }
      1. Rfe1 { La colonne ouverte, bien sûr. Un coup simple, qui rend une pièce plus heureuse. [%cal Gf1e1,Ge1e8] }
      1... Nbd7 { Les Noirs font pareil : ils sortent leur dernière pièce mineure. }
      2. Ne5 { Au tour du cavalier : il veut la case centrale. La tour est derrière lui pour le soutenir. [%csl Ge5] }
      2... Nxe5 { Les Noirs l'échangent. }
      3. dxe5 { Un pion prend la case et chasse le cavalier f6. }
      3... Bxd3 { Encore un échange. }
      4. Qxd3 { La dame se centralise. }
      4... Ne4 { Le cavalier noir trouve lui aussi une bonne case. }
      5. c4 { Les Blancs contestent son soutien. La partie est équilibrée et chaque pièce joue. Quand tu ne sais pas quoi faire, cherche la pièce la plus malheureuse et aide-la. }`,
    ),
    chapter(
      "N'écoute pas les pions",
      "r1bqk2r/pp1nbppp/2pp1n2/4p3/P1BPP3/2N2N2/1PP2PPP/R1BQ1RK1 b kq - 0 1",
      `{ Trait aux Noirs. Le roi veut roquer, c'est clair. Mais un débutant écoute son pion c, qui « veut attaquer le centre ». }
      1... c5 { Le pion est content, les pièces non. La case d5 n'a plus de gardien. [%csl Rd5] } ( 1... O-O { Voilà ce que demandait la position : le roi en sécurité, la tour en jeu. } )
      2. dxe5 { La bonne réponse : ouvrir le jeu pour ses pièces. } ( 2. d5 { L'erreur inverse : gagner de l'espace avec un pion. Il occupe la case que le cavalier et le fou convoitaient. } 2... O-O { Les Noirs roquent et respirent. } )
      2... dxe5 { Les Noirs reprennent. }
      3. Ng5 { Le cavalier et le fou visent f7 ensemble. [%cal Gg5f7,Gc4f7] }
      3... O-O { Le roi roque pour défendre. }
      4. f4 { La tour f1 demande une colonne : on l'ouvre. }
      4... a6 { Les Noirs perdent un temps. }
      5. Nd5 { Le cavalier saute sur la case abandonnée. Aucun pion ne pourra l'en chasser. Toutes les pièces blanches sont heureuses, et l'avantage est très net. [%csl Gd5] }`,
    ),
    chapter(
      "Le long voyage du cavalier",
      "r4nk1/p1q1b2p/1pb1p1p1/3pP3/NP1B1Q2/P1PB4/6PP/5RK1 w - - 3 22",
      `{ Interroge tes pièces une par une. La dame et la tour sont sur la colonne ouverte. Les deux fous regardent loin. Qui reste-t-il ? [%csl Ra4] }
      1. Nb2 { Le cavalier au bord. Il recule pour repartir, peu importe le nombre de coups : les Noirs ne menacent rien. [%cal Ga4b2,Gb2d1,Gd1e3,Ge3g4] }
      1... Be8 { Les Noirs attendent. }
      2. Nd1 { Deuxième étape. }
      2... Qd8 { La dame surveille l'aile roi. }
      3. Ne3 { Troisième étape. }
      3... Bc6 { Un coup sans but. Sortir le cavalier f8 aidait davantage. }
      4. Ng4 { La case rêvée : le cavalier vise f6 et h6, deux trous à côté du roi. [%csl Gf6,Gh6] }
      4... Be8 { Le fou revient, conscient du danger. }
      5. Nf6+ { Installé en f6, soutenu par le pion e5. }
      5... Kg7 { Prendre avec le fou ouvrirait la diagonale du fou blanc en d4. }
      6. h4 { Un pion vient aider les pièces. }
      6... Nd7 { Les Noirs veulent échanger ce cavalier. }
      7. h5 { Pas le temps. }
      7... b5 { Les Noirs n'ont rien trouvé d'utile. }
      8. hxg6 { L'aile s'ouvre. }
      8... hxg6 { Reprise. }
      9. Qh4 { La dame arrive par la colonne ouverte, et le cavalier garde h7 pour elle. L'attaque est décisive. Quatre coups de cavalier ont gagné la partie. [%cal Gh4h7] }`,
    ),
    chapter(
      "Scholl – Timman : le rebond du mauvais fou",
      "3r4/1kr1bp1p/3p1p2/p1qPpP2/1p6/1P3QP1/P1PRN2P/1K2R3 b - - 0 29",
      `{ Scholl – Timman, 1974, trait aux Noirs. La dame et la tour visent c2. Mais le fou en e7 regarde le dos de ses pions. Il se plaint, et il a raison. [%csl Re7] }
      1... Bf8 { Un pas en arrière… }
      2. Nc1 { Les Blancs défendent leur aile. }
      2... Bh6 { … et le voilà sur une grande diagonale, droit vers le camp blanc. Le fou a rebondi sur la dernière rangée. [%cal Gh6c1] }
      3. Nd3 { Les Blancs attaquent la dame et oublient la diagonale. Mettre la tour en e2 défendait mieux. }
      3... Qc3 { La dame entre, avec l'appui du fou. }
      4. Rde2 { La tour attaquée s'écarte. }
      4... Bd2 { Le fou se glisse entre les défenseurs. Il attaque la tour e1 et coupe la protection de c2. [%cal Gd2e1,Gc3c2] }
      5. Rxd2 { Les Blancs doivent rendre une tour. }
      5... Qxd2 { Pris. }
      6. Qd1 { Ils proposent l'échange. }
      6... Qxd1+ { Accepté : la qualité suffit. }
      7. Rxd1 { Reprise. }
      7... Rc3 { La tour domine à son tour. Le mauvais fou a rapporté une tour contre lui-même. Quand une pièce est coincée, cherche-lui un chemin par l'arrière. }`,
    ),
    chapter(
      "Kasparov – Karpov : toute l'armée se lève",
      "r2qrbk1/1b1n1pp1/p2p3p/1ppP4/Pn2P3/5N1P/1P1N1PP1/RBBQR1K1 w - - 1 17",
      `{ Kasparov – Karpov, championnat du monde 1990. Les fous blancs et la tour a1 sont encore sur la première rangée. Comment les faire jouer sans perdre de temps ? [%csl Ra1,Rb1,Rc1] }
      1. Ra3 { La tour sort par la troisième rangée. [%cal Ga3g3] }
      1... f5 { Karpov attaque le centre. }
      2. Rae3 { Les tours sont doublées, et rien n'a bougé devant les fous. }
      2... Nf6 { Les Noirs pressent e4. }
      3. Nh2 { Un coup mystérieux : le cavalier libère la troisième rangée pour la tour. Il pourra revenir par g4. }
      3... Kh8 { Le roi se met à l'abri, croit-il. }
      4. b3 { Kasparov parle au fou c1 : ta place est en b2. }
      4... bxa4 { Les Noirs échangent. }
      5. bxa4 { Reprise. }
      5... c4 { Les Noirs avancent leur pion passé potentiel. }
      6. Bb2 { Le fou voit maintenant le roi noir au bout de la diagonale. [%cal Gb2h8] }
      6... fxe4 { Karpov prend au centre. }
      7. Nxe4 { L'autre fou respire aussi : la diagonale vers h7 s'ouvre. [%cal Gb1h7] }
      7... Nfxd5 { Un pion de plus pour les Noirs, mais leurs défenseurs sont partis. }
      8. Rg3 { Tout le monde regarde le roi. }
      8... Re6 { La tour vient défendre. }
      9. Ng4 { Le cavalier de h2 a trouvé sa raison d'être : il vise h6. }
      9... Qe8 { La réponse exacte était de sauter avec le cavalier en d3. }
      10. Nxh6 { Le sacrifice ouvre le roque. }
      10... c3 { Karpov contre-attaque le fou. }
      11. Nf5 { Kasparov laisse le fou en prise : l'attaque passe avant. }
      11... cxb2 { Pris. }
      12. Qg4 { La dame arrive, dernière à l'appel. [%cal Gg4h4,Gg4g7] }
      12... Bc8 { Le fou vise la dame et le cavalier. Il fallait s'accrocher avec le cavalier en c2. }
      13. Qh4+ { Le roi est seul dans son coin. }
      13... Rh6 { La tour s'interpose. }
      14. Nxh6 { Pris. }
      14... gxh6 { Le roque n'existe plus. }
      15. Kh2 { En pleine attaque, un petit coup de roi : plus aucun échec sur la première rangée. }
      15... Qe5 { La dame veut aider. }
      16. Ng5 { Le cavalier menace le mat. Et le fou b1 regarde h7. }
      16... Qf6 { Les Noirs couvrent f7 et h6. }
      17. Re8 { La dernière tour entre dans le camp noir et cloue le fou f8. }
      17... Bf5 { Le fou bouche la diagonale. }
      18. Qxh6+ { Kasparov simplifie en gagnant. }
      18... Qxh6 { Pris. }
      19. Nf7+ { L'échec au roi et à la dame. }
      19... Kh7 { Le roi sort. }
      20. Bxf5+ { Le fou b1 joue enfin son rôle. }
      20... Qg6 { La dame doit se donner. }
      21. Bxg6+ { Prise. }
      21... Kg7 { Le roi survit pour un temps. }
      22. Rxa8 { Une tour de plus. }
      22... Be7 { Les Noirs jouent leurs derniers coups. }
      23. Rb8 { La tour surveille le pion b2. }
      23... a5 { Un pion avance. }
      24. Be4+ { Échec de la tour par derrière : le fou s'est écarté. }
      24... Kxf7 { Le cavalier est pris. }
      25. Bxd5+ { Karpov abandonne : les Blancs ont beaucoup trop de matériel. Chaque pièce blanche a joué un rôle, et aucune n'avait bougé au début. }`,
    ),
    chapter(
      "Fischer – Bolbochan : échanger pour une case",
      "2rq1rk1/4bppp/pn1p4/1p2p1P1/4P2P/2N1BP1R/PPPQ4/1K1R4 w - - 1 19",
      `{ Fischer – Bolbochan, 1962. Ton cavalier rêve de d5, mais le cavalier noir en b6 garde cette case. Que réponds-tu à ton cavalier ? [%csl Gd5,Rb6] }
      1. Bxb6 { « Je t'enlève ton rival. » Le fou se donne pour le cavalier. } 
      1... Qxb6 { Les Noirs reprennent. }
      2. Nd5 { Installé pour toute la partie. Le fou noir ne pourra jamais l'attaquer : il est sur l'autre couleur. [%csl Gd5,Re7] }
      2... Qd8 { La dame se retire. }
      3. f4 { Une ligne pour les pièces lourdes. }
      3... exf4 { Les Noirs échangent. }
      4. Qxf4 { La dame est mieux qu'avant. }
      4... Qd7 { Les Noirs tiennent d6. }
      5. Qf5 { La dame prend les cases claires, sans opposition. }
      5... Rcd8 { L'échange des dames donnerait une finale triste. }
      6. Ra3 { La tour h3 trouve une cible : a6. }
      6... Qa7 { La dame noire devient garde d'un pion. }
      7. Rc3 { Et la tour repart vers la colonne ouverte. }
      7... g6 { La dame blanche est chassée. }
      8. Qg4 { Elle recule d'un pas. }
      8... Qd7 { Les Noirs proposent encore l'échange. }
      9. Qf3 { Refusé. Avec de meilleures pièces, on garde les dames. }
      9... Qe6 { La dame se centralise. }
      10. Rc7 { L'entrée en septième, protégée par le cavalier. [%csl Gc7] }
      10... Rde8 { Les Noirs gardent le fou. }
      11. Nf4 { Le cavalier libère d5 pour l'autre tour et attaque la dame. }
      11... Qe5 { Elle s'écarte. }
      12. Rd5 { La deuxième tour gagne un temps. }
      12... Qh8 { La dame noire est dans le coin. Compare avec la blanche. [%csl Rh8,Gf3] }
      13. a3 { Un coup calme : le roi aura une case. Rien ne presse. }
      13... h6 { La dame veut sortir. }
      14. gxh6 { Une ligne s'ouvre. }
      14... Qxh6 { Elle est revenue au jeu. }
      15. h5 { Le pion attaque l'abri du roi. }
      15... Bg5 { Les Noirs attaquent le cavalier. }
      16. hxg6 { On ouvre encore. }
      16... fxg6 { La diagonale vers g8 est ouverte. }
      17. Qb3 { La dame la prend aussitôt : un échec à la découverte se prépare. [%cal Gb3g8] }
      17... Rxf4 { Les Noirs prennent, et c'est perdu. }
      18. Re5+ { La tour s'écarte en découvrant la dame. }
      18... Kf8 { Le roi fuit. }
      19. Rxe8+ { Les Noirs abandonnent : le roi reprend, puis la dame entre en e6 et le mat suit. Tout vient de l'échange du premier coup. }`,
    ),
    chapter(
      "Parler ne dispense pas de calculer",
      "r1b2rk1/pp1pq2p/2n1pnp1/6N1/4B2Q/2P5/PP1N1PPP/R3R1K1 b - - 4 16",
      `{ Trait aux Noirs, dans une position difficile. Le roi dit : « je serais mieux en g7, et je pourrais chasser le cavalier ». Belle idée. L'as-tu vérifiée ? }
      1... Kg7 { Le roi est content, mais personne n'a regardé les prises adverses. } ( 1... d5 { Le pion attaque le fou et ouvre la diagonale du fou c8 : une réponse concrète à la menace. } )
      2. Bxc6 { Premier coup forcé. }
      2... bxc6 { Les Noirs reprennent. }
      3. Nxh7 { Deuxième coup forcé : le cavalier f6 défendait h7, mais il est cloué à la dame. [%cal Rh4e7] }
      3... Rh8 { Les Noirs clouent à leur tour. }
      4. Qxf6+ { Troisième coup forcé. }
      4... Qxf6 { Reprise. }
      5. Nxf6 { Un pion de gagné. }
      5... Kxf6 { Il reste une finale avec un pion de plus pour les Blancs. }
      6. b3 { Ils consolident. }
      6... Rh5 { La tour noire cherche de l'activité. }
      7. Re3 { La tour blanche aussi. }
      7... Ra5 { Elle vise a2. }
      8. g4 { Les pions passent à l'offensive. }
      8... Bb7 { Les Noirs devront souffrir longtemps. Ta méthode : d'abord l'idée, puis la vérification. Regarde les échecs, les prises et les menaces de l'adversaire avant de lâcher la pièce. }`,
    ),
    chapter(
      "Karpov – Unzicker : l'étau",
      "r1rq1bk1/1n1b1p1p/3p1np1/1p1Pp3/1Pp1P3/2P1BNNP/R2Q1PP1/1B2R1K1 w - - 0 1",
      `{ Karpov – Unzicker, Nice 1974. Une seule colonne ouverte, la colonne a. Si les Noirs échangent les tours, ils respirent. Trouve le coup qui les en empêche. [%csl Ra8,Ra2] }
      1. Ba7 { Le fou bouche la colonne a ! Derrière lui, les Blancs vont doubler leurs tours en paix. Les pièces noires n'ont plus d'échange. [%csl Ga7] }
      1... Ne8 { Les Noirs se regroupent. }
      2. Bc2 { Le fou libère la première rangée. }
      2... Nc7 { Le cavalier surveille a8. }
      3. Rea1 { Les tours sont doublées à l'abri. [%cal Ga1a7] }
      3... Qe7 { La dame relie les tours. }
      4. Bb1 { Karpov a tout son temps. }
      4... Be8 { Les Noirs manquent de cases. }
      5. Ne2 { Changement d'aile : le jeu commence de l'autre côté. }
      5... Nd8 { Le cavalier b7 cherche une vie. }
      6. Nh2 { La route est libre pour le pion f. }
      6... Bg7 { Le fou garde e5. }
      7. f4 { Le deuxième front. Les Noirs ne peuvent pas défendre deux ailes avec si peu d'espace. }
      7... f6 { Ils tiennent e5. }
      8. f5 { L'étau se referme : les cases claires près du roi seront blanches. [%csl Ge6,Gg6] }
      8... g5 { Les Noirs ferment, mais g6 et h5 sont abandonnées. }
      9. Bc2 { Le fou reprend la route. }
      9... Bf7 { Le fou noir est le seul gardien des cases claires. }
      10. Ng3 { Vers h5. }
      10... Nb7 { Les Noirs tournent en rond. }
      11. Bd1 { Le fou aussi va en h5. [%cal Gd1h5] }
      11... h6 { Attente. }
      12. Bh5 { Karpov propose l'échange du gardien. Son « mauvais » fou contre le meilleur fou noir. }
      12... Qe8 { La dame soutient. }
      13. Qd1 { La dame suivra le même chemin. }
      13... Nd8 { Attente. }
      14. Ra3 { Les tours prennent de meilleures cases. }
      14... Kf8 { Attente. }
      15. R1a2 { Rien ne presse. }
      15... Kg8 { Les Noirs montrent qu'ils n'ont plus de coup utile. }
      16. Ng4 { Le cavalier regarde h6 et f6. }
      16... Kf8 { Attente. }
      17. Ne3 { Il laisse la voie à la dame. }
      17... Kg8 { Attente. }
      18. Bxf7+ { Maintenant seulement, l'échange. }
      18... Nxf7 { Il n'y a plus de gardien. }
      19. Qh5 { La dame entre par les cases claires. [%csl Gh5,Gg6] }
      19... Nd8 { Les Noirs reculent. }
      20. Qg6 { Au cœur du roque. Impossible de la déloger. }
      20... Kf8 { Le roi s'éloigne. }
      21. Nh5 { Le cavalier attaque g7. }
      21... Qf7 { La dame vient défendre. }
      22. Bb6 { Et la colonne a s'ouvre, au moment choisi par Karpov ! [%cal Ga3a8] }
      22... Rab8 { Les Noirs n'osent pas échanger. }
      23. Bxc7 { Le gardien de a8 disparaît. }
      23... Rxc7 { Reprise. }
      24. Ra8 { L'entrée. }
      24... Rcc8 { La tour défend. }
      25. R2a7 { La deuxième tour attaque la dame. }
      25... Nb7 { Tout est cloué ou attaché. }
      26. Rxb8 { Échange. }
      26... Rxb8 { Reprise. }
      27. Ng4 { Regarde les pièces noires : presque chacune garde quelque chose et n'ose plus bouger. Le pion h6 et le cavalier b7 sont attaqués en même temps. Karpov n'a presque rien attaqué : il a rendu chaque pièce parfaite, puis il est entré. }`,
    ),
    chapter(
      "À retenir",
      "r4rk1/7p/2nq2p1/1pp1p1Q1/4P3/pPPP2P1/P4P2/R3RBK1 b - - 0 1",
      `{ Dans une position calme, suis trois étapes. Demande à chaque pièce si elle est contente. Choisis la plus malheureuse et trouve-lui une case. Vérifie enfin les échecs, les prises et les menaces avant de jouer.

Dernier test, avec les Noirs. Le cavalier c6 rêve de d4, mais un pion blanc garde cette case. Comment l'aider ? [%csl Rc6,Gd4] }
      1... b4 { On attaque le gardien de la case. Sauter tout de suite en d4 perdrait un cavalier contre un pion. [%cal Gb4c3] }
      2. c4 { Le pion passe à côté. Prendre en b4 était moins mauvais, mais là aussi le gardien de d4 disparaissait. }
      2... Nd4 { Le cavalier a sa case, et plus aucun pion ne peut l'en chasser. Il vise f3 et c2. Voilà une pièce heureuse. [%csl Gd4,Gf3,Gc2] }`,
    ),
  ],
};
