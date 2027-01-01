import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la structure Est-indienne type III : centre fermé, chacun attaque de son côté.
 * Sources : étude Lichess « Structures de pions » de Li-Pokamp (srjMsNnC) et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const EST_INDIENNE_TYPE_III: CourseTree = {
  chapters: [
    chapter(
      "Comment naît cette structure",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ La grande Est-indienne. Le centre se ferme complètement, et chaque camp attaque là où pointent ses pions. }
      1. d4 { Le centre. }
      1... Nf6 { Contrôle. }
      2. c4 { L'espace. }
      2... g6 { Le fou ira en g7. }
      3. Nc3 { Développement. }
      3... Bg7 { En place. }
      4. e4 { Le grand centre. }
      4... d6 { Les Noirs attendent. }
      5. Nf3 { Développement. }
      5... O-O { Le roi est à l'abri. }
      6. Be2 { Développement. }
      6... e5 { L'attaque du centre. }
      7. O-O { Pareil. }
      7... Nc6 { Une pièce de plus sur d4. }
      8. d5 { Les Blancs ferment. }
      8... Ne7 { Le cavalier passe à l'aile roi. }
      9. Ne1 { Celui des Blancs passe à l'aile dame. }
      9... Nd7 { Le pion f est libéré. }
      10. f3 { Les Blancs tiennent e4. }
      10... f5 { L'attaque noire commence. [%cal Rf7f5] }
      11. Be3 { Le fou regarde l'aile dame. }
      11... f4 { Le fou est chassé, la chaîne pointe vers le roi blanc. [%csl Rf4] }
      12. Bf2 { Il recule. }
      12... g5 { La course est lancée. Les Blancs jouent c5 et la colonne c. Les Noirs jouent g4 et le roi. Chaque coup compte. [%cal Gc4c5,Rg5g4] }`,
    ),
    chapter(
      "Plan blanc : c5, c6 et la colonne a",
      "r2q1rk1/ppp3b1/3p1nnp/3Pp1p1/1PP1Pp2/2N2P2/P2N1BPP/R2QR1K1 w - - 1 17",
      `{ Azarov contre Volke, 2007. Les Noirs ont déjà f4 et g5. Les Blancs ont b4. Qui va le plus vite ? }
      17. c5 { La base de la chaîne noire est attaquée. [%cal Gc5d6] }
      17... Rf7 { La tour va en g7, et le fou protégera d6. }
      18. Nc4 { Un deuxième attaquant sur d6. [%cal Gc4d6] }
      18... Bf8 { Il est défendu. }
      19. a4 { L'aile dame avance toute entière. }
      19... Rg7 { La tour regarde le roi blanc. }
      20. c6 { Au lieu d'échanger, le pion continue. Si les Noirs prennent, d5xc6 ouvre la case d5. [%csl Gc6] }
      20... b6 { Ils ferment. Il reste la colonne a. }
      21. a5 { On l'ouvre. [%cal Ga5b6] }
      21... Rb8 { Ils défendent b6. }
      22. axb6 { Échange. }
      22... axb6 { La colonne a est ouverte, et elle est blanche. [%cal Ga1a8] }
      23. Nb5 { Le cavalier attaque c7. [%cal Gb5c7] }
      23... Qc8 { La dame défend. }
      24. Ra7 { La tour entre sur la septième rangée. [%cal Ga7c7] }
      24... g4 { L'attaque noire arrive enfin. }
      25. Kh1 { Un coup de sécurité. }
      25... Ra8 { Les Noirs contestent la colonne, et tombent dans une combinaison. }
      ( 25... h5 { Il fallait continuer l'attaque. } )
      26. Rxc7 { La tour prend le pilier. }
      26... Rxc7 { Reprise. }
      27. Nxb6 { Fourchette sur la dame et la tour a8. Le pion c6 protège tout ce monde. [%cal Gb6c8,Gb6a8] }
      27... Qb8 { La dame se sauve. }
      ( 27... Rxc6 { Rendre la tour contre le pion c6 résistait mieux. } )
      28. Nxa8 { Une tour. }
      28... Rg7 { L'autre revient. }
      29. Nb6 { Le cavalier sort. }
      29... g3 { Le pion attaque. }
      30. Bg1 { Le fou bouche tout. }
      30... gxh2 { Échange. }
      31. Bf2 { Le roi garde un pion noir comme bouclier : en h2, il ferme la colonne h. }
      31... Nh5 { Vers g3. [%cal Rh5g3] }
      32. c7 { Le pion passé avance. [%csl Gc7] }
      32... Rxc7 { Il coûte une tour. }
      33. Nxc7 { Prise. }
      33... Qxc7 { Reprise. }
      34. Qc1 { La dame prend la colonne. }
      34... Qa7 { La dame noire vise le fou f2. }
      35. Qc2 { Protégé. }
      35... Ng3+ { Le seul échec. }
      36. Kxh2 { Le roi prend le bouclier. }
      36... Qe7 { Menace d'échec en h4. }
      37. Qc8 { La dame blanche entre la première. Les Noirs abandonnent. [%cal Gc8e6] }
      37... Kh8 { Le roi se cache. }
      38. Qe6 { L'échange des dames est proposé. }
      38... Qh4+ { Dernier échec. }
      39. Qh3 { Contre-proposition. Les Blancs ont une qualité et un pion de plus, sans danger. Le pion c a fait tout le chemin. }`,
    ),
    chapter(
      "Plan blanc : bloquer, puis attaquer à l'aile roi",
      "1r3q1k/2pn1r1p/3p2pb/pPpPpp2/P3P3/3B1P2/1PQ2NPP/K3R2R w - - 5 26",
      `{ Geller contre Diaz, 1976. Les Blancs ont fait le grand roque. L'aile dame est fermée. Alors le plan change de côté. [%cal Gh2h4] }
      26. b3 { L'aile dame est verrouillée. }
      26... Nb6 { Les Noirs visent d5. }
      27. h4 { Le pion part. Le roi noir est derrière g6 et h7. [%cal Gh4h5] }
      27... Bg7 { Le fou revient défendre. }
      28. h5 { La colonne h va s'ouvrir. }
      28... gxh5 { Les Noirs prennent, et perdent leur protection. [%csl Rh7] }
      29. Rxh5 { La tour attaque h7 et f5. [%cal Gh5h7] }
      29... Nxd5 { Un sacrifice pour ouvrir la grande diagonale. }
      30. exd5 { Accepté. }
      30... e4+ { Échec à la découverte du fou g7. [%cal Rg7a1] }
      31. Ka2 { Le roi s'écarte. }
      31... exd3 { La pièce est reprise. }
      32. Nxd3 { Le cavalier reprend et vise f4. [%cal Gd3f4] }
      32... Re8 { Les Noirs prennent la colonne e. }
      33. Reh1 { Les deux tours sur la colonne h. [%cal Gh1h7] }
      33... Rfe7 { Ils libèrent f7 pour le roi. }
      34. Nf4 { Le cavalier vise e6 et g6. [%cal Gf4e6,Gf4g6] }
      34... Kg8 { Le roi quitte la colonne h. }
      35. Rxf5 { Le pion tombe et les Noirs abandonnent. }
      35... Bf6 { Le fou bouche la colonne f. }
      36. Ne6 { Un cavalier planté au milieu, protégé par d5. [%csl Ge6] }
      36... Qg7 { La dame défend le roi. }
      37. Rf4 { L'autre tour et la dame arrivent. [%cal Gc2h7] }
      37... Qh8 { La dame noire est enfermée au coin. }
      38. Qf5 { Toutes les pièces blanches sont sur le roi. Quand l'aile dame est fermée et ton roi en sécurité, attaque de l'autre côté. }`,
    ),
    chapter(
      "Plan noir : f4, g5, g4",
      "r1bq1r1k/1ppnn1bp/3p2p1/p2Ppp2/1PP1P3/P1N5/3NBPPP/1RBQ1RK1 w - - 1 13",
      `{ Ljubojevic contre Kasparov, 1993. La partie modèle de l'attaque noire. Compte les coups : chacun rapproche une pièce du roi. }
      13. f3 { Les Blancs soutiennent e4. }
      13... f4 { La chaîne pointe vers le roi. [%csl Gf4] }
      14. Nb3 { Ils préparent c5. }
      14... axb4 { On échange d'abord. }
      15. axb4 { Reprise. }
      15... g5 { Deuxième pion. [%cal Gg5g4] }
      16. Bd2 { Développement. }
      16... Ng6 { Le cavalier rejoint l'attaque. [%cal Gg6h4] }
      17. Ra1 { Les Blancs échangent les tours au lieu de pousser. }
      ( 17. c5 { C'était leur vrai plan, et il fallait aller vite. } )
      17... Rxa1 { Échange. }
      18. Qxa1 { La dame blanche s'éloigne de son roi. }
      18... Nf6 { Il soutient g4. }
      19. Qa7 { Elle attaque b7, loin de tout. }
      19... g4 { La percée. [%cal Gg4f3] }
      20. fxg4 { Les Blancs prennent. }
      20... Nxg4 { Le cavalier arrive près du roi. [%cal Gg4e3] }
      21. h3 { Il est chassé. }
      21... Nh6 { Il reste tout près et vise h3 avec le fou c8. [%cal Gc8h3] }
      22. Be1 { Les Blancs se défendent. }
      22... Rg8 { La tour prend la colonne g. [%cal Gg8g2] }
      23. Nd2 { Un défenseur. }
      23... Bf6 { Le fou g7, enfermé, trouve une sortie. [%cal Gf6h4] }
      24. Kh1 { Le roi se cache. }
      24... Bh4 { Il propose l'échange : les cases sombres deviennent noires. }
      25. Nf3 { Une erreur. }
      ( 25. Qa1 { La dame devait rentrer. } )
      25... Bxe1 { Échange. }
      26. Nxe1 { Le cavalier recule. }
      26... Nh4 { Trois pièces visent g2. [%cal Gh4g2,Gg8g2] }
      27. Rf2 { Il est défendu. }
      27... Qg5 { Une de plus. [%cal Gg5g2] }
      28. Nf3 { Ils proposent l'échange. }
      28... Nxf3 { Accepté. }
      29. Bxf3 { Reprise. }
      29... Bxh3 { Les Blancs abandonnent. Le pion g2 est cloué par la dame et la tour. [%csl Gh3] }
      30. Nb1 { S'ils attendent… Prendre le fou permettait mat en g1. }
      30... Qg3 { … la dame vient sur leur roi. [%cal Gg3h2] }
      31. Qa2 { La dame blanche revient, trop tard. }
      31... Bxg2+ { L'abri s'effondre. }
      32. Rxg2 { Pris. }
      32... Qh3+ { L'échec libère la tour g8. }
      33. Kg1 { Le roi recule. }
      33... Qxf3 { Le fou tombe, et la tour g2 est attaquée. La dame blanche était en a7 quand son roi avait besoin d'elle. }`,
    ),
    chapter(
      "Plan noir : f5xe4 et la case f4",
      "5r2/2pbqr1k/1p1p2pb/p2Ppn1p/2P1N3/1P3R1B/P1N2PPP/3QR1K1 b - - 10 29",
      `{ Renet contre Giri, 2011. Ici, les Noirs ont échangé en e4 au lieu de pousser f4. La colonne f est ouverte pour leurs tours. Trait aux Noirs. [%cal Gf8f1] }
      29... Qe8 { La dame passe derrière. Elle vise g6 et h5. }
      30. a4 { Les Blancs ferment l'aile dame, leur seul terrain de jeu. }
      30... g5 { Les Noirs avancent. [%cal Gg5g4] }
      31. Bxf5+ { Ils échangent un cavalier gênant. }
      31... Bxf5 { Le fou reprend et vise e4. }
      32. Ng3 { Le cavalier l'attaque. }
      ( 32. Nd4 { Le sacrifice du cavalier au centre était la meilleure chance. } )
      32... Bg6 { Il recule d'une case. }
      33. Rxf7+ { Échange. }
      33... Qxf7 { La dame prend la colonne f. [%cal Gf7f2] }
      34. f3 { Les Blancs la ferment. }
      34... g4 { On la rouvre. [%cal Gg4f3] }
      35. Rf1 { Soutien. }
      35... Kh8 { Le roi libère les diagonales. }
      36. Qe2 { Défense. }
      36... Qh7 { La dame passe sur la colonne h. }
      37. Ne1 { Tout le monde recule. }
      37... h4 { Le cavalier est attaqué. [%cal Gh4g3] }
      38. Nh1 { Le coin. }
      38... g3 { L'abri du roi va sauter. [%csl Gg3] }
      39. hxg3 { Pris. }
      39... hxg3 { La colonne h s'ouvre. [%cal Gh7h2] }
      40. Nxg3 { Un pion pour les Blancs. }
      40... Bf4 { La case f4, comme promis. Le cavalier est attaqué. [%csl Gf4] }
      41. Nh1 { Il bloque la colonne, mais pas la case h2. }
      ( 41. Kf2 { Le roi devait partir tout de suite. } )
      41... Qh2+ { L'entrée. }
      42. Kf2 { Il fuit. }
      42... e4 { Le dernier pion ouvre les lignes. [%cal Ge4f3] }
      43. Rg1 { Ils défendent g2. }
      43... Re8 { La dernière tour arrive. [%cal Ge8e2] }
      44. Kf1 { Il fuit encore. }
      44... exf3 { La dame e2 est attaquée par deux pièces. }
      45. Qb2+ { Un échec sur la grande diagonale. }
      45... Kh7 { Le roi s'écarte et les Blancs abandonnent. }
      46. Qc3 { La dame garde e1 et e3… }
      46... Re3 { … pas longtemps. Les Noirs jouent sans se presser, les Blancs n'ont plus de coup utile. }`,
    ),
    chapter(
      "À retenir",
      "r4rk1/p1pqn1b1/1p1p2p1/3Pp1Pn/2P1P1bR/1P2B1N1/P2QN1B1/2K4R w - - 7 24",
      `{ Regarde où pointent tes pions : c'est là que tu attaques. Les Blancs : c5, puis la colonne c ou a. Les Noirs : f4, g5, g4, ou l'échange en e4 et la case f4. Ne laisse jamais ton roi sans défenseurs pour gagner un pion à l'autre bout.

      Dernier test, Botvinnik contre Alatortsev, 1931. Cette fois, ce sont les Blancs qui attaquent à l'aile roi. Le fou noir en g4 tient les cases claires. Que fais-tu ? [%csl Yg4] }
      24. Rxg4 { On supprime le défenseur. [%csl Ge6] }
      24... Qxg4 { La dame reprend, et elle est en danger. }
      25. Bh3 { Le fou l'attaque et prend la diagonale h3-c8. [%cal Gh3g4,Gh3e6] }
      25... Qf3 { Elle s'enfuit au milieu des pièces blanches. }
      26. Rf1 { Encore un temps sur la dame. [%cal Gf1f3] }
      26... Nxg3 { Les Noirs cherchent des complications. }
      27. Be6+ { L'échec intermédiaire. Si le roi bouge, la dame est perdue. [%cal Ge6g8] }
      27... Qf7 { Elle s'interpose. }
      28. Bxf7+ { Et elle tombe. }
      28... Rxf7 { Reprise. }
      29. Nxg3 { Le cavalier aussi. Les Noirs ont abandonné. Les cases claires autour du roi étaient à prendre. }`,
    ),
  ],
};
