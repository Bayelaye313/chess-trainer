import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur le sacrifice positionnel de qualité, et ce qu'il doit rapporter.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const SACRIFICE_QUALITE: CourseTree = {
  chapters: [
    chapter(
      "Pour une case",
      "r3q1k1/p3rppp/2n3b1/1p2P3/2pP1QB1/P1P5/1B4PP/4RRK1 b - - 0 23",
      `{ Reshevsky – Petrosian, Zurich 1953. La qualité, c'est une tour contre un cavalier ou un fou. Ici, les Blancs ont deux pions au centre et deux tours prêtes à pousser. Le cavalier noir rêve de d5, mais il n'a pas le temps d'y aller. Trait aux Noirs. [%csl Yd5,Re5,Rd4] }
      23... a5 { Les Noirs préparent b4. }
      24. Re3 { Les Blancs préparent e6 et la suite. [%cal Ge5e6] }
      24... Rd8 { La tour regarde d4. }
      25. Rfe1 { Tout est derrière le pion e. S'il avance, les pièces noires étouffent. [%cal Ge1e5,Ge5e6] }
      25... Re6 { Le coup le plus célèbre de Petrosian. La tour se met en prise pour bloquer e5 et libérer e7. [%csl Ge6] [%cal Gc6e7,Ge7d5] }
      26. a4 { Les Blancs ne se pressent pas. }
      26... Ne7 { Le cavalier part vers d5. [%cal Ge7d5] }
      27. Bxe6 { La qualité est prise. }
      27... fxe6 { Compte ce que les Noirs ont : la case d5, un pion c4 solide, un blocage total. [%csl Gd5,Gc4] }
      28. Qf1 { Pression sur c4. }
      28... Nd5 { Le cavalier est arrivé. Il vaut bien une tour. Il ne peut être chassé par aucun pion. [%csl Gd5] }
      29. Rf3 { La tour cherche une ligne. }
      29... Bd3 { Le fou s'installe devant la dame. [%cal Gd3f1] }
      30. Rxd3 { Reshevsky rend la qualité pour casser le blocage. }
      30... cxd3 { Pris. }
      31. Qxd3 { Un pion de plus pour les Blancs, mais le cavalier domine le fou. }
      31... b4 { Les Noirs créent un pion passé. }
      32. cxb4 { Échange. }
      32... axb4 { Reprise. Les deux camps ont un pion passé. }
      33. a5 { Celui des Blancs avance. }
      33... Ra8 { La tour l'arrête. [%cal Ga8a5] }
      34. Ra1 { Protection. }
      34... Qc6 { Blocage. }
      35. Bc1 { Le fou change de diagonale. }
      35... Qc7 { Attaque de a5. }
      36. a6 { Il avance. }
      36... Qb6 { Bloqué, et d4 est visé. [%cal Gb6d4] }
      37. Bd2 { Attaque de b4. }
      37... b3 { Le pion avance. }
      38. Qc4 { Attaque de b3. }
      38... h6 { Un trou pour le roi. }
      39. h3 { Pareil. }
      39... b2 { Une case de la dame. }
      40. Rb1 { Bloqué. [%csl Yb1] }
      40... Kh8 { Attente. }
      41. Be1 { Nulle. Les Noirs étaient menacés d'étouffement. Une tour donnée, et plus rien ne passait. }`,
    ),
    chapter(
      "Pour détruire la structure",
      "2rq1rk1/p2bppbp/3p1np1/1p2n3/3NP1PP/2N1BP2/PPPQ4/1K1R1B1R w - - 0 14",
      `{ Boleslavsky – Geller, Zurich 1953. La sicilienne dragon encore. Regarde le cavalier c3 : il protège e4 et le roi. Les Noirs échangent leur tour contre lui. Trait aux Blancs. [%csl Rc3] [%cal Gc8c3] }
      14. Bh6 { Les Blancs échangent le fou. h5 d'abord était plus fort. }
      14... Bxh6 { La dame est attirée loin du roi. }
      15. Qxh6 { Elle est loin, en effet. }
      15... Rxc3 { Voilà. La tour prend le défenseur. [%csl Gc3] }
      16. bxc3 { La structure est brisée : trois pions isolés à l'aile dame. [%csl Ra2,Rc2,Rc3] }
      16... Qa5 { Attaque de c3 et a2. [%cal Ga5c3,Ga5a2] }
      17. Qe3 { La dame revient en catastrophe. L'attaque blanche s'arrête. }
      17... Qa3 { Les Noirs entrent. }
      18. h5 { Les Blancs essaient encore. }
      18... b4 { Et eux aussi. [%cal Gb4c3] }
      19. Qc1 { Les Blancs proposent l'échange. }
      19... Qxc3 { Refusé, avec un pion. }
      20. Qb2 { Encore. }
      20... Rc8 { La dernière pièce arrive. [%cal Gc8c2] }
      21. hxg6 { Échange. }
      21... Qxb2+ { Cette fois, oui. La finale est bonne aussi. }
      22. Kxb2 { Reprise. }
      22... hxg6 { Tour contre cavalier et pion, et des pions blancs faibles partout. [%csl Ra2,Rc2,Rf3] }
      23. a3 { L'erreur. Ra1 tenait mieux. }
      23... bxa3+ { Pris. }
      24. Kxa3 { Reprise. }
      24... Nxf3 { Une petite combinaison. }
      25. Nxf3 { Pris. }
      25... Rc3+ { Un double. [%cal Gc3a3,Gc3f3] }
      26. Kb2 { Le roi attaque la tour. }
      26... Rxf3 { Les Noirs ont deux pions pour la qualité. }
      27. e5 { L'erreur. g5 résistait mieux. }
      27... Nxg4 { Encore un pion. }
      28. Be2 { Attaque de la tour et du cavalier. }
      28... Rf2 { La tour garde tout. [%cal Gf2e2] }
      29. Bxg4 { Échange. }
      29... Bxg4 { Reprise. }
      30. Rdf1 { Une erreur. Rd4 valait mieux. }
      30... Rxf1 { Échange. }
      31. Rxf1 { Reprise. }
      31... dxe5 { Un fou et cinq pions contre une tour et un pion. }
      32. c4 { Le seul espoir. }
      32... Kf8 { Le roi approche. }
      33. Ra1 { Attaque de a7. [%cal Ga1a7] }
      33... Bf3 { Le fou garde la grande diagonale. }
      34. c5 { Il avance. }
      34... g5 { Les Noirs aussi. }
      35. Rxa7 { Un pion. }
      35... g4 { Le pion ne s'arrête pas. [%cal Gg4g3] }
      36. Ra3 { La tour recule. }
      36... Ke8 { Le roi vient surveiller c5. }
      37. Kc1 { Le roi blanc court. }
      37... f5 { Trois pions liés. [%csl Ge5,Gf5,Gg4] }
      38. Kd2 { Il court toujours. }
      38... f4 { Ils avancent. }
      39. Ra6 { Contre-attaque. }
      39... g3 { Encore. }
      40. Ke1 { Le roi arrive. }
      40... Be4 { Les Blancs abandonnent. }
      41. Ra3 { S'ils attendent, }
      41... Bc6 { le fou garde le pion c et la grande diagonale. Les pions noirs décident. La tour donnée au quinzième coup a cassé trois choses : le roi, les pions c et e4. }`,
    ),
    chapter(
      "Pour le roi",
      "3rr1k1/1p1nppbp/1qp2np1/p7/P2P4/1P3BNP/1BP1QPP1/R4RK1 w - - 3 15",
      `{ Karpov – Larsen, Tilburg 1979. Le cavalier noir vient en e6, un bon défenseur. Karpov donne une tour pour lui et pour un pion. Trait aux Blancs. [%csl Re6] }
      15. Rfe1 { Contre e7. [%cal Ge1e7] }
      15... Nf8 { Le cavalier va en e6. }
      16. Qc4 { La dame surveille e6 et f7. }
      16... Ne6 { Il attaque d4. }
      17. Rxe6 { Le défenseur disparaît. [%csl Ge6] }
      17... fxe6 { Pris. }
      18. Qxe6+ { Un pion, un échec, et les cases blanches. Karpov n'a pas de mat. Il a du temps. [%csl Gg6,Gf7] }
      18... Kh8 { Le roi se cache. }
      19. Re1 { La dernière pièce. Règle d'or : après un sacrifice, tout le monde joue. }
      19... Qb4 { Contre la tour. }
      20. h4 { Le pion va ouvrir. [%cal Gh4h5] }
      20... Qd6 { Larsen veut les dames. }
      21. Qh3 { Karpov refuse. }
      21... e6 { Un pion solide. }
      22. h5 { L'ouverture. [%cal Gh5g6] }
      22... gxh5 { Pris. }
      23. Re5 { La tour monte. [%cal Ge5h5] }
      23... Re7 { Défense. }
      24. Qh4 { Encore une pièce vers h5. }
      24... Rf8 { Contre-jeu sur f. }
      25. Nxh5 { Reprise. }
      25... Nxh5 { Échange. }
      26. Rxh5 { La colonne h. [%cal Gh5h7] }
      26... Bf6 { La dame est attaquée. }
      27. Qe4 { Vers h7. [%cal Ge4h7] }
      27... Rd8 { Pression sur d4. }
      28. Rxa5 { Un pion. Deux pions pour la qualité. }
      28... Bxd4 { Un pion pour les Noirs. Tout est égal, ou presque. }
      29. Bc1 { Le fou garde sa force. Échanger aiderait le camp qui a une tour en plus. }
      29... Rf7 { Défense. }
      30. Rh5 { Retour vers h7. }
      30... Bf6 { Défense. }
      31. Be3 { Vers d4. }
      31... Bd4 { Refus. }
      32. Bg5 { Une autre route. }
      32... Rg8 { Défense. }
      33. Kf1 { Un coup tranquille : f2 n'est plus une cible avec échec. }
      33... c5 { Une imprécision. e5 était plus solide. La case e5 est libre. [%csl Ye5] }
      34. Bc1 { Le fou recule. Bf4 était plus direct. }
      34... Qa6+ { Un échec. }
      35. Kg1 { Paré. }
      35... b5 { Le pion attaque a4, mais la dame reste loin de son roi. Qd6 valait mieux. }
      36. Bf4 { Vers e5. [%cal Gf4e5] }
      36... bxa4 { Trop lent. }
      37. Be5+ { Karpov échange le défenseur des cases noires. Reprendre d'abord en a4 était plus précis. [%csl Ge5] }
      37... Bxe5 { Échange. }
      38. Qxe5+ { La dame prend la diagonale. [%cal Ge5h8] }
      38... Rgg7 { Un clouage. }
      39. Rg5 { Deux pièces contre la tour g7. [%cal Gg5g7,Ge5g7] }
      39... axb3 { La faute finale. Il fallait ramener la dame en b6. }
      40. Qb8+ { Les Noirs abandonnent. }
      40... Qc8 { S'ils bouchent, }
      41. Qxc8+ { la dame tombe. }
      41... Rf8 { Bouché. }
      42. Qxf8+ { Encore pris. }
      42... Rg8 { Bouché. }
      43. Rxg8# { Mat. Pendant vingt coups, Karpov n'a rien menacé de décisif. Il a seulement mieux joué avec ses pièces. }`,
    ),
    chapter(
      "Pour la paire de fous",
      "4kb1r/1prb1p2/pNnppp2/7p/5P2/qNPB4/P2Q2PP/R4R1K w k - 6 20",
      `{ Short – Kasparov, championnat du monde, Londres 1993. Kasparov a deux pions de plus, mais son roi est au centre. Short attaque. Kasparov va donner une tour pour garder ses fous. Trait aux Blancs. [%cal Gb6c4] }
      20. Rae1 { Les Blancs visent le roi e8. }
      20... Ne7 { Le cavalier défend. }
      21. Nc4 { Attaque de la dame et de d6. [%cal Gc4a3,Gc4d6] }
      21... Rxc4 { Sans hésiter. [%csl Gc4] }
      22. Bxc4 { Pris. Les Noirs ont deux pions pour la qualité, deux fous et un centre compact. [%csl Gd7,Gf8] }
      22... h4 { Un pion vers le roi. [%cal Gh4h3] }
      23. Bd3 { Le fou recule. }
      23... f5 { Le fou f8 aura une diagonale. [%cal Gf8g7,Gg7c3] }
      24. Be2 { Recul. }
      24... Bg7 { Le voilà. [%cal Gg7c3] }
      25. c4 { Les Blancs s'éloignent de lui. }
      25... h3 { Un clou devant le roi. [%csl Gh3] }
      26. g3 { Fermé, mais les cases blanches sont ouvertes. [%csl Rf3,Rg2] }
      26... d5 { Pour l'autre fou. }
      27. Bf3 { Défense. }
      27... dxc4 { Un pion. }
      28. Re3 { Une imprécision. Rd1 était mieux. }
      28... c3 { Tentant, mais Ba4 était plus fort. }
      29. Rxc3 { Short rend la qualité. }
      29... Bxc3 { Pris. }
      30. Qxc3 { Chacun a une tour, un fou et un cavalier. Mais les Noirs ont gardé leurs deux pions de plus. }
      30... O-O { Le roi est à l'abri. }
      31. Rg1 { Attente. }
      31... Rc8 { La tour prend la colonne. }
      32. Qf6 { La dame entre. [%csl Yf6] }
      32... Bc6 { Échange du défenseur des cases blanches. }
      33. Bxc6 { Accepté. }
      33... Rxc6 { Le roi h1 est nu sur sa diagonale. [%csl Rh1] }
      34. g4 { Contre-attaque. }
      34... Ng6 { Défense. }
      35. gxf5 { Ouverture. }
      35... exf5 { Reprise. }
      36. Qxf5 { Un pion. }
      36... Qxa2 { Un pion aussi. La dame regarde aussi h2. [%cal Ga2h2] }
      37. Qxh3 { Protection. }
      37... Qc2 { Attaque du cavalier b3. [%cal Gc2b3] }
      38. f5 { Attaque du cavalier g6. }
      38... Rc3 { La dame et le cavalier sont attaqués. [%cal Gc3h3,Gc3b3] }
      39. Qg4 { La faute. Nd4 résistait mieux. }
      39... Rxb3 { Le cavalier tombe. }
      40. fxg6 { Repris. }
      40... Qc6+ { Les Blancs abandonnent. }
      41. Qg2 { S'ils bouchent, }
      41... Qxg2+ { les dames partent. }
      42. Kxg2 { Reprise. }
      42... fxg6 { Une finale de tours avec trois pions contre un. Le sacrifice n'a pas gagné seul. Il a donné à Kasparov une position facile à jouer. }`,
    ),
    chapter(
      "Pour simplifier",
      "r1q2rk1/p2p1ppp/1pn2b2/2pR4/Q1P5/6P1/PP1BPPNP/R5K1 w - - 3 16",
      `{ Benko – Keres, Piatigorsky Cup, Los Angeles 1963. Les pions blancs vont être doublés. Keres veut les attaquer tous, et il est prêt à payer pour cela. Trait aux Blancs. [%csl Gc6,Yd5] }
      16. Bc3 { Échange des fous. }
      16... Bxc3 { Accepté. }
      17. bxc3 { Les pions c sont doublés. [%csl Rc3,Rc4] }
      17... Re8 { La colonne e. [%cal Ge8e2] }
      18. Ne3 { Le cavalier bouche. }
      18... Rxe3 { Il saute. [%csl Ge3] }
      19. fxe3 { Pris. Regarde les pions blancs : c3, c4, e2, e3. [%csl Rc3,Rc4,Re2,Re3] }
      19... Qe8 { Vers e3. [%cal Ge8e3] }
      20. Qc2 { Défense. }
      20... Qxe3+ { Un pion, avec échec. }
      21. Kh1 { Le roi est au coin. }
      21... Ne5 { Le cavalier a une case magnifique. Il attaque c4. [%csl Ge5] [%cal Ge5c4] }
      22. Rf1 { Contre-jeu. }
      22... Re8 { Développement. }
      23. Rf4 { Défense de c4. Les tours blanches n'attaquent rien. }
      23... f6 { Le cavalier est solide. [%cal Gf6e5] }
      24. Qe4 { L'erreur. Il fallait jouer la tour en e4. }
      24... Ng6 { Les dames se font face, et la tour f4 est attaquée. [%cal Gg6f4] }
      25. Qxe3 { Échange. }
      25... Rxe3 { Reprise. }
      26. Rxd7 { Un pion. }
      26... Nxf4 { La qualité revient. }
      27. gxf4 { Pris. }
      27... Rxe2 { Une finale de tours. Les Noirs ont les meilleurs pions. }
      28. Rxa7 { Un pion. }
      28... Rf2 { Attaque de f4. }
      29. Rb7 { Attaque de b6. }
      29... Rxf4 { Un pion. }
      30. Rxb6 { Un pion. }
      30... Rxc4 { Un pion encore. Les Noirs ont trois pions liés à l'aile roi. [%csl Gf6,Gg7,Gh7] }
      31. Rb3 { Défense passive. }
      31... Kf7 { Le roi vient. }
      32. Kg2 { Lui aussi. }
      32... g5 { Les pions avancent. }
      33. Kf3 { Le roi les freine. }
      33... Ke6 { Centralisation. }
      34. Ra3 { La tour soutient le pion a. }
      34... h5 { Deux pions liés. }
      35. Ke2 { Le roi va vers c. }
      35... Rh4 { Attaque de h2. [%cal Gh4h2] }
      36. Ra6+ { Un échec. }
      36... Ke5 { Le roi avance. }
      37. a4 { La course. }
      37... c4 { Ce pion va soutenir une tour en d3. [%csl Gc4] }
      38. Rc6 { Attaque de c4. }
      38... Rxh2+ { Un pion. }
      39. Ke3 { Le roi avance. }
      39... Rh3+ { Un échec. }
      40. Kd2 { Il recule. }
      40... Rd3+ { La tour est protégée par c4. [%cal Gc4d3] }
      41. Kc2 { Loin des pions. C'était le but. }
      41... h4 { Il court. }
      42. Rxc4 { Un pion. }
      42... Rd8 { Les Blancs abandonnent. }
      43. Rc7 { Si la tour revient, }
      43... Kf4 { le roi accompagne ses pions. }
      44. a5 { Le pion a court. }
      44... h3 { Le pion h court plus vite. La qualité n'a été donnée que huit coups. C'est assez pour ruiner une structure. }`,
    ),
    chapter(
      "Pour entrer sur les cases blanches",
      "r3rn2/ppqbbpk1/2p2n1p/3Pp3/2P1P3/2N1B2P/PP1N2B1/2RQ1RK1 w - - 0 17",
      `{ Botvinnik – Tartakower, Nottingham 1936. Un cavalier blanc va arriver en d6. Il manque une seule chose : retirer f6, qui garde les cases blanches et le roi. Trait aux Blancs. [%csl Rf6,Gd6] [%cal Gf1f6] }
      17. c5 { Le pion prépare d6 pour un cavalier. [%csl Gd6] }
      17... cxd5 { Échange. }
      18. Nxd5 { Attaque de la dame, de e7 et de f6. [%cal Gd5c7,Gd5e7,Gd5f6] }
      18... Qc6 { L'erreur. Qd8 était plus prudent. }
      19. Nc4 { L'autre cavalier vient. [%cal Gc4d6,Gc4e5] }
      19... Ng6 { Défense de e5. }
      20. Nd6 { Il est installé. [%csl Gd6] }
      20... Be6 { Les Noirs veulent échanger d5. }
      21. Nxe7 { Un échange d'abord. }
      21... Nxe7 { Reprise. Le cavalier f6 est la clé de la défense. [%csl Rf6] }
      22. Rxf6 { Le voilà parti. L'ordinateur préfère le calme Qf3, mais le sacrifice gagne aussi. [%csl Gf6] }
      22... Kxf6 { Le roi doit sortir. }
      23. Qh5 { La dame entoure le roi. [%cal Gh5h6,Gh5e5] }
      23... Ng6 { Une défense. }
      24. Nf5 { Le cavalier attaque h6 et g7. [%cal Gf5h6,Gf5g7] }
      24... Rg8 { L'erreur. Bxa2 se défendait mieux. }
      25. Qxh6 { Un pion, et g7 et g5 sont visés. [%cal Gh6g5] }
      25... Bxa2 { Les Noirs cherchent de l'air. }
      26. Rd1 { La colonne d. [%cal Gd1d6] }
      26... Rad8 { Contestée. }
      27. Qg5+ { Un échec. }
      27... Ke6 { Le roi s'aventure au milieu. }
      28. Rxd8 { Une tour tombe. }
      28... f6 { La dame est attaquée. }
      29. Rxg8 { Une deuxième tour. }
      29... Nf4 { Un dernier piège. }
      30. Qg7 { Les Noirs abandonnent. [%cal Gg7e7] }
      30... Bb1 { S'ils attendent, }
      31. Qe7# { c'est mat. Une tour contre un cavalier : peu importe le prix, si le roi n'a plus de gardien. }`,
    ),
    chapter(
      "À retenir",
      "5rk1/1b2ppbp/q2p1np1/1np2P2/1p2P1P1/1P1PBN1P/r1P1NQB1/2R2RK1 w - - 1 20",
      `{ Avant de donner la qualité, nomme ce que tu gagnes : une case, une structure brisée, un défenseur supprimé.

      Après, ne cours pas récupérer le matériel. Amène tes pièces, évite les échanges de tours.

      Dernier test : Spassky – Geller, Soukhoumi 1968. Après Na3, tous les Noirs sont à gauche. Quelle pièce défend seule leur roi ? Trait aux Blancs. [%csl Rf6] }
      20. fxg6 { Ouverture de la colonne f. }
      20... hxg6 { Reprise. }
      21. Ng5 { Le cavalier vise f7. La tour f1 regarde f6. [%cal Gg5f7,Gf1f6] }
      21... Na3 { L'erreur. Qa7 défendait mieux. Les Noirs visent c2. }
      22. Qh4 { Vers h7. [%cal Gh4h7] }
      22... Rc8 { Encore c2. }
      23. Rxf6 { La réponse : le cavalier f6. [%csl Gf6] }
      23... exf6 { Pris. Le pion f7 a perdu un voisin, et la dame peut entrer. [%cal Gh4h7] }
      24. Qh7+ { Elle entre. }
      24... Kf8 { Le roi s'enfuit. }
      25. Nxf7 { Un deuxième sacrifice. [%csl Gf7] }
      25... Rxc2 { Les Noirs continuent. Prendre f7 perdait aussi, sur Bh6. }
      26. Bh6 { Le fou et la dame attaquent g7. Le fou noir est perdu. [%cal Gh6g7,Gh7g7] }
      26... Rxc1+ { Un échec. }
      27. Nxc1 { Reprise. }
      27... Kxf7 { Le cavalier est pris. }
      28. Qxg7+ { Le fou tombe. }
      28... Ke8 { Le roi fuit. }
      29. g5 { Un coup calme. Le fou h6 est protégé, et f6 cède. }
      29... f5 { Les Noirs ferment. }
      30. Qxg6+ { Un pion. }
      30... Kd7 { Le roi continue. }
      31. Qf7+ { Un échec. }
      31... Kc6 { Il se met sur la diagonale du fou g2. [%cal Gg2c6] }
      32. exf5+ { Et elle s'ouvre. Les Noirs abandonnent. [%cal Gg2c6] }
      32... Kb6 { S'il recule, }
      33. Qxb7+ { les Blancs prennent le fou. }
      33... Qxb7 { Pris. }
      34. Bxb7 { Deux fous et un cavalier contre une tour et un cavalier, avec des pions passés. Tout est parti d'un seul cavalier supprimé en f6. }`,
    ),
  ],
};
