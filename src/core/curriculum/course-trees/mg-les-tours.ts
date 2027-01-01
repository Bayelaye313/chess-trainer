import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours « Les tours » : une colonne, une case d'entrée, puis les pions ou le roi.
 * Sources des positions : étude Lichess « Rooks » de NoseKnowsAll et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const LES_TOURS: CourseTree = {
  chapters: [
    chapter(
      "La septième rangée : le festin",
      "7r/ppp1ppkp/6p1/8/8/6P1/PPP1PPKP/3R4 w - - 0 1",
      `{ Le matériel est égal, la structure aussi. Mais c'est aux Blancs de jouer, et leur tour a une colonne ouverte. Où veut-elle aller ? [%cal Gd1d7] }
      1. Rd7 { La septième rangée : les pions noirs y sont encore, sans défenseur. [%csl Ga7,Gb7,Gc7,Ge7] }
      1... Kf6 { Le roi garde le pion e7, mais il ne peut pas tout garder. }
      2. Rxc7 { Un pion. }
      2... Rd8 { Les Noirs veulent faire pareil chez toi. Défendre b7 était plus sage. }
      3. Rxb7 { Deux pions. }
      3... Rd2 { La tour noire entre à son tour, avec deux coups de retard. }
      4. Rc7 { La tour protège son pion c2 de loin, par derrière. [%cal Gc7c2] }
      4... Rxe2 { Les Noirs en récupèrent un. }
      5. Kf3 { Le roi attaque la tour. }
      5... Rd2 { Elle s'écarte. }
      6. Ke3 { Encore un gain de temps : le roi centralise en chassant. }
      6... Rd1 { La tour cherche des pions par derrière. }
      7. Rxa7 { Un troisième pion. }
      7... Rb1 { Les Noirs attaquent b2. }
      8. b3 { Le pion se met à l'abri. }
      8... Rc1 { Nouvelle attaque, sur c2. }
      9. Rc7 { Nouvelle défense par derrière. }
      9... Re1+ { Un échec pour gêner. }
      10. Kd3 { Le roi reste près de ses pions. }
      10... Rd1+ { Encore un. }
      11. Kc3 { Les échecs sont finis. Trois pions passés liés à l'aile dame contre aucun : ils iront à dame. Tout a commencé par l'entrée en septième. [%csl Ga2,Gb3,Gc2] }`,
    ),
    chapter(
      "Va où sont les pions, pas où dit la règle",
      "7r/8/ppp1ppkp/6p1/8/6P1/PPP1PPKP/3R4 w - - 0 1",
      `{ Presque la même position, mais les pions noirs ont avancé d'un pas. La septième rangée est vide. Alors, où va la tour ? }
      1. Rd6 { La sixième ! Une tour ne cherche pas un numéro de rangée, elle cherche des cibles. [%csl Ga6,Gb6,Gc6,Ge6] }
      1... Rc8 { La tour noire garde c6 et espère entrer par la colonne d. }
      2. Rxe6 { Un pion gagné. }
      2... Kf7 { Le roi chasse la tour. }
      3. Re3 { Elle revient à temps : la troisième rangée lui permet de défendre. }
      3... Rd8 { Les Noirs prennent la colonne ouverte. }
      4. Rd3 { Fermé. Avec un pion de plus, proposer l'échange des tours est une bonne affaire. }
      4... Rxd3 { Les Noirs acceptent. }
      5. cxd3 { Il reste une finale de pions avec un pion de plus. }
      5... a5 { Les Noirs gagnent de l'espace. }
      6. Kf3 { Le roi se met en marche. }
      6... f5 { Les Noirs barrent la route. }
      7. e4 { Les Blancs créent un pion passé au centre. Le reste est la technique des finales de pions. }`,
    ),
    chapter(
      "Relier les tours pour garder une colonne",
      "1nrq1rk1/4bppp/p2p4/1p1Pp3/1N2P3/1P2BP2/P2Q2PP/2R2RK1 w - - 4 20",
      `{ Une seule colonne ouverte, la colonne c. Les tours blanches se protègent l'une l'autre. Chez les Noirs, la dame est entre les deux tours. Profites-en. [%csl Gc1,Gf1,Rd8] }
      1. Rxc8 { On échange d'abord. }
      1... Qxc8 { La dame reprend : la voilà gardienne de la colonne. C'est la pire pièce pour ce travail. }
      2. Rc1 { La deuxième tour la chasse aussitôt. }
      2... Qb7 { La dame doit partir et la colonne est blanche. }
      3. Qc2 { On double : la dame derrière la tour. L'entrée en c7 est prête. [%cal Gc1c7] }
      3... Bd8 { Les Noirs gardent c7 avec leur fou. }
      4. Nc6 { Le cavalier prend un poste avancé, toujours sur la colonne. }
      4... h6 { Les Noirs attendent. }
      5. Nxd8 { Le gardien de c7 disparaît. }
      5... Rxd8 { Les Noirs reprennent. }
      6. Qc7 { L'entrée, enfin. La dame attaque la tour et sa voisine. }
      6... Qxc7 { L'échange ne fait que faire entrer la tour. }
      7. Rxc7 { La tour est en septième, le cavalier noir n'a presque aucune case. Méthode : échanger, chasser, doubler, entrer. [%csl Gc7,Rb8] }`,
    ),
    chapter(
      "Prendre la case carrefour",
      "r1r2qk1/1p2bppp/p3pn2/3p4/3P1B2/1P1QPN1P/P4PP1/R1R3K1 b - - 0 2",
      `{ Trait aux Noirs. Si tu échanges les tours, les Blancs reprennent la colonne c. Il y a mieux : interdire la case dont leur tour a besoin. [%csl Rc1] }
      1... Ba3 { Le fou, soutenu par la dame, prend la case c1. Les Blancs ne pourront plus mettre deux tours sur la colonne. [%cal Ga3c1] }
      2. Rxc8 { Les Blancs échangent. }
      2... Rxc8 { La colonne est maintenant noire. }
      3. Qe2 { La dame garde la deuxième rangée. }
      3... Rc6 { La tour monte pour laisser la dame passer derrière. }
      4. Rd1 { Les Blancs n'ont pas de colonne utile. }
      4... Qc8 { Doublé sur la colonne. [%cal Gc8c1] }
      5. Rd2 { Une erreur dans une position gênante : ramener le cavalier en e1 tenait mieux. }
      5... Ne4 { Le cavalier attaque la tour. }
      6. Rd1 { Elle recule. }
      6... Rc2 { L'entrée en deuxième rangée. }
      7. Qf1 { La dame est repoussée au bord. }
      7... Rxf2 { Premier pion. }
      8. Qd3 { Les Blancs cherchent à échanger des pièces. }
      8... Rxa2 { Deuxième pion. }
      9. Ng5 { Une dernière tentative. }
      9... Nxg5 { Les Noirs simplifient. }
      10. Bxg5 { Les Blancs reprennent. }
      10... Qc2 { La dame entre par la même colonne et propose l'échange. Avec deux pions de plus et la deuxième rangée, les Noirs gagnent. }`,
    ),
    chapter(
      "Nimzowitsch – Capablanca : deux tours en deuxième",
      "2rr1bk1/p4ppp/1p2p3/8/1P1B4/Pq2P1P1/4QP1P/R3R1K1 b - - 6 25",
      `{ Nimzowitsch – Capablanca, New York 1927, trait aux Noirs. Capablanca a les deux colonnes ouvertes. Deux tours sur la deuxième rangée, c'est souvent la fin de la partie. }
      1... Rc2 { La première tour entre avec gain de temps. }
      2. Qa6 { La dame blanche cherche du jeu loin de son roi. }
      2... e5 { Un pion pour détourner le fou de la colonne d. }
      3. Bxe5 { Les Blancs prennent. }
      3... Rdd2 { La deuxième tour entre. Le pion f2 est attaqué deux fois. [%csl Rf2][%cal Gd2f2] }
      4. Qb7 { Les Blancs contre-attaquent f7. Ramener la dame en f1 résistait mieux. } ( 4. Rf1 { Défendre f2 semble naturel. } 4... Qxe3 { La dame se donne ! } 5. fxe3 { Les Blancs la prennent, et ouvrent la deuxième rangée. } 5... Rg2+ { Les tours prennent le relais. } 6. Kh1 { Seule case. } 6... Rxh2+ { Le pion tombe, l'autre tour garde la rangée. } 7. Kg1 { Retour forcé. } 7... Rcg2# { Mat avec deux tours. Retiens ce dessin, il revient souvent. } )
      4... Rxf2 { Le pion clé tombe. }
      5. g4 { Les Blancs donnent de l'air à leur roi. }
      5... Qe6 { La dame revient et attaque le fou et le pion g4. }
      6. Bg3 { Le fou se replie devant son roi. }
      6... Rxh2 { Une tour offerte ! } 
      7. Qf3 { Les Blancs refusent. } ( 7. Bxh2 { Prendre est pire. } 7... Qxg4+ { La dame arrive avec échec. } 8. Kh1 { Le roi se cache. } 8... Qh3 { Mat en h2 au prochain coup. La case g2, elle, est gardée par la dame blanche. } 9. Qxf7+ { Les Blancs donnent leur dame pour gagner un coup. } 9... Kxf7 { Le roi blanc ne s'échappera pas. } )
      7... Rhg2+ { Les Noirs forcent les échanges. }
      8. Qxg2 { La dame doit prendre. }
      8... Rxg2+ { Une tour et une dame disparaissent. }
      9. Kxg2 { Les Blancs ont deux tours et un fou contre la dame et un fou, mais leur roi est nu. }
      9... Qxg4 { Encore un pion, et les pièces blanches ne se protègent pas. }
      10. Rad1 { Les tours se regroupent. }
      10... h5 { Le pion h avance comme une arme : il veut attaquer le fou g3. }
      11. Rd4 { La tour chasse la dame. }
      11... Qg5 { Elle garde l'œil sur e3 et g3. }
      12. Kh2 { Le roi s'écarte de la colonne g. }
      12... a5 { Un second front à l'autre aile. }
      13. Re2 { Les Blancs se défendent. }
      13... axb4 { Ouverture. }
      14. axb4 { Reprise. }
      14... Be7 { Le fou, oublié en f8, entre en jeu. }
      15. Re4 { La tour l'attaque. }
      15... Bf6 { Il va sur la grande diagonale. }
      16. Rf2 { Les Blancs cherchent du contre-jeu. }
      16... Qd5 { La dame domine depuis le centre. }
      17. Re8+ { Un dernier échec. }
      17... Kh7 { Les Blancs abandonnent : leur roi est sans abri et leurs pièces ne tiennent plus ensemble. Tout vient des deux tours en deuxième rangée. }`,
    ),
    chapter(
      "Radjabov – Anand : attaquer sur la dernière rangée",
      "1q1r2k1/2r1bpp1/p3pn1p/8/p1PP4/3B1Q1R/5PPP/BR4K1 b - - 1 26",
      `{ Radjabov – Anand, 2002, trait aux Noirs. La dame noire est attaquée. Mais regarde la première rangée des Blancs : qui la défend ? [%csl Rb1,Rg1] }
      1... Rxc4 { Anand laisse sa dame en prise ! Si le fou prend la tour, la dame prend la tour b1 avec échec. }
      2. Rxb8 { Les Blancs acceptent la dame. Reculer la leur en d1 limitait les dégâts. }
      2... Rc1+ { Voilà l'idée : échec sur la dernière rangée. }
      3. Bf1 { Seule interposition utile. Le fou est cloué. }
      3... Rxb8 { Les Noirs ont deux tours pour la dame, et elles sont très actives. }
      4. Bc3 { Le fou sort du coin et regarde le pion a. }
      4... Rbb1 { Les deux tours sur la dernière rangée : le fou f1 est sous pression. [%cal Gb1f1,Gc1f1] }
      5. Qd3 { La dame défend, mais elle est attachée à f1. }
      5... a3 { Pendant ce temps, le pion passé avance. Les Blancs ne peuvent pas tout surveiller. }
      6. Qxa6 { Ils prennent un pion. }
      6... a2 { À une case de la promotion. }
      7. g4 { Le roi cherche une sortie. }
      7... Rxf1+ { Les Noirs encaissent. }
      8. Qxf1 { La dame reprend et reste clouée. }
      8... Ne4 { Le cavalier vient aider, en visant le fou et f2. }
      9. Ba1 { Le fou bloque la promotion. }
      9... Nd2 { Les Blancs abandonnent. La dame est attaquée et ne peut pas quitter la première rangée. }
      10. Kg2 { Si la partie continuait, le roi sortirait du clouage. }
      10... Rxf1 { La dame tombe. }
      11. Rc3 { La tour accourt. }
      11... Rxa1 { Le fou aussi, et le pion va à dame. Deux tours sur la dernière rangée, plus un pion passé : trop de menaces à la fois. }`,
    ),
    chapter(
      "Une colonne ouverte sans porte ne sert à rien",
      "r2r4/1pq1bp1k/2p1bnpp/4p3/4P3/4BNNP/1PPRQPP1/3R2K1 b - - 0 4",
      `{ Trait aux Noirs. Les Blancs ont doublé sur la colonne d. Faut-il échanger les tours ? Regarde d'abord les cases d'entrée d6, d7 et d8 : les Noirs les gardent toutes. [%csl Gd6,Gd7,Gd8] }
      1... Rdb8 { Surprenant, mais logique : la colonne d ne mène nulle part. Les Noirs la laissent et gardent leurs tours pour l'aile dame. [%csl Ga8,Gb8] }
      2. Nh2 { Les Blancs cherchent du jeu ailleurs. }
      2... b5 { L'avance commence, soutenue par la tour. }
      3. Ng4 { Le cavalier propose un échange. }
      3... Nxg4 { Accepté. }
      4. hxg4 { Le pion g4 devient une cible. }
      4... Bb4 { Un petit coup pour provoquer un affaiblissement. }
      5. c3 { Les Blancs chassent le fou. }
      5... Be7 { Il revient, mission accomplie. }
      6. Kh2 { Les Blancs protègent leur aile roi. }
      6... Qc8 { La dame vise g4. Les Noirs sont un peu mieux, alors que la colonne ouverte est toujours blanche. Avant de te battre pour une colonne, demande-toi par où tu entres. }`,
    ),
    chapter(
      "Petursson – Lyrberg : deux tours et un cavalier",
      "1rrn1bk1/1pqn1p1p/p2pp1p1/8/2P1PP2/1NN1B3/PP1RQ1PP/3R3K w - - 7 22",
      `{ Petursson – Lyrberg, 1996. Les Blancs ont doublé sur la colonne d, mais le pion d6 bouche l'entrée. Trouve comment l'ouvrir. [%csl Rd6] }
      1. c5 { Un pion pour ouvrir la colonne. Le pion d6 est cloué à la défense de sa case. }
      1... Nxc5 { Les Noirs prennent. }
      2. Nxc5 { Les Blancs échangent. }
      2... dxc5 { La colonne d est ouverte de bout en bout. }
      3. Rd7 { Entrée immédiate, avec attaque de la dame. [%cal Gd1d7] }
      3... Qb6 { La dame se retire. }
      4. f5 { Les Blancs ouvrent aussi l'aile roi : la tour vise f7. }
      4... exf5 { Les Noirs prennent. }
      5. exf5 { La colonne e s'ouvre pour la dame. }
      5... Qf6 { La dame vient aider son roi. }
      6. Bf4 { Le fou attaque la tour en b8. }
      6... Ra8 { Elle se réfugie dans le coin, où elle ne jouera plus. }
      7. Nd5 { Le cavalier attaque la dame. L'aller en e4 était encore plus fort, mais l'idée est la même. }
      7... Qxf5 { Les Noirs gagnent un pion. }
      8. Bh6 { Le fou attaque le défenseur du roi. }
      8... Qe6 { Les Noirs proposent l'échange des dames. }
      9. Qxe6 { Accepté : les tours suffisent. }
      9... Nxe6 { Le cavalier reprend. }
      10. Nf6+ { Le cavalier contrôle h7 et g8 : c'est l'ami idéal d'une tour en septième. [%csl Gf6] }
      10... Kh8 { Le roi est dans le coin. }
      11. Rxf7 { Mat en h7 au prochain coup. [%cal Gf7h7] }
      11... Bg7 { Le fou coupe la rangée. }
      12. Bxg7+ { On l'élimine. }
      12... Nxg7 { Le cavalier prend sa place, mais il ne peut plus bouger. }
      13. Rdd7 { La deuxième tour arrive : elles menacent de prendre en g7. }
      13... Rf8 { Les Noirs cherchent un échange. }
      14. Rxb7 { Les Blancs gardent leurs deux tours en septième. }
      14... Rxf7 { Une paire disparaît. }
      15. Rxf7 { Les Noirs abandonnent. Si le cavalier bouge, c'est mat en h7. Si la tour quitte la dernière rangée, c'est mat en f8. Il ne leur reste que des coups de pion. [%cal Gf7h7,Gf7f8] }`,
    ),
    chapter(
      "Lerner – Mikhalchishin : deux tours font mat",
      "3r3k/2Rb4/2p5/P1R4P/4P1p1/8/rP3PK1/8 w - - 0 1",
      `{ Lerner – Mikhalchishin, 1979. Une tour est déjà en septième. Et si tu amenais la deuxième ? }
      1. Re5 { La tour prépare le passage par la colonne e. [%cal Ge5e7] }
      1... Be8 { Le fou s'écarte et bloque la colonne, mais pas la case e7. }
      2. Ree7 { Les deux tours sont en septième. Le roi noir n'a plus que sa dernière rangée. [%csl Gc7,Ge7] }
      2... Rxa5 { Les Noirs prennent un pion et perdent tout. Prendre h5 avec le fou tenait plus longtemps. }
      3. Rh7+ { Le filet se referme. }
      3... Kg8 { Seule case. }
      4. Rcg7+ { L'autre tour chasse le roi de g8. }
      4... Kf8 { Il part vers le centre. }
      5. h6 { Le coup calme qui gagne. Le pion protège la tour en g7 et prépare le mat. Se presser avec un échec en h8 perdrait une tour. }
      5... Bf7 { Les Noirs donnent leur fou pour gagner un temps. }
      6. Rxf7+ { Pris avec échec. }
      6... Ke8 { Le roi n'a plus que cette case. }
      7. Rfg7 { Mat en g8 au prochain coup : les tours coupent tout. [%cal Gg7g8] }
      7... Rf5 { Les Noirs veulent couvrir f8. }
      8. exf5 { Refusé. }
      8... c5 { Il ne reste aucun coup utile. }
      9. Rg8# { Mat. Une tour coupe la septième rangée, l'autre frappe sur la huitième. }`,
    ),
    chapter(
      "En finale, une tour active vaut un pion",
      "5rk1/R4pp1/p3p2p/1p6/8/P3P2P/1P3PP1/6K1 b - - 1 2",
      `{ Trait aux Noirs. Le pion a6 est attaqué, et ta tour ne peut pas le défendre commodément. Ne le défends pas : contre-attaque. [%csl Ra6] }
      1... Rc8 { La tour prend la colonne ouverte et menace d'entrer. [%cal Gc8c2] }
      2. Rxa6 { Les Blancs prennent le pion. }
      2... Rc1+ { L'échec d'abord : il pousse le roi loin du centre. }
      3. Kh2 { Le roi est mal placé. }
      3... Rc2 { Maintenant seulement, la deuxième rangée. Deux pions sont attaqués. [%csl Rb2,Rf2] }
      4. Kg3 { Le roi protège f2. }
      4... Rxb2 { Le pion est récupéré. }
      5. Rb6 { Les Blancs attaquent b5. }
      5... Rb3 { La tour protège par derrière et attaque a3. }
      6. Rb7 { Les Blancs gardent leur tour active. }
      6... g5 { Le roi noir obtient de l'air. Le matériel est égal et la nulle est proche. Une tour passive aurait perdu le pion pour rien. }`,
    ),
    chapter(
      "À retenir",
      "8/Q4pkp/6p1/8/5qP1/7P/P1r1rP2/R4RK1 b - - 0 2",
      `{ Pour jouer une tour, suis ces étapes. Trouve une colonne ouverte. Vérifie qu'il y a une case d'entrée. Relie et double tes tours. Entre. Puis prends les pions, ou attaque le roi.

Dernier test, avec les Noirs. Tes deux tours sont en deuxième rangée. Souviens-toi de la variante de Capablanca : comment finir ? }
      1... Qg3+ { La dame se sacrifie pour ouvrir la deuxième rangée. [%cal Gc2h2] }
      2. fxg3 { Si le roi va en h1, la dame prend h3 et l'attaque gagne aussi. }
      2... Rg2+ { Première tour. }
      3. Kh1 { Seule case. }
      3... Rh2+ { Le roi est renvoyé. }
      4. Kg1 { Retour forcé. }
      4... Rcg2# { Mat. Deux tours en deuxième rangée valent parfois plus qu'une dame. }`,
    ),
  ],
};
