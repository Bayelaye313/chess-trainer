import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours « Toujours sacrifier la qualité » : donner une tour contre une pièce mineure, et quand s'abstenir.
 * Sources des positions : étude Lichess « Always sac the exchange » de NoseKnowsAll et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const SACRIFIER_LA_QUALITE: CourseTree = {
  chapters: [
    chapter(
      "Fischer – Spassky : le sacrifice qui achève",
      "4q2k/2r1r1p1/4Pn1p/p1p2R2/P2pQ2P/1P1B1R2/6P1/6K1 w - - 9 38",
      `{ La « qualité », c'est la différence entre une tour et une pièce mineure. Fischer – Spassky, championnat du monde 1972. Le cavalier en f6 tient tout le roque noir. Que faire ? [%csl Rf6] }
      1. Rxf6 { La tour prend le seul défenseur. }
      1... gxf6 { Le roque est ouvert. }
      2. Rxf6 { La deuxième tour arrive. Les Noirs ont la qualité de plus, mais leur roi est seul. }
      2... Kg8 { Le roi s'éloigne du danger en h6. }
      3. Bc4 { Le fou soutient le pion passé et regarde le roi. [%cal Gc4g8] }
      3... Kh8 { Les Noirs n'ont que des coups d'attente. }
      4. Qf4 { Trois menaces : la dame en h6, la tour en h6, la tour en f8. }
      4... Kg8 { Spassky abandonne ici. Regarde ce qui suivait. }
      5. Rxh6 { La dernière barrière tombe. }
      5... Qf8 { La dame propose de se donner contre la tour. }
      6. Rh8+ { La tour attire le roi. }
      6... Kxh8 { Forcé. }
      7. Qxf8+ { La dame noire tombe. }
      7... Kh7 { Seule case. }
      8. Bd3# { Mat. Quand une pièce mineure défend tout, une tour est un bon prix pour elle. }`,
    ),
    chapter(
      "Petrosian – Estrin : l'initiative d'abord",
      "r2n1rk1/1ppqnpbp/3p2b1/1P4NR/4B3/2N3P1/PB1QPP2/R3K3 w Q - 3 18",
      `{ Petrosian – Estrin, 1968. Les pièces noires se gênent, la colonne h est ouverte. Le fou en g6 défend h7. Attaque cette case. [%csl Rh7,Rg6] }
      1. Rxh7 { La tour se jette sur le roque. }
      1... Bxh7 { Les Noirs prennent. }
      2. Bxh7+ { Un fou et un pion contre la tour : le compte est presque bon, et l'attaque continue. }
      2... Kh8 { Le roi est coincé dans le coin. }
      3. O-O-O { Le coup le plus fort est un roque : l'autre tour va venir en h1. [%cal Gd1h1] }
      3... Ng8 { Les Noirs préparent un bouclier en h6. }
      4. Rh1 { Menace d'échec à la découverte. }
      4... Nh6 { Le bouclier est en place. }
      5. Nd5 { Le cavalier libère la diagonale du fou en b2. [%cal Gb2g7] }
      5... f6 { Les Noirs la ferment et attaquent le cavalier g5. }
      6. Ne4 { Il se replace en visant f6. }
      6... Rxa2 { Les Noirs cherchent des contre-menaces. }
      7. Rxh6 { Encore une tour contre une pièce ! Le bouclier saute. }
      7... Bxh6 { Forcé, ou presque. }
      8. Qxh6 { La dame est à côté du roi. }
      8... Qg7 { La dame noire s'interpose. }
      9. Qh4 { Pas d'échange : le fou en h7 menace de s'écarter avec échec. Estrin abandonne. }
      9... Qxh7 { Si les Noirs prennent le fou… }
      10. Bxf6+ { … l'autre fou prend le relais. }
      10... Rxf6 { La tour doit prendre. }
      11. Qxf6+ { La dame reprend avec échec et vise le cavalier d8. }
      11... Qg7 { Les Noirs couvrent leur roi. }
      12. Qxd8+ { Une pièce de plus, avec échec. }
      12... Qg8 { Les dames vont s'échanger. }
      13. Qxg8+ { Il restera deux cavaliers très forts contre une tour isolée. Les Blancs gagnent. L'attaque a rendu plus que les deux tours. }`,
    ),
    chapter(
      "Le vrai sacrifice : une tour pour une case",
      "2n1r1k1/2qbr1b1/pp1p1p1p/2pP1Pp1/P1P3P1/1PNQ1BBP/8/R3R1K1 w - - 0 1",
      `{ Ici, pas de mat en vue. On donne la qualité pour des raisons de position : c'est le vrai sacrifice. Regarde les pièces noires : lesquelles jouent ? Regarde d5 : qui rêve de s'y poser ? [%csl Rg7,Re7,Re8,Gd5] }
      1. Re6 { La tour se pose sur une case dominante. Les Noirs peuvent la prendre, et c'est ce qu'on veut. }
      1... Bxe6 { Ils prennent avec leur seul fou de cases claires. }
      2. dxe6 { Trois gains : un pion passé en e6, la case d5 pour le cavalier, et le pion d6 devient faible. [%csl Ge6,Gd5,Rd6] }
      2... Na7 { Le cavalier cherche une route. }
      3. Nd5 { Ce cavalier vaut mieux que n'importe quelle tour noire. Il attaque la dame et f6. [%csl Gd5] }
      3... Qb8 { La dame recule au bord. }
      4. Rd1 { Les Blancs ne se pressent pas de reprendre la tour. Ils amènent leurs réserves. }
      4... Nc8 { Le cavalier revient garder d6. }
      5. h4 { On ouvre un deuxième front. }
      5... Kh8 { Les Noirs attendent. Ils ne peuvent rien faire d'autre. }
      6. hxg5 { Une ligne s'ouvre. }
      6... fxg5 { Les cases sombres s'affaiblissent. }
      7. Kg2 { Les Blancs améliorent tranquillement chaque pièce. }
      7... Kg8 { Aller-retour du roi. }
      8. Be1 { Le fou change de diagonale. }
      8... Qa7 { La dame est perdue à l'aile dame. }
      9. Bc3 { On échange le défenseur des cases sombres. }
      9... Bxc3 { Les Noirs acceptent. }
      10. Qxc3 { La dame prend la grande diagonale vers le roi. [%cal Gc3h8] }
      10... Rxe6 { Les Noirs rendent la tour pour éviter le pire. }
      11. fxe6 { Le matériel est revenu, avec les intérêts. }
      11... Qg7 { Les Noirs proposent l'échange des dames. }
      12. Qf6 { Les Blancs s'installent : si les Noirs prennent, le cavalier reprend avec échec et attaque la tour. }
      12... Kh8 { Rien de mieux. }
      13. Re1 { Le pion e6 va décider. Les Blancs ont rendu la partie facile : ils ont échangé une tour qui jouait contre une case qui gagne. [%cal Ge6e8] }`,
    ),
    chapter(
      "Le sacrifice sicilien : prendre en c3",
      "2rq1rk1/1b1nbppp/p2p1n2/1p2pP2/4P3/PNNQB3/1PP1B1PP/R4RK1 b - - 0 1",
      `{ Le sacrifice le plus connu de la sicilienne, trait aux Noirs. Le cavalier en c3 défend le pion e4, attaqué deux fois. [%csl Rc3,Re4] }
      1... Rxc3 { On enlève le défenseur. }
      2. Qxc3 { Les Blancs reprennent. } ( 2. bxc3 { L'autre reprise abîme les pions blancs. } 2... Bxe4 { Le pion tombe quand même, et le fou domine le centre. } )
      2... Bxe4 { Un pion central pour la qualité, et un fou magnifique. [%csl Ge4] }
      3. Nd2 { Les Blancs chassent ce fou. }
      3... Nd5 { Le cavalier attaque la dame et le fou e3. }
      4. Qb3 { La dame reste près de d5. }
      4... Nxe3 { Les Noirs privent les Blancs de leur paire de fous. }
      5. Qxe3 { Les Blancs reprennent. }
      5... Bb7 { Le fou se met à l'abri sur la grande diagonale. }
      6. Nb3 { Les Blancs surveillent c5. }
      6... Bg5 { L'autre fou sort devant ses pions, avec gain de temps. }
      7. Qg3 { La dame s'écarte. }
      7... h6 { Le fou est solidement tenu. }
      8. Bf3 { Les Blancs veulent échanger le fou b7. }
      8... d5 { Les pions du centre avancent. [%csl Gd5,Ge5] }
      9. Rad1 { La tour regarde le centre. }
      9... Qb6+ { Bilan : les Noirs ont un pion pour la qualité, deux fous actifs et un beau centre. Les tours blanches n'ont pas de colonne d'entrée. Les Noirs sont mieux, avec moins de matériel. }`,
    ),
    chapter(
      "Reshevsky – Petrosian : donner pour bloquer",
      "3rq1k1/4rppp/2n3b1/pp2P3/2pP1QB1/P1P1R3/1B4PP/4R1K1 b - - 3 25",
      `{ Reshevsky – Petrosian, 1953, trait aux Noirs. Les pions blancs du centre menacent d'avancer. Petrosian voudrait mettre son cavalier en d5, mais il lui manque un coup. Il trouve une idée célèbre. [%csl Re5,Rd4,Gd5] }
      1... Re6 { La tour se met en travers et libère la case e7 pour le cavalier. Elle est en prise, et c'est voulu. }
      2. a4 { Reshevsky ne se presse pas de prendre. }
      2... Ne7 { En route vers d5. [%cal Ge7d5] }
      3. Bxe6 { Les Blancs acceptent. Ils perdent leur fou de cases claires. }
      3... fxe6 { Le pion e5 est bloqué, la case d5 est protégée. }
      4. Qf1 { La dame se recule pour réorganiser ses pièces. }
      4... Nd5 { Le cavalier est là pour la vie. Il bloque tout le centre. [%csl Gd5] }
      5. Rf3 { Les tours blanches n'ont pas d'entrée. }
      5... Bd3 { Le fou s'installe à son tour. }
      6. Rxd3 { Les Blancs rendent la qualité pour respirer. }
      6... cxd3 { Reprise. }
      7. Qxd3 { Un pion de plus pour les Blancs, mais sans percée. }
      7... b4 { Les Noirs créent du jeu à l'aile dame. }
      8. cxb4 { Échange. }
      8... axb4 { Un pion passé chacun. }
      9. a5 { Le pion blanc avance. }
      9... Ra8 { La tour l'arrête. }
      10. Ra1 { Elle est soutenue. }
      10... Qc6 { La dame aide au blocage. }
      11. a6 { Encore un pas. }
      11... Nf4 { Le cavalier menace le mat avec la dame. }
      12. Qd2 { Les Blancs défendent. }
      12... g5 { Position tenue : la partie finit nulle. Ce sacrifice ne gagnait pas, il sauvait. C'est l'autre raison de donner une tour : arrêter le plan adverse. }`,
    ),
    chapter(
      "Petrosian – Spassky : un feu d'artifice",
      "r2q1rk1/7p/p2p4/nppPn3/2P2P2/1P5b/PQ1NB2P/R2N1RK1 w - - 1 21",
      `{ Petrosian – Spassky, championnat du monde 1966. Le fou noir attaque la tour, et le pion f4 attaque le cavalier. Petrosian préfère la coordination au matériel. }
      1. Ne3 { Il laisse la tour en prise et amène son cavalier. }
      1... Bxf1 { Spassky prend. }
      2. Rxf1 { Les Noirs n'ont plus de fou de cases claires : ces cases sont blanches. [%csl Ge6,Gf5] }
      2... Ng6 { Le cavalier s'échappe et attaque f4. }
      3. Bg4 { Le fou vise e6. }
      3... Nxf4 { Un pion pris trop vite. Placer la dame en f6 gardait la partie équilibrée plus longtemps. }
      4. Rxf4 { La deuxième qualité ! }
      4... Rxf4 { Les Noirs ont deux tours contre des pièces mineures. }
      5. Be6+ { Le fou entre avec échec. }
      5... Rf7 { La tour s'interpose et se cloue. }
      6. Ne4 { Le cavalier accourt vers f6 ou d6. }
      6... Qh4 { La dame défend et menace. }
      7. Nxd6 { Il attaque la tour clouée. }
      7... Qg5+ { Les Noirs gagnent un temps. }
      8. Kh1 { Le roi se cache. }
      8... Ra7 { La dernière pièce vient défendre f7. }
      9. Bxf7+ { Les Blancs prennent. L'ordinateur préfère attendre encore, mais Petrosian a vu plus beau. }
      9... Rxf7 { Reprise. }
      10. Qh8+ { La dame, posée en b2 depuis longtemps, traverse l'échiquier et se sacrifie ! Spassky abandonne. [%cal Gb2h8] }
      10... Kxh8 { Forcé. }
      11. Nxf7+ { Fourchette : le roi et la dame. [%cal Gf7g5,Gf7h8] }
      11... Kg7 { Le roi s'écarte. }
      12. Nxg5 { Les Blancs restent avec deux cavaliers contre un, et des pions de plus. Deux qualités données, tout récupéré. }`,
    ),
    chapter(
      "Quand ça rate : l'attaque s'éteint",
      "r4r1k/ppb1qp2/2b1p1pP/7P/3pNP2/3B1R1K/PP3Q2/2R5 w - - 9 27",
      `{ Aronian – Caruana. Les Blancs attaquent, mais leur propre roi est à découvert en h3. Ils vont donner la qualité. Avant de les suivre, demande-toi : est-ce que l'attaque continue si l'adversaire se défend bien ? [%csl Rh3] }
      1. Ng5 { Trop optimiste. Mettre une tour en g1 gardait l'équilibre. }
      1... e5 { La réponse exacte : les Noirs ouvrent la diagonale de leurs pièces vers le roi blanc. }
      2. Rxc6 { La qualité, pour enlever un fou dangereux. }
      2... bxc6 { Les Noirs prennent sans crainte. }
      3. Nxf7+ { Un cavalier de plus dans la bataille. }
      3... Rxf7 { Compte : l'attaque blanche a déjà coûté beaucoup. }
      4. hxg6 { Les pions s'approchent du roi. }
      4... Rf6 { La tour bloque et défend. }
      5. g7+ { Un échec de plus. }
      5... Kg8 { Le roi se cache derrière le pion adverse. C'est un excellent abri. }
      6. Bc4+ { Encore un échec, mais il disperse les pièces blanches. La dame en h4 tenait mieux. }
      6... Kh7 { Le roi est bien caché. }
      7. Qh4 { Les Blancs visent la dame et la tour f6. }
      7... e4 { Les pions noirs avancent avec gain de temps. }
      8. Rg3 { La tour s'écarte. }
      8... Bxf4 { Les Noirs prennent et attaquent. }
      9. g8=Q+ { Un dernier feu. }
      9... Rxg8 { Éteint. }
      10. Bxg8+ { Les Blancs reprennent une tour. }
      10... Kh8 { Le roi va très bien. }
      11. Rg7 { La tour espère un miracle. }
      11... Qf8 { Les Blancs abandonnent : plus d'échecs, plus d'attaque, et moins de matériel. L'initiative ne vaut une tour que si elle ne s'arrête pas. }`,
    ),
    chapter(
      "Quand ça rate : la tour reine de la finale",
      "3r1k2/p4p1p/1pB3p1/2p5/8/3P4/PPPK2PP/8 b - - 0 27",
      `{ Une tour contre un fou, avec des pions sur les deux ailes et des colonnes ouvertes. Aucune attaque, aucune case forte pour les Blancs. Voici ce qui arrive quand la compensation a disparu. }
      1... Ke7 { Le roi va au centre. }
      2. Bb5 { Le fou n'a pas de cible. }
      2... f5 { Les Noirs gagnent de l'espace. }
      3. Ke3 { Le roi blanc essaie de tenir le centre. }
      3... Kf6 { Il est contré. }
      4. a4 { Les Blancs fixent leurs pions. }
      4... Ke5 { Le roi noir s'installe en maître. [%csl Ge5] }
      5. c3 { Il ne faut pas laisser les Noirs entrer en d4. }
      5... a5 { L'aile dame est fermée : le fou n'y fera rien. }
      6. Bc6 { Il tourne en rond. }
      6... g5 { Les pions noirs avancent à l'autre aile. }
      7. Kd2 { Le roi blanc recule. }
      7... Rd6 { La tour chasse le fou. }
      8. Ba8 { Dans le coin. }
      8... g4 { L'entrée se prépare. }
      9. Kc2 { Les Blancs attendent. }
      9... Rh6 { La tour change d'aile en un coup : voilà ce qu'un fou ne sait pas faire. [%cal Gh6h2] }
      10. b4 { Un essai désespéré. }
      10... Rxh2 { Un pion, et la deuxième rangée. }
      11. bxa5 { Échange. }
      11... bxa5 { Reprise. }
      12. Kd1 { Le roi se rapproche, trop lentement. }
      12... h5 { Le pion passé partira à dame. Dans une finale ouverte, la tour est la plus forte : ne donne pas la qualité si tu dois finir ici. }`,
    ),
    chapter(
      "À retenir",
      "2rq1rk1/1p1bppbp/p2p1np1/4nPP1/3NP3/2N1B2P/PPP1B3/R2Q1RK1 b - - 0 13",
      `{ Avant de donner la qualité, vérifie ce que tu reçois : un roi adverse sans défenseur, une case dominante pour une pièce mineure, ou un plan adverse arrêté. Si tu ne peux nommer aucune de ces raisons, garde ta tour.

Dernier test : Lasker – Mac Kay, 1908, avec les Noirs. Ton cavalier f6 est attaqué par un pion. Que joues-tu ? }
      1... Rxc3 { Au lieu de fuir, on enlève le défenseur de e4. [%cal Gf6e4] }
      2. bxc3 { Les pions blancs sont abîmés. }
      2... Nxe4 { Le cavalier se sauve en prenant un pion central. }
      3. Bd3 { Les Blancs le chassent. }
      3... Nxc3 { Un deuxième pion, avec attaque de la dame. Deux pions et une structure parfaite pour la qualité : c'est une très bonne affaire. }`,
    ),
  ],
};
