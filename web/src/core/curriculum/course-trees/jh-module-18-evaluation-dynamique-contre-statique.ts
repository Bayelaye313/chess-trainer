import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur l'évaluation dynamique et statique : ce qui reste (matériel, structure) contre ce qui passe (activité, initiative).
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const DYNAMIQUE_STATIQUE: CourseTree = {
  chapters: [
    chapter(
      "D'abord la structure, ensuite l'activité",
      "2r2rk1/pp2qppp/1bn1pn2/1N2N1B1/3P4/P6P/1P2QPP1/2R2RK1 w - - 5 18",
      `{ Deep Blue – Kasparov, Philadelphie 1996, 1re partie. Un avantage statique reste : un pion abîmé, une pièce de plus. Un avantage dynamique passe : des pièces actives, un roi mal gardé. Ici, tu vas voir les deux. Trait aux Blancs. [%csl Gb5,Ge5] }
      18. Bxf6 { Un choix statique : les pions du roi noir seront doublés pour toujours. [%csl Rf6] }
      18... gxf6 { Repris. La structure est abîmée. [%csl Rf6,Rf7] }
      19. Nc4 { Le cavalier attaque b6. [%cal Gc4b6] }
      19... Rfd8 { Les Noirs visent d4, isolé. }
      20. Nxb6 { Encore de la structure : }
      20... axb6 { les pions b aussi sont doublés. [%csl Rb6,Rb7] }
      21. Rfd1 { d4 est protégé. Mais il est faible, lui aussi. [%csl Rd4] }
      21... f5 { Les Noirs libèrent leur dame. }
      22. Qe3 { Défense. }
      22... Qf6 { Attaque de d4. Statiquement, ce pion est condamné. }
      23. d5 { Alors il se sacrifie ! Le choix devient dynamique : des lignes ouvertes contre un pion. [%csl Gd5] }
      23... Rxd5 { Les Noirs prennent. }
      24. Rxd5 { Échange. }
      24... exd5 { Et maintenant il y a des pions faibles partout, et un roi mal gardé. [%csl Rb6,Rd5,Rf5,Rg8] }
      25. b3 { Un petit coup qui protège tout avant de reprendre. }
      25... Kh8 { Les Noirs libèrent la colonne g. }
      26. Qxb6 { Le pion est rendu. }
      26... Rg8 { Ils cherchent l'activité à leur tour. [%cal Gg8g2] }
      27. Qc5 { Attaque de d5. }
      27... d4 { Il avance, mais la tour en d8 était plus solide. }
      28. Nd6 { Le cavalier vise b7 et f7. [%cal Gd6b7,Gd6f7] }
      28... f4 { Les Noirs attaquent. }
      29. Nxb7 { Un pion de plus. C'est statique, et cela restera. }
      29... Ne5 { Le cavalier rejoint l'attaque. }
      30. Qd5 { La dame centralisée défend g2 et vise f7. [%csl Gd5] }
      30... f3 { La course. }
      31. g3 { La colonne g se ferme. }
      31... Nd3 { Attaque de la tour et de f2. }
      32. Rc7 { La tour devient active en se sauvant. [%csl Gc7] [%cal Gc7f7] }
      32... Re8 { Une erreur : la tour en g5 gênait la dame. }
      33. Nd6 { Le cavalier attaque la tour et f7. [%cal Gd6e8,Gd6f7] }
      33... Re1+ { Un échec. }
      34. Kh2 { Le roi est à l'abri. }
      34... Nxf2 { Menace sérieuse. Mais les Blancs arrivent les premiers. }
      35. Nxf7+ { Le cavalier entre avec échec. }
      35... Kg7 { Le roi monte. La dame devait prendre. }
      36. Ng5+ { Échec à la découverte. [%cal Gc7g7] }
      36... Kh6 { Le roi n'a plus d'abri. }
      37. Rxh7+ { Les Noirs abandonnent. }
      37... Kg6 { S'il continue, }
      38. Qg8+ { la dame arrive. }
      38... Kf5 { Il s'enfuit, }
      39. Nxf3 { et tout tombe. La structure choisie au début a laissé un roi sans pions. L'activité a fini le travail. }`,
    ),
    chapter(
      "Un pion de plus contre une attaque",
      "r1bq1rk1/2p1bppp/p4n2/1p2R3/8/1BP5/PP1P1PPP/RNBQ2K1 w - - 1 12",
      `{ Capablanca – Marshall, New York 1918. Marshall a donné un pion pour attaquer. C'est du dynamique pur. Capablanca découvre cette idée sur l'échiquier. Que faire ? Ne pas paniquer, et compter. Trait aux Blancs. [%csl Gb3,Ge5] }
      12. Re1 { La tour se met à l'abri. }
      12... Bd6 { Les pièces noires se tournent vers le roi. [%cal Gd6h2] }
      13. h3 { Un frein à la dame et au cavalier. }
      13... Ng4 { Le cavalier se donne ! [%csl Gg4] }
      14. Qf3 { Capablanca refuse, et attaque f7 et a8. [%cal Gf3f7,Gf3a8] }
      14... Qh4 { Attaque de f2. [%cal Gh4f2] }
      15. d4 { Les Blancs se développent. C'est ce qui leur manque le plus. }
      15... Nxf2 { Marshall continue. }
      16. Re2 { La tour attaque le cavalier. La prendre avec la dame perdait vite. }
      16... Bg4 { Encore une pièce offerte. }
      17. hxg4 { Accepté. }
      17... Bh2+ { Un échec. }
      18. Kf1 { Le roi marche. }
      18... Bg3 { Attaque renouvelée. }
      19. Rxf2 { Capablanca rend du matériel pour casser l'attaque. [%csl Gf2] }
      19... Qh1+ { Échec. }
      20. Ke2 { Le roi quitte la zone dangereuse. }
      20... Bxf2 { Les Noirs prennent la tour. }
      21. Bd2 { Développer, encore. La dame blanche garde tout. [%csl Gd2] }
      21... Bh4 { Les Noirs ouvrent la colonne e. }
      22. Qh3 { Les Blancs proposent l'échange des dames. Une attaque sans dames, c'est fini. [%cal Gh3h1] }
      22... Rae8+ { Refus. }
      23. Kd3 { Le roi continue vers l'aile dame. }
      23... Qf1+ { Échec. }
      24. Kc2 { Il est arrivé chez lui. [%csl Gc2] }
      24... Bf2 { Les Noirs barrent la dame et visent d4. }
      25. Qf3 { La dame vise f7. [%cal Gf3f7] }
      25... Qg1 { Attaque du cavalier b1. }
      26. Bd5 { Le fou est superbe. [%csl Gd5] }
      26... c5 { Les Noirs ouvrent. }
      27. dxc5 { Accepté. }
      27... Bxc5 { Repris. L'attaque est passée. Que reste-t-il ? Deux pièces contre une tour. [%csl Gb1,Gd2,Gd5] }
      28. b4 { Les Blancs gagnent un temps. }
      28... Bd6 { Il recule. }
      29. a4 { Et voilà la pièce endormie qui se réveille : la tour a1. [%cal Ga1a4] }
      29... a5 { Les Noirs cherchent des lignes. }
      30. axb5 { Un pion passé apparaît. [%csl Gb5] }
      30... axb4 { Pris. }
      31. Ra6 { La tour entre par la colonne ouverte. [%cal Ga6d6] }
      31... bxc3 { Pris. }
      32. Nxc3 { Le cavalier b1 joue enfin. }
      32... Bb4 { Attaque. }
      33. b6 { Le pion avance. [%cal Gb6b8] }
      33... Bxc3 { Échange. }
      34. Bxc3 { Repris. Deux fous parfaits. [%csl Gc3,Gd5] }
      34... h6 { De l'air. }
      35. b7 { À un pas de la dame. [%csl Gb7] }
      35... Re3 { Une dernière attaque. }
      36. Bxf7+ { Et c'est la fin. Les Noirs abandonnent. [%cal Gb7b8] }
      36... Rxf7 { Si la tour prend, }
      37. b8=Q+ { elle ne garde plus b8, et le pion devient une dame. Une attaque passe. Le matériel et un pion passé restent. }`,
    ),
    chapter(
      "Un pion pour ouvrir le jeu",
      "2r2rk1/pbq1bppp/1p2p3/n7/2PP4/P2B1N2/1B2QPPP/3R1RK1 w - - 1 17",
      `{ Kasparov – Portisch, Nikšić 1983. Les pièces blanches regardent le roi, mais le centre est fermé par leurs propres pions. Statiquement, les pions c4 et d4 sont pendants. Trait aux Blancs. [%csl Gb2,Gd3] }
      17. d5 { Kasparov donne un pion pour ouvrir les deux diagonales. [%cal Gb2g7,Gd3h7] }
      17... exd5 { Accepté. }
      18. cxd5 { La diagonale du fou b2 est libre. }
      18... Bxd5 { Les Noirs prennent. Statiquement, tout va bien pour eux. }
      19. Bxh7+ { Mais voici le dynamique. [%csl Gh7] }
      19... Kxh7 { Accepté. }
      20. Rxd5 { La pièce est reprise. Regarde le roi. [%csl Rh7] }
      20... Kg8 { Il rentre. }
      21. Bxg7 { L'autre fou aussi ! Deux fous donnés pour ouvrir le roi. [%csl Gg7] }
      21... Kxg7 { Accepté. }
      22. Ne5 { Pas d'échec, pas de hâte : une pièce de plus dans l'attaque. [%csl Ge5] }
      22... Rfd8 { Une défense naturelle. }
      23. Qg4+ { Échec. }
      23... Kf8 { Le roi s'écarte. }
      24. Qf5 { Menace en f7. [%cal Gf5f7] }
      24... f6 { Les Noirs chassent le cavalier. }
      25. Nd7+ { Il se donne pour attirer la tour. [%csl Gd7] }
      25... Rxd7 { Forcé ou presque. }
      26. Rxd7 { La tour attaque la dame. }
      26... Qc5 { La dame noire propose l'échange. }
      27. Qh7 { Refus. La dame vise e7. [%cal Gh7e7] }
      27... Rc7 { Défense. }
      28. Qh8+ { Échec. }
      28... Kf7 { Le roi monte. }
      29. Rd3 { Un coup calme : la tour change de route. [%cal Gd3g3] }
      29... Nc4 { Le cavalier revient enfin. }
      30. Rfd1 { La dernière pièce arrive. Les Blancs ont tout le monde dans l'attaque. [%csl Gd1,Gd3,Gh8] }
      30... Ne5 { L'erreur. Le fou en d6 tenait mieux. }
      31. Qh7+ { Échec. }
      31... Ke6 { Le roi est chassé. }
      32. Qg8+ { Encore. }
      32... Kf5 { Il marche tout droit vers les Blancs. }
      33. g4+ { Un pion. }
      33... Kf4 { Encore plus loin. }
      34. Rd4+ { Une tour. }
      34... Kf3 { Jusqu'au bout. }
      35. Qb3+ { Les Noirs abandonnent. }
      35... Qc3 { Si la dame bouche, }
      36. Qd5+ { une autre ligne s'ouvre. }
      36... Ke2 { Le roi continue, }
      37. Qe4+ { et le mat suit au coup d'après. Compte le matériel si tu veux. C'est le roi qui comptait. }`,
    ),
    chapter(
      "L'adversaire n'a pas fini son développement",
      "r2qkb1r/n1pp1pp1/4p1bp/1p6/1P1P3P/P3P1P1/1B1N1P2/R2QKB1R w KQkq - 0 14",
      `{ Kasparov – Andersson, Tilburg 1981. Le roi noir est encore au centre et ses pièces dorment. C'est un avantage qui disparaîtra dans quelques coups. Donc il faut agir maintenant. Trait aux Blancs. [%csl Re8] }
      14. d5 { Un pion contre du temps. [%csl Gd5] [%cal Gb2g7] }
      14... exd5 { Accepté. }
      15. Bg2 { Attaque de d5, et le roi va roquer. [%cal Gg2d5] }
      15... c6 { Les Noirs gardent leur pion. }
      16. O-O { Les Blancs sont prêts. Compare les deux rois. [%csl Gg1,Re8] }
      16... f6 { Une case pour le fou, mais un trou en e6. [%csl Re6] }
      17. Re1 { Menace d'ouvrir la colonne e. [%cal Ge1e8] }
      17... Be7 { Le fou bouche. }
      18. Qg4 { Attaque du fou g6 et de d7. [%cal Gg4g6,Gg4d7] }
      18... Kf7 { Le roi défend lui-même. }
      19. h5 { Le fou est chassé. }
      19... Bh7 { Il est enfermé avec la tour. [%csl Rh7,Rh8] }
      20. e4 { L'ouverture. [%csl Ge4] }
      20... dxe4 { Accepté. }
      21. Bxe4 { Échange des défenseurs. }
      21... Bxe4 { Repris. }
      22. Nxe4 { Le cavalier arrive. L'ordinateur préfère reprendre de la tour. }
      22... Nc8 { Le cavalier endormi essaie de revenir. }
      23. Rad1 { Plus aucune pièce blanche ne dort. [%cal Gd1d7] }
      23... Ra7 { Défense de d7. }
      24. Nxf6 { Un sacrifice pour ouvrir. L'échec de la dame en g6 d'abord était encore plus précis. [%csl Gf6] }
      24... gxf6 { Accepté. }
      25. Qg6+ { La dame entre. [%csl Gg6] }
      25... Kf8 { Le roi recule. }
      26. Bc1 { Le fou change de diagonale : h6. [%cal Gc1h6] }
      26... d5 { Trop lent. Il fallait la dame en e8. }
      27. Rd4 { La tour va en g4. [%cal Gd4g4] }
      27... Nd6 { Les Noirs arrivent à la défense. }
      28. Rg4 { Menace en g7. [%cal Gg6g7] }
      28... Nf7 { Le cavalier couvre h6 et h8. }
      29. Bxh6+ { Même ainsi. [%csl Gh6] }
      29... Ke8 { Le roi s'enfuit. }
      30. Bg7 { Le fou enferme la tour h8. Les Noirs abandonnent. [%cal Gg7h8,Gg7f6] }
      30... Kd7 { S'il continue, }
      31. Qxf7 { le cavalier tombe. }
      31... Re8 { La tour se sauve, }
      32. Bxf6 { et tout s'écroule. Il fallait frapper avant que les Noirs soient prêts : quelques coups plus tard, ce n'était plus possible. }`,
    ),
    chapter(
      "Une tour contre une case",
      "r2qk2r/1b1n1ppp/p2p1b2/3Np3/R3P3/2P5/1PN2PPP/3QKB1R w Kkq - 1 16",
      `{ Kasparov – Chirov, Horgen 1994. Une sicilienne. Le cavalier d5 est très fort. Le seul défenseur qui le conteste est le fou b7. Trait aux Blancs. [%csl Gd5,Rb7] }
      16. Rb4 { Attaque du fou. }
      16... Nc5 { Il est protégé. }
      17. Rxb7 { Kasparov donne la tour pour le fou. [%csl Gb7] }
      17... Nxb7 { Statiquement, il perd du matériel. Mais plus personne ne conteste d5. Et regarde le cavalier b7. [%csl Gd5,Rb7] }
      18. b4 { Le cavalier noir n'a plus c5 ni a5. [%csl Rc5,Ra5] }
      18... Bg5 { Le fou cherche une diagonale. }
      19. Na3 { Le cavalier va en c4. }
      19... O-O { Les Noirs roquent. }
      20. Nc4 { Il vise d6, e5 et b6. [%cal Gc4d6,Gc4b6] }
      20... a5 { Les Noirs ouvrent une colonne pour leur tour. }
      21. Bd3 { Les Blancs se développent tranquillement. }
      21... axb4 { Échange. }
      22. cxb4 { Repris. Le pion b passé aidera. [%csl Gb4] }
      22... Qb8 { La dame cherche de l'air. }
      23. h4 { Le fou est chassé. }
      23... Bh6 { Le voilà hors du jeu. [%csl Rh6] }
      24. Ncb6 { Attaque de la tour, et la case c4 se libère. }
      24... Ra2 { La tour devient active. }
      25. O-O { Le roi se met à l'abri. }
      25... Rd2 { Attaque du fou d3. }
      26. Qf3 { La dame le défend et vise f7. [%cal Gf3f7] }
      26... Qa7 { Attaque du cavalier b6. }
      27. Nd7 { Il attaque la tour f8. [%cal Gd7f8] }
      27... Nd8 { Une erreur. La tour f8 devait bouger. }
      28. Nxf8 { La qualité est récupérée. }
      28... Kxf8 { Le matériel est égal, et les pièces blanches sont meilleures. [%csl Gd5,Rd8,Rh6] }
      29. b5 { Le pion passé part. [%cal Gb5b8] }
      29... Qa3 { Attaque du fou. Le cavalier en e6 était meilleur. }
      30. Qf5 { Double menace : h7 et la dernière rangée. [%cal Gf5h7,Gf5c8] }
      30... Ke8 { Le roi va aider son cavalier. }
      31. Bc4 { Le fou se sauve. }
      31... Rc2 { Attaque du fou. }
      32. Qxh7 { Kasparov laisse encore une pièce. [%cal Gh7g8] }
      32... Rxc4 { Accepté. }
      33. Qg8+ { Échec. }
      33... Kd7 { Le roi sort. }
      34. Nb6+ { Fourchette : le roi et la tour. [%cal Gb6d7,Gb6c4] }
      34... Ke7 { Il recule. }
      35. Nxc4 { La tour tombe. }
      35... Qc5 { Attaque du cavalier. }
      36. Ra1 { La tour se réveille. [%cal Ga1a8] }
      36... Qd4 { Double attaque : a1 et c4. }
      37. Ra3 { Défense des deux. }
      37... Bc1 { Le fou revient enfin, et attaque la tour. }
      38. Ne3 { Le cavalier couvre. Les Noirs abandonnent. }
      38... Kd7 { S'ils continuent, }
      39. Ra8 { la tour cloue presque tout. [%cal Ga8d8] }
      39... Bxe3 { Les Noirs prennent, }
      40. Qxd8+ { et le roi est pris dans le filet. La qualité donnée au début n'a jamais manqué : le cavalier b7 n'a jamais vraiment joué. }`,
    ),
    chapter(
      "La dame pour l'attaque",
      "r2qr1k1/pp2ppbp/2bp2p1/2nN1P2/2P1P1B1/4B3/PP1Q2PP/3R1RK1 w - - 3 18",
      `{ Larsen – Petrosian, Santa Monica 1966. Les Blancs ont des pièces partout autour du roi. Petrosian est le meilleur défenseur du monde. Trait aux Blancs. [%csl Gd5,Gg4] }
      18. fxg6 { On ouvre la colonne f. [%cal Gf1f7] }
      18... hxg6 { Repris. }
      19. Qf2 { Attaque de f7. [%cal Gf2f7] }
      19... Rf8 { Défendu. }
      20. e5 { Un pion pour fermer la grande diagonale au fou, ou pour l'attirer. }
      20... Bxe5 { Accepté. }
      21. Qh4 { La dame entre du côté du roi. [%cal Gh4h7] }
      21... Bxd5 { Les Noirs échangent le cavalier. }
      22. Rxd5 { La tour centralisée attaque le fou e5. [%cal Gd5e5] }
      22... Ne6 { Le cavalier rentre défendre. }
      23. Rf3 { L'autre tour vise h3. [%cal Gf3h3] }
      23... Bf6 { Attaque de la dame. Mais avancer le pion f était meilleur. }
      24. Qh6 { La dame s'installe. [%csl Gh6] }
      24... Bg7 { Petrosian la chasse encore. Et il croit avoir tenu. }
      25. Qxg6 { La dame se donne ! [%csl Gg6] }
      25... Nf4 { La meilleure chance : une fourchette. Prendre la dame perdait tout de suite. }
      ( 25... fxg6 { Si les Noirs prennent, } 26. Bxe6+ { le fou donne échec, } 26... Rf7 { la tour bouche, } 27. Rxf7 { et l'échec à la découverte qui suit sera mortel. } )
      26. Rxf4 { Larsen prend le cavalier. }
      26... fxg6 { Maintenant la dame est prise. }
      27. Be6+ { Le fou, avec échec. [%csl Ge6] }
      27... Rf7 { L'erreur. Avec le roi en h7, les Noirs pouvaient encore se battre. }
      ( 27... Kh7 { La meilleure défense : } 28. Rh4+ { la tour donne échec, } 28... Bh6 { le fou bouche, } 29. Bxh6 { les Blancs gardent l'attaque, mais rien n'est fini. } )
      28. Rxf7 { Les Blancs ont donné la dame, mais il y a l'échec à la découverte. [%cal Ge6g8] }
      28... Kh8 { Le roi se cache. }
      29. Rg5 { La tour va vers la colonne h. [%cal Gg5g3,Gg3h3] }
      29... b5 { Les Noirs n'ont aucun coup utile. }
      30. Rg3 { Et la menace est la tour en h3. Les Noirs abandonnent. Le matériel est presque égal, mais la dame noire ne peut rien faire. }`,
    ),
    chapter(
      "À retenir",
      "2r1nr2/pb1p1kpQ/4qp1B/1p6/3P3R/P5N1/6PP/R5K1 b - - 2 22",
      `{ Statique : ce qui reste. Le matériel, les pions, les cases faibles. Tu as le temps.

      Dynamique : ce qui passe. L'avance de développement, l'attaque, un roi mal gardé. Il faut agir tout de suite, ou le transformer en avantage qui reste.

      Dernier test. Geller – Euwe, tournoi des Candidats 1953. Le roi noir semble perdu. Mais compte les pièces blanches qui jouent vraiment. Trouve la défense. Trait aux Noirs. [%csl Rf7,Ga1] }
      22... Rh8 { Une tour offerte ! La dame blanche va partir dans le coin, loin de son propre roi. [%csl Gh8] }
      23. Qxh8 { Accepté. }
      23... Rc2 { Et l'autre tour attaque. Le fou b7, la dame et la tour visent g2. [%cal Gc2g2,Gb7g2] }
      24. Rc1 { Geller se trompe : la pression sur d5 était nécessaire, avec le pion d. Objectivement, il pouvait tenir. }
      ( 24. d5 { La bonne défense : } 24... Bxd5 { le pion coupe la diagonale un instant et gagne du temps. La lutte continue. } )
      24... Rxg2+ { L'attaque passe la première. }
      25. Kf1 { Le roi fuit. }
      25... Qb3 { La dame arrive à son tour. [%cal Gb3f3] }
      26. Ke1 { Il s'éloigne. }
      26... Qf3 { Les Blancs abandonnent. Le mat ne peut plus être évité. [%cal Gf3f2] }
      27. Qf8+ { Même en rendant la dame, }
      27... Kxf8 { rien ne change. }
      28. Bxg7+ { Encore un échec, }
      28... Kf7 { et le roi s'écarte. }
      29. Bh6 { Quoi que fassent les Blancs, }
      29... Qf2+ { le mat arrive. La dame en h8 avait gagné une tour... et quitté la partie. }`,
    ),
  ],
};
