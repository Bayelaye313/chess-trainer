import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur le pion dame isolé vu des deux camps : le bloquer et le gagner, ou attaquer grâce à lui.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const ISOLANI_DEUX_CAMPS: CourseTree = {
  chapters: [
    chapter(
      "Comment naît un isolani",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Une défense nimzo-indienne. Regarde le pion d blanc. À la fin, il n'aura plus de voisin, ni en c ni en e. On l'appelle « isolani ». }
      1. d4 { Le futur isolani. }
      1... Nf6 { Développement. }
      2. c4 { Il a encore un voisin en c. }
      2... e6 { Les Noirs préparent d5. }
      3. Nc3 { Développement. }
      3... Bb4 { Le fou cloue. }
      4. e3 { Il a aussi un voisin en e. }
      4... O-O { Le roi à l'abri. }
      5. Bd3 { Le fou vise h7. }
      5... d5 { Les Noirs attaquent c4. }
      6. Nf3 { Développement. }
      6... c5 { Et d4. }
      7. O-O { Tout est prêt. Les échanges commencent. }
      7... dxc4 { Premier échange : le pion c blanc disparaît. }
      8. Bxc4 { Le fou reprend. }
      8... cxd4 { Deuxième échange. }
      9. exd4 { Le pion e reprend. Le pion d4 est seul. [%csl Rd4] }
      9... b6 { Voici la position type. Le pion est faible : seules des pièces peuvent le défendre. La case d5, devant lui, attire un cavalier noir. Mais il est fort aussi : il donne de l'espace, les cases e5 et c5, et la menace d5. La règle : celui qui joue contre lui échange les pièces ; celui qui le possède les garde. [%csl Gd5,Ge5,Gc5] [%cal Gd4d5] }`,
    ),
    chapter(
      "Contre l'isolani : le gagner par étapes",
      "5rk1/pp1r1ppp/2n1b3/q2p4/8/1P2PN2/PQ1RBPPP/R5K1 w - - 5 17",
      `{ Botvinnik – Zagoriansky, Sverdlovsk 1943. Le pion isolé est noir, en d5. Les pièces légères ont presque toutes disparu : c'est déjà le bon genre de position. Attention, gagner le pion ne suffira pas. Il faudra une deuxième cible. Trait aux Blancs. [%csl Rd5] }
      17. Rad1 { Deux tours contre le pion. [%cal Gd2d5] }
      17... Rfd8 { Deux tours pour le défendre. Elles ne feront rien d'autre. }
      18. h3 { Un coup de sécurité. Les Noirs ne peuvent rien entreprendre. }
      18... h6 { Pareil. }
      19. Ne5 { Les Blancs proposent un échange de plus. }
      19... Nxe5 { Les Noirs acceptent. Le pion perd un défenseur. }
      20. Qxe5 { La dame prend le centre. Elle bloque et elle attaque. [%cal Ge5d5] }
      20... Qc5 { Les Noirs voudraient d4. }
      21. Bf3 { Le fou attaque d5 à son tour. [%cal Gf3d5] }
      21... b6 { Protection de l'aile. }
      22. Qb2 { La dame laisse passer la tour. }
      22... Rc8 { Les Noirs cherchent la colonne c. }
      23. Qe5 { Retour. }
      23... Rcd8 { Ils doivent rentrer. Les Noirs sont liés à d5. }
      24. Rd4 { Le blocage, par une tour. Le pion ne bougera plus. [%csl Gd4] }
      24... a5 { Les Noirs attendent. }
      25. g4 { La deuxième cible : le roi. Les tours noires sont coincées en d7 et d8. Elles ne viendront pas aider. [%csl Rg8] }
      25... Qc6 { La dame défend. }
      26. g5 { On ouvre. }
      26... hxg5 { Forcé en pratique. }
      27. Qxg5 { La colonne g s'ouvre pour les Blancs. }
      27... f6 { Les Noirs repoussent la dame. Leur roi a moins de pions. }
      28. Qg6 { Elle reste. }
      28... Bf7 { Le fou la chasse. }
      29. Qg3 { Recul tranquille. }
      29... f5 { Les Noirs ferment la diagonale. }
      30. Qg5 { Attaque sur f5 et la tour d8. [%cal Gg5f5,Gg5d8] }
      30... Qe6 { Protégé. }
      31. Kh1 { Le roi libère g1. }
      31... Qe5 { Les Noirs protègent f5 et regardent le roi. }
      32. Rg1 { Dame et tour sur la même colonne. [%cal Gg1g7] }
      32... Rf8 { Défense. }
      33. Qh6 { Le pion g7 est cloué sur son roi. [%cal Gg1g8] }
      33... Rb8 { Les Noirs manquent de coups utiles. }
      34. Rh4 { La tour du blocage passe à l'attaque. Un seul déplacement a suffi. [%cal Gd4h4,Gh4h8] }
      34... Kf8 { Le roi fuit. }
      35. Qh8+ { Échec. }
      35... Bg8 { Le fou se cloue tout seul. Ke7 était meilleur. }
      36. Rf4 { f5 est cloué devant le roi, et attaqué. [%cal Gf4f8] }
      36... Rbb7 { Ils consolident. }
      37. Rg5 { Encore une pièce contre f5. [%cal Gg5f5] }
      37... Rf7 { Défense. }
      38. Qh5 { Trois attaquants. }
      38... Qa1+ { Un échec d'espoir. }
      39. Kg2 { Le roi se cache. }
      39... g6 { La faute finale, dans une position déjà perdue. }
      40. Qxg6 { Le mur est tombé. }
      40... Bh7 { Les Noirs attaquent la dame. }
      41. Qd6+ { Elle part avec échec. }
      41... Rfe7 { Forcé en pratique. }
      42. Qd8+ { Les Noirs abandonnent. }
      42... Re8 { S'ils couvrent ici, }
      43. Qd6+ { la dame revient. }
      43... Ree7 { La tour aussi. }
      44. Qd8+ { Le roi va devoir sortir. }
      44... Kf7 { Il sort. }
      45. Bxd5+ { Et le pion d5 tombe enfin, avec échec. Les Blancs n'ont jamais eu besoin de se presser. L'isolani a immobilisé les tours noires, et le roi est resté seul. }`,
    ),
    chapter(
      "Contre l'isolani : la finale",
      "r4rk1/pp1n1pp1/4b2p/2qp4/1QPN4/4P3/P3BPPP/R3K2R w KQ - 0 16",
      `{ Kramnik – San Segundo, Villarrobledo 1998. Les Blancs vont donner au pion d5 son visage de pion isolé, puis échanger les dames. Trait aux Blancs. [%csl Rd5] }
      16. Qxc5 { Les dames d'abord. Sans elles, l'isolani n'attaque plus personne. }
      16... Nxc5 { Reprise. }
      17. Nxe6 { Un cavalier contre un fou. Le défenseur naturel de d5 s'en va. }
      17... fxe6 { Les Noirs reprennent. }
      18. cxd5 { L'échange qui isole. }
      18... exd5 { Voilà le pion isolé. Aucun voisin en c ni en e. [%csl Rd5] }
      19. Bf3 { Le fou l'attaque. [%cal Gf3d5] }
      19... Rad8 { Protégé. }
      20. Rd1 { Deuxième attaquant. }
      20... Ne4 { Le cavalier ferme la diagonale. }
      21. O-O { Le roi se met à l'abri. }
      21... Nf6 { Les Noirs protègent d5. }
      22. Rd4 { La tour bloque. Elle attaque le pion sans jamais le laisser passer. [%csl Gd4] }
      22... Rd7 { Les Noirs s'accrochent. }
      23. Rc1 { La colonne c est aux Blancs. [%cal Gc1c8] }
      23... Rfd8 { Deux tours pour un pion. }
      24. h4 { Comme Botvinnik, Kramnik cherche une deuxième cible à l'aile roi. }
      24... Kf7 { Le roi s'approche. }
      25. g4 { Les pions avancent. }
      25... g5 { Les Noirs les arrêtent. }
      26. hxg5 { Échange. }
      26... hxg5 { Une colonne h s'ouvre. }
      27. Kg2 { Le roi monte, et h1 devient possible pour une tour. }
      27... Ke6 { Le roi noir garde d5. }
      28. Be2 { Le fou change de route. }
      28... Rh8 { Les Noirs prennent la colonne h. }
      29. Bd3 { Le fou vise f5. [%cal Gd3f5] }
      29... Kd6 { Le roi reste. }
      30. Bf5 { Il chasse la tour d7. [%cal Gf5d7] }
      30... Rc7 { L'erreur : elle permet l'échange des tours. Re7 tenait mieux. }
      31. Rxc7 { Accepté aussitôt. }
      31... Kxc7 { Une tour et une pièce chacun. Moins de défenseurs, pion plus faible. }
      32. f4 { On ouvre l'aile roi. }
      32... Rg8 { Défense. }
      33. Kf3 { Le roi blanc participe. }
      33... Kd6 { Le noir revient. }
      34. fxg5 { Échange. }
      34... Rxg5 { Reprise. }
      35. Kf4 { Le roi attaque la tour. [%csl Gf4] }
      35... Rg8 { Elle recule. }
      36. Rd2 { La tour change de colonne. }
      36... Kc5 { Le roi noir monte vers d4. }
      37. Rc2+ { Un échec pour le renvoyer. }
      37... Kd6 { Retour. }
      38. Rh2 { Et la tour prend la colonne h. Les Noirs abandonnent. [%cal Gh2h7] }
      38... Ne4 { S'ils ferment, }
      39. Rh7 { la septième rangée. }
      39... Ng5 { Attaque. }
      40. Rxb7 { Un pion. }
      40... Ne6+ { Une fourchette ? Non, juste un échec. }
      41. Bxe6 { Échange. }
      41... Kxe6 { Reprise. }
      42. Rxa7 { Deux pions de plus dans une finale de tours. L'isolani n'a jamais été pris. Il a seulement empêché les Noirs de jouer. }`,
    ),
    chapter(
      "Avec l'isolani : garder les pièces",
      "2rq1rk1/pb2bppp/1p2pn2/4N3/1n1P4/2N5/PP1BQPPP/1B1RR1K1 w - - 10 17",
      `{ Petrosian – Najdorf, Moscou 1967. Changement de camp. L'isolani est blanc, en d4. Les Blancs ont une tour en e1, un cavalier en e5, un fou en b1 : tout regarde le roi noir. Trait aux Blancs. [%csl Gd4,Ge5] [%cal Gb1h7] }
      17. Qe3 { La dame va à l'aile roi. }
      17... Nfd5 { Le blocage. C'est le bon plan des Noirs. [%csl Yd5] }
      18. Qh3 { La dame et le fou visent h7. [%cal Gh3h7,Gb1h7] }
      18... f5 { Les Noirs ferment. Mais e6 devient faible et e5 est au cavalier pour longtemps. [%csl Re6,Ge5] }
      19. a3 { Le cavalier b4 est chassé. }
      19... Na6 { Au bord. }
      20. Ba2 { Le fou change de diagonale. Il vise e6 à travers d5. [%cal Ga2e6] }
      20... Nac7 { Les Noirs entassent les défenseurs. }
      21. Ne2 { Les Blancs évitent un échange. Le cavalier va vers f4. }
      21... Bg5 { Les Noirs proposent les fous. }
      22. Qd3 { La dame se regroupe. }
      22... Bxd2 { Échange. }
      23. Qxd2 { Reprise. }
      23... Ne8 { Le cavalier noir veut f6. }
      24. Nd3 { Il laisse la colonne e à la tour. e6 est visé. [%cal Ge1e6] }
      24... g5 { Une avance trop nerveuse. Nef6 était solide. }
      25. Nc3 { Attaque du bloqueur. [%cal Gc3d5] }
      25... Ng7 { Défense de e6. }
      26. Nxd5 { Maintenant, les échanges. Pourquoi ? Parce que les Noirs vont devoir reprendre avec un pion. }
      26... Bxd5 { Le fou reprend. }
      27. Bxd5 { Encore. }
      27... exd5 { Les Noirs ont le même pion isolé, et un roi découvert. [%csl Rd5,Rg5] }
      28. Re5 { La tour entre dans le trou. [%csl Ge5] }
      28... a5 { Les Noirs cherchent du jeu. }
      29. Rde1 { La deuxième tour suit. }
      29... f4 { Ils cherchent de l'espace, mais leur roi se découvre. }
      30. h4 { Le mur est attaqué. [%cal Gh4g5] }
      30... h6 { Protégé. }
      31. hxg5 { On ouvre. }
      31... hxg5 { Reprise. }
      32. Qe2 { La dame rejoint la colonne. }
      32... f3 { Un pion pour gagner du temps. }
      33. Qe3 { Tranquille. g5 est attaqué deux fois. [%cal Ge3g5,Ge5g5] }
      33... fxg2 { Ils mangent. }
      34. Rxg5 { Et g5 tombe. [%csl Rg8] }
      34... Re8 { Contre-attaque sur la colonne e. }
      35. Ne5 { Le cavalier retrouve sa case du début. Les Noirs abandonnent. }
      35... Re6 { Si la tour défend, }
      36. Kxg2 { les Blancs nettoient. }
      36... Qe7 { Défense. }
      37. Qg3 { Toutes les pièces sont sur la colonne g. Un pion de plus, et un roi nu en face. Avec l'isolani, garde tes pièces tant qu'elles visent le roi. N'échange que pour abîmer l'autre. }`,
    ),
    chapter(
      "Avec l'isolani : la poussée d5",
      "r2q1rk1/1p3pp1/b3pb1p/p3N3/3PB3/PQ2n3/1P3PPP/3RR1K1 w - - 0 22",
      `{ Karpov – Timman, Moscou 1981. L'isolani a une arme : avancer. Le pion se sacrifie ou s'échange, et toutes les lignes s'ouvrent d'un coup. Guette le bon moment. Trait aux Blancs. [%cal Gd4d5] }
      22. Qxe3 { La dame reprend une pièce. }
      22... Qd6 { Les Noirs bloquent de loin. }
      23. Bc2 { Le fou garde la diagonale de h7. [%cal Gc2h7] }
      23... Rfd8 { Une tour contre d4. }
      24. Qe4 { Dame et fou : la menace est Qh7+. [%cal Ge4h7] }
      24... Rac8 { Les Noirs laissent venir. Leur roi aura f8. }
      25. Qh7+ { L'échec. }
      25... Kf8 { Le roi est mieux qu'il n'en a l'air. }
      26. h3 { Karpov attend. Il retire surtout toute menace sur sa première rangée. }
      26... b6 { L'erreur. Ke7 mettait le roi en sûreté. }
      27. Bb3 { Le fou change de cible : e6 et f7. [%cal Gb3e6] }
      27... Bb7 { La deuxième erreur. Le roi devait partir. }
      28. d5 { La poussée. La ligne du fou b3 et la colonne d s'ouvrent. L'ordinateur trouve encore plus fort : Ng6+. [%csl Gd5] }
      ( 28. Ng6+ { Le même cavalier, tout de suite. } 28... fxg6 { Les Noirs prennent. } 29. Bxe6 { Le fou menace Qg8+. Si la dame le prend, la tour e1 la reprend. } )
      28... Qc7 { Les Noirs évitent la prise en e6 sur la dame, mais ils manquent leur chance. }
      ( 28... Qxe5 { Il fallait prendre le cavalier. } 29. dxe6 { Les Blancs gardent l'avantage, mais la partie continue. } )
      29. dxe6 { Le pion isolé est arrivé jusqu'en e6. Il ouvre tout. [%cal Gd1d8] }
      29... Rxd1 { Les Noirs échangent. }
      30. Ng6+ { Le cavalier se donne. Les Noirs abandonnent. [%csl Gg6] }
      30... fxg6 { S'ils prennent, }
      31. e7+ { l'isolani du début donne échec, et le fou b3 regarde g8. [%cal Gb3g8] }
      31... Ke8 { Le roi sort. }
      32. Qg8+ { La dame entre. }
      32... Kd7 { Il court. }
      33. Qe6+ { Elle le suit. }
      33... Ke8 { Retour. }
      34. Qf7+ { Plus près. }
      34... Kd7 { Encore. }
      35. Rxd1+ { La tour reprend avec échec, et le mat suit dans quelques coups. Un pion faible en finale, un bélier en attaque. }`,
    ),
    chapter(
      "Quand l'isolani se dissout",
      "2rq1rk1/pb2bppp/1pn1pn2/6B1/2BP4/P1NQ1N2/1P3PPP/2RR2K1 b - - 4 14",
      `{ Portisch – Karpov, Milan 1975. La question honnête : et si les deux camps jouent bien ? L'isolani est blanc. Karpov le bloque et échange. Portisch attend, puis pousse. Trait aux Noirs. [%csl Gd5,Rd4] }
      14... Nd5 { Le blocage, avec un cavalier. Le fou g5 est attaqué aussi. [%csl Gd5] }
      15. Bxd5 { Portisch prend le bloqueur. }
      15... Bxg5 { Les Noirs prennent l'autre fou. }
      16. Nxg5 { Échange. }
      16... Qxg5 { Quatre pièces légères de moins. En théorie, c'est bon pour les Noirs. }
      17. Be4 { Le fou recule en menaçant h7. [%cal Ge4h7] }
      17... h6 { Protégé. }
      18. Qe3 { Les Blancs proposent les dames. C'est étonnant, mais Portisch a compté. }
      18... Rfd8 { La tour vise d4. [%cal Gd8d4] }
      19. Qxg5 { Échange. }
      19... hxg5 { Reprise. }
      20. d5 { Juste à temps. Le pion faible disparaît. [%cal Gd4d5] }
      20... exd5 { Prise. }
      21. Rxd5 { La tour reprend. }
      21... Rxd5 { Échange. }
      22. Bxd5 { Il n'y a plus d'isolani, plus de faiblesse. }
      22... Na5 { Le cavalier attaque. }
      23. Ba2 { Le fou s'écarte. }
      23... Nc4 { Il vise b2. }
      24. Nb5 { Contre-attaque sur a7. [%cal Gb5a7] }
      24... Nd6 { Les Noirs proposent un cavalier. }
      25. Rxc8+ { Les tours partent. }
      25... Nxc8 { Reprise. }
      26. f3 { Le roi pourra sortir. }
      26... Kf8 { Pareil. }
      27. Kf2 { Les rois marchent. }
      27... Bc6 { Le cavalier est attaqué. }
      28. Bc4 { Protégé. }
      28... Ke7 { Le roi arrive. }
      29. Ke3 { L'autre aussi. }
      29... a5 { Les Noirs fixent. }
      30. Kd4 { Le roi blanc occupe la case de l'ancien isolani. [%csl Gd4] }
      30... Bxb5 { Échange. }
      31. Bxb5 { Fou contre cavalier. }
      31... Kd6 { Les rois se font face. }
      32. Bc4 { Le fou vise f7. }
      32... f6 { Les Noirs mettent leurs pions sur cases noires, loin du fou. }
      33. Bd3 { Attente. }
      33... Ne7 { Le cavalier se replace. }
      34. Be4 { Nulle. Personne ne peut passer. Quand on joue contre l'isolani, il faut empêcher d5 avant tout. Un pion isolé qui s'échange n'est plus une faiblesse. }`,
    ),
    chapter(
      "À retenir",
      "2rr1b1k/pb1q3p/1p3p1n/3p2p1/8/2N1P1B1/PP3PPP/1BRQ1RK1 w - - 2 24",
      `{ Contre l'isolani : bloque d'abord, échange ensuite, puis ouvre une deuxième cible.

      Avec l'isolani : garde les pièces, vise le roi, et cherche la poussée au moment où elle ouvre tes lignes.

      Dernier test : Lasker – Janowsky, Hastings 1895. L'isolani est noir, en d5. Quelle case faut-il au cavalier c3 ? Trait aux Blancs. [%csl Rd5] }
      24. Qd3 { Une menace sur h7 pour commencer. [%cal Gd3h7] }
      24... f5 { Les Noirs ferment, mais ils affaiblissent leur roi et f5. [%csl Rf5] }
      25. Ne2 { Le cavalier recule pour mieux repartir. [%cal Ge2d4] }
      25... Bg7 { Le fou défend. }
      26. Nd4 { La réponse : d4, juste devant le pion. Il bloque d5 et attaque f5. [%csl Gd4] [%cal Gd4f5] }
      26... Rf8 { Défense de f5. }
      27. Rxc8 { Une paire de tours en moins. }
      27... Qxc8 { Reprise. }
      28. Qd2 { La dame libère la diagonale du fou b1. }
      28... Rf7 { Les Noirs attendent. }
      29. Rc1 { La colonne ouverte. [%cal Gc1c8] }
      29... Qe8 { La dame s'écarte. }
      30. h4 { La deuxième cible : le roi. [%csl Rh8] }
      30... gxh4 { Ouverture. }
      31. Bxh4 { Le fou reprend. }
      31... Bc8 { Tout recule. }
      32. Bg3 { Il vise les cases noires. [%cal Gg3d6] }
      32... Ng4 { Les Noirs s'agitent. }
      33. Nb5 { Le cavalier du blocage part à l'attaque. }
      33... Rf8 { Défense. }
      34. Nd6 { Il attaque la dame et le fou c8. [%cal Gd6e8,Gd6c8] }
      34... Qe6 { Elle fuit. }
      35. Rxc8 { Prise. }
      35... Rxc8 { Reprise. }
      36. Bxf5 { La dame et la tour sont sur la même ligne, et le cavalier protège le fou. Les Noirs abandonnent. [%cal Gf5e6,Gd6f5] }
      36... Qg8 { Si la dame se sauve, }
      37. Bxc8 { la tour tombe. Les Blancs ont une pièce et un pion de plus. Le cavalier en d4 a tout préparé : bloquer, puis bondir. }`,
    ),
  ],
};
