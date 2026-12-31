import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur les structures fermées : manœuvrer d'abord, ouvrir quand ses pièces sont prêtes.
 * Sources : parties de maîtres citées (PGN Mentor), petites finales vérifiées
 * dans la base de finales de Lichess ; suites vérifiées à l'ordinateur, textes
 * écrits pour l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const STRUCTURES_FERMEES: CourseTree = {
  chapters: [
    chapter(
      "Manœuvrer d'abord, ouvrir ensuite",
      "r2qr1k1/1p1b1ppp/p2p1nn1/2pPp3/2P5/3BPPN1/PPQB2PP/R4RK1 w - - 0 15",
      `{ Rubinstein – Nimzowitsch, Berlin 1928. Le centre est bloqué par d5 et e5. Les Blancs ont les deux fous, mais les fous aiment les lignes ouvertes. Il faudra donc ouvrir, au bon moment seulement. Trait aux Blancs. [%csl Gd2,Gd3,Gd5,Re5] }
      15. h3 { Un coup de patience. Plus de cavalier ni de fou noir en g4. [%csl Gg4] }
      15... b5 { Les Noirs cherchent du jeu à l'aile dame. }
      16. b3 { Les Blancs soutiennent c4. Rien ne s'ouvre. [%cal Gb3c4] }
      16... Qb6 { La dame soutient b5. }
      17. Kh2 { Le roi se met de côté. Quand le jeu s'ouvrira, il sera prêt. }
      17... a5 { Les Noirs avancent encore. }
      18. Rab1 { La tour se met en garde sur la colonne b. }
      18... b4 { Les Noirs ferment eux-mêmes l'aile dame. Maintenant, il ne reste qu'un côté pour jouer : l'aile roi. }
      19. f4 { Rubinstein ouvre. Son roi est à l'abri, ses fous sont prêts. [%cal Gf4e5] }
      19... exf4 { Les Noirs prennent. }
      20. exf4 { Les Blancs reprennent. La case e4 est devenue un poste pour leur cavalier. [%csl Ge4] [%cal Gg3e4] }
      20... Nf8 { Un cavalier noir recule pour défendre. }
      21. Bc1 { Le fou recule pour mieux repartir. Il vise b2, sur la grande diagonale. [%cal Gc1b2] }
      21... Qd8 { La dame revient vers son roi. }
      22. Qf2 { La dame blanche regarde f4 et h4. }
      22... a4 { Les Noirs ouvrent la colonne a. }
      23. Bb2 { Le fou est arrivé. Le pion e5 a disparu : il attaque f6 et, derrière, g7. [%csl Gb2] [%cal Gb2f6] }
      23... Ng6 { Attaque de f4. }
      24. Rbd1 { Défendre et centraliser. }
      24... axb3 { L'échange. }
      25. axb3 { Les Blancs reprennent. }
      25... Ra7 { Une imprécision. Entrer en a2 pour gêner le fou b2 était bien meilleur. [%cal Ga8a2] }
      26. Rde1 { Les Blancs prennent la colonne e, la seule ligne ouverte au centre. }
      26... Rxe1 { Les Noirs échangent. }
      27. Rxe1 { Une tour blanche, seule sur la colonne. [%csl Ge1] }
      27... Nf8 { Le cavalier revient garder e6. }
      28. Bxf6 { Rubinstein donne un de ses fous ! Il voit que le cavalier sera plus fort que le fou d7. Dans une position fermée, c'est souvent vrai. }
      28... Qxf6 { Les Noirs reprennent. }
      29. Ne4 { Le cavalier sur sa case idéale. Il attaque la dame et le pion d6. [%csl Ge4] [%cal Ge4d6,Ge4f6] }
      29... Qh6 { La dame se met au bord. }
      30. f5 { Le pion enferme le fou d7 et prend e6 et g6 aux Noirs. [%csl Rd7,Ge6,Gg6] }
      30... Ra3 { Attaque de b3. }
      31. Rb1 { Défendu. }
      31... Ra6 { Retour. }
      32. g4 { Les Blancs avancent. La dame noire manque de cases. [%csl Rh6] }
      32... f6 { Les Noirs renforcent leurs cases noires, mais e6 devient un trou. [%csl Re6] }
      33. Kg3 { Même le roi avance ! Dans une position bloquée, il ne craint pas grand-chose. [%csl Gg3] }
      33... Bc8 { Le fou cherche une diagonale. }
      34. Re1 { La tour retourne sur la colonne ouverte. }
      34... Bb7 { La faute. Le fou attaque d5, mais il quitte la garde de e6. }
      35. Qe2 { Dame et tour sur la même ligne. Une découverte du cavalier est en l'air. [%cal Ge2e8] }
      35... Nd7 { Une deuxième erreur. Le fou devait revenir en c8. }
      36. Nxd6 { Le cavalier prend, et il ouvre la route. [%cal Gd6b7,Ge2e8] }
      36... Rxd6 { La prise perd. Placer le cavalier en e5 résistait mieux. }
      37. Qe8+ { La dame entre. [%cal Ge8g8] }
      37... Nf8 { Le seul coup. }
      38. Re7 { La tour suit. Elle attaque b7 et g7. [%cal Ge7g7,Ge7b7] }
      38... g6 { Une case pour le roi. }
      39. Qf7+ { Encore un pas. }
      39... Kh8 { Le roi est dans le coin. }
      40. Re8 { Le cavalier f8 est cloué et attaqué. [%csl Rf8] [%cal Ge8f8] }
      40... Rd8 { Les Noirs cherchent l'échange. }
      41. Qxf6+ { La dame prend un pion avec échec, et vise aussi la tour d8. [%cal Gf6h8,Gf6d8] }
      41... Kg8 { Il revient. }
      42. Qe6+ { Un échec pour préparer le pion f. [%cal Gf5f6] }
      42... Kg7 { Le roi avance. }
      43. f6+ { Les Noirs abandonnent. }
      43... Kh8 { Le roi recule, }
      44. Rxd8 { et la tour tombe. Quarante coups de préparation à peine visibles, puis une entrée unique : la colonne e. }`,
    ),
    chapter(
      "Fermer une aile, gagner sur l'autre",
      "r1bq1rk1/3n1pb1/p2p1n1p/1p1Pp1pP/4P1P1/2N1BP2/PP2B3/R2QK1NR w KQ - 0 14",
      `{ Petrosian – Schweber, Stockholm 1962. À l'aile roi, tout est bloqué : h5 contre h6, g4 contre g5. À droite, plus personne ne peut attaquer. Le jeu se fera donc à gauche, et les Blancs vont le préparer lentement. Trait aux Blancs. [%csl Gg4,Gh5,Rg5,Rh6] }
      14. a4 { Les Blancs demandent aux Noirs de choisir. [%cal Ga4b5] }
      14... b4 { Les Noirs avancent. L'aile dame se fige, et la case c4 appartient aux Blancs : aucun pion noir ne peut plus la défendre. [%csl Gc4] }
      15. Nb1 { Le cavalier recule sur sa case de départ. Ce n'est pas une perte de temps : il va vers d2, puis c4. [%cal Gb1d2,Gd2c4] }
      15... a5 { Les Noirs soutiennent b4. }
      16. Nd2 { Première étape. }
      16... Nc5 { Un beau cavalier. Petrosian ne le laisse pas vivre. }
      17. Bxc5 { Le fou contre le cavalier. Dans une position fermée, l'échange est bon : les cavaliers blancs sauteront, les fous noirs resteront derrière leurs pions. }
      17... dxc5 { Les Noirs reprennent. Le pion d5 est maintenant passé. [%csl Gd5] }
      18. Bb5 { Le fou prend une case d'où aucun pion ne le chassera. [%csl Gb5] }
      18... Bb7 { Le fou regarde d5, mais il ne le prendra jamais. }
      19. Ne2 { Le deuxième cavalier part vers g3 et f5. [%cal Ge2g3,Gg3f5] }
      19... Ne8 { Les Noirs veulent bloquer le pion passé en d6. [%cal Ge8d6] }
      20. Bxe8 { Petrosian l'interdit. Il échange encore un fou contre le cavalier qui allait bien bloquer. }
      20... Rxe8 { Les Noirs ont deux fous, les Blancs deux cavaliers. Compte les bonnes cases de chacun. }
      21. Nc4 { Le cavalier est arrivé. Il attaque a5 et e5. [%csl Gc4] [%cal Gc4a5,Gc4e5] }
      21... Ba6 { Les Noirs attaquent ce cavalier. }
      22. Qb3 { Défendu. [%cal Gb3c4] }
      22... Qf6 { La dame garde e5, loin de l'autre côté. }
      23. Rc1 { Une tour derrière le cavalier. Elle regarde déjà c5. [%cal Gc1c5] }
      23... Bf8 { Le fou devient un défenseur de c5. Un rôle de pion. }
      24. Ng3 { Vers f5 ou h5. [%cal Gg3f5] }
      24... Bc8 { L'autre fou revient garder f5. }
      25. O-O { Les Blancs roquent au vingt-cinquième coup. Rien ne pressait : tout est fermé. }
      25... Rd8 { La tour attaque d5. }
      26. Kg2 { Le roi libère la première rangée. }
      26... Ra7 { Les Noirs attendent. }
      27. Rf2 { La tour va doubler sur la colonne c. [%cal Gf2c2] }
      27... Kh7 { Encore une attente. }
      28. Rfc2 { Toutes les pièces blanches sont prêtes. Maintenant, on peut frapper. [%csl Gc1,Gc2,Gc4] [%cal Gc2c5] }
      28... Qa6 { La dame quitte la défense de e5. C'est la faute. }
      29. Nxe5 { Un pion central tombe. [%csl Ge5] }
      29... Rc7 { Les Noirs protègent c5. }
      30. Nc4 { Le cavalier revient. Mission faite. }
      30... Bg7 { Le fou a enfin une diagonale. }
      31. Qd3 { Elle prépare l'avance en e5 : la dame regarde vers h7. [%cal Ge4e5,Gd3h7] }
      31... Kg8 { Le roi quitte cette diagonale. }
      32. Rd2 { Une tour derrière le pion passé. }
      32... Re7 { Attaque de e4. }
      33. e5 { Le moment d'ouvrir. Les pièces blanches sont mieux placées, donc les lignes ouvertes sont pour elles. }
      33... Bxe5 { Les Noirs prennent. }
      34. Nxe5 { Les Blancs aussi. }
      34... Rxe5 { Et les Noirs reprennent. }
      35. Qxa6 { Les dames disparaissent. }
      35... Bxa6 { Voilà la finale. }
      36. Rxc5 { Un pion. }
      36... Bc8 { Le fou revient encore une fois à la maison. }
      37. Rxa5 { Un deuxième. }
      37... f5 { Les Noirs cherchent du jeu. }
      38. gxf5 { Les Blancs prennent. }
      38... Bxf5 { Les Noirs aussi. }
      39. Nxf5 { Encore un échange. }
      39... Rxf5 { La finale de tours est gagnée, car les pions passés sont trop forts. }
      40. Rb5 { La tour soutient le futur passage. Elle vise b4. [%cal Gb5b4] }
      40... Rdf8 { Attaque de f3. }
      41. d6 { Petrosian laisse les tours s'agiter. [%cal Gd6d8] }
      41... Rxb5 { L'échange. }
      42. axb5 { Deux pions passés, sur deux colonnes proches. [%csl Gb5,Gd6] }
      42... Kf7 { Le roi arrive trop tard. }
      43. d7 { Les Noirs abandonnent. }
      43... Ke7 { Si le roi attaque le pion, }
      44. b6 { l'autre avance. }
      44... Rb8 { La tour l'arrête, }
      45. Kg3 { les Blancs ont tout leur temps, }
      45... Kd8 { le roi noir bloque, }
      46. Rd6 { et la tour soutient b6 en attaquant h6. Une aile fermée, l'autre préparée pièce par pièce, puis une seule ouverture : voilà le modèle. }`,
    ),
    chapter(
      "Centre fermé : chacun son aile",
      "r1bq1rk1/ppp1npbp/3p1np1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 1 9",
      `{ Piket – Kasparov, Tilbourg 1989. Le centre est bloqué : d5 contre d6, e4 contre e5. Regarde dans quel sens pointent les chaînes de pions. Celle des Blancs pointe vers l'aile dame, celle des Noirs vers l'aile roi. Chacun attaquera de son côté. Trait aux Blancs. [%csl Gd5,Rd6,Ge4,Re5] [%cal Ge4d5,Rd6e5] }
      9. Ne1 { Le cavalier libère la route. Il peut aller en d3 pour soutenir c4-c5. [%cal Ge1d3] }
      9... Nd7 { Les Noirs font pareil : le cavalier recule pour laisser passer le pion f. [%cal Gf7f5] }
      10. Be3 { Le fou vise l'aile dame. }
      10... f5 { La rupture noire. Le centre fermé rend cette attaque possible. }
      11. f3 { Les Blancs soutiennent e4. }
      11... f4 { Les Noirs prennent de l'espace, avec gain de temps sur le fou. [%cal Gf4e3] }
      12. Bf2 { Il recule. Il regarde toujours a7 et c5. }
      12... g5 { La vague de pions avance. [%cal Gg5g4] }
      13. b4 { Les Blancs avancent aussi, mais de l'autre côté. }
      13... Nf6 { Le cavalier revient, sa route est libre. }
      14. c5 { La rupture blanche, contre la base de la chaîne : d6. [%cal Gc5d6] }
      14... Ng6 { Encore une pièce vers le roi blanc. }
      15. cxd6 { Les Blancs ouvrent la colonne c. }
      15... cxd6 { Les Noirs reprennent. }
      16. Rc1 { La tour prend la colonne ouverte. [%cal Gc1c8] }
      16... Rf7 { Un coup à deux usages. La tour garde la septième rangée, et le fou peut passer en f8. [%cal Gf7c7] }
      17. a4 { Les Blancs continuent. }
      17... Bf8 { Le fou défend d6. Kasparov réorganise ses pièces avant de frapper. [%cal Gf8d6] }
      18. a5 { Les Blancs gagnent de la place. }
      18... Bd7 { Le développement se termine. }
      19. Nb5 { Le cavalier vise a7 et c7. [%cal Gb5a7,Gb5c7] }
      19... g4 { Kasparov ne défend plus. Son attaque vise le roi, l'autre vise une tour. [%csl Rg1] }
      20. Nc7 { Le cavalier attaque la tour a8. [%cal Gc7a8] }
      20... g3 { La tour est laissée en prise ! Le pion attaque le fou f2, et il n'a pas de bonne case. [%cal Gg3f2,Gg3h2] }
      21. Nxa8 { Les Blancs prennent. Leur cavalier est maintenant dans le coin, très loin du roi. }
      21... Nh5 { Un cavalier de plus, et la dame a le chemin libre vers h4. [%cal Gd8h4] }
      22. Kh1 { Le roi cherche un abri. }
      22... gxf2 { Le fou tombe. }
      23. Rxf2 { Les Blancs reprennent. }
      23... Ng3+ { Le coup que tout prépare. Peut-on prendre ce cavalier ? [%csl Gg3] [%cal Gg3h1] }
      24. Kg1 { Les Blancs refusent. }
      ( 24. hxg3 { S'ils prennent, } 24... fxg3 { le pion attaque la tour, et la dame arrive en h4 : le roi n'a plus d'air. [%cal Gd8h4] } )
      24... Qxa8 { Seulement maintenant, les Noirs reprennent le cavalier perdu dans le coin. }
      25. Bc4 { Le fou est attaqué, il s'écarte. }
      25... a6 { Un petit coup très fort. La dame va arriver en a7. [%cal Ga8a7] }
      26. Qd3 { Une défense qui n'arrête rien. }
      26... Qa7 { La dame change d'aile sans bouger de son côté : la diagonale mène au roi. La tour f2 est clouée. [%csl Rf2] [%cal Ga7g1] }
      27. b5 { Les Blancs cherchent à fermer. }
      27... axb5 { Les Noirs prennent. }
      28. Bxb5 { Et les Blancs reprennent. }
      28... Nh1 { Le plus beau : le cavalier va dans le coin pour attaquer la tour clouée une deuxième fois. Les Blancs abandonnent. [%csl Gh1,Rf2] [%cal Gh1f2,Ga7f2] }
      29. Kxh1 { Si le roi prend, }
      29... Qxf2 { la tour tombe, }
      30. Qe2 { les Blancs proposent les dames, }
      30... Qxe2 { les Noirs acceptent, }
      31. Bxe2 { et ils gardent une pièce de plus. Centre fermé : la course se gagne en attaquant le roi. }`,
    ),
    chapter(
      "Priver les pièces adverses de cases",
      "r2qrbk1/2pb1pp1/p2p1n1p/np2p3/3PP3/2P2NN1/PPBB1PPP/R2QR1K1 w - - 2 14",
      `{ Karpov – Westerinen, Olympiade de Nice 1974. Une partie espagnole. Le centre est encore tendu : d4 contre e5. Karpov va le fermer, puis étouffer les Noirs. Trait aux Blancs. [%csl Gd4,Re5] }
      14. b3 { Ce pion interdit c4 au cavalier a5. Une pièce au bord, sans case. [%csl Ra5,Rc4] }
      14... c5 { Les Noirs mettent la pression sur d4. }
      15. d5 { Karpov ferme. Le cavalier a5 et le fou d7 viennent de perdre leurs perspectives. }
      15... Nh7 { Le cavalier cherche une case, peut-être g5. }
      16. h3 { Pas de pièce noire en g4. }
      16... Be7 { Attente. }
      17. Nf5 { Le cavalier prend sa meilleure case. [%csl Gf5] }
      17... Nb7 { Celui des Noirs recule. Il n'a rien de mieux. }
      18. a4 { Le centre est fermé, donc l'attaque commence sur l'aile. [%cal Ga4b5] }
      18... bxa4 { Les Noirs prennent. }
      19. b4 { Une surprise. Karpov ne reprend pas tout de suite : il attaque c5 d'abord. [%cal Gb4c5] }
      19... a5 { Les Noirs répondent sur la même aile. }
      20. Bxa4 { Maintenant, il reprend. Le fou vise c6. [%cal Ga4c6] }
      20... axb4 { Encore un échange. }
      21. cxb4 { Les Blancs ont ouvert la colonne a, la ligne dont leur tour avait besoin. }
      21... Bf8 { Une perte de temps. L'ordinateur préfère prendre en b4. }
      22. Bc6 { Le fou s'installe au cœur du camp noir, soutenu par d5. Il attaque b7. [%csl Gc6] [%cal Gc6b7] }
      22... Qc7 { La dame défend. }
      23. b5 { Le fou est soutenu deux fois. L'aile dame appartient aux Blancs. [%csl Gb5,Gc6,Gd5] }
      23... Nf6 { Le cavalier h7 revient après deux coups pour rien. }
      24. Qc2 { La dame vise c5, et protège e4. }
      24... Reb8 { Les tours noires se serrent. }
      25. Ne3 { Le cavalier change de poste. De f5, il ira en c4. [%cal Ge3c4] }
      25... Bc8 { Un fou de plus sur la rangée du fond. }
      26. Nc4 { Une nouvelle case idéale. Il attaque d6 et prépare b5-b6. [%csl Gc4] [%cal Gc4d6] }
      26... Be7 { Une faute de plus dans une position déjà très difficile. }
      27. b6 { Le pion chasse la dame, et il devient énorme. [%cal Gb6c7] }
      27... Qd8 { Elle recule. }
      28. Ra7 { La tour entre. [%csl Ga7] [%cal Ga7b7] }
      28... Nd7 { Les Noirs attaquent le pion b6. }
      29. Qa4 { Toutes les pièces se rejoignent sur la colonne a. [%cal Ga4a7] }
      29... Rxa7 { Les Noirs échangent. }
      30. bxa7 { Et le pion est à un pas de la dame. Il attaque la tour b8. [%csl Ga7] }
      30... Ra8 { La tour se met devant le pion. }
      31. Qa6 { La dame attaque b7. Compte les pièces noires qui peuvent bouger sans rien perdre. [%cal Ga6b7] }
      31... Qc7 { Presque aucune. }
      32. Bxd7 { Karpov échange le fou dominant, mais seulement parce que cela gagne tout de suite. }
      32... Qxd7 { Les Noirs reprennent. }
      33. Nb6 { Une fourchette : la dame, la tour et le fou. [%cal Gb6d7,Gb6a8,Gb6c8] }
      33... Nd8 { Un dernier piège : le cavalier démasque le fou c8, qui attaque la dame. [%cal Gc8a6] }
      34. Qa1 { La dame recule tranquillement, et les Noirs abandonnent. }
      34... Qxa7 { S'ils prennent le pion, }
      35. Nxa8 { la tour tombe, }
      35... Qd7 { la dame défend le fou, }
      36. Nb6 { et le cavalier attaque encore. Karpov n'a pas cherché un mat. Il a enlevé les cases, une par une. }`,
    ),
    chapter(
      "N'ouvre pas pour l'adversaire",
      "1rq2rk1/2nb1pb1/pp1p1npp/2pPp3/P1P1P1PB/1PN4P/2QNBP2/R3K2R w KQ - 0 19",
      `{ Petrosian – Loutikov, championnat d'URSS 1959. Tout le centre est bloqué : c4, d5 et e4 contre c5, d6 et e5. Les Noirs rêvent d'ouvrir avec f7-f5. Petrosian va les laisser faire, mais seulement quand ses pièces seront prêtes. Trait aux Blancs. [%csl Gc4,Gd5,Ge4,Rc5,Rd6,Re5] }
      19. Nd1 { Le cavalier recule pour aller en e3. De là, il verra f5 et c4. [%cal Gd1e3,Ge3f5] }
      19... b5 { Les Noirs jouent à l'aile dame. }
      20. a5 { Les Blancs ne prennent pas. Le pion a6 est fixé : ce sera une cible. [%csl Ra6] }
      20... Kh8 { Les Noirs préparent leur rupture. }
      21. Bg3 { Le fou regarde e5, au cas où f7-f5 arriverait. [%cal Gg3e5] }
      21... Ng8 { Un cavalier au fond de l'échiquier. }
      22. Ne3 { Celui des Blancs avance. Compare les deux. [%csl Ge3,Rg8] }
      22... Ne7 { Il revient vers le jeu. }
      23. Bh4 { Attaque du cavalier. [%cal Gh4e7] }
      23... Qe8 { Il est défendu. }
      24. b4 { Petrosian ouvre là où il est plus fort. [%cal Gb4c5] }
      24... Nc8 { Encore un cavalier noir au fond. }
      25. bxc5 { Les Blancs prennent. }
      25... dxc5 { Le pion d5 devient un pion passé. [%csl Gd5] }
      26. cxb5 { Deuxième échange. }
      26... Nxb5 { Repris avec le cavalier. }
      27. Bxb5 { Le fou contre le cavalier : les Blancs gardent les pièces qui sautent. }
      27... Rxb5 { Les Noirs ont les deux fous, mais les cavaliers blancs ont c4. }
      28. O-O { Le roque arrive au vingt-huitième coup, juste avant l'ouverture. }
      28... f5 { La rupture tant attendue. Mais compte les pièces noires prêtes : presque aucune. }
      29. f3 { Les Blancs soutiennent e4 et attendent. }
      29... Rf7 { La tour monte d'une case, prête à doubler. }
      30. Ndc4 { Le cavalier prend la meilleure case. Il attaque e5. [%csl Gc4] [%cal Gc4e5] }
      30... Rb4 { La tour attaque le cavalier. }
      31. Be1 { Elle est chassée. Ce fou change de diagonale. }
      31... Rb7 { Elle recule. }
      32. Bc3 { Le fou vise e5 et, derrière, le roi. [%csl Gc3] [%cal Gc3e5,Gc3h8] }
      32... h5 { Une faute : ce pion ouvre le roi noir. Prendre en e4 limitait les dégâts. }
      33. gxf5 { C'est le moment. Les Blancs sont prêts, donc ils ouvrent. }
      33... gxf5 { Repris. La colonne g est ouverte, et le roi noir est à côté. [%csl Rh8] }
      34. exf5 { Encore un échange. }
      34... e4 { Les Noirs ouvrent la diagonale du fou g7. Mais aussi celle du fou c3 ! La dame en e7 était meilleure. }
      35. Kh2 { Petrosian garde son calme. Il libère g1 pour une tour. [%cal Ga1g1] }
      35... exf3 { Les Noirs prennent. }
      36. Rxf3 { La tour entre par la troisième rangée. }
      36... Bd4 { Le fou propose l'échange. }
      37. Qd3 { La dame l'attaque et vise le roi. [%cal Gd3d4] }
      37... Bf6 { Il recule. }
      38. Rg1 { Toutes les pièces blanches jouent. Compte celles des Noirs. [%cal Gg1g8] }
      38... Kh7 { Le roi cherche une case. }
      39. Bxf6 { Le gardien des cases noires disparaît. }
      39... Rxf6 { Repris. }
      40. Qc3 { La dame attaque la tour et, derrière elle, le coin h8. [%cal Gc3f6] }
      40... Qf8 { Défense. }
      41. Rg6 { La tour entre et attaque l'autre. [%cal Gg6f6] }
      41... Rf7 { Elle recule. }
      42. Rg5 { Petrosian vise h5, et les Noirs abandonnent. [%cal Gg5h5] }
      42... Qh6 { S'ils attaquent la tour, }
      43. Rg6 { elle revient avec gain de temps, }
      43... Qf8 { la dame repart, }
      44. Ne5 { et le cavalier attaque la tour et le fou d7. }
      44... Be8 { Les Noirs défendent f7, }
      45. Nxf7 { mais la tour tombe. Les Noirs ont ouvert le jeu. Les Blancs en ont profité. }`,
    ),
    chapter(
      "Une chaîne qui étouffe",
      "r1bq1rk1/pppnb1pp/4p3/2Pp1p2/1P1Pn3/P1NBPN2/1B3PPP/R2QK2R w KQ - 0 11",
      `{ Petrosian – Fischer, tournoi des Candidats 1959. Les Blancs ont pris de l'espace à l'aile dame avec b4 et c5. Les Noirs ont construit un mur : d5, e6, f5. Où doit frapper Petrosian ? Trait aux Blancs. [%csl Gb4,Gc5,Rd5,Re6,Rf5] }
      11. Ne2 { Il refuse l'échange en c3. Dans une position fermée, garder les cavaliers est souvent utile. }
      11... Bf6 { Le fou presse d4. }
      12. O-O { Le roi à l'abri avant tout. }
      12... Qe7 { Les Noirs préparent peut-être e6-e5. }
      13. Ne5 { Un cavalier au centre, qui bloque e5. [%csl Ge5] }
      13... Nxe5 { L'échange aide les Blancs. Laisser le cavalier et améliorer ses pièces valait mieux. }
      14. dxe5 { Le pion prend e5 et chasse le fou. La case d4 se libère pour un fou. [%csl Gd4,Ge5] [%cal Ge5f6] }
      14... Bg5 { Le fou sort de la chaîne, mais il sera seul. }
      15. Bd4 { Le fou blanc prend la meilleure case du plateau. Aucun pion ne peut l'attaquer. [%csl Gd4] }
      15... Bh6 { Le fou noir s'éloigne. }
      16. f3 { Le cavalier e4 est chassé. [%cal Gf3e4] }
      16... Ng5 { Il recule. }
      17. c6 { Le coup clé. Le pion fixe l'aile dame : le fou c8 ne sortira plus par b7. [%csl Gc6,Rc8] [%cal Gc6b7] }
      17... b6 { Les Noirs refusent d'ouvrir. }
      18. b5 { La chaîne est verrouillée : b5 et c6 enferment le fou. [%csl Gb5,Gc6,Rc8] }
      18... a6 { Les Noirs cherchent à respirer. }
      19. a4 { Les Blancs soutiennent. Ils veulent la colonne a. [%cal Ga1a8] }
      19... axb5 { L'échange. }
      20. axb5 { Et la colonne s'ouvre pour la tour blanche. }
      20... Rxa1 { Les Noirs échangent les tours. }
      21. Qxa1 { La dame reprend, déjà sur la bonne colonne. }
      21... Nf7 { Le cavalier défend et vise e5. }
      22. Qc3 { Tout est protégé. }
      22... Qh4 { La dame noire part à l'aventure à l'aile roi. [%cal Gh4h2] }
      23. Ra1 { La tour prend la colonne a. Le fou c8, enfermé, empêche la tour f8 de la défendre. [%csl Ga1] [%cal Ga1a8] }
      23... Ng5 { Les Noirs attaquent f3. }
      24. Qe1 { Petrosian propose les dames. Sans elles, les Noirs n'auraient plus rien. [%cal Ge1h4] }
      24... Qh5 { Refusé. }
      25. Ra7 { La tour entre. Elle attaque c7, la base de l'autre chaîne. [%cal Ga7c7] }
      25... Qg6 { Trop lent. Il fallait jouer f4, pour que les pièces noires participent. }
      26. Kh1 { Un pas de côté, sans risque. }
      26... Qh5 { La dame hésite. }
      27. f4 { Petrosian ferme aussi l'aile roi. Le fou h6 est enterré à son tour. [%csl Rh6] [%cal Gf4g5] }
      27... Ne4 { Le cavalier saute au centre. }
      28. Rxc7 { Un pion, et la septième rangée. [%csl Gc7] }
      28... g5 { Fischer cherche du jeu à tout prix. }
      29. Bxb6 { Un deuxième pion. Les pions passés sont prêts. }
      29... Kh8 { Le roi libère g8 pour la tour. }
      30. Bxe4 { L'échange du seul bon cavalier. }
      30... fxe4 { Repris. }
      31. Bc5 { Le fou attaque la tour. [%cal Gc5f8] }
      31... Rg8 { Les Noirs abandonnent juste après. Voici pourquoi. }
      32. Be7 { Le fou vise g5, }
      32... Bg7 { les Noirs défendent autrement, }
      33. fxg5 { le pion tombe, }
      33... Qg6 { la dame s'écarte, }
      34. Nf4 { et le cavalier entre avec gain de temps. Pendant ce temps, le fou c8 n'a pas bougé une seule fois. [%csl Rc8] }`,
    ),
    chapter(
      "À retenir",
      "1r3rk1/3bq1p1/1p3npp/p1pPp3/P1P1P3/2P1B3/2B2RPP/3Q1RK1 b - - 7 20",
      `{ Dans une position fermée, pose trois questions. Dans quel sens pointent les pions ? Quelle pièce est la plus mal placée ? Qui profitera si le jeu s'ouvre ?

      Améliore tes pièces d'abord. Garde tes cavaliers. N'ouvre que si tes pièces sont prêtes.

      Dernier test. Spassky – Fischer, championnat du monde 1972, 5e partie. Les Blancs ont les deux fous, mais regarde leurs pions : c3, c4, d5, e4, a4. Trouve le coup qui fixe la position et donne f4 au cavalier noir. Trait aux Noirs. [%csl Ra4,Rc4,Re4,Gf4] }
      20... g5 { Oui. Ce pion prend le contrôle de f4. Le cavalier ira en h5, puis en f4. [%csl Gf4] [%cal Gf6h5,Gh5f4] }
      21. Bd2 { Les fous blancs cherchent une cible, sans en trouver. }
      21... Qe8 { La dame soutient le fou contre a4, et regarde g6. [%cal Gd7a4,Ge8g6] }
      22. Be1 { Le fou pense à g3. }
      22... Qg6 { La dame attaque e4. [%cal Gg6e4] }
      23. Qd3 { Une dame blanche condamnée à défendre un pion. }
      23... Nh5 { Le cavalier part vers f4. [%cal Gh5f4] }
      24. Rxf8+ { Les Blancs échangent. }
      24... Rxf8 { Les Noirs aussi. }
      25. Rxf8+ { Encore. }
      25... Kxf8 { Sans tours, les faiblesses blanches restent. Elles ne pourront plus se cacher derrière du jeu actif. }
      26. Bd1 { Attaque du cavalier. }
      26... Nf4 { Le cavalier est arrivé. Il attaque la dame et g2. [%csl Gf4] [%cal Gf4d3,Gf4g2] }
      27. Qc2 { Une grosse faute. Elle défend a4 et e4, mais pas assez. }
      27... Bxa4 { Le fou se sacrifie, et les Blancs abandonnent. }
      28. Qb1 { Si elle s'écarte, }
      ( 28. Qxa4 { Si la dame prend, } 28... Qxe4 { les Noirs menacent mat en g2 et attaquent aussi le fou e1. On ne peut pas tout défendre. [%cal Ge4g2,Ge4e1] } )
      28... Bxd1 { les Noirs prennent d'abord ce fou, }
      29. Qxd1 { les Blancs reprennent, }
      29... Qxe4 { et les pions tombent l'un après l'autre. Un cavalier bien placé a battu deux fous sans diagonale. }`,
    ),
  ],
};
