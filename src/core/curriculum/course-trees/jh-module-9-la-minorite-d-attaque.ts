import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur l'attaque de minorité dans toutes les structures, avec les Blancs et avec les Noirs.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const MINORITE_ATTAQUE: CourseTree = {
  chapters: [
    chapter(
      "Où est ta minorité ?",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Une sicilienne Najdorf. On croit que l'attaque de minorité appartient aux Blancs. Compte les pions de l'aile dame à la fin, et tu verras. }
      1. e4 { Le centre. }
      1... c5 { Les Noirs donneront ce pion. }
      2. Nf3 { Développement. }
      2... d6 { Développement. }
      3. d4 { Ouverture. }
      3... cxd4 { Les Noirs n'ont plus de pion c. [%csl Yc7] }
      4. Nxd4 { Les Blancs n'ont plus de pion d. }
      4... Nf6 { Développement. }
      5. Nc3 { Développement. }
      5... a6 { Ce pion prépare b5. }
      6. Be2 { Développement. }
      6... e5 { Le cavalier est chassé. }
      7. Nb3 { Il recule. }
      7... Be7 { Développement. }
      8. O-O { Le roi à l'abri. }
      8... O-O { Pareil. }
      9. Be3 { Développement. }
      9... Be6 { Les Noirs veulent d5. }
      10. Nd5 { Les Blancs prennent la case. }
      10... Nxd5 { Échange. }
      11. exd5 { Le pion e devient un pion d. }
      11... Bf5 { Compte à gauche. Les Blancs : a, b, c. Les Noirs : a et b. La minorité est noire ! Le plan : a5, b5, b4, pour affaiblir c3 ou b2. La règle générale : la minorité avance pour créer une faiblesse, jamais pour aller à dame. [%csl Ya2,Yb2,Yc2,Ga6,Gb7] [%cal Gb5b4] }`,
    ),
    chapter(
      "Le modèle classique",
      "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R4RK1 w - - 8 11",
      `{ Smyslov – Keres, championnat du monde 1948. Deux pions blancs, a et b, contre trois noirs. Smyslov joue chaque étape sans détour. Trait aux Blancs. [%csl Gb2,Rc6] [%cal Gb2b4,Gb4b5] }
      11. Rab1 { Étape 1 : la tour derrière le pion. }
      11... Ng6 { Les Noirs vont vers le roi. }
      12. b4 { Étape 2. }
      12... Bd6 { Le fou vise h2. }
      13. b5 { Étape 3. [%cal Gb5c6] }
      13... Bd7 { Les Noirs veulent reprendre avec le fou. }
      14. bxc6 { Étape 4 : l'échange. }
      14... Bxc6 { Il n'y a plus de pion en c6, mais b7 et d5 sont isolés. [%csl Rb7] }
      15. Qb3 { Attaque de b7 et d5. [%cal Gb3b7,Gb3d5] }
      15... Be7 { Le fou revient protéger f6. }
      16. Bxf6 { Échange du défenseur de d5. }
      16... Bxf6 { Reprise. }
      17. Bb5 { Le défenseur de b7 est échangé aussi. [%cal Gb5c6] }
      17... Qd6 { Les Noirs se regroupent. }
      18. Rfc1 { La colonne c. }
      18... h5 { Une attaque, enfin. }
      19. Ne2 { Le cavalier va en f4 et garde le roi. }
      19... h4 { L'attaque continue. }
      20. Bxc6 { L'échange. }
      20... bxc6 { Maintenant, c6 est faible. [%csl Rc6] }
      21. Qa4 { Attaque de c6 et a7. [%cal Ga4c6,Ga4a7] }
      21... Ne7 { Un cavalier d'attaque devient un défenseur. }
      22. Rb7 { La septième rangée. [%csl Gb7] }
      22... a5 { Le pion a se sauve. }
      23. h3 { Un coup : le pion h4 ne fera plus rien. }
      23... Reb8 { Les Noirs échangent. }
      24. Rcb1 { D'accord. }
      24... Rxb7 { Échange. }
      25. Rxb7 { Reprise. }
      25... c5 { Ils se débarrassent de c6. Mais d5 devient faible à son tour. [%csl Rd5] }
      26. Rb5 { Attaque de c5 et a5. [%cal Gb5c5,Gb5a5] }
      26... cxd4 { Échange. }
      27. Nexd4 { Reprise. Les cibles sont a5, d5 et h4. [%csl Ra5,Rd5,Rh4] }
      27... Rc8 { Les Noirs s'activent. }
      28. Nb3 { Attaque de a5. }
      28... Bc3 { Défense, mais h4 reste seul. }
      29. Qxh4 { Un pion. }
      29... Rc4 { La dame est attaquée. }
      30. g4 { Protection. Solide. }
      30... a4 { Le cavalier est chassé. }
      31. Nbd4 { Il va au centre. }
      31... Bxd4 { Échange. }
      32. Nxd4 { Reprise. }
      32... Qe5 { Les Noirs cherchent. }
      33. Nf3 { La dame est chassée. }
      33... Qd6 { Recul. }
      34. Ra5 { Attaque de a4. [%cal Ga5a4] }
      34... Rc8 { Le pion est abandonné. }
      35. Rxa4 { Deux pions de plus. }
      35... Ng6 { Une imprécision. Qc6 défendait mieux. }
      36. Qh5 { La dame reste active. Qg5 était plus fort. }
      36... Qf6 { Attaque de f3. L'erreur : Qc6 tenait. }
      37. Qf5 { Smyslov échange. Prendre d5 gagnait plus vite. }
      37... Qc6 { Refus. L'échange résistait mieux. }
      38. Ra7 { La septième. [%cal Ga7f7] }
      38... Rf8 { Défense. }
      39. Rd7 { Attaque de d5. [%cal Gd7d5] }
      39... d4 { Le pion est perdu. }
      40. Rxd4 { Trois pions de plus. }
      40... Ra8 { Un dernier espoir. }
      41. a4 { Le pion est protégé, et il court. Les Noirs abandonnent. Les pions b7, c6, d5, a5 : la faiblesse a changé de case. La pression, elle, n'a jamais cessé. }`,
    ),
    chapter(
      "Attaquer, puis changer d'aile",
      "3rrnk1/pp3pp1/1bp1bn1p/4q3/8/P2BP1NP/1PQBNPP1/R2R2K1 w - - 10 20",
      `{ Karpov – Lautier, Dortmund 1995. La structure est différente : les Blancs ont un pion e contre un pion c. À gauche, a et b contre a, b et c. À droite, une majorité blanche. Karpov joue sur les deux. Trait aux Blancs. [%csl Ga3,Gb2,Ge3] }
      20. b4 { La minorité part. }
      20... Ng6 { Les Noirs vont vers le roi. }
      21. a4 { Elle avance ensemble. [%cal Gb4b5] }
      21... a6 { Les Noirs freinent b5. }
      22. Bc3 { La dame est chassée. }
      22... Qg5 { Elle vise g3. }
      23. Bd4 { Échange des fous actifs. }
      23... Bxd4 { Accepté. }
      24. Nxd4 { Le cavalier prend la case. }
      24... Bd5 { Un beau fou, mais il gêne. Nd5 était plus solide. }
      25. e4 { Le fou est chassé. L'ordinateur préfère Ndf5. }
      25... Be6 { Recul. }
      26. Nf3 { La dame est attaquée. }
      26... Qf4 { Elle reste active. }
      27. b5 { L'étape clé. [%cal Gb5c6,Gb5a6] }
      27... axb5 { Échange. }
      28. axb5 { Reprise. }
      28... Ne5 { Les Noirs simplifient. }
      29. Nxe5 { Échange. }
      29... Qxe5 { Reprise. }
      30. bxc6 { L'échange. }
      30... bxc6 { Et voilà le pion isolé en c6. La position est presque égale, mais un seul camp a une cible. [%csl Rc6] }
      31. Rac1 { Attaque de c6. [%cal Gc1c6] }
      31... Rd6 { Défense. }
      32. Qc3 { Karpov propose les dames. Un pion faible souffre plus en finale. }
      32... Nd7 { Protection de la dame. }
      33. Be2 { La colonne d s'ouvre. }
      33... Rxd1+ { Échange. }
      34. Bxd1 { Reprise. }
      34... Qxc3 { Échange. }
      35. Rxc3 { Reprise. }
      35... Rc8 { La tour garde c6. [%cal Gc3c6] }
      36. f4 { L'autre aile : la majorité avance. [%cal Gf4f5] }
      36... f6 { Freiné. }
      37. Ne2 { Le cavalier va en d4. }
      37... c5 { Le pion avance, mais il laisse b5 et d5. }
      38. Nd4 { Attaque de e6. }
      38... Bf7 { Recul. }
      39. Bg4 { Attaque de d7. [%cal Gg4d7] }
      39... Re8 { Contre e4. }
      40. Nb5 { Le cavalier entre. [%cal Gb5d6] }
      40... Nb6 { L'erreur. Nf8 tenait. }
      41. Nd6 { Attaque de la tour et du fou. [%cal Gd6e8,Gd6f7] }
      41... Na4 { Contre-attaque de la tour c3. }
      42. Ra3 { Attaque du cavalier. [%cal Ga3a4] }
      42... Ra8 { Défense. }
      43. e5 { Le pion avance. [%cal Ge5e6] }
      43... Bd5 { L'erreur. fxe5 était nécessaire. }
      44. e6 { Un pion passé et protégé par le fou. Les Noirs abandonnent. [%csl Ge6] [%cal Ge6e8] }
      44... f5 { S'ils attaquent le fou, }
      45. Bxf5 { il prend. }
      45... Kf8 { Le roi bloque. }
      46. Nc8 { Le cavalier coupe la rangée. }
      46... Rxc8 { Pris. }
      47. e7+ { Et le pion va à dame. La minorité a créé la faiblesse. La majorité a créé le pion passé. }`,
    ),
    chapter(
      "Quand l'adversaire ferme",
      "r1bq1nk1/pp2rppp/2p5/3p3n/3P4/2NBP3/PPQ1NPPP/4RRK1 w - - 0 13",
      `{ Petrosian – Letelier, Buenos Aires 1964. Les Noirs répondent à b5 par b6 : ils refusent la faiblesse en c6. Petrosian en trouve une autre. Trait aux Blancs. [%csl Gb2] [%cal Gb2b4] }
      13. b4 { Le plan. }
      13... a6 { Les Noirs freinent. }
      14. Na4 { Le cavalier va en c5. [%cal Ga4c5] }
      14... g6 { Pour échanger les fous en f5. }
      15. Nc5 { La case typique. [%csl Gc5] }
      15... Ng7 { Vers f5. }
      16. a4 { Le soutien. }
      16... Bf5 { L'échange des fous. }
      17. b5 { Les échanges à gauche. [%cal Gb5a6,Gb5c6] }
      17... axb5 { Pris. }
      18. axb5 { Repris. }
      18... b6 { Les Noirs chassent le cavalier et gardent leur structure. }
      19. Na6 { Il entre au lieu de sortir. [%csl Ga6] }
      19... cxb5 { Ils prennent. Mais leurs pions b sont doublés, et d5 est isolé. [%csl Rb5,Rb6,Rd5] }
      20. Nb4 { Attaque de d5. [%cal Gb4d5] }
      20... Qd6 { Défense. }
      21. Bxf5 { Échange. }
      21... Nxf5 { Reprise. }
      22. Qb3 { Trois cibles : d5, b5 et b6. [%csl Rd5,Rb5,Rb6] }
      22... Rd7 { Défense. }
      23. Nc3 { Encore une pièce contre d5 et b5. [%cal Gc3d5,Gc3b5] }
      23... Ne7 { Défense. }
      24. Nxb5 { Le premier tombe. }
      24... Qf6 { Il reste d5. }
      25. Ra1 { La colonne a. }
      25... Ra5 { La tour monte. }
      26. Nd3 { Le cavalier va en e5. [%cal Gd3e5] }
      26... Rd8 { Défense. }
      27. Rac1 { La colonne c. [%cal Gc1c7] }
      27... h5 { Un trou pour le roi. }
      28. Ne5 { Il vise c6 et d7. [%cal Ge5c6] }
      28... Qe6 { Défense. }
      29. Rc7 { La septième. [%cal Gc7e7] }
      29... f6 { Le cavalier est chassé. }
      30. Rxe7 { La tour prend le défenseur. }
      30... Qxe7 { Pris. }
      31. Nc6 { Une fourchette triple : la dame et les deux tours. [%cal Gc6e7,Gc6d8,Gc6a5] }
      31... Qd7 { La dame se sauve. }
      32. Nxa5 { La tour est regagnée. }
      32... bxa5 { Pris. }
      33. Nc3 { Retour contre d5. [%cal Gc3d5,Gb3d5] }
      33... Qc6 { Défense. }
      34. Ra1 { Et contre a5. Les Noirs abandonnent. Le matériel est encore égal, mais un pion va tomber sans compensation. [%cal Ga1a5] }
      34... Rc8 { S'ils s'activent, }
      35. Nxd5 { le pion d5 tombe. }
      35... Qc1+ { Un échec. }
      36. Qd1 { Paré. L'adversaire a refusé la faiblesse c6. Il en a eu trois autres. }`,
    ),
    chapter(
      "Avec les Noirs, dans la sicilienne",
      "1r3rk1/2qb1ppp/p2p4/1p1Pb3/8/1NP5/PP1RBQPP/5RK1 w - - 0 21",
      `{ Pilnik – Fischer, Mar del Plata 1959. La minorité noire : a et b contre a, b et c. Fischer a seize ans et connaît déjà la technique. Trait aux Blancs. [%csl Ga6,Gb5,Yc3] [%cal Gb5b4] }
      21. Nd4 { Le cavalier se centralise. }
      21... g6 { Une case pour le roi. }
      22. a3 { Les Blancs freinent b4. Mais a3 devient une prise. }
      22... a5 { Le soutien. [%cal Gb5b4] }
      23. Kh1 { Attente. }
      23... b4 { La poussée. Trois pions blancs, deux noirs : quelqu'un sera affaibli. }
      24. cxb4 { Échange. }
      24... axb4 { Reprise. }
      25. Rc2 { Contre-attaque sur la dame. }
      25... Qb6 { Elle vise d4 et b4 est protégé. [%cal Gb6d4] }
      26. Nc6 { Un bon cavalier. }
      26... bxa3 { La troisième étape. }
      27. Qxb6 { Échange. }
      27... Rxb6 { Reprise. }
      28. bxa3 { Un pion a3, isolé. Voilà le résultat du plan. [%csl Ra3] }
      28... Ra8 { L'attaque commence. [%cal Ga8a3] }
      29. Nxe5 { Échange. }
      29... dxe5 { Reprise. }
      30. Rc3 { La tour garde a3. }
      30... Rb2 { La deuxième rangée. Rd6 était plus précis. [%cal Gb2e2] }
      31. Rc7 { Contre-attaque. [%cal Gc7d7] }
      31... Bf5 { Le fou se sauve. }
      32. g4 { L'erreur. Bc4 tenait l'équilibre. Le roi blanc s'ouvre. }
      32... Be4+ { Échec sur la grande diagonale. [%csl Ge4] }
      33. Bf3 { Bouché. }
      33... Bd3 { Attaque de la tour f1. }
      34. d6 { Le pion passé avance trop vite. Rd1 était mieux. }
      34... Rd8 { Bloqué. }
      35. Re1 { Contre e5. }
      35... Rxd6 { Un pion. }
      36. Rxe5 { Pris aussi. Re7 tenait mieux. }
      36... Rf6 { Attaque du fou. [%cal Gf6f3] }
      37. Re3 { Défense. }
      37... Rxf3 { Une petite tactique. }
      38. Rxf3 { Reprise. }
      38... Be4 { Le clouage. La tour f3 ne peut plus bouger. [%cal Ge4h1] }
      39. Rxf7 { Les Blancs prennent un pion. }
      39... Rf2 { Attaque de f3 une deuxième fois. [%cal Gf2f3] }
      40. Rf8+ { Un échec. }
      40... Kg7 { Les Blancs abandonnent. }
      41. Rf4 { S'ils attaquent le fou, }
      41... Bd5 { il reste sur la diagonale. }
      42. Kg1 { Le roi sort du clouage. }
      42... Rxf3 { Une pièce entière pour les Noirs. Après b4, les Blancs ont eu un pion à garder, et plus de temps pour leur roi. }`,
    ),
    chapter(
      "Avec les Noirs : ouvrir pour le fou g7",
      "2r1r1k1/pp2ppbp/3pbnp1/3N4/q3P3/2PQB1PP/PP3PB1/R4RK1 w - - 1 15",
      `{ Teschner – Tal, Vienne 1957. Dans le fianchetto, la minorité a un allié : le fou g7. Quand b4 frappe c3, la grande diagonale s'ouvre. Trait aux Blancs. [%csl Gg7,Yc3] [%cal Gg7b2] }
      15. Rfe1 { Défense de e4. }
      15... b5 { Le pion part. [%cal Gb5b4] }
      16. Bg5 { Pression sur f6. }
      16... Nxd5 { Échange. }
      17. exd5 { Reprise. }
      17... Bf5 { La dame est chassée. }
      18. Qd2 { Elle garde c2. }
      18... b4 { La frappe. [%cal Gb4c3,Gg7c3] }
      19. c4 { Les Blancs évitent l'échange. Mais la diagonale est ouverte jusqu'à b2. [%cal Gg7b2] }
      19... Qc2 { Tal propose les dames. En finale, les pions blancs sont plus faibles. }
      20. Qxc2 { Accepté. }
      20... Bxc2 { Reprise. }
      21. Rac1 { Le fou est attaqué. }
      21... Bd3 { Il attaque c4. [%cal Gd3c4] }
      22. Re3 { L'erreur. b3 défendait. }
      22... Bxb2 { La diagonale paie. [%csl Gb2] }
      23. Rxd3 { Les Blancs prennent le fou. }
      23... Bxc1 { Tal prend la tour. }
      24. Bxc1 { Pris. }
      24... Rxc4 { Une tour et deux pions de plus contre deux fous. [%cal Gc4c1] }
      25. Bd2 { Défense passive. Be3 était mieux. }
      25... Rb8 { Derrière le pion. }
      26. Be3 { Attaque de a7. }
      26... a5 { La minorité est devenue une majorité. }
      27. Rd2 { Attente. }
      27... a4 { Elle avance. }
      28. Bf1 { La tour est chassée. }
      28... Rc1 { Au fond. }
      29. Rb2 { Défense. }
      29... Ra1 { Attaque de a2. [%cal Ga1a2] }
      30. Kg2 { Les Blancs se dégagent. }
      30... a3 { La tour est chassée. [%cal Ga3b2] }
      31. Rc2 { L'erreur. Rd2 tenait mieux. }
      31... b3 { Le coup de bélier. [%csl Gb3] }
      32. axb3 { Pris. }
      32... a2 { Un pas de la dame. [%csl Ga2] }
      33. Be2 { Le fou se sauve. }
      33... Rg1+ { Une dernière finesse : le roi est attiré. }
      34. Kxg1 { Pris. }
      34... a1=Q+ { Promotion avec échec. }
      35. Kg2 { Le roi se cache. }
      35... Rxb3 { Dame et tour contre tour et deux fous. }
      36. Rc8+ { Un échec. }
      36... Kg7 { C'est fini. }
      37. Rc4 { Défense. }
      37... Qa8 { La dame revient viser d5. Les Blancs abandonnent. [%cal Ga8d5] }
      38. Re4 { Si la tour attaque e7, }
      38... e5 { le pion se met à l'abri. }
      39. g4 { Attente. }
      39... Qxd5 { Et le pion tombe. Le pion b a servi à ouvrir. C'est le pion a qui est allé à dame. }`,
    ),
    chapter(
      "À retenir",
      "rnb2rk1/pp3pp1/1bpq3p/3p4/1P1P4/P1NBPN2/2Q2PPP/R3K2R w KQ - 0 13",
      `{ Compte les pions aile par aile. Là où tu en as moins, tu peux attaquer : avance, échange, assiège.

      Le but est une faiblesse. Ne te presse pas de la prendre. Ajoute des pièces, ou ouvre un deuxième front.

      Dernier test : Keres – Pachman, Prague 1943. Après b5, les Noirs répondent c5. Quel pion devient la cible ? Trait aux Blancs. [%csl Gb4] }
      13. O-O { Le roi d'abord. }
      13... Nd7 { Les Noirs préparent c5. }
      14. b5 { La poussée. [%cal Gb5c6] }
      14... c5 { Ils évitent la faiblesse c6. }
      15. dxc5 { Échange. }
      15... Bxc5 { La réponse : d5. Il est isolé. [%csl Rd5] }
      16. Rfd1 { Attaque de d5. [%cal Gd1d5] }
      16... Nf6 { Défense. }
      17. a4 { La minorité continue. [%cal Ga4a5] }
      17... Be6 { Défense. }
      18. Ne2 { Le cavalier va en d4, devant le pion. [%cal Ge2d4] }
      18... Rac8 { La colonne c. }
      19. Qb2 { La dame s'écarte. }
      19... Qe7 { Développement. }
      20. Nfd4 { Le blocage. [%csl Gd4] }
      20... Bxd4 { Échange. }
      21. Nxd4 { L'autre cavalier le remplace. }
      21... Rc5 { Les Noirs doublent. }
      22. a5 { Encore. [%cal Ga5a6] }
      22... Rfc8 { C'est fait. }
      23. a6 { La frappe. [%cal Ga6b7] }
      23... bxa6 { Pris. }
      24. Rxa6 { Le pion a7 est la nouvelle cible. [%csl Ra7] [%cal Ga6a7] }
      24... R5c7 { Défense. }
      25. Nc6 { Le cavalier coupe la colonne c. [%csl Gc6] }
      25... Qd7 { Attaque de c6. }
      26. Qd4 { La dame domine le centre et attaque a7. [%cal Gd4a7] }
      26... Ne4 { Un essai. }
      27. Bxe4 { Échange. }
      27... dxe4 { Reprise. }
      28. Qxd7 { Les dames disparaissent. }
      28... Bxd7 { Reprise. }
      29. Ne7+ { Une fourchette : le roi et la tour c8. Les Noirs abandonnent. [%cal Ge7g8,Ge7c8] }
      29... Kf8 { Le roi attaque le cavalier. }
      30. Nxc8 { La tour est prise. }
      30... Rxc8 { Repris. }
      31. Ra5 { Une qualité de plus, et a7 est toujours faible. Les Noirs avaient bien évité c6. Il restait d5, puis a7. }`,
    ),
  ],
};
