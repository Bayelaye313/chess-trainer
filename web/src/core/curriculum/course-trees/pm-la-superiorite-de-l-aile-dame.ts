import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la majorité à l'aile dame : en faire un pion passé, et le mener à dame.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const SUPERIORITE_AILE_DAME: CourseTree = {
  chapters: [
    chapter(
      "Trois contre deux : le modèle",
      "1r3rk1/pp2qppp/4b3/2p5/4Q3/4P1P1/PP3PBP/R1R3K1 b - - 4 17",
      `{ Marshall – Capablanca, New York 1909, 23e partie du match. Compte les pions à l'aile dame : trois noirs contre deux blancs. À l'aile roi, c'est l'inverse. Mais le roi blanc est devant sa majorité et la gêne. Le roi noir, lui, ne gêne rien. Trait aux Noirs. [%csl Ga7,Gb7,Gc5,Ya2,Yb2] }
      17... Qc7 { La dame soutient c5 et laisse avancer les pions. }
      18. Rc3 { Les Blancs veulent doubler les tours. }
      18... b5 { Premier pas. [%cal Gb7b5] }
      19. a3 { Les Blancs freinent b4. }
      19... c4 { Deuxième pas. Les pions avancent côte à côte. [%csl Gb5,Gc4] }
      20. Bf3 { Le fou cherche une case. }
      20... Rfd8 { La tour prend la seule colonne ouverte. [%csl Gd8] }
      21. Rd1 { Les Blancs la disputent. }
      21... Rxd1+ { Capablanca échange. Moins il y a de pièces, plus la majorité compte. }
      22. Bxd1 { Le fou reprend. }
      22... Rd8 { L'autre tour prend la colonne. }
      23. Bf3 { Le fou garde d1 et d5. }
      23... g6 { Le roi noir ne craindra pas de mat du couloir. }
      24. Qc6 { Les Blancs proposent les dames. }
      24... Qe5 { Capablanca les garde un instant et attaque la tour c3. [%cal Ge5c3] }
      25. Qe4 { Nouvelle proposition. }
      25... Qxe4 { Cette fois il accepte. }
      26. Bxe4 { Le fou reprend. }
      26... Rd1+ { La tour entre dans la position blanche. [%csl Gd1] }
      27. Kg2 { Le roi sort. }
      27... a5 { Le troisième pion arrive en renfort. }
      28. Rc2 { Les Blancs défendent b2. }
      28... b4 { Le pion attaque a3. [%cal Gb4a3] }
      29. axb4 { Échange. }
      29... axb4 { Il reste deux pions noirs contre un seul. Un pion passé va naître. [%csl Gb4,Gc4,Yb2] }
      30. Bf3 { Le fou attaque la tour. }
      30... Rb1 { Elle se place derrière b2. [%cal Gb1b2] }
      31. Be2 { Il attaque c4. }
      31... b3 { Le moment clé : b3 chasse la tour et bloque b2. [%cal Gb3c2] }
      32. Rd2 { Elle s'en va. }
      32... Rc1 { La tour noire soutient la poussée c3. [%cal Gc1c3] }
      33. Bd1 { Dernière défense. }
      33... c3 { La percée. [%cal Gc4c3] }
      34. bxc3 { Pris. }
      34... b2 { Le pion est à une case de la promotion. }
      35. Rxb2 { Les Blancs donnent leur fou pour l'arrêter. }
      35... Rxd1 { Un fou de plus contre deux pions. La majorité a fait son travail. }
      36. Rc2 { Le pion c3 est protégé. }
      36... Bf5 { Le fou chasse la tour. }
      37. Rb2 { Elle s'écarte. }
      37... Rc1 { La tour attaque c3. }
      38. Rb3 { Protégé. }
      38... Be4+ { Le fou coupe le roi blanc. [%csl Ge4] }
      39. Kh3 { Le roi va au bord. }
      39... Rc2 { On attaque f2. }
      40. f4 { Il avance. }
      40... h5 { Le roi est enfermé en h3. [%csl Rh3] }
      41. g4 { Il cherche de l'air. }
      41... hxg4+ { Pris. }
      42. Kxg4 { Le roi respire. }
      42... Rxh2 { Un pion de moins. }
      43. Rb4 { Attaque sur le fou. }
      43... f5+ { Protégé, avec échec. }
      44. Kg3 { Le roi attaque la tour. }
      44... Re2 { Elle vise e3. }
      45. Rc4 { Protection de c3. }
      45... Rxe3+ { Un pion de plus. }
      46. Kh4 { Le roi s'aventure. }
      46... Kg7 { Il lui faut une case d'entrée : les Noirs la gardent. }
      47. Rc7+ { Un échec. }
      47... Kf6 { Le roi avance. }
      48. Rd7 { La tour coupe. }
      48... Bg2 { Et maintenant la menace est contre le roi blanc : Rh3 mat. [%cal Ge3h3] }
      49. Rd6+ { Un échec de répit. }
      49... Kg7 { Les Blancs abandonnent. }
      50. Rd7+ { Encore un. }
      50... Kh6 { Le roi s'abrite. }
      51. Rh7+ { Un sacrifice désespéré. }
      51... Kxh7 { Pris. }
      52. Kg5 { Le roi fuit. }
      52... Kg7 { Il sera mat dans quelques coups. Avance la majorité en bloc, force l'échange, puis passe : c'est la recette complète. }`,
    ),
    chapter(
      "Un cavalier au milieu de la majorité",
      "2b2rk1/p1r1npp1/1p2p2p/1B2P3/4N3/6P1/PPP4P/2KRR3 w - - 3 20",
      `{ Keres – Boleslavsky, championnat d'URSS 1957. Trois pions blancs contre deux à l'aile dame. Mais il reste beaucoup de pièces. Keres les fait avancer ensemble. [%csl Ga2,Gb2,Gc2] }
      20. Nd6 { Un cavalier devant les pions noirs. Il est protégé par e5. [%csl Gd6] }
      20... Rc5 { Les Noirs attaquent le fou b5. }
      21. b4 { Le premier pion avance avec un gain de temps. [%cal Gb4c5] }
      21... Rc7 { La tour recule. }
      22. Kb2 { Le roi accompagne. Sans les dames, il soutient ses pions. }
      22... Bd7 { Les Noirs échangent les fous. }
      23. Kb3 { Le roi protège déjà c4. [%csl Gb3] }
      23... Bxb5 { Échange. }
      24. Nxb5 { Le cavalier attaque la tour et a7. [%cal Gb5c7,Gb5a7] }
      24... Rb7 { Elle se met en défense. }
      25. c4 { Le deuxième pion rejoint le premier. [%csl Gb4,Gc4] }
      25... Rfb8 { Deux tours noires pour garder deux pions. }
      26. Rd6 { La tour s'installe sur la case laissée par le cavalier. }
      26... a6 { Les Noirs chassent le cavalier. }
      27. Nd4 { Il se centralise et vise c6. [%cal Gd4c6] }
      27... Rc8 { Pression sur c4. }
      28. Rd1 { Les Blancs doublent les tours. }
      28... Kf8 { Le roi se rapproche. }
      29. a4 { Les trois pions sont en ligne. [%csl Ga4,Gb4,Gc4] }
      29... Rbc7 { L'erreur. Le pion b6 et la tour c7 tombent sous la même attaque. }
      30. Nb5 { Les Noirs abandonnent. [%cal Gb5c7] }
      30... Nc6 { Ils se défendent au mieux. }
      31. Nxc7 { La qualité. }
      31... Rxc7 { Repris. }
      32. Rd7 { Les tours sont proposées. }
      32... Rc8 { Refusé. }
      33. Rb7 { Le pion b6 est visé. }
      33... Nxe5 { Un pion pour un pion. }
      34. Rxb6 { Et la majorité devient imparable. }
      34... a5 { Les Noirs essaient de la casser. }
      35. bxa5 { Deux pions passés, a et c. Une majorité immobilise l'adversaire bien avant de faire dame. }`,
    ),
    chapter(
      "Une majorité contre un fou",
      "r1b2rk1/pp1Bp2p/5pp1/b5B1/8/8/PPP2PPP/2KR3R w - - 0 15",
      `{ Larsen – Csom, Palma 1971. Trois contre deux à l'aile dame, encore. Les Noirs ont, en échange, un pion de plus au centre. [%csl Ga2,Gb2,Gc2] }
      15. Be3 { Le fou vise a7. }
      15... Kf7 { Le roi noir se rapproche. }
      16. Rd5 { La tour attaque le fou a5. [%cal Gd5a5] }
      16... Bc7 { Il recule. }
      17. Bxc8 { Un échange qui simplifie. }
      17... Rfxc8 { Les fous restants sont de couleurs identiques. }
      18. Rd7 { La tour entre en septième rangée. [%cal Gd7c7] }
      18... Ke6 { Le roi la chasse. }
      19. Rhd1 { Elle est soutenue. }
      19... b6 { Les Noirs consolident : le fou c7 protège b6. }
      20. a4 { Le premier pion part. Il vise a5. [%cal Ga4a5] }
      20... Bd6 { Le fou cherche une meilleure case. }
      21. Rb7 { La tour presse b6 par derrière. }
      21... Rc7 { Les Noirs proposent l'échange. }
      22. Rxc7 { Accepté : la majorité aime les échanges. }
      22... Bxc7 { Reprise. }
      23. c4 { Deuxième pion. [%csl Ga4,Gc4] }
      23... Rc8 { Pression sur c4. }
      24. b3 { Le troisième soutient les deux autres. }
      24... Bd6 { Le fou contrôle b4. }
      25. Kc2 { Le roi blanc arrive. Il est déjà du bon côté. }
      25... Kd7 { Le roi noir vient aussi. }
      26. Kc3 { Il protège tout. }
      26... Kc6 { Les deux rois se font face. }
      27. b4 { Les trois pions sont en ligne. [%csl Ga4,Gb4,Gc4] }
      27... h5 { Les Noirs cherchent du jeu à l'autre aile. }
      28. h3 { Prévenu. }
      28... h4 { Fixé. }
      29. Kb3 { Le roi libère c3 et protège a4. }
      29... g5 { Rien ne se passe à l'aile roi. }
      30. Rd5 { La tour coupe la 5e rangée. }
      30... Rg8 { Les Noirs attendent. }
      31. a5 { La rupture. [%cal Ga5b6] }
      31... Kb7 { L'erreur : le roi recule d'une case de trop. Bf4 résistait mieux. }
      32. axb6 { La ligne s'ouvre. }
      32... axb6 { Il ne reste que b6 devant deux pions blancs. [%csl Rb6] }
      33. Rb5 { Deux attaquants sur b6. [%cal Gb5b6,Ge3b6] }
      33... Bc7 { Le fou défend. }
      34. Bxb6 { Les Noirs abandonnent. }
      34... Kc6 { Le fou est attaqué deux fois. }
      35. Bxc7 { Échangé. }
      35... Kxc7 { Il reste une finale de tours avec deux pions passés liés. [%csl Gb4,Gc4] }
      36. Ra5 { La tour garde la 5e rangée. }
      36... Kb7 { Le roi se met devant. }
      37. Rd5 { Elle contrôle. Les pions c et b vont avancer ensemble. Prépare la rupture jusqu'à ce que tous tes pions soient en ligne, puis joue-la. }`,
    ),
    chapter(
      "Le pion qui arrive avant les pièces",
      "rnbk3r/p3bppp/5n2/2P1P3/1P6/P1p5/4N1PP/R1B1KB1R w KQ - 0 14",
      `{ Rubinstein – Maroczy, Olympiade de Hambourg 1930. Les pièces noires de l'aile dame n'ont pas bougé. Les Blancs ont déjà b4 et c5. Ils ne vont pas attendre la finale. [%csl Gb4,Gc5,Yb8,Yc8] }
      14. exf6 { Les Blancs prennent le cavalier. }
      14... Bxf6 { Le fou reprend et soutient c3. }
      15. Be3 { Le fou protège c5. }
      15... Nc6 { Le cavalier sort enfin. L'ordinateur préférait c2, qui gênait les Blancs. }
      16. O-O-O+ { Le roque, avec échec ! La tour prend la colonne d. [%cal Gd1d8] }
      16... Kc7 { Le roi noir se retrouve devant les pions blancs. }
      17. Bf4+ { Un échec de plus. }
      17... Kb7 { Il se rapproche du danger. }
      18. g3 { Le fou f1 va aller en g2. }
      18... Bf5 { Les Noirs se développent. }
      19. Bg2 { Il vise c6 et b7. [%cal Gg2b7] }
      19... Rae8 { La tour attaque e2. }
      20. b5 { La poussée. L'ordinateur la trouve risquée et préférait prendre en c3. En pratique, elle pose un problème très difficile. [%cal Gb5c6] }
      20... Rxe2 { Les Noirs prennent une pièce. }
      21. Bxc6+ { Les Blancs aussi. }
      21... Kc8 { Le roi recule. }
      22. Rd5 { La tour attaque le fou f5 et protège c5. }
      22... Be6 { L'erreur. Be4 tenait l'équilibre. }
      23. b6 { Les pions passent. [%cal Gb6b7] }
      23... axb6 { Pris. }
      24. cxb6 { Un seul pion suffit : il enferme le roi. [%csl Gb6,Rc8] }
      24... Rb2 { La tour revient derrière lui. }
      25. Ra5 { Menace de mat en a8. Les Noirs abandonnent. [%cal Ga5a8] }
      25... Kd8 { Le roi s'enfuit. }
      26. Rd1+ { La deuxième tour l'attend. }
      26... Rd2 { Un sacrifice pour bloquer. }
      27. Bxd2 { Pris. }
      27... cxd2+ { Repris. }
      28. Rxd2+ { Les Blancs ont la qualité et un pion de plus, et b6 menace toujours. Quand le roi adverse est du côté de ta majorité, tes pions n'ont pas besoin de faire dame : ils donnent mat. }`,
    ),
    chapter(
      "La percée : deux contre un",
      "4k3/p7/8/PP6/8/8/8/4K3 w - - 0 1",
      `{ La forme la plus simple. Deux pions contre un, tous près de la promotion. Le roi noir est trop loin pour aider. Trouve le coup qui force le passage. [%csl Ga5,Gb5,Ya7] }
      1. b6 { On offre un pion pour détourner le pion a7. [%cal Gb5b6] }
      ( 1. a6 { Gagne aussi : le pion b passe derrière. } )
      ( 1. Kd2 { Trop lent. Tous les coups de roi laissent la nulle. } )
      1... axb6 { Les Noirs prennent. }
      2. a6 { Et surtout pas axb6 ! Le pion a n'a plus personne devant lui. [%cal Ga6a8] }
      2... Kd7 { Le roi court. }
      3. a7 { Une case d'avance. Il fera dame au coup suivant. Quand le roi adverse est loin, un pion de majorité vaut le prix d'un autre pion. }`,
    ),
    chapter(
      "Le pion passé éloigné",
      "8/8/4kp2/6p1/P3K1P1/5P2/8/8 w - - 0 1",
      `{ Le résultat naturel d'une majorité : un pion passé loin des rois. Ici, le pion a4. Il ne fera probablement jamais dame. Son travail est d'attirer le roi noir. [%csl Ga4] }
      1. a5 { Le pion part. [%cal Ga5a8] }
      1... Kd6 { Le roi noir doit y aller. }
      2. a6 { Encore plus loin. }
      2... Kc6 { Il s'éloigne de l'aile roi. }
      3. Kf5 { Pendant ce temps, le roi blanc entre. [%csl Gf5] }
      3... Kb6 { Les Noirs vont chercher le pion. }
      4. Kxf6 { Un pion. }
      4... Kxa6 { Un pion chacun, mais regarde où sont les rois. }
      5. Kxg5 { Deux. [%csl Ga6,Gg5] }
      5... Kb6 { Il doit traverser presque tout l'échiquier. }
      6. Kf6 { Le roi escorte le pion g. }
      6... Kc7 { Trop tard. }
      7. g5 { En avant. }
      7... Kd8 { Le roi noir vise f8. }
      8. Kg7 { La case est prise. Le pion fera dame. Un pion passé éloigné est un appât : donne-le au bon moment. }`,
    ),
    chapter(
      "La faute typique : pousser trop tôt",
      "4k3/1p6/8/8/PP6/8/8/4K3 w - - 0 1",
      `{ Encore deux pions contre un, mais loin de la promotion. Cette fois, avancer un pion tout de suite gâche le gain. Pourquoi ? Le roi noir a le temps de revenir. [%csl Ga4,Gb4,Yb7] }
      1. Kd2 { Le roi d'abord. Le pion attendra. [%cal Gd2c3] }
      ( 1. b5 { La poussée naturelle. } 1... b6 { Les Noirs bloquent les deux pions. } 2. a5 { On essaie de percer. } 2... bxa5 { Pris. } 3. b6 { Le pion passe. } 3... Kd7 { Mais le roi noir est là. } 4. b7 { Encore. } 4... Kc7 { Nulle. } )
      ( 1. a5 { L'autre poussée. } 1... Kd7 { Le roi revient. } 2. b5 { Deuxième pion. } 2... Kd6 { Il s'approche. } 3. a6 { La percée. } 3... bxa6 { Pris. } 4. bxa6 { Repris. } 4... Kc6 { Le roi noir est dans les temps. } 5. a7 { Encore. } 5... Kb7 { Nulle. } )
      1... Kd7 { Le roi noir arrive. }
      2. Kc3 { Le roi blanc aussi. Ses pions sont encore protégés et mobiles. }
      2... b6 { Les Noirs empêchent a5 et b5 de se soutenir. }
      3. Kd3 { Le seul coup qui gagne. Le roi garde la distance avec le roi noir. [%csl Gd3] }
      3... Kc6 { Il s'approche. }
      4. Ke4 { Et maintenant on passe par l'autre côté. [%cal Ge4e5] }
      4... Kd6 { Les Noirs se remettent en face. }
      5. Kd4 { L'opposition : ils doivent céder. [%csl Yd4,Yd6] }
      5... Kc6 { Un côté s'ouvre. }
      6. Ke5 { Le roi avance. }
      6... Kd7 { En face. }
      7. Kd5 { Encore l'opposition. }
      7... Kc7 { Même résultat. }
      8. Ke6 { Une rangée de plus. }
      8... Kc6 { Les Noirs s'accrochent. }
      9. b5+ { Maintenant le pion avance : avec échec et avec un roi actif. [%csl Gb5] }
      9... Kc7 { Il recule. }
      10. Ke7 { Le roi contourne. }
      10... Kb8 { Il protège son pion de loin. }
      11. Kd6 { On approche de b6. }
      11... Kb7 { Il le défend. }
      12. Kd7 { Le roi noir va manquer de coups. }
      12... Kb8 { Il doit lâcher. }
      13. Kc6 { Attaque. [%cal Gc6b6] }
      13... Kc8 { Trop tard. }
      14. Kxb6 { Deux pions contre zéro. Le roi avant les pions : c'est la règle dès que la promotion est loin. }`,
    ),
    chapter(
      "À retenir",
      "4k2r/pb3pp1/1p2p3/4q2p/2P5/7Q/PP2BPPP/3R2K1 w k - 1 22",
      `{ Une majorité sert à fabriquer un pion passé. Avance d'abord le pion qui n'a pas d'adversaire en face.

      Échange les pièces : moins il en reste, plus le pion passé compte. Amène ton roi. Pousse en bloc.

      Près de la promotion, sacrifie un pion pour passer. Loin d'elle, joue ton roi.

      Dernier test : Larsen – Pozzi, 1990. Trois pions contre deux à l'aile dame. Quel échange aide les Blancs ? Trait aux Blancs. [%csl Ga2,Gb2,Gc4] }
      22. Bf3 { Échanger le fou b7, bien placé. [%cal Gf3b7] }
      22... Bxf3 { Les Noirs acceptent. }
      23. Qxf3 { La dame prend la grande diagonale et vise a8. [%cal Gf3a8] }
      23... O-O { Le roi se met à l'abri. }
      24. b3 { Les pions se soutiennent. c4 est protégé. }
      24... g6 { Un peu d'air. }
      25. g3 { De l'air aussi. La tour d1 est libre de partir. }
      25... Qb2 { La dame attaque a2. }
      26. a4 { Le pion avance. [%csl Ga4,Gb3,Gc4] }
      26... Qc2 { Elle s'égare. Le retour en e5 tenait mieux. }
      27. Rd7 { La tour entre en septième rangée. [%cal Gd7a7,Gd7f7] }
      27... e5 { Les Noirs cherchent de l'activité. }
      28. Re7 { Attaque sur e5. Les Noirs abandonnent, un peu tôt. }
      28... e4 { Le pion avance pour chasser la dame. }
      29. Rxe4 { Un pion. }
      29... Qd2 { La dame s'active. }
      30. Re7 { Retour en septième. Le pion a7 est attaqué. [%cal Ge7a7] }
      30... a5 { Il se met à l'abri. }
      31. h4 { Le roi blanc aura une case. }
      31... Qd4 { Elle se centralise. }
      32. Kh2 { Un pion de plus, une tour en septième et une majorité prête à avancer. Le gain demande encore du travail, mais un seul camp joue. }`,
    ),
  ],
};
