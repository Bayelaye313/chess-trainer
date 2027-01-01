import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur le hérisson : attendre derrière trois rangées de piquants, puis frapper par b5 ou d5.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const HERISSON: CourseTree = {
  chapters: [
    chapter(
      "Comment naît le hérisson",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Une partie anglaise. Les Noirs vont échanger leur pion c contre le pion d. Puis ils mettront quatre pions sur la sixième rangée. Compte-les. }
      1. c4 { Les Blancs visent d5. }
      1... c5 { Les Noirs visent d4. }
      2. Nf3 { Développement. }
      2... Nf6 { Développement. }
      3. Nc3 { Développement. }
      3... e6 { Le premier piquant. [%csl Ge6] }
      4. g3 { Le fou ira en g2. }
      4... b6 { Le deuxième. [%csl Gb6] }
      5. Bg2 { La grande diagonale. }
      5... Bb7 { Les Noirs s'y opposent. }
      6. O-O { Le roi à l'abri. }
      6... Be7 { Développement. }
      7. d4 { Les Blancs ouvrent. }
      7... cxd4 { Échange. }
      8. Qxd4 { La dame reprend. }
      8... d6 { Le troisième. [%csl Gd6] }
      9. Rd1 { Pression sur d6. }
      9... a6 { Le quatrième. b5 n'est plus une case blanche. [%csl Ga6] }
      10. b3 { Protection de c4. }
      10... Nbd7 { Le cavalier reste derrière, pour laisser la vue au fou b7. }
      11. e4 { Les Blancs prennent toute la place. }
      11... O-O { Voilà le hérisson : a6, b6, d6, e6. Rien ne dépasse, mais tout pique. Les Noirs attendent. Ils préparent deux coups : b5 et d5. Les Blancs ont l'espace, mais plus ils avancent, plus ils laissent de trous. [%csl Ga6,Gb6,Gd6,Ge6] [%cal Gb6b5,Gd6d5] }`,
    ),
    chapter(
      "L'attaque derrière les piquants",
      "r2qrbk1/1pp3pp/2n1bp2/p2np3/8/PP1PPN2/1BQNBPPP/R4RK1 w - - 2 13",
      `{ Fischer – Andersson, Siegen 1970. Ici, ce sont les Blancs qui ont le hérisson : a3, b3, d3, e3. Le roi noir a l'air tranquille. Fischer montre une idée devenue célèbre : roi au coin, tour en g1, pion g4. Trait aux Blancs. [%csl Ga3,Gb3,Gd3,Ge3] }
      13. Kh1 { Le roi libère g1. }
      13... Qd7 { Les Noirs se développent. Que craindre ? }
      14. Rg1 { La tour vient derrière g2. [%cal Gg1g7] }
      14... Rad8 { Le centre. }
      15. Ne4 { Le cavalier prend une bonne case. [%csl Ge4] }
      15... Qf7 { La dame se rapproche du roi. }
      16. g4 { L'attaque. Rien n'est ouvert au centre, donc le roi blanc ne risque rien. [%cal Gg4g5] }
      16... g6 { Défense. }
      17. Rg3 { On double. }
      17... Bg7 { Les Noirs se couvrent. }
      18. Rag1 { Deux tours sur la colonne g. [%cal Gg1g6] }
      18... Nb6 { Les Noirs visent b3. }
      19. Nc5 { Le cavalier attaque e6 et b7. [%cal Gc5e6,Gc5b7] }
      19... Bc8 { Recul. }
      20. Nh4 { L'autre vise g6 et f5. [%cal Gh4f5,Gh4g6] }
      20... Nd7 { Mieux valait Nd5. }
      21. Ne4 { Il évite l'échange. }
      21... Nf8 { Défense de g6. }
      22. Nf5 { Le cavalier s'offre. Si gxf5, gxf5 ouvre la colonne sur le roi. [%csl Gf5] }
      22... Be6 { Les Noirs refusent. }
      23. Nc5 { Le fou est attaqué. }
      23... Ne7 { Les Noirs voulaient échanger. Bc8 était plus sûr. }
      24. Nxg7 { Le défenseur du roi disparaît. }
      24... Kxg7 { Reprise. }
      25. g5 { La rupture. Le fou b2 vise le roi à travers e5 et f6. [%cal Gb2g7] }
      25... Nf5 { Un cavalier attaque la tour g3. }
      26. Rf3 { Elle se place face à f5 et f6. [%cal Gf3f5] }
      26... b6 { L'erreur. Kh8 était nécessaire. }
      27. gxf6+ { Ouverture. }
      27... Kh8 { Le roi recule. }
      28. Nxe6 { Échange. }
      28... Rxe6 { Reprise. }
      29. d4 { Maintenant le centre peut s'ouvrir. [%csl Gd4] }
      29... exd4 { Prise. }
      30. Bc4 { Un clouage sur la tour e6. Derrière elle, la dame. [%cal Gc4f7] }
      30... d3 { Les Noirs donnent un pion pour dévier. }
      31. Bxd3 { Pris. }
      31... Rxd3 { Un sacrifice désespéré. }
      32. Qxd3 { Accepté. }
      32... Rd6 { La dame est attaquée. }
      33. Qc4 { Elle propose l'échange. [%cal Gc4f7] }
      33... Ne6 { Refus. }
      34. Be5 { La tour est attaquée. [%cal Ge5d6] }
      34... Rd8 { Elle recule. }
      35. h4 { Le pion vient aider. [%cal Gh4h5] }
      35... Nd6 { Attaque de la dame. }
      36. Qg4 { Elle reste active. [%cal Gg4g6] }
      36... Nf8 { Défense de g6. }
      37. h5 { On frappe. }
      37... Ne8 { Attaque de f6. }
      38. e4 { Protection du centre. }
      38... Rd2 { Une tour active, seule. }
      39. Rh3 { Le roi est visé. [%cal Gh3h8] }
      39... Kg8 { Il s'écarte. }
      40. hxg6 { Prise. }
      40... Nxg6 { Reprise. }
      41. f4 { Les pions blancs avancent ensemble. }
      41... Kf8 { Le roi tente de fuir. }
      42. Qg5 { La dame menace partout. }
      42... Nd6 { Le cavalier bloque. }
      43. Bxd6+ { Les Noirs abandonnent. }
      43... Rxd6 { S'ils reprennent, }
      44. f5 { le cavalier g6 est perdu. [%cal Gf5g6] Le hérisson n'est pas passif. Il attend que l'aile roi soit mûre. }`,
    ),
    chapter(
      "Contre le hérisson : garder l'espace",
      "1qr1r1k1/1b3pb1/pp1p1np1/4n2p/1NP1PQ2/1PN3PP/P5B1/B2RR1K1 w - - 0 25",
      `{ Karpov – Gheorghiu, Leningrad 1977. Changement de camp. Karpov ne force rien. Il interdit b5 et d5, puis attend que les Noirs changent leur structure. Trait aux Blancs. [%csl Yb5,Yd5] }
      25. Rf1 { Un coup d'attente utile. }
      25... Qc7 { Les Noirs attendent aussi. }
      26. Kh1 { Le roi à l'abri d'un échec. }
      26... Re6 { Les Noirs préparent le doublement. }
      27. Qd2 { La dame garde d5 et d6. [%cal Gd2d6] }
      27... Rce8 { Pression sur e4. }
      28. Ncd5 { Le cavalier entre. [%csl Gd5] }
      28... Nxd5 { Les Noirs échangent. }
      29. cxd5 { Karpov reprend avec le pion. La case c6 est à lui. [%csl Gc6] }
      29... Rf6 { La tour attaque f1. }
      30. Rf4 { Échange proposé. }
      30... Rxf4 { L'erreur : la structure blanche s'améliore. Il fallait a5 pour chasser le cavalier. }
      31. gxf4 { Le cavalier e5 est attaqué. }
      31... Nd7 { Il recule. }
      32. Bxg7 { Échange des fous. }
      32... Kxg7 { Reprise. }
      33. Nc6 { L'avant-poste. Aucune pièce noire ne peut le chasser, sauf le fou b7. [%csl Gc6] }
      33... Kg8 { Attente. }
      34. e5 { Le centre avance. }
      34... Kh7 { Une imprécision. Kg7 défendait mieux. }
      35. Rc1 { La tour se place derrière le cavalier, face à la dame. [%cal Gc1c7] }
      35... dxe5 { La faute. La ligne va s'ouvrir. }
      36. Nxe5 { Le cavalier bouge et la tour attaque la dame. [%cal Gc1c7] }
      36... Qd6 { Elle fuit. }
      37. Nxf7 { Un pion, et la dame encore attaquée. [%cal Gf7d6] }
      37... Qf6 { Elle reste près du roi. }
      38. Ng5+ { Échec. }
      38... Kg8 { Le roi recule. }
      39. Rc7 { La septième rangée. [%cal Gc7b7,Gc7d7] }
      39... Nc5 { Le cavalier se sauve. }
      40. b4 { Il est chassé. [%cal Gb4c5] }
      40... Qd6 { Contre-attaque sur la tour. }
      41. Rf7 { Elle reste, et vise b7. Les Noirs abandonnent. [%cal Gf7b7] }
      41... Ne4 { S'ils échangent, }
      42. Nxe4 { les Blancs prennent. }
      42... Rxe4 { Reprise. }
      43. Rxb7 { Une pièce de plus. Contre le hérisson, la patience gagne aussi. Celui qui rompt au mauvais moment perd. }`,
    ),
    chapter(
      "Contre le hérisson : casser b6",
      "1qrr1bk1/1b1n1ppp/pp1ppn2/8/2PNP3/PPN2P2/3Q2PP/2R1RBBK w - - 1 24",
      `{ Anand – Illescas, Linares 1992. Les Noirs attendent. Anand cherche un pion à attaquer : b6. Il lui faut un fou en d4, un cavalier en a4, et la poussée c5. Trait aux Blancs. [%csl Rb6] }
      24. b4 { On prend l'espace à gauche. }
      24... Rc7 { Attente. }
      25. Nb3 { Le cavalier vise a5. [%cal Gb3a5] }
      25... Ba8 { Le fou se cache. }
      26. Na4 { L'autre vise b6. [%cal Ga4b6] }
      26... Bc6 { Les Noirs l'attaquent. }
      27. Nb2 { Il recule sans se fâcher. }
      27... Ba8 { Retour. }
      28. Bd4 { Le fou prend la diagonale de b6. [%cal Gd4b6] }
      28... Rdc8 { Pression sur c4. }
      29. Red1 { Défense tranquille. }
      29... Be7 { Attente. }
      30. Qf2 { La dame se range derrière le fou. [%cal Gf2b6] }
      30... Qb7 { Défense. }
      31. Na4 { Il revient. b6 est attaqué trois fois. [%cal Ga4b6,Gd4b6,Gf2d4] }
      31... Rb8 { L'erreur : le pion n'est pas assez protégé. }
      32. Nxb6 { Le piquant est arraché. [%csl Gb6] }
      32... Nxb6 { Prise. }
      33. Na5 { Le coup intermédiaire. La dame est attaquée, et le cavalier b6 reste en danger. [%cal Ga5b7] }
      33... Qa7 { Elle le défend, mais se cloue derrière lui. }
      34. c5 { Le cavalier cloué est attaqué par un pion. [%cal Gc5b6] }
      34... dxc5 { Prise. }
      35. bxc5 { Reprise. }
      35... Nc8 { Il s'échappe. }
      36. c6 { Le pion est passé et avance. La dame a7 est visée par le fou. [%csl Gc6] [%cal Gd4a7] }
      36... Rb6 { Les Noirs ferment la diagonale. Nb6 était un peu mieux. }
      37. Rb1 { La tour attaque la tour b6. }
      37... Rxb1 { L'erreur. Rendre du matériel en c6 était meilleur. }
      38. Rxb1 { Reprise. Les Noirs abandonnent. La dame est attaquée, et la colonne b est blanche. [%cal Gb1b8] }
      38... Nb6 { S'ils ferment encore, }
      39. Bxb6 { le fou prend. }
      39... Qb8 { Un clouage du fou. }
      40. Qb2 { Il est protégé. }
      40... Rxc6 { Le pion est pris. }
      41. Nxc6 { Et le cavalier reprend : une tour entière de plus. Un hérisson tient tant que b6 tient. }`,
    ),
    chapter(
      "Avec le hérisson : l'aile roi sans pions blancs",
      "r2r2k1/1bqnbpp1/pp1ppn1p/8/2P4B/P1N1PN2/1PQRBPPP/3R2K1 w - - 6 16",
      `{ Shipov – Ivanchuk, Las Vegas 1999. Le hérisson est noir. Les Blancs n'ont pas joué e4 : leur roi a peu d'espace pour se défendre. Ivanchuk échange, puis attaque. Trait aux Blancs. [%csl Ga6,Gb6,Gd6,Ge6] }
      16. Qb1 { Un coup d'attente. }
      16... Nc5 { Le cavalier regarde e4 et b3. [%cal Gc5e4] }
      17. Rc2 { Les Blancs couvrent. }
      17... Rac8 { Pression sur c4. }
      18. Nd4 { Les Blancs veulent échanger les fous. }
      18... Nce4 { La bonne case. [%csl Ge4] }
      19. Bf3 { Le fou s'oppose. }
      19... Nxc3 { Échange. }
      20. Rxc3 { Reprise. }
      20... Bxf3 { Et le fou emporte la structure. }
      21. gxf3 { Voilà le tournant. Le roi blanc n'a plus de pion g. [%csl Rf3,Rh2] }
      21... Qb7 { La dame prend la grande diagonale. [%cal Gb7f3] }
      22. Kg2 { Le roi défend f3 lui-même. }
      22... g5 { L'attaque des piquants. Le fou est chassé. [%cal Gg5h4] }
      23. Bg3 { Il recule. }
      23... g4 { On ouvre la diagonale. [%cal Gg4f3] }
      24. h3 { La faute. Il fallait e4 pour la fermer. }
      24... gxf3+ { Un pion planté en f3. [%csl Gf3] }
      25. Kh2 { Le roi s'écarte. }
      25... Kh8 { La colonne g est pour les tours noires. [%cal Gg8g3] }
      26. Rcc1 { Les Blancs se regroupent. }
      26... Rc5 { La tour passe à l'aile roi par la cinquième rangée. [%cal Gc5h5] }
      27. b4 { Elle est chassée, mais dans la bonne direction. }
      27... Rh5 { Merci. h3 est attaqué. [%cal Gh5h3] }
      28. Rh1 { Défense. }
      28... Rg8 { L'autre tour. [%cal Gg8g3] }
      29. Qd3 { Une dernière faute. Le roi devait fuir par g1. }
      29... Rxg3 { Le sacrifice. [%csl Gg3] }
      30. Kxg3 { Accepté. Qf1 perdait moins vite. }
      30... Rg5+ { La tour change de colonne. }
      31. Kh4 { Le roi avance dans le filet. }
      31... Ne4 { Un coup calme. Dès que la tour g5 bougera, le fou e7 donnera échec. Les Blancs abandonnent. [%cal Ge7h4] }
      32. Nxe6 { S'ils prennent, }
      32... Re5+ { l'échec à la découverte arrive. }
      33. Kg4 { Le roi cherche une case. }
      33... Nxf2+ { Une fourchette royale : le roi, la dame et la tour. [%cal Gf2g4,Gf2d3,Gf2h1] }
      34. Kg3 { Il fuit. }
      34... Nxd3 { La dame est perdue. Le hérisson avait l'air endormi. Il a fallu un seul pion g pour le réveiller. }`,
    ),
    chapter(
      "Avec le hérisson : la poussée d5",
      "1qrr1bk1/3n1p1p/pp1ppnp1/8/2P1P3/1PN1BPP1/P2RN1KP/2R3Q1 w - - 5 19",
      `{ McNab – Short, championnat britannique, Brighton 1984. La grande diagonale mène au roi blanc. Le pion f3 la ferme. Short va l'ouvrir avec d5. Trait aux Blancs. [%cal Gd6d5] }
      19. a4 { Les Blancs empêchent b5. }
      19... Be7 { Attente. }
      20. Nd4 { Le cavalier se centralise. }
      20... Qb7 { La dame vise f3 et g2 à travers e4. [%cal Gb7g2] }
      21. Qf1 { Les Blancs couvrent. }
      21... Nc5 { Le cavalier attaque b3, a4 et e4. [%cal Gc5b3,Gc5a4,Gc5e4] }
      22. Rb1 { Défense de b3. }
      22... d5 { La poussée. [%csl Gd5] }
      23. b4 { L'erreur. Les Blancs attaquent le cavalier. Il fallait échanger en d5. }
      23... Ncxe4 { Le cavalier se donne. [%csl Ge4] }
      24. fxe4 { Accepté. }
      24... Rxc4 { Un deuxième pion. Le cavalier c3 est attaqué. [%cal Gc4c3] }
      25. Rb3 { Défendu. }
      25... Ng4 { Le fou e3 est visé. [%cal Gg4e3] }
      26. Qe2 { L'erreur. Bg1 gardait les fous. }
      26... Nxe3+ { Prise. }
      27. Qxe3 { Reprise. }
      27... dxe4 { Un troisième pion pour la pièce, et la diagonale fait mal. [%cal Gd8d4] }
      28. b5 { Une faute. Le roi devait quitter la diagonale. }
      28... axb5 { Prise. }
      29. Ncxb5 { Le cavalier reprend. a5 était meilleur. }
      29... e5 { Le cavalier d4 est attaqué, et la tour d2 est juste derrière lui. [%cal Ge5d4,Gd8d2] }
      30. a5 { Une contre-attaque. }
      30... exd4 { Il est pris. }
      31. Rxd4 { Les Blancs donnent une tour. }
      31... Rcxd4 { Échange. }
      32. Nxd4 { Reprise. }
      32... Bc5 { Un clouage : derrière d4, la dame. Les Blancs abandonnent. [%cal Gc5e3] }
      33. Rxb6 { S'ils prennent en b6, }
      33... Bxb6 { le fou reprend. }
      34. axb6 { Les Blancs aussi. }
      34... Qxb6 { Et le cavalier est toujours cloué. [%cal Gb6e3] }
      35. Nf5 { Une astuce : le cavalier protège la dame. [%cal Gf5e3] }
      35... Qxe3 { Les dames vont s'échanger. Il restera une tour et quatre pions contre un cavalier et deux pions. d5 fonctionne quand la diagonale mène au roi. }`,
    ),
    chapter(
      "À retenir",
      "br1r2k1/3nbpp1/pp1pp2p/2q5/P1P1P1P1/1PN4P/1B1Q1PB1/R3R1K1 w - - 6 22",
      `{ Avec le hérisson : attends, garde tes quatre pions, prépare b5 et d5. Surveille les cases que l'adversaire abandonne.

      Contre lui : garde l'espace, interdis b5 et d5, vise b6 ou d6. Ne pousse pas un pion sans raison.

      Dernier test : Ivanchuk – Karpov, Linares 1994. Les Blancs ont poussé g4. Quelles cases ont-ils laissées ? Trait aux Blancs. [%csl Rf4,Re5] }
      22. Red1 { Pression sur d6. }
      22... Ne5 { La première : e5. Le cavalier regarde c4, d3 et f3. [%csl Ge5] }
      23. Ne2 { Les Blancs couvrent f4 et d4. }
      23... Bg5 { La deuxième : f4. [%cal Gg5f4] }
      24. Qc3 { La dame s'écarte. }
      24... Bf6 { Le fou la regarde à travers e5. [%cal Gf6c3] }
      25. Ba3 { Pression sur d6. }
      25... Qc7 { Les Noirs évitent l'échange. }
      26. Qd2 { Encore d6. }
      26... Ng6 { Le cavalier laisse passer. Il vise f4 et h4. [%cal Gg6f4,Gg6h4] }
      27. Rac1 { Les Blancs attendent. }
      27... Be7 { Défense de d6. }
      28. Qe3 { L'imprécision. Bb2 gardait les cases noires. }
      28... Bg5 { Le retour, avec attaque sur la dame. [%cal Gg5e3] }
      29. f4 { Les Blancs bouchent avec un pion. Il ne tiendra pas. }
      29... Nxf4 { Pris. }
      30. Nxf4 { Reprise. }
      30... e5 { Le cavalier est cloué devant la dame et attaqué deux fois. Les Blancs abandonnent. C'est tôt, mais leur camp n'a plus de cases noires. [%cal Gg5e3,Ge5f4] }
      31. Qf2 { S'ils se dégagent, }
      31... Bxf4 { les Noirs ont un pion de plus et un fou imprenable en f4. [%csl Gf4] }
      32. Rc2 { Les Blancs protègent. }
      32... Rbc8 { Et la pression sur c4 revient. Les piquants a6, b6 et d6 sont toujours là. }`,
    ),
  ],
};
