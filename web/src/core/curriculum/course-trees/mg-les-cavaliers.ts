import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours « Les cavaliers » : leur prendre les cases, ou leur en trouver une.
 * Sources des positions : étude Lichess « Knights » de NoseKnowsAll et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const LES_CAVALIERS: CourseTree = {
  chapters: [
    chapter(
      "Le fou à trois cases : le cavalier est mort",
      "2n4k/5ppp/8/K7/8/4B3/5PPP/8 w - - 0 1",
      `{ Le matériel est égal, et pourtant les Blancs gagnent. Un cavalier vit de ses cases d'avance : si tu les lui prends toutes, il ne compte plus. Ici, il est déjà au bord de l'échiquier. Cherche la case du fou qui l'enferme. }
      1. Bc5 { Le fou se place à trois cases du cavalier, sur la même colonne. Il surveille d'un coup les quatre cases où le cavalier pourrait sauter. Retiens cette distance : trois cases en ligne droite. [%csl Ga7,Gb6,Gd6,Ge7][%cal Gc5a7,Gc5e7] }
      1... g5 { Les Noirs n'ont plus que des coups de pion et de roi. Bouger le cavalier le perdrait tout de suite. } ( 1... Ne7 { Le cavalier tente de sortir. } 2. Bxe7 { Le fou l'attendait : une pièce de plus pour les Blancs. } )
      2. Ka6 { Le fou garde la porte, le roi va chercher le prisonnier. [%cal Ga6b7] }
      2... Kg7 { Le roi noir accourt, mais il est trop loin. }
      3. Kb7 { Le cavalier est attaqué et n'a aucune case sûre. }
      3... Kf6 { Il manque deux coups au roi noir pour arriver. }
      4. Kxc8 { Une pièce entière de plus. Les Blancs n'ont rien calculé de difficile : ils ont pris les cases, puis la pièce. }`,
    ),
    chapter(
      "Un petit pion ferme deux portes",
      "r1r3k1/pp3pp1/4pn1p/3p1b2/P2P4/4P3/1PPKBPPP/R1R1N3 w - - 0 1",
      `{ Les Blancs ont un pion de plus, mais le cavalier noir rêve de sauter en e4 ou en g4. Avant de lancer ton plan, regarde toujours où veut aller le cavalier adverse. [%csl Re4,Rg4] }
      1. f3 { Un coup modeste, et les deux portes se ferment. Le fou en f5 bute lui aussi sur cette chaîne de pions. [%csl Ge4,Gg4] }
      1... Ne8 { Le cavalier n'a plus d'avenir devant lui. Il recule pour chercher une autre route. }
      2. b3 { Les Blancs préparent l'avance du pion c, soutenue par le pion b. }
      2... Nd6 { Nouveau poste, nouveau rêve : les cases c4 et e4. }
      3. c4 { Les Blancs occupent eux-mêmes la case et ouvrent la colonne de leur tour. }
      3... dxc4 { Les Noirs prennent pour ne pas laisser le pion avancer encore. }
      4. bxc4 { Les pions c et d sont côte à côte : ils contrôlent toute la cinquième rangée devant eux. [%csl Gb5,Gc5,Gd5,Ge5] }
      4... b6 { Les Noirs freinent la poussée du pion c. }
      5. e4 { Un troisième pion rejoint la ligne, avec gain de temps sur le fou. }
      5... Bg6 { Le fou recule derrière ses pions. }
      6. a5 { Les Blancs attaquent la base de la défense noire. }
      6... f6 { Les Noirs prennent la case e5 et libèrent un peu leur fou. }
      7. Rcb1 { La tour vise le pion b, qui va devenir faible. }
      7... Rab8 { La tour noire est réduite à garder un pion. }
      8. axb6 { L'échange laisse un pion isolé à attaquer. }
      8... axb6 { Le pion b6 n'aura plus jamais de voisin pour le défendre. [%csl Rb6] }
      9. Rb4 { Bilan : le cavalier en d6 n'a aucune bonne case devant lui, les pions blancs les tiennent toutes. Il reste un pion de plus et une cible en b6. C'est une position gagnante, obtenue sans une seule tactique. [%csl Rb5,Rc4,Re4,Rf5] }`,
    ),
    chapter(
      "Botvinnik – Boleslavsky : deux pions contre un cavalier",
      "5rk1/3r1ppp/1pq3n1/p2p4/P2P4/2PNRQ2/1P4PP/4R1K1 w - - 0 1",
      `{ Botvinnik – Boleslavsky, 1941. Le pion a4 est attaqué, mais Botvinnik regarde ailleurs : le cavalier en g6 est posé sur une case fragile. Voici la partie entière, jusqu'à l'abandon. [%csl Rg6] }
      1. g3 { Le pion prend la case f4 au cavalier et prépare la suite. Et le pion a4 ? Si les Noirs le prennent, le pion h court chasser le cavalier jusque dans le coin. }
      1... Rd6 { La tour protège la sixième rangée et libère la case d7. }
      2. h4 { Le deuxième pion prend la case h4 et menace d'avancer encore. Deux pions du bord suffisent à dominer un cavalier en g6. [%csl Gf4,Gh4][%cal Gh4h5] }
      2... f6 { Les Noirs veulent garder la case e5, mais ce coup affaiblit toutes les cases claires autour du roi. Relier les tours en d8 était plus solide. [%csl Re6] }
      3. Qf5 { La dame s'installe aussitôt sur les cases claires affaiblies. }
      3... Qc8 { Les Noirs proposent l'échange des dames pour respirer. }
      4. Qxc8 { Botvinnik accepte : en finale, le mauvais cavalier pèsera encore plus lourd. }
      4... Rxc8 { Chaque pièce blanche est maintenant meilleure que celle d'en face. }
      5. h5 { Le cavalier est chassé, comme prévu. }
      5... Nf8 { Il se retrouve sur la dernière rangée, sans perspective. }
      6. Re7 { La tour entre sur la septième rangée. C'est la récompense du cavalier passif. }
      6... Rcd8 { Les Noirs préparent l'échange de la tour qui les gêne. }
      7. Nf4 { Le cavalier blanc, lui, trouve une belle case : il attaque d5 et surveille e6. [%csl Gf4] }
      7... R8d7 { Les Noirs contestent la septième rangée. }
      8. g4 { Le pion soutient h5 et gagne encore de l'espace. }
      8... Rxe7 { Une paire de tours disparaît. }
      9. Rxe7 { L'autre tour prend la place : la septième rangée reste blanche. }
      9... g5 { Les Noirs attaquent le cavalier pour se libérer. }
      10. hxg6 { Prise en passant. L'ordinateur préfère reculer le cavalier en g2 et garder l'étau. Botvinnik choisit une finale de tours simple. }
      10... Nxg6 { Le cavalier s'échange enfin : c'est ce que les Noirs pouvaient espérer de mieux. }
      11. Nxg6 { Les cavaliers disparaissent. }
      11... hxg6 { Il reste une tour chacun, mais une seule est active. }
      12. Rb7 { La tour attaque le pion b par derrière. La tour noire est clouée à sa défense. }
      12... Kf8 { Le roi noir revient vers le centre. }
      13. Kf2 { Le roi blanc aussi : en finale, il devient une pièce de combat. }
      13... Ke8 { Les deux rois se rapprochent. }
      14. Ke3 { Le roi blanc soutient déjà le centre. }
      14... g5 { Les Noirs fixent le pion g4. }
      15. Kd3 { Le roi se dirige vers l'aile dame, où tout va se jouer. }
      15... Re6 { La tour noire cherche de l'activité. }
      16. b4 { Botvinnik se crée un pion passé avec l'aide de sa tour. }
      16... axb4 { Prise presque obligée. }
      17. cxb4 { Les pions a et b avancent ensemble. }
      17... Kd8 { Le roi noir veut chasser la tour. }
      18. a5 { Si les Noirs prennent, le pion b devient passé et la tour noire arrive trop tard. }
      18... Kc8 { Le roi attaque la tour. }
      19. a6 { Le pion protège la tour et devient très dangereux. }
      19... b5 { Les Noirs donnent un pion pour ouvrir la sixième rangée à leur tour. }
      20. Rxb5 { Un premier pion tombe. }
      20... Rxa6 { Le pion dangereux disparaît. }
      21. Rxd5 { Un deuxième pion tombe. Les Blancs ont maintenant deux pions passés. }
      21... Ra1 { La tour noire passe derrière, en vain. }
      22. Rc5+ { L'échec coupe le roi noir de l'aile où le pion va courir. }
      22... Kb7 { Le roi s'approche du pion b. }
      23. d5 { Les Noirs abandonnent. Le roi blanc et la tour accompagneront le pion d. Tout est parti de deux petits coups de pion contre un cavalier. [%cal Gd5d8] }`,
    ),
    chapter(
      "Un trou en c5 : un poste pour toute la partie",
      "r1bq1rk1/ppp2pbp/n2p1np1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1 b - - 0 8",
      `{ Passons du côté du cavalier heureux. Est-indienne, trait aux Noirs. Le cavalier en a6 est au bord, mais une case l'attend : aucun pion blanc ne la contrôle pour l'instant. [%csl Gc5] }
      1... Nc5 { Le cavalier s'installe et attaque le pion e4. }
      2. Qc2 { Les Blancs défendent leur pion. Leur idée ensuite est de pousser le pion b pour chasser le cavalier. }
      2... a5 { Le coup à retenir. Le pion empêche la poussée en b4 : le cavalier peut rester. [%csl Rb4] }
      3. a3 { Les Blancs préparent quand même cette poussée, mais trop directement. }
      3... a4 { Voilà la punition. Le pion avance encore et il est protégé par la tour et le cavalier. } 
      4. Be3 { Les Blancs attaquent le cavalier avec une pièce, faute de pion. } ( 4. b4 { Et si les Blancs poussaient quand même ? } 4... axb3 { Prise en passant : le pion b disparaît, et le cavalier est toujours là. } )
      4... Nb3 { Le cavalier plonge plus loin encore, soutenu par son pion. Il attaque la tour et ne sera plus jamais chassé par un pion. Un pion bien placé vaut une case à vie. [%csl Gb3][%cal Ga4b3] }`,
    ),
    chapter(
      "Chasser le cavalier dans le bon ordre",
      "r2q1rk1/2pb1pbp/1p1p1np1/p1nPp3/2P1P3/2N1B2P/PPQNBPP1/R4RK1 w - - 0 1",
      `{ Même structure, vue par les Blancs. Tu veux déloger le cavalier de c5 en poussant le pion b. Mais l'ordre des coups décide de tout. [%csl Rc5] }
      1. b3 { D'abord ce petit pas. Si le pion a noir avance, le pion b pourra le prendre. } ( 1. a3 { Trop pressé : on connaît la réponse. } 1... a4 { Le pion b est bloqué, et le cavalier garde c5 et b3. } )
      1... Ne8 { Les Noirs préparent leur jeu de l'autre côté. }
      2. a3 { Maintenant seulement. La poussée du pion b devient une vraie menace. }
      2... f5 { Les Noirs attaquent la chaîne blanche à l'aile roi. }
      3. f3 { Les Blancs tiennent le centre avant de poursuivre. }
      3... Nf6 { Le cavalier revient en jeu. }
      4. b4 { Le cavalier est enfin chassé, et par un pion. }
      4... Na6 { Retour au bord de l'échiquier. }
      5. Qb3 { La dame soutient les pions et prépare la suite. }
      5... Nh5 { Les Noirs cherchent des cases près du roi blanc. }
      6. c5 { La grande avance : la case c5 appartient maintenant à un pion blanc. Retiens l'ordre : d'abord b3, puis a3, enfin b4. [%csl Gc5] }`,
    ),
    chapter(
      "La tour aussi sait dominer un cavalier",
      "8/1p1kpppp/3n4/8/2R5/3K4/1P2PPPP/8 w - - 1 1",
      `{ Les Blancs ont une tour contre un cavalier. La tour est attaquée et doit partir. Il y a beaucoup de cases possibles, mais une seule idée est vraiment belle. }
      1. Rb4 { Deux cases en diagonale du cavalier : à cette distance, il lui faut plusieurs coups pour attaquer la tour. Et elle lui prend trois de ses quatre cases d'avance. [%csl Gb5,Gc4,Ge4] }
      1... e5 { Le cavalier doit rester pour garder le pion b7. Les Noirs avancent donc un pion. }
      2. f4 { Les Blancs échangent les pions pour ouvrir des lignes à la tour. }
      2... Ke6 { Le roi soutient le centre. }
      3. fxe5 { Plus il y a de lignes ouvertes, plus la tour est forte. }
      3... Kxe5 { Le roi noir se retrouve exposé au milieu. }
      4. Rh4 { La tour change d'aile en un coup. Un cavalier ne peut pas suivre ce rythme. }
      4... h6 { Le pion se met à l'abri. }
      5. Ra4 { Et retour de l'autre côté. }
      5... g5 { Les Noirs gagnent de l'espace. }
      6. Ra5+ { Échec : les Noirs doivent s'affaiblir ou reculer. }
      6... b5 { Le pion s'interpose. }
      7. Ra7 { La tour arrive sur la septième rangée, dans le dos des pions. }
      7... f5 { Le pion attaqué avance. }
      8. Rh7 { Encore une cible. Le cavalier court d'un pion à l'autre et ne menace rien : la tour gagne cette finale. [%csl Rh6] }`,
    ),
    chapter(
      "Dame contre cavalier : dominer jusqu'au mat",
      "8/8/8/2n1k3/8/3K1Q2/8/8 w - - 4 3",
      `{ Il ne reste qu'une dame contre un cavalier. Le seul danger, c'est la fourchette. Le remède : place ton roi ou ta dame à deux cases en diagonale du cavalier, il ne pourra pas les atteindre tout de suite. Le roi blanc est en échec, au travail. }
      1. Ke3 { À deux cases en diagonale du cavalier : plus aucune fourchette à craindre. [%csl Ge3] }
      1... Ne6 { Le cavalier reste collé à son roi, c'est sa meilleure défense. }
      2. Qg4 { Au tour de la dame de se mettre à la bonne distance. [%csl Gg4] }
      2... Kd5 { Le roi noir tient encore le centre. }
      3. Qe4+ { L'échec le fait reculer. }
      3... Kd6 { Il perd une rangée. }
      4. Qf5 { La dame serre le duo sans le laisser respirer. }
      4... Nc5 { Le cavalier essaie de couper la route du roi blanc. }
      5. Kd4 { Le roi avance et attaque le cavalier. }
      5... Ne6+ { Un échec qui ne change rien. }
      6. Kc4 { Encore deux cases en diagonale. Toujours le même réflexe. [%csl Gc4] }
      6... Nc7 { Le cavalier doit céder du terrain. }
      7. Qg6+ { La dame chasse le roi de la sixième rangée. }
      7... Kd7 { Il recule vers le bord. }
      8. Qf6 { La sixième rangée est coupée. }
      8... Ne6 { Les Noirs reforment leur bloc. }
      9. Kd5 { Le roi blanc suit de près. }
      9... Nc7+ { Encore un échec sans suite. }
      10. Ke5 { Et encore la bonne distance. [%csl Ge5] }
      10... Kc8 { Le roi noir est sur la dernière rangée. }
      11. Qe7 { La dame l'y enferme. }
      11... Kb8 { Il glisse vers le coin. }
      12. Kd6 { Le roi vient aider : seul, une dame ne mate pas. }
      12... Nb5+ { Le cavalier gagne un temps. }
      13. Kc5 { Le roi l'attaque à son tour. }
      13... Na7 { Au bord, un cavalier n'a presque plus de cases. }
      14. Qd7 { La dame lui prend celles qui restent. }
      14... Nc8 { Dernier refuge, collé au roi. }
      15. Kb5 { Le roi s'approche, en laissant au cavalier un coup à jouer : pas de pat. }
      15... Na7+ { Un dernier échec. }
      16. Ka6 { Le roi est à côté de la case du mat. }
      16... Nb5 { Le cavalier s'éloigne du roi noir, il n'a plus rien de bon. }
      17. Qb7# { Mat. La dame est protégée par le roi. Tu as vu le rythme : une pièce se met à deux cases en diagonale, l'autre avance. }`,
    ),
    chapter(
      "Enterrer un cavalier dans le coin",
      "3rr1kn/ppnqb1pp/2p1p3/6PP/1PBPP1Q1/P3B3/2N5/2R2R1K w - - 0 1",
      `{ Le cavalier noir est dans le coin, en h8. Il n'a que deux sorties : f7 et g6. Un seul pion blanc peut fermer les deux. [%csl Rf7,Rg6] }
      1. g6 { Le pion occupe une sortie et contrôle l'autre. Le cavalier ne bougera plus. }
      1... h6 { Les Noirs ferment la position pour protéger leur roi, mais leur cavalier est enterré. } ( 1... hxg6 { Les Noirs rouvrent une sortie. } 2. hxg6 { La colonne h s'ouvre en même temps, droit sur le roi. } 2... Rf8 { Une tour vient aider la défense. } 3. Qh5 { Mat en h7 au prochain coup : le pion en g6 protège cette case. } 3... Nxg6 { Le cavalier doit se donner. } 4. Qxg6 { Une pièce de plus et une attaque qui continue. } )
      2. Ne1 { Le matériel est égal, mais les Blancs jouent en pratique avec une pièce de plus. Rien ne presse : ils amènent leur cavalier. }
      2... Rf8 { Les Noirs cherchent à échanger les tours. }
      3. Nf3 { Le cavalier blanc, lui, a de vraies cases : e5 et g5. [%csl Ge5] }
      3... Rde8 { Les Noirs renforcent leur seul point sensible, e6. }
      4. Ba2 { Le fou se met à l'abri tout en restant sur la même diagonale. }
      4... Bd6 { Les Noirs surveillent la case e5. }
      5. Rg1 { La tour se place derrière les pions avancés. }
      5... a5 { Les Noirs tentent d'ouvrir l'autre aile. }
      6. bxa5 { Les Blancs prennent sans crainte. }
      6... Qe7 { Compte les pièces qui jouent : le cavalier en h8 ne participera jamais. Les Blancs ont un pion de plus et, en pratique, une pièce de plus. C'est gagné. [%csl Rh8] }`,
    ),
    chapter(
      "Yusupov – Lautier : reculer pour enfermer",
      "1r6/5kpp/p1n1pp2/2p4P/n1P3P1/P1B1P3/3NKP2/3R4 w - - 3 7",
      `{ Yusupov – Lautier, 1994. Le cavalier en a4 attaque le fou. Où le mettre ? Pense aux cases du cavalier, pas seulement à celles du fou. }
      1. Ba1 { Tout au fond ! Le fou reste sur la grande diagonale et garde les cases b2 et c3. Le cavalier en a4 n'a plus de case d'avance. [%csl Gb2,Gc3] }
      1... Na5 { Les Noirs attaquent c4, mais leurs deux cavaliers sont maintenant au bord. Avancer le pion e était plus solide. [%csl Ra4,Ra5] }
      2. Ne4 { Le cavalier blanc va au centre pendant que les autres s'éloignent. }
      2... Nxc4 { Les Noirs prennent un pion et laissent leur roi seul. }
      3. Rd7+ { La tour entre sur la septième rangée avec échec. }
      3... Kg8 { Le roi recule. }
      4. h6 { Le pion attaque l'abri du roi. }
      4... gxh6 { Prise presque forcée : sinon le pion g7 tombe et le roi se retrouve à découvert. }
      5. Bxf6 { Le fou du coin se réveille. Avec la tour et le cavalier, il encercle le roi. La suite montre pourquoi c'est gagné. }
      5... Nab6 { Le cavalier revient en attaquant la tour. }
      6. Rg7+ { La tour gagne un temps. }
      6... Kf8 { Dans le coin, le roi subirait un échec à la découverte qui coûte une tour. }
      7. Rxh7 { Un pion tombe, la tour garde la septième rangée. }
      7... Nc8 { Les cavaliers courent à la défense, trop tard. }
      8. Nxc5 { Un deuxième pion. }
      8... Ke8 { Le roi tente de fuir vers le centre. }
      9. Nxe6 { Un troisième. Le roi noir est coincé sur sa dernière rangée, et les Blancs ont deux pions de plus. Les cavaliers noirs n'ont jamais trouvé une bonne case. }`,
    ),
    chapter(
      "De l'avantage au mat : ne rien lâcher",
      "2r1rnk1/1bq2pbp/pp1p2pB/8/P2PPQ2/2N2N2/1P4PP/4RR1K w - - 1 24",
      `{ Une partie de NoseKnowsAll, l'auteur de l'étude d'origine. Le centre de pions blanc prive les pièces noires de cases. Regarde comment un cavalier bien placé termine le travail. }
      1. Bxg7 { Le défenseur des cases sombres autour du roi disparaît. }
      1... Ne6 { Les Noirs attaquent la dame au lieu de reprendre. C'est une erreur : il fallait prendre le fou avec le roi. }
      2. Qh6 { La dame s'approche du roi en gardant le fou. }
      2... Nxg7 { Les Noirs reprennent enfin la pièce. }
      3. Ng5 { Le cavalier saute à côté du roi. La prise en h7 avec échec menace, et le roi serait chassé au milieu des pièces blanches. [%cal Gh6h7,Gg5h7] }
      3... Kf8 { Le roi s'enfuit avant l'échec. }
      4. Rxf7+ { La tour se sacrifie sur la case que le cavalier surveille aussi. }
      4... Qxf7 { Prise forcée. }
      5. Nxf7 { La dame noire tombe contre une tour. }
      5... Kxf7 { Le roi reprend, au milieu des pièces blanches. }
      6. Qxh7 { Le cavalier en g7 est cloué sur son roi. [%cal Rh7f7] }
      6... Bxe4 { Les Noirs jouent leur va-tout. }
      7. Nxe4 { Une pièce de plus pour les Blancs. }
      7... Rxe4 { La tour reprend et quitte la défense. }
      8. Rf1+ { La dernière pièce blanche entre avec échec. }
      8... Rf4 { La tour s'interpose. }
      9. Rxf4+ { Encore du matériel, encore un échec. }
      9... Ke6 { Le roi part à découvert. }
      10. Qxg6+ { Chaque coup donne échec : les Noirs n'ont jamais le temps de souffler. }
      10... Kd5 { Le roi avance dans le camp adverse. }
      11. Qe4+ { La dame le pousse vers l'aile dame. }
      11... Kc4 { Il continue sa fuite. }
      12. Qc2+ { Et la dame lui ferme le retour. }
      12... Kb4 { Il ne reste que le bord. }
      13. d5+ { Échec à la découverte : le pion s'écarte et la tour parle. [%cal Gf4b4] }
      13... Ka5 { Dernière case. }
      14. b4# { Mat, avec un simple pion. Il est protégé par la tour, et le pion a4 garde b5. }`,
    ),
    chapter(
      "À retenir",
      "8/5ppp/4b3/8/k7/8/5PPP/2N4K b - - 0 1",
      `{ Trois idées. Un : un cavalier vaut ce que valent ses cases d'avance, alors prends-les-lui avec un pion, un fou à trois cases ou une tour à deux cases en diagonale. Deux : ton cavalier à toi veut une case qu'aucun pion ne peut attaquer. Trois : contre une fourchette, mets-toi à deux cases en diagonale.

Dernier test, avec les Noirs. Comment gagner une pièce ? }
      1... Bc4 { Trois cases devant le cavalier : ses quatre sauts sont surveillés. [%csl Ga2,Gb3,Gd3,Ge2] }
      2. g4 { Les Blancs ne peuvent plus bouger leur cavalier. }
      2... Ka3 { Le roi va chercher le prisonnier. }
      3. Kg2 { Le roi blanc est trop loin. }
      3... Kb2 { Le cavalier est attaqué, sans case. }
      4. Kf3 { Trop tard. }
      4... Kxc1 { Une pièce de plus. Quand tu vois un cavalier au bord, pense à l'enfermer. }`,
    ),
  ],
};
