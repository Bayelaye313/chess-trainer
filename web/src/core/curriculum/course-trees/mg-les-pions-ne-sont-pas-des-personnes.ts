import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours « Les pions ne sont pas des personnes » : donner un pion pour ses pièces, et quand s'abstenir.
 * Sources des positions : étude Lichess « Pawns are not people » de NoseKnowsAll et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const PIONS_PAS_DES_PERSONNES: CourseTree = {
  chapters: [
    chapter(
      "Donner un pion pour une case",
      "4r1k1/3n1pb1/bq1p2p1/2pP2Pp/1r2PP2/2N3QP/1P3RK1/1BB1R3 w - - 19 37",
      `{ Leitao – Diamant, 2009. Regarde le pion e4. Il est solide, mais il gêne trois pièces blanches : le cavalier, le fou b1 et la tour e1. « Les pions ne sont pas des personnes » : on a le droit de s'en séparer. [%csl Re4] }
      1. e5 { Les Blancs donnent le pion alors que e5 est bien défendu. Ce n'est pas un calcul de matériel : c'est la case e4 qu'ils veulent. [%csl Ge4] }
      1... dxe5 { Les Noirs prennent. }
      2. f5 { L'aile roi s'ouvre, et le cavalier va venir en e4. }
      2... e4 { Les Noirs ont compris eux aussi ! Ils rendent le pion pour libérer leur fou g7, leur cavalier et leur tour. [%cal Gg7c3,Ge8e1] }
      3. Nxe4 { Le cavalier a sa case. Chacun a donné un pion, et toutes les pièces jouent. }
      3... Bb7 { Le fou se place face au roi blanc. }
      4. Rd2 { La tour soutient le pion d. }
      4... Bd4 { L'autre fou devient énorme. }
      5. fxg6 { Les Blancs ouvrent la colonne f. }
      5... fxg6 { Reprise. }
      6. Nf6+ { Le cavalier force un échange. }
      6... Nxf6 { Accepté. }
      7. gxf6 { La position reste tendue et presque égale. Retiens la question : ce pion aide-t-il mes pièces, ou les gêne-t-il ? }`,
    ),
    chapter(
      "Tout ouvrir contre un roi au centre",
      "5r1r/p2knpp1/qp2p2p/2ppP2P/P1nP4/2P2R2/2P1NPP1/R1BQ2K1 w - - 13 20",
      `{ Structure de défense française, tout est bloqué. Le roi noir est resté en d7. Si les lignes s'ouvrent, tes pièces arrivent les premières. Combien de pions es-tu prêt à donner ? [%csl Rd7] }
      1. a5 { Le premier. Quelle que soit la réponse, une ligne va s'ouvrir. }
      1... Nxa5 { Les Noirs prennent, et leur cavalier part au bord. }
      2. dxc5 { Le centre s'ouvre aussi. }
      2... bxc5 { Les pions noirs perdent leur soutien. }
      3. c4 { Le coup le plus surprenant : des pions doublés, isolés, et alors ? La troisième rangée est libre pour la tour f3. [%cal Gf3a3] }
      3... d4 { Les Noirs veulent garder fermé. }
      4. Rfa3 { Les tours attaquent le cavalier cloué devant sa dame. [%csl Ra5] }
      4... Nec6 { Le deuxième cavalier le défend. }
      5. Bd2 { Le fou s'y met aussi : trois attaquants. }
      5... Qxc4 { La dame s'échappe en prenant un pion. }
      6. Bxa5 { Le cavalier tombe. }
      6... Rb8 { Les Noirs cherchent des colonnes. }
      7. Ra4 { La dame est chassée. }
      7... Qd5 { Elle se centralise. }
      8. c3 { Encore une rupture : le roi noir n'aura pas de repos. }
      8... Rhc8 { Les Noirs amènent leur dernière tour. }
      9. cxd4 { Une pièce de plus pour les Blancs, et les lignes sont ouvertes. Leur structure de pions est affreuse. Personne ne s'en soucie. }`,
    ),
    chapter(
      "Capablanca – Tartakower : le roi avant les pions",
      "5k2/p1p4R/1pr5/3p1pP1/P2P1P2/2P2K2/8/8 w - - 0 35",
      `{ Capablanca – Tartakower, New York 1924. Le pion c3 est attaqué. Un joueur prudent le défend. Capablanca regarde son roi et le pion g5. [%csl Rc3,Gg5] }
      1. Kg3 { Il laisse le pion ! Le roi part en promenade vers g6. [%cal Gg3h4,Gh4g5,Gg5f6] }
      1... Rxc3+ { Un pion pris, avec échec. }
      2. Kh4 { Le roi avance quand même. }
      2... Rf3 { La tour vise un deuxième pion. }
      3. g6 { Le pion passé avance et libère g5. }
      3... Rxf4+ { Deux pions de moins pour les Blancs. }
      4. Kg5 { Le roi arrive avec gain de temps sur la tour. }
      4... Re4 { Elle s'écarte. }
      5. Kf6 { Le coup clé : il ne prend pas le pion f5, il s'en sert comme parapluie contre les échecs. Et il menace mat en h8. [%csl Gf6,Gf5] }
      5... Kg8 { Le roi noir s'éloigne du mat. }
      6. Rg7+ { La tour gagne un temps. }
      6... Kh8 { Dans le coin. }
      7. Rxc7 { Les pions reviennent un par un. }
      7... Re8 { La tour noire doit garder la dernière rangée. }
      8. Kxf5 { Le parapluie n'est plus utile. }
      8... Re4 { Les Noirs tentent de se réactiver. }
      9. Kf6 { Le roi reprend sa place. }
      9... Rf4+ { Un échec. }
      10. Ke5 { Le roi attaque la tour et regarde d5. }
      10... Rg4 { Elle vise le pion g6. }
      11. g7+ { Il avance avec échec. }
      11... Kg8 { Bloqué. }
      12. Rxa7 { Encore un. }
      12... Rg1 { La tour s'éloigne. }
      13. Kxd5 { Encore un. Compte : les Blancs ont maintenant plus de pions. }
      13... Rc1 { Les Noirs attendent. }
      14. Kd6 { Le roi accompagne son pion d. }
      14... Rc2 { Attente. }
      15. d5 { En route. }
      15... Rc1 { Attente. }
      16. Rc7 { La tour coupe les échecs. }
      16... Ra1 { Dernière activité. }
      17. Kc6 { Le roi ouvre la voie. }
      17... Rxa4 { Un pion sans importance. }
      18. d6 { Les Noirs abandonnent. Voyons pourquoi. }
      18... Rf4 { La tour essaie de revenir. }
      19. d7 { À une case de la dame. }
      19... Rd4 { Elle passe derrière. }
      20. Kxb6 { Un pion de plus. }
      20... Rd6+ { Un dernier échec. }
      21. Kb7 { Le roi va passer en c8 et le pion ira à dame. Deux pions donnés, une partie gagnée : en finale aussi, l'activité passe d'abord. [%cal Gd7d8] }`,
    ),
    chapter(
      "Prendre le pion ou la colonne ?",
      "5rk1/ppR3pp/4p3/3pPp2/1P1P4/Pr4PP/7K/5R2 w - - 0 1",
      `{ Ta tour est déjà en septième et le pion b7 est gratuit. Le prendre tout de suite ? Regarde l'autre tour, et la colonne que tu quitterais. [%csl Rb7] }
      1. Rfc1 { La colonne d'abord. Les deux tours vont travailler ensemble. [%cal Gc1c7] } ( 1. Rxb7 { Le pion tout de suite. } 1... Rc8 { La colonne change de camp, et c'est la tour noire qui va entrer. } )
      1... Rxa3 { Les Noirs prennent un pion. }
      2. Rxb7 { Maintenant oui : ce n'est pas pour le pion, c'est pour laisser l'autre tour entrer en c7. }
      2... Rd3 { Les Noirs attaquent d4. }
      3. Rcc7 { Deux tours en septième. Le pion g7 est visé deux fois. }
      3... Kh8 { Le roi se met dans le coin. }
      4. Rxg7 { Le pion tombe. }
      4... Rc8 { Les Noirs activent leur dernière tour : elle menace d'entrer à son tour. }
      5. Rxh7+ { Un pion, avec échec. }
      5... Kg8 { Le roi revient. }
      6. Rbg7+ { Les tours se protègent l'une l'autre. }
      6... Kf8 { Il fuit. }
      7. Rf7+ { Encore. }
      7... Kg8 { Encore. }
      8. Rfg7+ { Encore. }
      8... Kf8 { Encore. }
      9. Rf7+ { Et ainsi de suite. }
      9... Kg8 { Échec perpétuel : la partie est nulle. Les deux camps ont tenu grâce à l'activité de leurs tours, pas au nombre de pions. }`,
    ),
    chapter(
      "Pilnik – Geller : fermer la bouche du fou",
      "r2q1rk1/3n3p/3p1bp1/2pPpp2/p1P5/2B2P2/PPB1Q1PP/3R1RK1 b - - 0 1",
      `{ Pilnik – Geller, trait aux Noirs. Les Noirs veulent les cases sombres : e5 pour le cavalier, la grande diagonale pour la dame. Un pion occupe e5. Que faire de lui ? [%csl Re5] }
      1... e4 { Il s'en va, en se donnant. La case e5 est libre. [%csl Ge5] }
      2. Bxf6 { Les Blancs échangent les fous. }
      2... Qxf6 { La dame prend la grande diagonale. [%cal Gf6b2] }
      3. fxe4 { Ils prennent le pion. }
      3... f4 { Le plus important : ne pas reprendre ! Le pion e4 enferme maintenant le fou c2, et e5 est à jamais une case noire. [%csl Rc2,Ge5] }
      4. Rf2 { Les Blancs se défendent. }
      4... Kg7 { Le roi laisse passer les tours. }
      5. Rdf1 { Ils visent f4. }
      5... Qxb2 { Le pion est déjà revenu. }
      6. Qg4 { La dame blanche cherche du jeu. }
      6... Ne5 { Le cavalier prend la case promise, avec gain de temps. [%csl Ge5] }
      7. Qe6 { Elle entre seule. }
      7... Ra6 { La tour protège d6. }
      8. h3 { Les Blancs n'ont pas de plan. }
      8... Qd4 { La dame, le cavalier et les tours sont parfaits. Le fou blanc regarde ses propres pions. Les Noirs sont nettement mieux. }`,
    ),
    chapter(
      "Alekseenko – Santos Latasa : un pion pour le roi",
      "1r5r/2qbkpp1/p2pp3/1p4Rn/3QP3/2N2P2/PPP4P/1K1R1B2 w - - 2 17",
      `{ Alekseenko – Santos Latasa, 2021. Le roi noir est en e7 et ses deux tours sont séparées. Les cases d6 et e4 intéressent ton cavalier. [%csl Re7,Gd6,Ge4] }
      1. e5 { Le pion se donne pour ouvrir la colonne d et la case e4. L'ordinateur préfère doubler sur la colonne d, mais l'idée est très gênante en partie. }
      1... dxe5 { Les Noirs prennent. }
      2. Qb4+ { La dame gagne un temps sur le roi. }
      2... Ke8 { Il reste au centre. }
      3. Ne4 { Le cavalier vise d6. [%cal Ge4d6] }
      3... a5 { Les Noirs chassent la dame. }
      4. Nd6+ { Il entre d'abord, avec échec. }
      4... Kf8 { Le roi s'écarte. }
      5. Qh4 { La dame passe à l'autre aile et attaque h5. }
      5... Qd8 { Les Noirs clouent la tour g5 à la dame. }
      6. f4 { Un deuxième pion pour soutenir la tour. }
      6... Kg8 { Une erreur : prendre en f4 tenait mieux. }
      7. Be2 { La dernière pièce attaque h5. Trois attaquants. [%cal Ge2h5] }
      7... Be8 { Le fou protège. }
      8. Nxe8 { On enlève le défenseur. }
      8... Qxe8 { Reprise. }
      9. Rxh5 { Le cavalier tombe. }
      9... Rxh5 { Échange. }
      10. Bxh5 { Les Blancs ont une pièce de plus. }
      10... e4 { Les Noirs n'ont que des pions à pousser. }
      11. Qg5 { La dame domine et le pion f4 est protégé. C'est gagné : un pion au bon moment a valu une pièce. }`,
    ),
    chapter(
      "Le contre-exemple : un pion donné pour rien",
      "1rbq1rk1/p1p1bppp/4p3/8/QnpP4/2N3P1/PP2PPBP/R1B2RK1 b - - 6 12",
      `{ Trait aux Noirs. NoseKnowsAll veut donner le pion a7 pour attraper la dame. Avant d'offrir un pion, demande-toi ce que tu reçois vraiment. [%csl Ra7] }
      1... Bd7 { L'idée : attirer la dame loin de son camp. }
      2. Qxa7 { Elle prend. }
      2... Rb6 { Elle paraît enfermée. [%csl Ra7] }
      3. Bf4 { Mais les Blancs développent une pièce en attaquant c7. }
      3... Bd6 { Les Noirs s'opposent. }
      4. Qxb6 { La dame se vend très cher. }
      4... cxb6 { Pris. }
      5. Bxd6 { Une tour et un fou pour la dame, et l'autre tour est attaquée. }
      5... Nc6 { Les Noirs ne peuvent pas tout sauver. }
      6. Bxf8 { Une deuxième tour. }
      6... Qxf8 { Compte les prises : deux tours et un fou pour la dame. C'est beaucoup trop. }
      7. Rfd1 { La tour soutient le pion d. }
      7... g5 { Les Noirs cherchent des complications. }
      8. d5 { Le pion avance. }
      8... Ne5 { Le cavalier se centralise. }
      9. Ne4 { L'autre aussi. }
      9... Qe7 { Les Blancs sont nettement mieux. Le pion donné n'a ouvert aucune ligne et n'a gagné aucun temps. Un pion n'est pas une personne, mais ce n'est pas non plus un cadeau. }`,
    ),
    chapter(
      "Erigaisi – Carlsen : quand les pions sont des personnes",
      "2q3k1/2pbbn2/1p1p1n2/1N1Pp1p1/1PP1PpP1/2NQ1P2/6B1/1KB5 b - - 0 34",
      `{ Erigaisi – Carlsen, 2023, trait aux Noirs. Voici l'exception. Carlsen donne une pièce… contre des pions. Deux pions passés côte à côte, près du roi, peuvent valoir un cavalier. [%csl Gf4,Gg5] }
      1... Nxg4 { Le cavalier se donne. }
      2. fxg4 { Pris. }
      2... Bxg4 { Deux pions passés liés. Ils avanceront ensemble. [%cal Gg5g4,Gf4f3] }
      3. Bf3 { Les Blancs veulent échanger les fous pour bloquer. }
      3... Bh3 { Carlsen refuse. }
      4. Bh5 { Le fou attaque f7. }
      4... g4 { Le deuxième pion avance. Il est protégé par le fou et la dame. }
      5. Ne2 { Les Blancs surveillent f4. }
      5... Bf1 { Un clouage gênant : la dame et le cavalier. }
      6. Qd1 { Elle se dégage. }
      6... Bg2 { Le fou soutient l'avance. }
      7. Bg6 { Les Blancs cherchent les cases claires. }
      7... Ng5 { Le cavalier vient aider ses pions. }
      8. Nbc3 { Trop passif. Mettre le roi en b2 gardait l'équilibre. }
      8... Bf3 { Le fou se place devant les pions, à l'abri. }
      9. Qf1 { La dame bloque. Elle ne peut plus rien faire d'autre. [%csl Rf1] }
      9... Kg7 { Le roi libère la colonne h pour la dame. }
      10. Bf5 { Attaque de la dame. }
      10... Qh8 { Elle va entrer par la colonne h. [%cal Gh8h1] }
      11. Nxf4 { Les Blancs rendent la pièce pour casser les pions. }
      11... exf4 { Pris. }
      12. Bxf4 { Un des deux pions a disparu. }
      12... Bf6 { Mais la grande diagonale s'ouvre vers le roi blanc. }
      13. Qc1 { La dame le protège. }
      13... Nf7 { Le cavalier revient vers e5. }
      14. Nb5 { Les Blancs cherchent du jeu. }
      14... Qa8 { La dame change d'aile : le roi est en danger. [%cal Ga8a1] }
      15. e5 { Une rupture pour respirer. }
      15... dxe5 { Pris. }
      16. Bd2 { Le fou recule. Prendre en c7 offrait plus de résistance. }
      16... Nd6 { Le cavalier attaque trois choses. }
      17. Bh6+ { Un échec. }
      17... Kf7 { Le roi marche sans peur. }
      18. Nxd6+ { Échange. }
      18... cxd6 { Les pions noirs du centre deviennent forts à leur tour. }
      19. Bg5 { Les Blancs veulent échanger les fous. }
      19... Qh8 { Carlsen garde la tension. }
      20. Be3 { Le fou recule. }
      20... e4 { La diagonale s'ouvre en grand. [%cal Gf6b2] }
      21. Bxb6 { Un pion pris, un temps perdu. }
      21... Qh2 { La dame entre près du roi. [%cal Gh2b2] }
      22. Bg1 { Une dernière faute. }
      22... Qe2 { Elle coupe la deuxième rangée. }
      23. b5 { Les Blancs n'ont plus de défense. }
      23... Qd3+ { Échec. }
      24. Ka2 { Le roi se cache. }
      24... Bd1 { Le mat menace, il faut donner la dame. }
      25. Qxd1 { Donnée. }
      25... Qxd1 { Les Blancs n'ont plus rien. Le pion g4, lui, est toujours là. Deux pions passés liés et bien soutenus : ces pions-là méritent qu'on se batte pour eux. }`,
    ),
    chapter(
      "Graf – Semeniuk : un pion pour en faire passer un autre",
      "4k3/1R6/5K1p/p4P2/6P1/8/4r3/8 w - - 0 1",
      `{ Graf – Semeniuk, 1990. Finale de tours. Tu as deux pions liés, mais les Noirs ont un pion passé en a5. Il faut aller vite. [%csl Gf5,Ra5] }
      1. g5 { Un pion se donne pour que l'autre passe et que le roi avance. }
      1... hxg5 { Les Noirs prennent. }
      2. Kg7 { Le roi ne reprend pas ! Il s'écarte devant son pion. [%cal Gf5f8] }
      2... Rf2 { La tour passe derrière. }
      3. f6 { En avant. }
      3... g4 { Les Noirs courent aussi. }
      4. f7+ { Avec échec : un temps gagné. }
      4... Kd8 { Le roi s'écarte. }
      5. f8=Q+ { Une dame, encore avec échec. }
      5... Rxf8 { La tour doit se donner. }
      6. Kxf8 { Une tour contre deux pions. Sont-ils assez avancés ? }
      6... g3 { Le premier court. }
      7. Rg7 { La tour passe derrière lui. }
      7... g2 { Une case trop tard. }
      8. Rxg2 { Pris. }
      8... a4 { L'autre court. }
      9. Rg3 { La tour coupe la troisième rangée. }
      9... a3 { Il s'avance vers sa perte. }
      10. Rxa3 { Roi et tour contre roi : tu sais mater dans cette position. Tout tient au premier coup : un pion rendu, trois coups gagnés. }`,
    ),
    chapter(
      "À retenir",
      "3qr1k1/3n1pbp/3p2p1/1p1P4/2p1PPP1/1r2BB1P/1P2RQK1/R7 b - - 0 1",
      `{ Avant de donner un pion, nomme ce que tu gagnes : une case, une ligne, ou un temps pour l'attaque. Si tu ne trouves pas, garde-le. Et souviens-toi de l'exception : deux pions passés liés valent très cher.

Dernier test : Arencibia – Vera, 1986, avec les Noirs. Ton cavalier rêve de e5, mais le pion f4 garde cette case. Que fais-tu ? [%csl Ge5,Rf4] }
      1... g5 { Un pion pour attirer le gardien. Peu importe que ton roque soit ouvert. [%cal Gg5f4] }
      2. fxg5 { Le pion f4 a quitté son poste. }
      2... Ne5 { Le cavalier s'installe. Il attaque le fou f3 et vise d3, et aucun pion ne peut plus le chasser. Un pion contre une case à vie : le bon échange. [%csl Ge5,Gd3] }`,
    ),
  ],
};
