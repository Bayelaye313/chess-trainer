import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur les finales de tours pratiques : deux positions à connaître, puis la tour et le roi actifs.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const FINALES_TOURS: CourseTree = {
  chapters: [
    chapter(
      "Gagner : le pont de Lucena",
      "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1",
      `{ Première position à connaître par cœur. Le pion est à un pas de la dame, mais le roi blanc lui bouche la case. Il faut le faire sortir sans subir d'échecs sans fin. Trait aux Blancs. [%csl Gb7,Rb8] }
      1. Rd1+ { D'abord, on éloigne le roi noir de la colonne d. }
      1... Ke7 { Il ne peut pas aller en c7, à côté du pion. }
      2. Rd4 { Le coup clé : la tour se place sur la quatrième rangée. Tu vas voir pourquoi. [%csl Gd4] }
      ( 2. Kc7 { Sortir tout de suite ne suffit pas encore. } 2... Rc2+ { Échec. } 3. Kb6 { Le roi se rapproche. } 3... Rb2+ { Et les échecs continuent. Il faudra revenir et jouer la tour en d4. } )
      2... Ra1 { Les Noirs attendent. }
      3. Kc7 { Maintenant, le roi sort. }
      3... Rc1+ { Les échecs commencent. }
      4. Kb6 { Le roi descend, en gardant son pion. }
      4... Rb1+ { Encore. }
      5. Kc6 { Il descend toujours. }
      5... Rc1+ { Encore. }
      6. Kb5 { Une case de plus, et la tour d4 va servir. }
      6... Rb1+ { Le dernier échec. }
      7. Rb4 { Voilà le pont. La tour couvre le roi, et le pion va passer. [%csl Gb4] }
      7... Rxb4+ { Les Noirs n'ont pas mieux. }
      8. Kxb4 { Il ne reste que le pion. }
      8... Kd7 { Trop loin. }
      9. b8=Q { Une dame. Retiens les trois étapes : chasser le roi, la tour sur la quatrième rangée, puis descendre vers elle. }`,
    ),
    chapter(
      "Tenir : la défense de Philidor",
      "4k3/7R/r7/3KP3/8/8/8/8 w - - 0 1",
      `{ Deuxième position à connaître. Tu as un pion de moins, mais ton roi est devant lui. La tour noire garde la sixième rangée : le roi blanc ne peut pas avancer. Trait aux Blancs. [%csl Ga6,Ge8] [%cal Ga6h6] }
      1. Rb7 { Les Blancs attendent. }
      1... Rg6 { Les Noirs aussi. La tour ne quitte pas la sixième rangée. [%cal Gg6a6] }
      2. Ra7 { Encore une attente. }
      2... Rb6 { Rien ne passe. }
      ( 2... Rg1 { Quitter la rangée trop tôt est dangereux. } 3. Kd6 { Le roi blanc avance. Seule la tour en e1, derrière le pion, tenait encore. } 3... Rd1+ { Un échec ne sauve plus rien : } 4. Ke6 { le pion abrite le roi, et les Blancs gagnent. } )
      3. e6 { Le seul essai : prendre la sixième rangée avec le pion. Mais le roi blanc perd son abri. [%csl Re6] }
      3... Rb1 { C'est le signal ! La tour file au fond pour donner des échecs par derrière. [%csl Gb1] }
      4. Kd6 { Les Blancs menacent mat. [%cal Ga7a8] }
      4... Rd1+ { Mais les Noirs donnent échec. }
      5. Ke5 { Le roi cherche un abri. }
      5... Re1+ { Il n'y en a pas. }
      6. Kf6 { De l'autre côté ? }
      6... Rf1+ { Pareil. }
      7. Ke5 { Retour. }
      7... Re1+ { Encore. }
      8. Kd6 { Et encore. }
      8... Rd1+ { Nulle. La règle tient en une phrase : sixième rangée tant que le pion n'y est pas, puis tout au fond. }`,
    ),
    chapter(
      "Une tour active, un roi actif",
      "8/p2rk1pp/8/5p2/5R2/4P3/PP4PP/6K1 w - - 0 24",
      `{ Rubinstein – Lasker, Saint-Pétersbourg 1909. Les Blancs vont avoir un pion de plus. Mais regarde surtout qui a la tour active. Trait aux Blancs. [%cal Gf4f5] }
      24. Rxf5 { Un pion. La tour regarde aussi a5. }
      24... Rd1+ { Lasker veut l'activité. }
      25. Kf2 { Le roi monte, tant mieux. }
      25... Rd2+ { La deuxième rangée. [%csl Gd2] }
      26. Kf3 { Le roi continue. }
      26... Rxb2 { Le pion est repris. Tout paraît égal. }
      27. Ra5 { Voici le coup. La tour attaque a7 et force la tour noire à reculer. [%cal Ga5a7] }
      27... Rb7 { Défense passive. La tour noire ne quittera plus ce pion. [%csl Rb7] }
      28. Ra6 { La tour blanche coupe la sixième rangée. Le roi noir reste derrière. [%csl Ga6] }
      28... Kf8 { Il attend. }
      29. e4 { Le pion passé part, le roi derrière lui. }
      29... Rc7 { Attente. }
      30. h4 { L'aile roi avance aussi. }
      30... Kf7 { Attente. }
      31. g4 { Rubinstein ne se presse pas. }
      31... Kf8 { Que faire d'autre ? Si la tour quitte la septième rangée, a7 tombe. }
      32. Kf4 { Le roi monte. [%cal Gf4f5] }
      32... Ke7 { Le roi noir bouche. }
      33. h5 { Pour gagner la case g6. }
      33... h6 { Les Noirs l'empêchent, mais h6 devient une cible. [%csl Rh6] }
      34. Kf5 { Un roi en f5, un autre collé à ses pions. [%csl Gf5] }
      34... Kf7 { Il défend g6. }
      35. e5 { Le pion avance. }
      35... Rb7 { Attente. }
      36. Rd6 { La tour cherche la meilleure entrée. }
      36... Ke7 { Le roi attaque la tour. }
      37. Ra6 { Retour. Rubinstein répète, et les Noirs doivent encore trouver un coup. }
      37... Kf7 { Rien ne change. }
      38. Rd6 { La tour revient. }
      38... Kf8 { Cette fois, le roi recule. }
      39. Rc6 { Une attente. Les Noirs doivent trouver un coup, et tous affaiblissent. }
      39... Kf7 { Le roi revient. }
      40. a3 { Un petit coup de pion. Les Noirs abandonnent, avec un seul pion de moins. }
      40... a5 { Si le pion se sauve, }
      41. Ra6 { la tour l'attaque, avec h6. [%cal Ga6a5,Ga6h6] }
      41... Rb2 { Les Noirs cherchent enfin l'activité. }
      42. Ra7+ { Trop tard : échec. }
      42... Kg8 { Le roi recule. }
      43. Rxa5 { Un deuxième pion. }
      43... Kh7 { Le roi reste coincé. }
      44. e6 { Le pion avance. }
      44... Re2 { La tour passe derrière lui. }
      45. a4 { Un deuxième pion passé. }
      45... Rf2+ { Un échec. }
      46. Ke5 { Et le roi accompagne ses pions. La tour en a6, le roi en f5 : tout était là, avec autant de pions ou presque. }`,
    ),
    chapter(
      "Actif, même avec des pions de moins",
      "2r3k1/pp2rp1p/3R2p1/4p3/4R3/2P5/PP3PPP/6K1 b - - 0 23",
      `{ Tarrasch – Rubinstein, San Sebastián 1911. Même joueur, mais dans l'autre camp. Les Blancs doublent leurs tours. Rubinstein va donner ses pions de l'aile dame pour que sa tour et son roi jouent. Trait aux Noirs. }
      23... f5 { La tour e4 est attaquée, et les pions noirs avancent. [%cal Gf5e4] }
      24. Ra4 { Attaque de a7. }
      24... b6 { Défense. La colonne a reste bloquée. }
      25. g4 { Les Blancs cassent. }
      25... e4 { Rubinstein avance. Ce pion va gêner le roi blanc toute la partie. [%csl Ge4] }
      26. gxf5 { Échange. }
      26... gxf5 { Reprise. }
      27. Kf1 { Le roi approche. }
      27... Kf7 { Celui des Noirs aussi. }
      28. Rad4 { Les Blancs doublent sur la colonne d. }
      28... Re6 { Les Noirs veulent échanger. }
      29. Rd7+ { Refus, par un échec. a7 est attaqué. }
      29... Re7 { Proposition. }
      30. R4d5 { Les Blancs gagnent f5 ou a7. }
      30... Rxd7 { Échange. }
      31. Rxd7+ { La tour entre en septième. }
      31... Kg6 { Le roi garde f5. }
      32. Rxa7 { Un pion. }
      32... Rd8 { La réponse de Rubinstein : il ne défend pas b6. Il active sa tour. [%cal Gd8d2] }
      33. Ra6 { Attaque de b6. }
      33... Rd2 { La deuxième rangée. [%csl Gd2] }
      34. Rxb6+ { Deux pions de plus pour les Blancs. }
      34... Kg5 { Et le roi avance avec gain de temps. }
      35. Ke1 { Le roi blanc chasse la tour. }
      35... Rc2 { Elle reste sur la rangée, face à trois pions. [%cal Gc2b2,Gc2c3,Gc2f2] }
      36. Rb5 { Attaque de f5. }
      36... Kg4 { Le roi ne défend pas : il va chercher h2 et f2. }
      37. h3+ { Un pion donné pour dévier le roi. }
      37... Kxh3 { Pris. }
      38. Rxf5 { Les Blancs ont encore deux pions de plus. Compte plutôt les pièces actives. }
      38... Rxb2 { Un. }
      39. Rf4 { Attaque de e4. }
      39... Rxa2 { Deux. }
      40. Rxe4 { Un pion pour les Blancs. }
      40... h5 { Le pion passé part. [%cal Gh5h4] }
      41. c4 { Le leur aussi. }
      41... Kg2 { Le roi noir attaque f2. [%cal Gg2f2] }
      42. Rf4 { Défense. }
      42... Rc2 { La tour passe derrière le pion c. [%csl Gc2] }
      43. Rh4 { Attaque de h5. }
      43... Kf3 { Le roi retourne vers le pion c. }
      44. Kd1 { Attaque de la tour. }
      44... Rxf2 { Trois. Tout est repris. }
      45. c5 { Le dernier pion court. }
      45... Ke3 { Le roi noir revient. }
      46. Rxh5 { Pris. }
      46... Kd4 { Il tombera à son tour. Nulle. Rubinstein a eu jusqu'à deux pions de moins. Sa tour et son roi n'ont jamais été passifs. }`,
    ),
    chapter(
      "Le roi va chercher la victoire",
      "1r3k2/2R2pp1/3p2p1/8/3P4/P6P/r4P1K/2R5 w - - 0 39",
      `{ Spielmann – Rubinstein, Saint-Pétersbourg 1909. Le matériel est égal. Mais compte les faiblesses : a3, d4, f2 et h3 sont tous isolés. Les Noirs n'ont que d6. Trait aux Blancs. [%csl Ra3,Rd4,Rf2,Rh3] }
      39. R1c2 { Les Blancs échangent la tour active. }
      39... Rxc2 { Accepté. }
      40. Rxc2 { Il reste une tour chacun. }
      40... Ra8 { Elle attaque a3. [%cal Ga8a3] }
      41. Rc3 { La défense est passive. C'est déjà le problème. }
      41... Ra4 { Une position modèle : la tour attaque a3 et d4 à la fois. [%csl Ga4] [%cal Ga4a3,Ga4d4] }
      42. Rd3 { La tour garde les deux, donc elle ne peut plus bouger. }
      42... Ke7 { Pendant ce temps, le roi noir se promène. }
      43. Kg3 { Le roi blanc aussi. }
      43... Ke6 { Il monte. }
      44. Kf3 { Il défend. }
      44... Kd5 { Le roi est au centre et attaque d4. [%csl Gd5] }
      45. Ke2 { Les Blancs attendent. }
      45... g5 { Rubinstein prend de l'espace. h3 est fixé. }
      46. Rb3 { La tour essaie de sortir. }
      46... f6 { Un coup de sécurité. }
      47. Ke3 { Le roi remplace la tour. }
      47... Kc4 { Le roi attaque la tour b3 et d4. [%cal Gc4b3,Gc4d4] }
      48. Rd3 { Elle retourne à sa place. }
      48... d5 { d4 est bloqué pour toujours. [%csl Rd4] }
      49. Kd2 { Les Blancs attendent encore. }
      49... Ra8 { La tour change de route. }
      50. Kc2 { Attente. }
      50... Ra7 { Attente aussi : aux Blancs de se découvrir. }
      51. Kd2 { Ils reviennent. }
      51... Re7 { Vers e2. L'ordinateur préfère Rb7, mais le plan est bon. [%cal Ge7e2] }
      52. Rc3+ { Les Blancs donnent d4 pour libérer leur tour. }
      52... Kxd4 { Le premier pion. }
      53. a4 { Celui-ci court. }
      53... Ra7 { La tour l'arrête par devant. }
      54. Ra3 { La tour se met derrière : la bonne place. }
      54... Ra5 { Bloqué. [%csl Ra4] }
      55. Ra1 { Attente. }
      55... Kc4 { Le roi soutient son pion. }
      56. Ke3 { Le roi blanc bouche. }
      56... d4+ { Il avance. }
      57. Kd2 { Recul. }
      57... Rf5 { Une deuxième cible, en f2. [%cal Gf5f2] }
      58. Ke1 { Défense. }
      58... Kb4 { Le roi va prendre a4. [%cal Gb4a4] }
      59. Ke2 { Les Blancs surveillent d3 et f2. }
      59... Ka5 { Le roi garde a4 bloqué, et la tour est libre. }
      60. Ra3 { Défense de h3. }
      60... Rf4 { Pression. }
      61. Ra2 { Attente. }
      61... Rh4 { h3 tombe. [%cal Gh4h3] }
      62. Kd3 { Contre-attaque. }
      62... Rxh3+ { Un pion. }
      63. Kxd4 { Un pion. }
      63... Rh4+ { Un échec. }
      64. Kd3 { Recul. }
      64... Rxa4 { Et a4. Deux pions de plus. }
      65. Re2 { La tour cherche des échecs. }
      65... Rf4 { Le roi noir est loin : la tour garde l'aile roi en attendant. }
      66. Ke3 { Attaque de la tour. }
      66... Kb6 { Le roi rentre. }
      67. Rc2 { Le roi noir est coupé pour l'instant. }
      67... Kb7 { Il contourne. }
      68. Rc1 { Attente. }
      68... Ra4 { La tour se libère. }
      69. Rh1 { Imprécis. Kf3 résistait plus longtemps. }
      69... Kc6 { Le roi revient. }
      70. Rh7 { Attaque de g7. }
      70... Ra7 { Défense par la septième rangée. [%cal Ga7g7] }
      71. Ke4 { Le roi blanc entre. }
      71... Kd6 { Celui des Noirs est revenu. }
      72. Kf5 { Un dernier essai, qui perd tout de suite. }
      72... g6+ { L'échec découvre la tour a7 sur la tour h7. [%cal Ga7h7] }
      73. Kxg6 { Forcé ou presque. }
      73... Rxh7 { La tour tombe. }
      74. Kxh7 { Il ne reste que des pions. }
      74... Ke5 { Le roi noir défend f6 et vise f4. }
      75. Kg6 { Attaque des deux pions. }
      75... g4 { Les Blancs abandonnent. }
      76. Kh6 { Si le roi blanc tourne, }
      76... Kd4 { le roi noir s'approche de f2. }
      77. Kh5 { Attaque de g4. }
      77... f5 { Protégé. }
      78. Kh4 { Le roi est coincé au bord. }
      78... Ke5 { Le roi noir prend son temps. }
      79. Kh5 { Attente. }
      79... Ke4 { Et il va chercher f2. Une tour passive qui garde deux pions, un roi libre de voyager : voilà pourquoi le matériel égal ne suffisait pas. }`,
    ),
    chapter(
      "Le pion passé éloigné",
      "8/5p1k/5rpp/3R4/P2q3P/6P1/5PK1/8 w - - 0 50",
      `{ Alekhine – Capablanca, championnat du monde 1927, 34e et dernière partie. Les Blancs ont un pion passé en a4, loin des rois. Ce pion ne va pas gagner tout seul. Il va attirer les défenseurs. Trait aux Blancs. [%csl Ga4] }
      50. Rxd4 { Les dames disparaissent. Un pion de plus. }
      50... Kg7 { Le roi approche. }
      51. a5 { Le pion avance d'abord. }
      51... Ra6 { La tour le bloque par devant : une position passive. [%csl Ra6] }
      52. Rd5 { La tour le protège de côté. }
      52... Rf6 { Les Noirs cherchent f2. }
      53. Rd4 { Les Blancs réfléchissent. }
      53... Ra6 { Retour. }
      54. Ra4 { La règle de Tarrasch : la tour derrière le pion passé. Plus il avance, plus elle devient forte. [%csl Ga4] [%cal Ga4a5] }
      54... Kf6 { Le roi noir doit aller à gauche. }
      55. Kf3 { Le roi blanc aussi, pour l'instant. }
      55... Ke5 { Au centre. }
      56. Ke3 { Face à face. }
      56... h5 { Les Noirs fixent l'aile roi. }
      57. Kd3 { Vers le pion a. }
      57... Kd5 { Il suit. }
      58. Kc3 { Encore. }
      58... Kc5 { Il suit. }
      59. Ra2 { Un coup d'attente. Le roi noir doit céder un côté. [%csl Ga2] }
      59... Kb5 { Attaque de a5. }
      60. Kb3 { Les Blancs jouent avec le temps. }
      60... Kc5 { Retour. }
      61. Kc3 { Retour aussi. }
      61... Kb5 { La même position, mais Alekhine a compris. }
      62. Kd4 { Le roi change d'aile ! Le roi noir est trop loin pour le suivre. [%cal Gd4e5,Ge5f6] }
      62... Rd6+ { Un échec. }
      63. Ke5 { Il avance avec attaque. }
      63... Re6+ { Encore. }
      64. Kf4 { Vers g5. }
      64... Ka6 { Le roi noir remplace la tour devant le pion. Elle est libre, mais lui ne reviendra jamais. }
      65. Kg5 { Attaque de g6. [%cal Gg5g6] }
      65... Re5+ { Un échec. }
      66. Kh6 { Le roi est entré. [%csl Gh6] }
      66... Rf5 { Défense de f7 et attaque de f2. }
      67. f4 { Protégé. }
      67... Rc5 { Attente. }
      68. Ra3 { La tour garde g3. }
      68... Rc7 { Défense de f7. }
      69. Kg7 { Attaque de f7 et g6. [%cal Gg7f7,Gg7g6] }
      69... Rd7 { Défense. }
      70. f5 { Alekhine casse. L'ordinateur préfère Kf6, mais les Blancs gagnent toujours. }
      70... gxf5 { Pris. }
      71. Kh6 { Le roi vise h5. Rf3 était encore plus fort. }
      71... f4 { Un pion rendu pour ouvrir. }
      72. gxf4 { Repris. }
      72... Rd5 { La tour défend h5 et attaque a5. }
      73. Kg7 { Retour vers f7. }
      73... Rf5 { Défense. }
      74. Ra4 { La tour garde f4 et a5. [%cal Ga4f4] }
      74... Kb5 { Attaque de la tour. }
      75. Re4 { Elle part au bon moment. }
      75... Ka6 { Le roi revient au pion. }
      76. Kh6 { Attaque de h5. }
      76... Rxa5 { Le pion a tombe. Il a rempli sa mission : le roi noir est en a6. }
      77. Re5 { Un échange de tours gagnerait tout de suite. [%cal Ge5h5] }
      77... Ra1 { Les Noirs l'évitent. }
      78. Kxh5 { Un pion. Rxh5 était encore plus précis. }
      78... Rg1 { Pour couper le roi. }
      79. Rg5 { Refus. }
      79... Rh1 { La tour vise h4. }
      80. Rf5 { Vers f7. [%cal Gf5f7] }
      80... Kb6 { Le roi noir court enfin. }
      81. Rxf7 { Deux pions passés pour les Blancs. }
      81... Kc6 { Trop loin. }
      82. Re7 { Le roi noir est coupé par la colonne e. Capablanca abandonne, et Alekhine devient champion du monde. [%csl Ge7] }
      82... Kd6 { S'il attaque la tour, }
      83. Re4 { elle recule en gardant f4 et la colonne. }
      83... Kd5 { Il insiste. }
      84. Re8 { Elle s'éloigne. }
      84... Rf1 { Attaque de f4. }
      85. Kg5 { Le roi le garde. Le pion h va courir. La méthode : tour derrière le pion, le pion attire le roi, et ton roi change d'aile. }`,
    ),
    chapter(
      "À retenir",
      "8/pp2r1k1/2p1p3/3pP2p/1P1P1P1P/P5KR/8/8 w - - 0 48",
      `{ Une tour active vaut souvent plus qu'un pion. Place-la derrière le pion passé, ou là où elle attaque deux cibles.

      Puis fais jouer le roi. C'est lui qui gagne, presque à chaque fois.

      Dernier test : Capablanca – Eliskases, Moscou 1936. Les Blancs ont un pion e5 passé en puissance. Comment faire entrer le roi ? Trait aux Blancs. [%csl Gg3,Yf5] }
      48. f5 { La réponse : un pion pour ouvrir la route. [%csl Gf5] }
      48... exf5 { Pris. }
      49. Kf4 { Le roi entre par f5. [%cal Gf4f5] }
      49... Re6 { La tour bloque e5. Kf8 résistait mieux. }
      50. Kxf5 { Le roi attaque la tour. [%csl Gf5] }
      50... Rg6 { Elle s'active, mais libère le pion. }
      51. e6 { Le pion passé avance. }
      51... Rg4 { La tour attaque d4 et h4. }
      52. Ke5 { Le roi ne regarde pas derrière lui. [%csl Ge5] }
      52... Re4+ { Un échec. }
      53. Kd6 { Le roi avance encore. [%cal Gd6c6] }
      53... Rxd4 { Les Noirs prennent un pion. }
      54. Re3 { La tour derrière le pion passé. Les Noirs abandonnent. [%cal Ge3e6] }
      54... Re4 { S'ils échangent, }
      55. Rxe4 { les Blancs acceptent. }
      55... dxe4 { Reprise. }
      56. e7 { Le pion est imparable. }
      56... Kf7 { Le roi l'attaque. }
      57. Kd7 { Le roi blanc le protège. }
      57... Kg7 { Plus rien à faire. }
      58. e8=Q { Une dame. Le roi blanc a marché de g3 à d7, et la tour n'a joué que deux coups : derrière le pion, puis l'échange. }`,
    ),
  ],
};
