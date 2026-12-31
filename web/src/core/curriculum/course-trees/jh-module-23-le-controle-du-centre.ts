import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur le contrôle du centre : par les pions, par les pièces, et le bon moment pour avancer.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const CONTROLE_CENTRE: CourseTree = {
  chapters: [
    chapter(
      "Contrôler le centre de loin",
      "rnbq1rk1/ppp2ppp/3bpn2/3p4/2P5/1P3NP1/P2PPPBP/RNBQK2R w KQ - 1 6",
      `{ Réti – Yates, New York 1924. Les Blancs n'ont aucun pion en d4 ni en e4. Est-ce qu'ils ont oublié le centre ? Non : leurs fous et leurs cavaliers le surveillent. Trait aux Blancs. [%csl Gg2] [%cal Gg2d5] }
      6. O-O { Le roi d'abord. }
      6... Re8 { Les Noirs préparent e6-e5. }
      7. Bb2 { Le deuxième fou regarde e5 et d4 depuis le coin. [%cal Gb2e5] }
      7... Nbd7 { Un cavalier de plus pour e5. }
      8. d3 { Un petit pion, qui garde e4. [%csl Ge4] }
      8... c6 { Les Noirs consolident d5. }
      9. Nbd2 { Développement tranquille. }
      9... e5 { Les Noirs occupent le centre. Ils ont même un petit avantage pour l'ordinateur. La question est : pourront-ils garder ces pions ? [%csl Rd5,Re5] }
      10. cxd5 { Les Blancs ouvrent la colonne c. }
      10... cxd5 { Repris. }
      11. Rc1 { La tour prend la colonne ouverte. [%cal Gc1c8] }
      11... Nf8 { Les Noirs passent par g6. }
      12. Rc2 { Un coup curieux. La tour libère c1... et a1 pour la dame. }
      12... Bd7 { Développement. }
      13. Qa1 { L'idée de Réti : la dame derrière le fou, sur la grande diagonale. Deux pièces visent e5 de très loin. [%csl Ga1,Gb2] [%cal Ga1e5] }
      13... Ng6 { Les Noirs protègent e5. }
      14. Rfc1 { Les tours doublent. Toutes les pièces blanches agissent à distance. }
      14... Bc6 { Le fou défend d5 et bouche la colonne. }
      15. Nf1 { Le cavalier va en e3, d'où il attaquera d5. [%cal Gf1e3,Ge3d5] }
      15... Qd7 { Une imprécision. }
      16. Ne3 { Trois pièces visent le centre noir. [%cal Ge3d5,Gb2e5,Gg2d5] }
      16... h6 { Les Noirs perdent un temps. Avancer en d4 était bien meilleur. }
      17. d4 { Maintenant ! Le pion n'occupe pas le centre, il le fait éclater. [%cal Gd4e5] }
      17... e4 { Les Noirs avancent, et la case e5 est abandonnée. [%csl Ge5] }
      18. Ne5 { Le cavalier s'y installe et attaque la dame. [%csl Ge5] [%cal Ge5d7] }
      18... Bxe5 { Les Noirs doivent donner leur bon fou. }
      19. dxe5 { Repris, avec attaque sur f6. }
      19... Nh7 { Il recule au bord. [%csl Rh7] }
      20. f4 { Les Blancs soutiennent e5. }
      20... exf3 { Les Noirs prennent en passant. La colonne e s'ouvre un peu. }
      21. exf3 { Repris. }
      21... Ng5 { Attaque de f3. }
      22. f4 { Avec gain de temps. L'ordinateur préférait placer d'abord le fou en d4. }
      22... Nh3+ { Le cavalier entre, mais il aura du mal à sortir. [%csl Rh3] }
      23. Kh1 { Le roi s'écarte. }
      23... d4 { Les Noirs offrent un pion pour ouvrir la diagonale de leur fou. }
      24. Bxd4 { Accepté. }
      24... Rad8 { Le fou d4 est attaqué. }
      25. Rxc6 { La tour prend le défenseur des cases blanches. [%cal Gg2c6] }
      25... bxc6 { Repris. }
      26. Bxc6 { Une fourchette : la dame et la tour. Le fou de g2 a attendu vingt-cinq coups. [%csl Gc6] [%cal Gc6d7,Gc6e8] }
      26... Nf2+ { Un échec avant de perdre du matériel. }
      27. Kg2 { Le roi attaque le cavalier. }
      27... Qxd4 { Les Noirs se lancent. }
      28. Qxd4 { Échange. }
      28... Rxd4 { Repris. }
      29. Bxe8 { La tour tombe. }
      29... Ne4 { Le cavalier se sauve. }
      30. e6 { Joli : le pion et le fou attaquent f7. [%cal Ge6f7,Ge8f7] }
      30... Rd2+ { Un échec. }
      31. Kf3 { Le roi attaque le cavalier, et les Noirs abandonnent. [%cal Gf3e4] }
      31... Nd6 { S'il se sauve en attaquant le fou, }
      32. Nc4 { l'autre cavalier attaque tout, }
      32... Rd3+ { un échec de plus, }
      33. Ke2 { le roi répond avec gain de temps, }
      33... Rd4 { la tour attaque, }
      34. Nxd6 { et la pièce tombe. Réti n'a jamais occupé le centre. Il l'a détruit de loin. }`,
    ),
    chapter(
      "Un grand centre est une cible",
      "rnbqkb1r/ppp1pp1p/6p1/8/3PP3/2n5/PP3PPP/R1BQKBNR w KQkq - 0 6",
      `{ Spassky – Stein, barrage du championnat d'URSS 1964. Une défense Grünfeld. Les Noirs ont laissé aux Blancs un beau centre. Ils ne l'ont pas oublié : ils vont l'attaquer. Trait aux Blancs. [%csl Gd4,Ge4] }
      6. bxc3 { Le centre d4-e4 est complet. }
      6... Bg7 { Première pièce contre d4. [%cal Gg7d4] }
      7. Bc4 { Les Blancs visent f7. }
      7... O-O { Le roi noir est à l'abri. Celui des Blancs, pas encore. }
      8. Ne2 { Le cavalier soutient d4. }
      8... Nc6 { Deuxième pièce contre d4. [%cal Gc6d4] }
      9. h4 { Spassky attaque tout de suite, sans roquer. }
      9... Na5 { Le fou est chassé. }
      10. Bb3 { Il reste sur sa diagonale. }
      10... c5 { La rupture. C'est l'arme contre ce centre. [%csl Rd4] [%cal Gc5d4] }
      11. h5 { Les Blancs continuent leur attaque. }
      11... Nxb3 { Le meilleur fou disparaît. }
      12. axb3 { Repris. }
      12... cxd4 { Les Noirs ouvrent. }
      13. cxd4 { Il reste d4 et e4, sans le pion c pour les soutenir. }
      13... Bd7 { Développement. }
      14. hxg6 { La colonne h s'ouvre. }
      14... hxg6 { Repris. Une attaque sans fou de cases blanches est bien moins dangereuse. }
      15. Qd3 { La dame garde d4 et e4. Une dame qui garde des pions... }
      15... Qb6 { Attaque de d4 et b3. [%cal Gb6d4,Gb6b3] }
      16. Bd2 { Le fou veut venir en c3. }
      16... Rfc8 { La colonne c appartient aux Noirs. [%cal Gc8c1] }
      17. Ra5 { Une tour cherche de l'activité. }
      17... a6 { Calme. }
      18. Rc5 { Elle bouche la colonne. }
      18... Rxc5 { Les Noirs l'échangent. }
      19. dxc5 { Le centre s'est cassé tout seul. Il ne reste que e4. [%csl Re4] }
      19... Qc7 { Attaque de c5. }
      20. Bc3 { Échange de fous proposé. }
      20... e5 { Les Noirs ferment et fixent e4. [%csl Ge5,Re4] }
      21. b4 { c5 est défendu. }
      21... Rd8 { La colonne d est libre, avec gain de temps. [%cal Gd8d3] }
      22. Qg3 { Elle s'écarte. }
      22... Bb5 { Le fou vise le cavalier e2, et le roi blanc est toujours derrière. [%csl Gb5,Re1] [%cal Gb5e2] }
      23. f4 { Une erreur : ce pion ouvre le jeu alors que son propre roi est au centre. La dame en g5 tenait mieux. }
      23... Qd7 { La dame et la tour prennent la colonne d. [%cal Gd7d1] }
      24. Kf2 { Le roi s'enfuit. }
      24... Bxe2 { Échange d'un défenseur. }
      25. Kxe2 { Il doit reprendre lui-même. }
      25... a5 { Attaque de la base b4. [%cal Ga5b4] }
      26. Kf2 { Trop lent. La dame en h3 résistait mieux. }
      26... axb4 { Le fou est chassé. }
      27. Bxe5 { Les Blancs prennent. }
      27... Bxe5 { Les Noirs aussi. }
      28. fxe5 { Le roi n'a plus aucun abri. }
      28... Qd4+ { La dame entre. [%cal Gd4f2] }
      29. Kf3 { Le roi marche. }
      29... Qd3+ { Encore. }
      30. Kf4 { Il n'y a pas de bonne case. }
      30... Qd2+ { Encore. }
      31. Kg4 { Le roi est tout seul. [%csl Rg4] }
      31... Rd4 { La tour rejoint la chasse. [%cal Gd4e4] }
      32. Rf1 { Les Blancs visent f7, trop tard. }
      32... Rxe4+ { Le dernier pion du centre tombe. }
      33. Kh3 { Le roi se cache. }
      33... Qh6+ { Les Blancs abandonnent. }
      34. Qh4 { Le seul coup, }
      34... Qxh4# { et c'est mat. Compte les pions du centre blanc : il n'en reste qu'un, isolé. }`,
    ),
    chapter(
      "Après la rupture, compter les pièces",
      "r3kb1r/ppqnpppp/2p2n2/5b2/P1NP4/2N5/1P2PPPP/R1BQKB1R w KQkq - 1 8",
      `{ Alekhine – Euwe, championnat du monde 1935, 1re partie. Les Noirs vont jouer e7-e5 pour casser le centre. La rupture est bonne. Mais une fois le centre vide, qui sera le mieux placé ? Trait aux Blancs. [%csl Gd4] }
      8. g3 { Alekhine prépare deux diagonales pour ses fous. }
      8... e5 { La rupture. [%cal Ge5d4] }
      9. dxe5 { Les Blancs prennent. }
      9... Nxe5 { Plus un seul pion au centre. Les pièces vont décider. [%csl Gd4,Gd5,Ge4,Re5] }
      10. Bf4 { Le cavalier e5 est cloué devant sa dame. [%cal Gf4e5,Ge5c7] }
      10... Nfd7 { Il est soutenu. }
      11. Bg2 { Le fou prend la grande diagonale. [%cal Gg2b7] }
      11... Be6 { Attaque du cavalier. }
      12. Nxe5 { Il s'échange. }
      12... Nxe5 { Le clouage reste. }
      13. O-O { Le roi blanc est prêt. }
      13... Be7 { Les Noirs ont un coup de retard. }
      14. Qc2 { La dame prend la colonne c, face à celle des Noirs. }
      14... Rd8 { Les Noirs prennent la colonne d. }
      15. Rfd1 { Les Blancs la disputent. }
      15... O-O { Tout a l'air calme. }
      16. Nb5 { Un joli coup. Le pion c6 ne peut pas prendre : la dame c7 serait en prise. [%csl Rc6] [%cal Gb5c7,Gc2c7] }
      16... Rxd1+ { Échange. }
      17. Rxd1 { La colonne d appartient aux Blancs. [%csl Gd1] }
      17... Qa5 { La dame quitte la colonne. }
      18. Nd4 { Le cavalier se centralise et attaque e6 et c6. [%csl Gd4] [%cal Gd4e6,Gd4c6] }
      18... Bc8 { Le fou retourne à la maison. }
      19. b4 { Une avance avec gain de temps. [%cal Gb4a5] }
      19... Qc7 { La dame aussi. }
      20. b5 { Le centre est contrôlé, donc l'attaque sur l'aile est solide. [%cal Gb5c6] }
      20... c5 { Les Noirs évitent l'ouverture, mais donnent la case d5. [%csl Gd5] }
      21. Nf5 { Attaque du fou e7. [%cal Gf5e7] }
      21... f6 { Une faiblesse : la diagonale vers g8 s'ouvre. [%csl Rg8] }
      22. Ne3 { Alekhine revient, car d5 est la meilleure case. [%cal Ge3d5] }
      22... Be6 { Les Noirs essaient de la garder. Le roi en h8 valait mieux. }
      23. Bd5 { Une pièce occupe d5. [%csl Gd5] }
      23... Bxd5 { Échange. }
      24. Rxd5 { Une autre pièce l'occupe. Pas besoin de pion ! [%csl Gd5] [%cal Gd5c5] }
      24... Qa5 { Attaque de b5 et a4. }
      25. Nf5 { Le cavalier revient, avec plus de force. [%cal Gf5e7] }
      25... Qe1+ { Un échec sans suite. }
      26. Kg2 { Le roi est très bien. }
      26... Bd8 { Le fou se cache. Une faute dans une position difficile. }
      27. Bxe5 { Alekhine enlève le défenseur. }
      27... fxe5 { Repris. }
      28. Rd7 { La tour entre, et vise g7. [%csl Gd7] [%cal Gd7g7] }
      28... Bf6 { Le fou garde g7, mais c5 tombe. }
      29. Nh6+ { Un échec préparatoire. [%cal Gh6g8] }
      29... Kh8 { Le roi est coincé. }
      30. Qxc5 { La dame attaque la tour f8, et les Noirs abandonnent. [%cal Gc5f8] }
      30... Qb4 { S'ils proposent les dames, }
      31. Qxb4 { les Blancs prennent simplement. }
      31... Rc8 { La tour s'écarte, }
      32. Nf7+ { un échec, }
      32... Kg8 { le roi revient, }
      33. Nd6 { et tout tombe. Le centre était vide. Alekhine l'a occupé avec ses pièces. }`,
    ),
    chapter(
      "Pousser e5 au bon moment",
      "r1bqkb1r/pppp1ppp/5n2/1B2p3/3nP3/5N2/PPP2PPP/RNBQK2R w KQkq - 0 5",
      `{ Morphy – Anderssen, Paris 1858, 3e partie. Occuper le centre est très fort quand le roi adverse est encore au milieu. Chaque avance doit alors gagner un temps. Trait aux Blancs. [%csl Ge4,Re8] }
      5. Nxd4 { Morphy reprend. }
      5... exd4 { Les Noirs aussi. Ils ont un pion en d4, mais leur roi est encore au centre. }
      6. e5 { Le pion avance avec gain de temps. [%cal Ge5f6] }
      6... c6 { Les Noirs répondent par une attaque. }
      7. O-O { Morphy laisse le fou et met son roi à l'abri. }
      7... cxb5 { Les Noirs le prennent. }
      8. Bg5 { Le cavalier f6 est cloué. Il ne partira plus. [%csl Rf6] [%cal Gg5d8] }
      8... Be7 { Défense. }
      9. exf6 { La pièce est regagnée. }
      9... Bxf6 { Les Noirs reprennent. }
      10. Bxf6 { Échange. }
      10... Qxf6 { La dame prend. }
      11. Re1+ { Le roi noir n'a pas roqué. Voilà le vrai gain. [%cal Ge1e8] }
      11... Kf8 { Il ne roquera plus. La tour h8 est enfermée. [%csl Rf8,Rh8] }
      12. c3 { Morphy ouvre encore. Un temps vaut plus qu'un pion. }
      12... d5 { Les Noirs ferment ce qu'ils peuvent. }
      13. cxd4 { Le pion est repris. La case e5 est libre pour une tour. [%csl Ge5] }
      13... Be6 { Développement. }
      14. Nc3 { Attaque de b5 et d5. [%cal Gc3b5,Gc3d5] }
      14... a6 { Défense de b5. }
      15. Re5 { La tour occupe le centre, devant les pions. [%csl Ge5] [%cal Ge5d5] }
      15... Rd8 { Défense de d5. }
      16. Qb3 { Une troisième attaque sur d5. [%cal Gb3d5] }
      16... Qe7 { La dame revient. }
      17. Rae1 { Les tours doublent. [%cal Ge1e6] }
      17... g5 { Une grosse faiblesse. Mettre la dame en d6 tenait la position. [%csl Rf6,Rh6] }
      18. Qd1 { La dame change de cible : elle vise f3 et h5. [%cal Gd1h5] }
      18... Qf6 { Défense. }
      19. R1e3 { La tour va venir en f3, face à la dame et au roi. [%cal Ge3f3,Gf3f8] }
      19... Rg8 { L'erreur décisive. Le roi devait aller en g7. }
      20. Rxe6 { Le fou tombe, et les Noirs abandonnent. }
      20... fxe6 { S'ils reprennent, }
      21. Rf3 { la dame est clouée devant son roi. [%csl Rf6] [%cal Gf3f8] }
      21... Qf5 { Le mieux est de la donner contre la tour, }
      22. Rxf5+ { les Blancs prennent, }
      22... exf5 { et reprennent... }
      23. Qf3 { un pion ou deux aussitôt. Au centre ouvert, un coup de retard coûte la partie. }`,
    ),
    chapter(
      "Un centre sans roi à l'abri",
      "rnbq1rk1/pp2ppbp/2p2np1/8/2QP1B2/2N2N2/PP2PPPP/R3KB1R w KQ - 0 8",
      `{ Donald Byrne – Fischer, New York 1956. Fischer a treize ans. Les Blancs occupent le centre, mais leur roi est encore en e1 et leur dame se promène. Trait aux Blancs. [%csl Gd4,Re1,Rc4] }
      8. e4 { Un beau centre. }
      8... Nbd7 { Les Noirs se développent. }
      9. Rd1 { La tour soutient d4. }
      9... Nb6 { La dame est attaquée. }
      10. Qc5 { Elle s'avance trop. [%csl Rc5] }
      10... Bg4 { Le cavalier f3 est le gardien de d4. Fischer le cloue. [%cal Gg4f3] }
      11. Bg5 { Une faute. Les Blancs bougent deux fois le même fou, avec un roi au centre. Développer le fou en e2 était bon. }
      11... Na4 { Le coup célèbre. Le cavalier attaque la dame et le cavalier c3. [%csl Ga4] [%cal Ga4c5,Ga4c3] }
      12. Qa3 { La dame s'éloigne. }
      ( 12. Nxa4 { Si les Blancs prennent, } 12... Nxe4 { la dame et le fou g5 sont attaqués, et la colonne e va s'ouvrir. } )
      12... Nxc3 { Échange. }
      13. bxc3 { Repris. }
      13... Nxe4 { Le centre tombe. [%csl Ge4] [%cal Ge4g5,Ge4c3] }
      14. Bxe7 { Les Blancs attaquent la dame et la tour. }
      14... Qb6 { Fischer laisse la tour. La colonne e compte plus. [%cal Gf8e8] }
      15. Bc4 { Les Blancs se développent enfin. }
      15... Nxc3 { Un pion, et la tour d1 est visée. }
      16. Bc5 { Le fou attaque la dame et la tour. }
      ( 16. Qxc3 { S'ils prennent le cavalier, } 16... Rfe8 { le fou e7 est cloué devant son roi. [%cal Ge8e1] } )
      16... Rfe8+ { La tour part avec échec. }
      17. Kf1 { Le roi ne pourra plus roquer. }
      17... Be6 { Fischer laisse sa dame ! Le fou attaque c4. [%csl Ge6,Rb6] [%cal Ge6c4] }
      18. Bxb6 { Les Blancs l'acceptent. L'ordinateur préfère prendre le cavalier c3, avec une position mauvaise mais jouable. }
      18... Bxc4+ { Maintenant, un moulin commence. [%cal Gc4f1] }
      19. Kg1 { Forcé. }
      19... Ne2+ { Échec du cavalier. }
      20. Kf1 { Retour. }
      20... Nxd4+ { Échec du fou, et un pion central de gagné. [%cal Gc4f1] }
      21. Kg1 { Retour. }
      21... Ne2+ { Encore. }
      22. Kf1 { Encore. }
      22... Nc3+ { Le cavalier se place en attaquant la tour d1. }
      23. Kg1 { Et le roi ne peut rien faire. }
      23... axb6 { Seulement maintenant, les Noirs prennent le fou. La tour a8 attaque la dame a3. [%cal Ga8a3] }
      24. Qb4 { Elle attaque c4 et b6. }
      24... Ra4 { Le fou est défendu, la dame encore attaquée. [%cal Ga4b4] }
      25. Qxb6 { Un pion. }
      25... Nxd1 { Une tour. Compte : une tour, deux fous et un pion d'avance contre la dame. }
      26. h3 { Une fuite pour le roi. }
      26... Rxa2 { Un pion. }
      27. Kh2 { La tour h1 peut enfin sortir. }
      27... Nxf2 { Un autre. }
      28. Re1 { Échange proposé. }
      28... Rxe1 { Accepté. }
      29. Qd8+ { Un échec. }
      29... Bf8 { Le fou g7 défend. }
      30. Nxe1 { Repris. }
      30... Bd5 { Le fou prend le centre. [%csl Gd5] [%cal Gd5g2] }
      31. Nf3 { Défense. }
      31... Ne4 { Toutes les pièces noires sont au centre, et elles se protègent. [%csl Gd5,Ge4] }
      32. Qb8 { La dame cherche b7. }
      32... b5 { Le pion se sauve. }
      33. h4 { Le roi veut de l'air. }
      33... h5 { Fischer ne se presse pas. }
      34. Ne5 { Le cavalier sort. }
      34... Kg7 { Le roi se met à l'abri d'un échec. }
      35. Kg1 { Une dernière erreur, mais tout était perdu. }
      35... Bc5+ { La chasse commence. [%cal Gc5g1] }
      36. Kf1 { Le roi part du mauvais côté. }
      36... Ng3+ { Un échec. }
      37. Ke1 { Le roi traverse. }
      37... Bb4+ { Un échec. }
      38. Kd1 { Il continue. }
      38... Bb3+ { Un échec. }
      39. Kc1 { Encore. }
      39... Ne2+ { Un échec. }
      40. Kb1 { Encore. }
      40... Nc3+ { Un échec. }
      41. Kc1 { Et la fin. }
      41... Rc2# { Mat. Le roi est resté au centre, puis il y est mort. La dame blanche n'a jamais pu aider. }`,
    ),
    chapter(
      "Une avance trop tôt",
      "rnbqk2r/pp2ppbp/6p1/2p5/2BPP3/2P5/P4PPP/R1BQK1NR w KQkq - 0 8",
      `{ Lilienthal – Kortchnoï, demi-finale du championnat d'URSS 1955. Encore une Grünfeld et encore un grand centre. Cette fois, regarde l'avance d4-d5 : elle a l'air naturelle. Trait aux Blancs. [%csl Gd4,Ge4] }
      8. Ne2 { Le cavalier soutient d4. }
      8... cxd4 { Les Noirs ouvrent. }
      9. cxd4 { Le centre tient. }
      9... Nc6 { Pression sur d4. [%cal Gc6d4,Gg7d4] }
      10. Be3 { Défense. }
      10... O-O { Le roi est à l'abri. }
      11. O-O { Celui des Blancs aussi. }
      11... Bg4 { Le défenseur e2 est visé. [%cal Gg4e2] }
      12. f3 { Le fou est chassé. }
      12... Na5 { Pas encore ! Les Noirs attaquent d'abord c4. }
      13. Bd3 { Il recule. }
      13... Be6 { Le fou vise a2. [%cal Ge6a2] }
      14. Rc1 { Les Blancs laissent un pion pour l'activité. }
      14... Bxa2 { Pris. }
      15. d5 { L'avance. Elle enferme presque le fou a2, mais elle abandonne la grande diagonale. L'ordinateur préférait garder le pion en réserve et jouer la dame en a4. [%csl Gd5] [%cal Gg7a1] }
      15... Bb3 { Le fou sort en attaquant la dame et d5. }
      16. Qd2 { Attaque du cavalier a5. [%cal Gd2a5] }
      16... a6 { Les Noirs préparent b7-b5. }
      17. Qb4 { Trois cibles à la fois : b7, a5 et b3. }
      17... b5 { Tout se défend. }
      18. Nd4 { Le cavalier remplace le pion parti trop tôt. [%csl Gd4] }
      18... Bc4 { Les Noirs échangent les défenseurs de d5. }
      19. Bxc4 { Accepté. }
      19... Bxd4 { Un coup intermédiaire : le fou g7 profite de sa diagonale. }
      20. Bxd4 { Repris. }
      20... Nxc4 { Les Noirs ont un pion de plus et un cavalier sur une très belle case. [%csl Gc4] }
      21. f4 { Les Blancs lancent une attaque. }
      21... Qd7 { Le pion d5 est surveillé. Il ne peut plus avancer. [%csl Rd5] }
      22. f5 { Les Blancs continuent. }
      22... f6 { Les cases noires sont fermées. [%csl Gf6] }
      23. Rf3 { Une tour vers g3. }
      23... Rf7 { Défense de la septième rangée. }
      24. fxg6 { Échange. }
      24... hxg6 { Repris. }
      25. Rg3 { Attaque de g6. }
      25... e5 { Le deuxième coup de Kortchnoï au centre. Le fou est chassé, et le centre est bloqué pour de bon. [%csl Ge5] }
      26. Bc5 { Le fou s'écarte. }
      26... Kg7 { g6 est protégé. }
      27. Qe1 { La dame cherche une autre route. }
      27... Rc8 { Attaque du fou. }
      28. Bb4 { Une erreur : le fou s'enferme. [%csl Rb4] }
      28... a5 { Il est attaqué. }
      29. Bxa5 { Les Blancs prennent. }
      29... Nxa5 { Les Noirs reprennent. }
      30. Rxc8 { Échange. }
      30... Qxc8 { Repris. }
      31. Qxa5 { Les Blancs regagnent la pièce, mais leur dame part très loin du roi. }
      31... Qc1+ { Voilà la punition. [%cal Gc1g1] }
      32. Kf2 { Le roi sort. }
      32... Rc7 { La tour arrive par la colonne c, et les Blancs abandonnent. [%cal Gc7c2] }
      33. Qxc7+ { S'ils donnent la dame contre la tour, }
      33... Qxc7 { les Noirs reprennent, }
      34. Re3 { et il reste une tour contre une dame. }
      34... Qc5 { Le grand pion d5 n'a jamais bougé après son avance. Avancer n'est pas contrôler. [%csl Rd5] }`,
    ),
    chapter(
      "À retenir",
      "2rq1rk1/pb3ppp/1p2p3/n7/3PP3/3B1N2/P2Q1PPP/3RR1K1 w - - 6 16",
      `{ Avant de pousser un pion central, pose trois questions. Mes pièces sont-elles prêtes ? L'adversaire a-t-il une rupture ? Mon roi est-il à l'abri ?

      Si une réponse est mauvaise, garde le pion en réserve et contrôle le centre avec tes pièces. Si les trois sont bonnes, avance.

      Dernier test. Polougaïevski – Tal, Moscou 1969. Les pièces blanches sont toutes prêtes, les Noirs regardent la colonne c. Trouve le coup. Trait aux Blancs. [%csl Gd4,Ge4] }
      16. d5 { Oui, les trois réponses sont bonnes. Le pion se sacrifie pour ouvrir la route des autres pièces. [%cal Gd4d5] }
      16... exd5 { Les Noirs prennent. Leur pion d5 bouche leur propre fou b7. [%csl Rb7,Rd5] }
      17. e5 { La vraie idée. Le fou d3 voit h7, et la case f6 est interdite aux Noirs. [%cal Gd3h7] [%csl Gf6] }
      17... Nc4 { Attaque de la dame et de e5. }
      18. Qf4 { Elle part vers le roi. }
      18... Nb2 { Une imprécision. La tour en c6 défendait mieux. }
      19. Bxh7+ { Le sacrifice classique. [%csl Rh7] }
      19... Kxh7 { Accepté. }
      20. Ng5+ { Le cavalier suit. }
      20... Kg6 { Le seul essai. }
      21. h4 { Un coup calme et très fort. La menace est h5+. [%cal Gh4h5] }
      21... Rc4 { Une attaque contre la dame. }
      22. h5+ { Pas le temps de s'en occuper. L'ordinateur voulait d'abord la tour en d4. }
      22... Kh6 { Le roi marche. Mais le cavalier g5 cache la dame f4 : son départ donnera échec. [%cal Gf4h6] }
      23. Nxf7+ { Échec double : la dame et le cavalier. La dame d8 est aussi attaquée. [%cal Gf4h6,Gf7d8] }
      23... Kh7 { Le roi revient. }
      24. Qf5+ { Encore un échec. }
      24... Kg8 { Il se replie. }
      25. e6 { Le pion central arrive à son tour. [%csl Ge6] [%cal Ge6e8] }
      25... Qf6 { Les Noirs proposent les dames. }
      26. Qxf6 { Accepté. }
      26... gxf6 { Repris. }
      27. Rd2 { Le cavalier b2 est attaqué. Il est tout seul au fond. [%csl Rb2] [%cal Gd2b2] }
      27... Rc6 { Attaque de e6. }
      28. Rxb2 { La pièce est regagnée. }
      28... Re8 { Les Noirs regagnent le pion e6. }
      29. Nh6+ { Un échec utile. }
      29... Kh7 { Le roi attaque le cavalier. }
      30. Nf5 { Le cavalier prend sa belle case. [%csl Gf5] }
      30... Rexe6 { Le pion est pris. }
      31. Rxe6 { Échange. }
      31... Rxe6 { Repris. La finale reste très difficile pour les Noirs : leur fou est enfermé derrière d5. }
      32. Rc2 { La colonne c. }
      32... Rc6 { Les Noirs la défendent. }
      33. Re2 { Alors, la colonne e. [%cal Ge2e7] }
      33... Bc8 { Attaque du cavalier. }
      34. Re7+ { La tour entre. }
      34... Kh8 { La mauvaise case. En g8, le roi tenait plus longtemps. }
      35. Nh4 { Vers g6, avec un nouvel échec. [%cal Gh4g6] }
      35... f5 { Les Noirs ouvrent une case. }
      36. Ng6+ { Un échec. }
      36... Kg8 { Il s'écarte. }
      37. Rxa7 { Les Noirs abandonnent. }
      37... Re6 { S'ils attaquent le cavalier, }
      38. Ne7+ { il part avec échec, }
      38... Kf8 { le roi l'attaque, }
      39. Nxc8 { et le fou tombe. L'avance d4-d5 avait tout ouvert, au moment où les pièces étaient prêtes. }`,
    ),
  ],
};
