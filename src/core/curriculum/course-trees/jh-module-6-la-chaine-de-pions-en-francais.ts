import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la chaîne de pions de la défense française : attaquer sa base, ou s'en servir pour étouffer.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const CHAINE_FRANCAISE: CourseTree = {
  chapters: [
    chapter(
      "Comment naît la chaîne",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ La défense française, variante d'avance. En trois coups, les pions s'emboîtent. Regarde vers quelle aile chaque chaîne pointe. }
      1. e4 { Les Blancs prennent le centre. }
      1... e6 { Les Noirs préparent d5. }
      2. d4 { Deux pions au centre. }
      2... d5 { Les Noirs attaquent e4. }
      3. e5 { Les Blancs avancent. La chaîne blanche va de d4 à e5. La noire va de e6 à d5. [%csl Gd4,Ge5,Yd5,Ye6] }
      3... c5 { La règle d'or : on attaque la base. Ici, d4. Pas e5, qui est bien protégé. [%cal Gc5d4] }
      4. c3 { La base recule d'un cran : c3 soutient d4. }
      4... Nc6 { Un deuxième attaquant de d4. [%cal Gc6d4] }
      5. Nf3 { Un deuxième défenseur. }
      5... Qb6 { Un troisième attaquant. [%cal Gb6d4] }
      6. a3 { Les Blancs préparent b4. }
      6... Nh6 { Le cavalier va en f5, d'où il vise d4. }
      7. b4 { Les Blancs chassent la pression. }
      7... cxd4 { Les Noirs prennent. }
      8. cxd4 { La chaîne est refaite, mais d4 n'a plus de pion pour la soutenir. [%csl Rd4] }
      8... Nf5 { Trois pièces noires regardent la même case. [%cal Gf5d4,Gc6d4,Gb6d4] }
      9. Bb2 { Les Blancs couvrent. }
      9... Be7 { Voici le plan de chacun. Les Noirs jouent contre d4. Les Blancs ont plus de place à l'aile roi, car leur chaîne pointe vers elle. Leur coup rêvé est f4-f5. Le fou c8 des Noirs, enfermé derrière e6, est leur grand souci. [%csl Rd4,Rc8] [%cal Gf4f5] }`,
    ),
    chapter(
      "La chaîne qui étouffe",
      "r4rk1/pb1qnppp/1pn1p3/1N1pP3/PP1P1P2/5N2/3Q2PP/R3KB1R w KQ - 1 14",
      `{ Alekhine – Nimzowitsch, San Remo 1930. Nimzowitsch a écrit les règles de la chaîne. Ici, il les subit. Il n'a pas attaqué d4 à temps. Alekhine prend l'espace, puis la seule colonne ouverte. Trait aux Blancs. [%csl Gd4,Ge5] }
      14. Nd6 { La case d6 est un cadeau de la chaîne : e5 la protège. [%csl Gd6] }
      14... f5 { Les Noirs ferment l'aile roi. Ils retirent aussi leur dernier levier contre e5. }
      15. a5 { Les Blancs prennent l'autre aile. }
      15... Nc8 { Les Noirs veulent échanger le cavalier. }
      16. Nxb7 { Alekhine prend le fou. }
      16... Qxb7 { Reprise. }
      17. a6 { La dame est chassée, et la case b5 est aux Blancs. [%csl Gb5] }
      17... Qf7 { Elle recule. }
      18. Bb5 { Le fou attaque c6. [%cal Gb5c6] }
      18... N8e7 { Protégé. }
      19. O-O { Le roi à l'abri. }
      19... h6 { Les Noirs n'ont pas de plan. C'est l'effet de la chaîne. }
      20. Rfc1 { La seule colonne ouverte. [%cal Gc1c6] }
      20... Rfc8 { Les Noirs s'opposent. }
      21. Rc2 { On double. }
      21... Qe8 { Une défense de plus. }
      22. Rac1 { Deux tours. }
      22... Rab8 { Les Noirs libèrent leurs pièces du coin. }
      23. Qe3 { La dame laisse passer les tours. }
      23... Rc7 { Défense. }
      24. Rc3 { La tour monte pour faire de la place derrière. }
      24... Qd7 { Une défense de plus autour de c6. [%csl Rc6] }
      25. R1c2 { Tu vois l'idée ? }
      25... Kf8 { Le roi veut venir aider en d8. }
      26. Qc1 { Les tours devant, la dame derrière. On appelle cette figure le canon d'Alekhine. [%csl Gc3,Gc2,Gc1] [%cal Gc1c6] }
      26... Rbc8 { Tout est bloqué sur c6 et c7. }
      27. Ba4 { Le fou recule pour laisser passer b5. }
      27... b5 { Les Noirs donnent un pion pour gagner un coup. }
      28. Bxb5 { Accepté. }
      28... Ke8 { Le roi court protéger c7. }
      29. Ba4 { La menace b5 revient. [%cal Gb4b5] }
      29... Kd8 { Juste à temps. Tout est défendu. }
      30. h4 { Mais il faut jouer, et les Noirs n'ont plus que des coups de pions. }
      30... h5 { Un coup de moins. }
      31. Kh2 { Attente. }
      31... g6 { Encore un de moins. }
      32. g3 { Et maintenant ? Chaque coup de pièce noir perd quelque chose. C'est le zugzwang. Les Noirs abandonnent. }
      32... Nxd4 { S'ils se débattent, }
      33. Bxd7 { la dame tombe. }
      33... Nxc2 { Ils prennent une tour. }
      34. Bxc8 { Les Blancs aussi. }
      34... Rxc3 { Une autre. }
      35. Bxe6 { Une dame et un fou contre une tour et deux cavaliers, et les pions noirs tombent. La chaîne n'a jamais bougé : elle a seulement enlevé toutes les cases. }`,
    ),
    chapter(
      "La poussée f5 des Blancs",
      "r1b1k2r/1p1n3p/1qn1pp2/p2pP1p1/Pb1P1P2/5NPP/1P3K2/R1BQ1BNR w kq - 0 13",
      `{ Karpov – Ljubojevic, Bruxelles 1986. Les deux camps jouent leur plan. Les Noirs attaquent e5 et f4 avec leurs pions. Karpov renforce, échange les dames, puis pousse f5. Trait aux Blancs. [%cal Gf4f5] }
      13. Be3 { Le roi en f2 a l'air bizarre. Mais le fou protège d4 et f4, donc toute la chaîne. [%csl Gd4,Gf4] }
      13... O-O { Les Noirs mettent une tour sur la colonne f. }
      14. Rc1 { La colonne ouverte. }
      14... Rf7 { Défense de la deuxième rangée. }
      15. Rh2 { La tour passera en g2. Karpov prépare déjà l'aile roi. [%cal Gh2g2] }
      15... Bf8 { Le fou recule pour aider. }
      16. Qd2 { La dame propose un échange. }
      16... Qb4 { Les Noirs acceptent l'idée. }
      17. Qxb4 { Moins de danger pour le roi blanc. }
      17... axb4 { Reprise. }
      18. b3 { La case c4 est fermée. }
      18... Na5 { Le cavalier attaque b3. }
      19. Rb1 { Protégé. }
      19... gxf4 { Les Noirs ouvrent la colonne g. }
      20. gxf4 { Elle servira aux Blancs. [%cal Gh2g2] }
      20... Bh6 { Pression sur f4. }
      21. Bd3 { Le fou vise h7 et f5. }
      21... b6 { Pour sortir le fou c8. }
      22. Rg2+ { La tour arrive avec échec. }
      22... Kh8 { Le roi se met au coin. }
      23. Ne2 { Un défenseur de plus pour f4. }
      23... Ba6 { Les Noirs échangent leur mauvais fou. Mais c'était lui qui gardait e6 et f5. }
      24. Bxa6 { Accepté. }
      24... Rxa6 { La tour est loin du roi. }
      25. f5 { Le coup du plan. e6 est attaqué, et la case f4 se libère pour le cavalier. [%csl Gf5] [%cal Gf5e6,Ge2f4] }
      25... Bxe3+ { Échange. }
      26. Kxe3 { Le roi reprend. Il est bien au centre, car il n'y a plus de dames. }
      26... b5 { Les Noirs manquent de temps. Re7 résistait mieux. }
      27. axb5 { Pris. }
      27... Rb6 { La tour revient. }
      28. Rbg1 { Deux tours sur la colonne g. [%cal Gg1g8] }
      28... h5 { Un peu d'air. }
      29. Nf4 { Le cavalier vise g6, e6 et h5. [%cal Gf4g6,Gf4e6,Gf4h5] }
      29... fxe5 { Les Noirs cassent enfin la chaîne. Trop tard. }
      30. Ng6+ { Échec. }
      30... Kh7 { Le roi monte. }
      31. Ng5+ { L'autre cavalier. [%cal Gg5f7] }
      31... Kg7 { Il se rapproche. }
      32. Nxe5 { Un cavalier prend e5. f7 est attaqué deux fois. [%cal Ge5f7,Gg5f7] }
      32... Nxe5 { Échange. }
      33. Nxf7+ { La tour tombe avec échec. }
      33... Kxf7 { Reprise. }
      34. dxe5 { Les Blancs ont deux tours actives contre une tour et un cavalier. Les Noirs abandonnent. [%cal Gg2g8] }
      34... Ke8 { Par exemple, si le roi recule, }
      35. Rg8+ { une tour donne échec. }
      35... Kd7 { Une seule case. }
      36. R1g7# { Et l'autre mate. La chaîne pointait vers l'aile roi depuis l'ouverture. }`,
    ),
    chapter(
      "Rendre la base pour ouvrir le jeu",
      "r1b2rk1/1p2bppp/1q2p3/1P2Pn2/p1pP4/P1N2N2/1B3PPP/R2Q1R1K w - - 0 16",
      `{ Short – Bareev, Genève 1996. d4 est attaqué par deux pièces. Faut-il le défendre toute la partie ? Short montre autre chose : le pousser. Trait aux Blancs. [%csl Rd4] [%cal Rb6d4,Rf5d4] }
      16. Qd2 { Une défense, pour l'instant. }
      16... Bd7 { Les Noirs attaquent b5. }
      17. Rab1 { Une défense de plus. }
      17... Qa5 { Une imprécision. La dame quitte la pression sur d4. Rfd8 était mieux. }
      18. d5 { La base avance. Le pion est sacrifié, mais le fou b2 respire et e6 saute. L'ordinateur préfère g4 d'abord. [%csl Gd5] }
      18... exd5 { Pris. }
      19. Qxd5 { Repris. La dame est au centre. }
      19... Be6 { Elle est chassée. }
      20. Qxb7 { Un pion. }
      20... Rfb8 { Encore chassée. }
      21. Qe4 { Elle revient au centre. }
      21... Bxa3 { Les Noirs reprennent leur pion. La position est équilibrée. }
      22. Ba1 { Le fou évite l'échange. Regarde sa diagonale : il attend. }
      22... Bf8 { Trop prudent. Bb4 gardait l'équilibre. }
      23. g4 { Le cavalier est chassé. [%cal Gg4f5] }
      23... Ne7 { Il recule. }
      24. Ng5 { Attaque sur h7. [%cal Gg5h7,Ge4h7] }
      24... Ng6 { Défense. }
      25. Nxe6 { Le défenseur des cases blanches s'en va. }
      25... fxe6 { Reprise. }
      26. Qxc4 { Un pion. e6 est faible. [%csl Re6] }
      26... Kh8 { Le roi quitte la diagonale. }
      27. Ne4 { Le cavalier va en d6. [%cal Ge4d6] }
      27... Re8 { L'erreur. Qb6 bloquait le pion b. }
      28. Nd6 { La case de la chaîne, encore. e5 la protège. [%csl Gd6,Ge5] }
      28... Re7 { La tour s'écarte. }
      29. f4 { Et voici le plan de l'aile roi. [%cal Gf4f5] }
      29... Rb8 { Contre b5. }
      30. f5 { Le coup typique. [%csl Gf5] }
      30... Qa8+ { Un échec. }
      31. Qc6 { On propose les dames. }
      31... Nh4 { Refus. Il fallait échanger. }
      32. Qxa8 { Les Blancs échangent eux-mêmes. }
      32... Rxa8 { Reprise. }
      33. b6 { Le pion est passé. [%csl Gb6] }
      33... Rb8 { On le bloque. }
      34. b7 { Un pas de plus. }
      34... exf5 { Les Noirs prennent. }
      35. Rfc1 { La tour va en c8. Les Noirs abandonnent. [%cal Gc1c8] }
      35... Kg8 { S'ils attendent, }
      36. Rc8 { la tour cloue le fou. }
      36... Rbxb7 { Ils donnent une tour contre le pion. }
      37. Rxb7 { Pris. }
      37... Rxb7 { Repris. }
      38. Nxb7 { Une tour de plus. La base était une charge. Poussée au bon moment, elle a ouvert le camp noir. }`,
    ),
    chapter(
      "Pour les Noirs : d'abord la base",
      "r1b1kb1r/2qn1pp1/2n1p2p/pp1pP2P/2pP4/PBP2N2/1P2NPP1/R1BQR1K1 w kq - 0 16",
      `{ Kasparov – Ivanchuk, Horgen 1995. La chaîne blanche est d4-e5, et c3 la soutient. Ivanchuk attaque d'abord ce soutien, avec le pion b. Trait aux Blancs. [%csl Rc3] [%cal Gb5b4] }
      16. Bc2 { Le fou recule. }
      16... Nb6 { Le cavalier fait de la place. }
      17. Bf4 { Développement. }
      17... Be7 { Le fou surveille g5 et h4. }
      18. Bg3 { Les Blancs regroupent. }
      18... Rb8 { La tour prépare b4. b4 tout de suite était plus précis. }
      19. Nh2 { Le cavalier va en g4, à l'aile roi. Chacun son aile. }
      19... Qd8 { Les Noirs gardent les cases du roi. Ils ne roquent pas : ils n'en ont pas besoin. }
      20. Ng4 { Il vise h6 et f6. [%cal Gg4h6] }
      20... b4 { L'attaque du soutien. [%cal Gb4c3] }
      21. axb4 { Échange. }
      21... axb4 { Reprise. }
      22. cxb4 { L'erreur. Les Blancs lâchent c3, et d4 perd son soutien. Nf4 était mieux. [%csl Rd4] }
      22... Nxb4 { Le cavalier entre. }
      23. Bb1 { Le fou se cache et enferme sa tour. }
      23... Bd7 { Le mauvais fou trouve une sortie. [%cal Gd7a4] }
      24. b3 { Les Blancs attaquent c4. }
      24... Ra8 { La colonne a est ouverte. }
      25. Rxa8 { Échange. }
      25... Qxa8 { La dame la prend. }
      26. bxc4 { Pris. }
      26... Nxc4 { Un cavalier superbe. [%csl Gc4] }
      27. Nc1 { Les Blancs reculent. }
      27... Ba4 { Le « mauvais » fou attaque la dame. [%cal Ga4d1] }
      28. Qe2 { Elle fuit. }
      28... Qa7 { La cible du début : d4. [%cal Ga7d4] }
      29. Ne3 { Un essai d'échange. }
      29... Qxd4 { La base est tombée. [%csl Gd4] }
      30. Nxc4 { Échange. }
      30... dxc4 { Un pion passé en c4. [%csl Gc4] }
      31. Qf1 { Défense passive. }
      31... O-O { Les Noirs roquent au 31e coup, quand tout est gagné. Les Blancs abandonnent. }
      32. Ne2 { S'ils attaquent la dame, }
      32... Qb2 { elle entre. }
      33. Be4 { Un essai. }
      33... Bc2 { Les Noirs échangent les pièces. }
      34. Bxc2 { Pris. }
      34... Qxc2 { Repris. Le pion c4 va avancer. L'ordre est clair : c3 d'abord, puis d4, puis toute la chaîne. }`,
    ),
    chapter(
      "Pour les Noirs : casser la pointe au bon moment",
      "r3k2r/pp1b1pp1/2n1p1np/q2pP3/P1pP4/2P2Q1N/2PB1PPP/R3KB1R w KQkq - 4 13",
      `{ Smyslov – Botvinnik, championnat d'URSS 1944. La règle dit : attaque la base. Mais quand la base est imprenable, on peut frapper la pointe avec f6. Ici, le roi blanc n'a plus d'abri. Trait aux Blancs. [%csl Ye5] }
      13. Nf4 { Échange. }
      13... Nxf4 { Accepté. }
      14. Qxf4 { La dame reprend. }
      14... Ne7 { Le pion a4 est visé par le fou. [%cal Gd7a4] }
      15. h4 { Les Blancs attaquent à droite. }
      15... Bxa4 { Les Noirs prennent. Leur mauvais fou est devenu utile. [%csl Ga4] }
      16. h5 { Les Blancs gagnent de l'espace. }
      16... Qb5 { La dame passe sur la colonne b, à l'abri du pion c4. }
      17. Kd1 { Il protège c2. }
      17... Rc8 { La tour vient sur l'aile dame. }
      18. Bc1 { Le fou veut aller en a3. }
      18... Rc6 { Elle monte. }
      19. Be2 { Développement. }
      19... Ra6 { Une tour active sur la colonne a. }
      20. Kd2 { Le roi libère la tour a1. }
      20... O-O { Le roi noir à droite. Les Blancs ont l'air plus rapides. }
      21. g4 { Ils attaquent. }
      21... f6 { La réponse : la pointe. [%cal Gf6e5] }
      22. exf6 { Pris. }
      22... Rxf6 { La tour attaque la dame. La chaîne n'existe plus. [%cal Gf6f4] }
      23. Qc7 { Elle entre dans le camp noir, mais seule. }
      23... Rf7 { Chassée. }
      24. Qd8+ { Échec. }
      24... Kh7 { Le roi est bien. }
      25. f4 { Les Blancs ferment e5. }
      25... Qa5 { Les Noirs proposent les dames. Qb6 était meilleur. }
      26. Qb8 { Une imprécision : il fallait échanger. }
      26... Nc6 { La dame est encore chassée. }
      27. Qe8 { Elle attaque f7. }
      27... Re7 { Une imprécision. Qc7 était plus sûr. }
      28. Qg6+ { Échec. }
      28... Kg8 { Le roi recule. }
      29. Ba3 { Attaque sur e7. [%cal Ga3e7] }
      29... e5 { Le deuxième coup de levier. Le centre explose. [%cal Ge5d4,Ge5f4] }
      30. fxe5 { L'erreur. dxe5 tenait. }
      30... Nxd4 { Un cavalier se jette sur d4 : la base, enfin. [%csl Gd4] }
      31. Bb4 { Contre-attaque sur la dame. }
      31... Qd8 { Elle reste, et laisse la tour a6. }
      32. Qxa6 { La dame blanche prend. }
      32... bxa6 { Botvinnik a calculé plus loin. }
      33. cxd4 { Les Blancs ont pris une tour et un cavalier contre la dame. }
      33... Rb7 { Le fou est attaqué. [%cal Gb7b4] }
      34. Rxa4 { Ils prennent le fou. }
      34... Qg5+ { Le roi n'a aucun abri. [%cal Gg5d2] }
      35. Kd1 { Kc3 était forcé. }
      35... a5 { Suffisant. c3 gagnait encore plus vite. }
      36. Bf3 { Les Blancs cherchent un échec. }
      36... Rxb4 { Échange. }
      37. Bxd5+ { Un pion. }
      37... Kf8 { Le roi s'écarte. }
      38. Rf1+ { Un échec. }
      38... Ke8 { Il marche. }
      39. Bc6+ { Un autre. }
      39... Ke7 { Les échecs sont finis. }
      40. Rxb4 { Pris. }
      40... Qxg4+ { Un pion avec échec. Le pion a5 attaque aussi la tour. Les Blancs abandonnent. [%cal Gg4d1,Ga5b4] }
      41. Kc1 { Le roi s'écarte. }
      41... axb4 { Le pion prend la tour. }
      42. Rd1 { Défense. }
      42... b3 { Les pions noirs arrivent. Attaque la base si tu peux. Frappe la pointe quand le roi adverse n'est pas prêt. }`,
    ),
    chapter(
      "À retenir",
      "1r1qk2r/pp1b1pp1/4p1n1/3pP3/2pP2B1/P1P3p1/2PQ2PP/1RB2RK1 w k - 0 18",
      `{ Une chaîne se casse par la base. Regarde toujours quel pion n'est protégé par aucun autre.

      Si la chaîne est à toi, joue du côté où elle pointe. Si elle est contre toi, joue contre sa base, et trouve une sortie à ton mauvais fou.

      Dernier test : Stein – Petrosian, championnat d'URSS 1961. Les Noirs ont fermé l'aile dame par c4. Où les Blancs vont-ils jouer ? Trait aux Blancs. [%csl Gd4,Ge5] }
      18. hxg3 { Une colonne s'est ouverte : la colonne f. [%cal Gf1f7] }
      18... Qe7 { Les Noirs gardent f7. }
      19. a4 { Un appât. }
      19... Bxa4 { Le fou s'éloigne. Il ne garde plus e6. [%csl Re6] }
      20. Ra1 { La tour l'attaque. }
      20... b5 { Protégé. }
      21. Ba3 { Le fou chasse la dame et empêche le roque. [%cal Ga3f8] }
      21... Qd7 { Elle garde e6. }
      22. Rf2 { La réponse : à l'aile roi. On double. [%cal Gf2f7] }
      22... Rb7 { Défense. }
      23. Raf1 { Deux tours contre f7. [%csl Rf7] }
      23... Qd8 { La dame recule. }
      24. Qd1 { La dame blanche soutient le fou g4 et regarde h5. }
      24... Rh6 { L'erreur. b4 bloquait le fou. }
      25. Bc1 { Il revient attaquer la tour. [%cal Gc1h6] }
      25... Rh7 { Une case perdante. Rh8 résistait mieux. }
      26. Bxe6 { Le fou se donne. Les Noirs abandonnent. [%csl Ge6] }
      26... fxe6 { S'ils prennent, }
      27. Qg4 { e6 et g6 sont attaqués. [%cal Gg4e6,Gg4g6] }
      27... Bxc2 { Un pion inutile. }
      28. Qxe6+ { La dame entre. }
      28... Re7 { Bouché. }
      29. Qc6+ { Un autre échec. }
      29... Qd7 { Bouché encore. }
      30. Qxg6+ { Et le cavalier tombe avec échec. L'aile roi, bien sûr : la chaîne e5 y pointe. }`,
    ),
  ],
};
