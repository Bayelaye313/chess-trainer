import { parseMoveTree } from "@/core/chess/move-tree";
import type { CourseChapterTree, CourseTree } from "../course-tree";

/**
 * Cours sur la formation Bénoni symétrique : l'avantage d'espace blanc après la reprise par le pion e.
 * Sources : étude Lichess « Structures de pions » de Li-Pokamp (srjMsNnC) et parties
 * de maîtres citées ; suites vérifiées à l'ordinateur, textes écrits pour
 * l'application.
 */
const chapter = (title: string, fen: string, pgn: string): CourseChapterTree => ({ title, root: parseMoveTree(pgn, fen) });

export const BENONI_SYMETRIQUE: CourseTree = {
  chapters: [
    chapter(
      "Comment naît cette structure",
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      `{ Même départ que l'autre Bénoni. Un seul coup change tout : la façon de reprendre en d5. }
      1. d4 { Le centre. }
      1... Nf6 { Contrôle de e4. }
      2. c4 { L'espace. }
      2... c5 { L'attaque. }
      3. d5 { L'avance. }
      3... d6 { Les Noirs bloquent. }
      4. Nc3 { Développement. }
      4... g6 { Le fou ira en g7. }
      5. e4 { Le grand centre. }
      5... Bg7 { En place. }
      6. Bd3 { Les Blancs soutiennent e4. }
      6... O-O { Le roi est à l'abri. }
      7. Nge2 { Le cavalier laisse le pion f libre. [%cal Gf2f4] }
      7... e6 { Les Noirs attaquent d5. }
      8. O-O { Pareil. }
      8... exd5 { Échange. }
      9. exd5 { Reprise avec le pion e. Les pions sont en miroir : aucune majorité. [%csl Gd5,Gc4,Rd6,Rc5] }
      9... Nbd7 { Personne n'aura facilement un pion passé. Les Blancs ont de l'espace, leur plan est f4 et g4. Les Noirs doivent échanger des pièces, prendre e4, ou pousser b5. [%cal Gf2f4,Gg2g4,Rb7b5] [%csl Ye4] }`,
    ),
    chapter(
      "Plan blanc : f4 et g4",
      "rnbqr1k1/1p1n1pb1/p2p2pp/2pP4/P1P5/2NB3P/1P1BNPP1/R2QK2R w KQ - 1 13",
      `{ Petrosian contre Minic, 1972. Le roi blanc n'a pas roqué, et les pions de l'aile roi partent quand même. Pourquoi est-ce possible ? Parce que le centre est fermé. }
      13. f4 { Les cases e5 et g5 sont enlevées aux Noirs. [%csl Ge5,Gg5] }
      13... Qh4+ { Un échec pour gêner. }
      14. Kf1 { Le roi se déplace. Il n'est pas en danger. }
      14... b6 { Les Noirs se développent lentement. }
      15. Qe1 { La dame noire est invitée à partir. }
      15... Qd8 { Elle a perdu deux temps. }
      16. g4 { Deuxième pion. Le cavalier d7 et le fou c8 n'ont presque plus de cases. [%cal Gg4g5,Gf4f5] }
      16... a5 { Les Noirs prennent de la place où ils peuvent. }
      17. Qg3 { La dame soutient et vise d6. [%cal Gg3d6] }
      17... Nf6 { Il ferme la voie de sa propre dame et reste gêné. }
      ( 17... Na6 { Le développement était plus urgent. } )
      18. f5 { La poussée. Le pion g6 est attaqué. [%cal Gf5g6] }
      18... Nbd7 { Développement tardif. }
      19. fxg6 { On ouvre. }
      19... fxg6 { Reprise. }
      20. Bxg6 { Un pion de gagné, et le roi noir découvert. }
      20... Rf8 { La tour prend la colonne f. }
      21. Kg2 { Le roi blanc trouve sa maison. }
      21... Ne5 { Une belle case, attaquant le fou. }
      22. Bd3 { Il recule. }
      22... Ra7 { La tour passe par la septième rangée. }
      23. Nf4 { La case g6 et la case e6 sont visées. [%cal Gf4g6,Gf4e6] }
      23... Raf7 { Ils doublent. }
      24. Be2 { On évite un échange : quand l'adversaire manque d'espace, garde les pièces. }
      24... Nh7 { Manœuvre. }
      25. Rhf1 { La tour s'oppose. }
      25... Nf6 { Il revient. Les Noirs n'ont pas de plan. }
      26. Rae1 { Toutes les pièces blanches jouent. }
      26... Re7 { Ils surveillent la colonne e. }
      27. b3 { Le pion c4 est protégé. }
      27... Rfe8 { Attente. }
      28. Bd1 { Le fou trouve une autre diagonale. }
      28... Nf7 { Le cavalier recule. }
      29. Rxe7 { On échange les tours quand cela nous convient. }
      29... Rxe7 { Reprise. }
      30. Be2 { Les Noirs abandonnent. Un pion de moins, un roi ouvert, aucune case. C'est l'asphyxie, le vrai danger de cette structure. }`,
    ),
    chapter(
      "Plan blanc : l'espace gagne aussi la finale",
      "4nk2/5n1p/p2p2pP/2pP1pP1/2P2P2/6N1/Pb1BK3/1B6 b - - 4 37",
      `{ Spassky contre Fischer, 1992. Les pions f4, g5, h6 et d5 enferment les Noirs. Il ne reste que des pièces mineures. Trait aux Noirs. Suis le roi blanc. [%csl Gd5,Gg5,Gh6] }
      37... Nh8 { Un cavalier au coin. Voilà ce que coûte le manque d'espace. }
      38. Kd1 { Le roi blanc part en voyage. [%cal Gd1b6] }
      38... Ke7 { Le roi noir ne peut pas faire autant de chemin. }
      39. Kc2 { Première étape. }
      39... Bd4 { Le fou sort. }
      40. Kb3 { Deuxième étape. }
      40... Bf2 { Il attaque le cavalier. }
      ( 40... Kf7 { Le roi devait garder ses pions. } )
      41. Nh1 { Le cavalier en attaque un autre : tant pis pour lui, il n'a pas d'autre rôle. }
      ( 41. Nxf5+ { Le sacrifice était encore plus fort : le pion h6 est très près de la dame. } )
      41... Bh4 { Le fou s'enferme en attaquant g5. }
      42. Ka4 { Le roi continue. }
      42... Nc7 { Le cavalier garde b5. }
      43. Ka5 { La porte est la case b6. [%csl Gb6] }
      43... Kd7 { Les Noirs courent. }
      44. Kb6 { Il est entré. [%csl Gb6] }
      44... Kc8 { Ils lui ferment b7. }
      45. Bc2 { Le fou cherche une diagonale. }
      45... Nf7 { Enfin une sortie. }
      46. Ba4 { Vers d7. [%cal Ga4d7] }
      46... Kb8 { Le roi se serre. }
      47. Bd7 { Une pièce de plus dans le camp noir. }
      47... Nd8 { Tout est défendu, rien ne bouge. }
      48. Bc3 { L'autre fou prend la grande diagonale. [%cal Gc3h8] }
      48... Na8+ { Un échec. }
      49. Kxa6 { Un pion pour la peine. }
      49... Nc7+ { Encore. }
      50. Kb6 { Le roi revient. }
      50... Na8+ { Encore. }
      51. Ka5 { Il choisit une autre case. }
      51... Kb7 { Les Noirs gagnent un peu d'air. }
      52. Kb5 { On reste près. }
      52... Nc7+ { Échec. }
      53. Ka4 { Pas de hâte. }
      53... Na8 { Le cavalier fait des allers-retours. }
      54. Kb3 { Le roi laisse le travail aux fous. }
      54... Kc7 { Le roi noir quitte le cavalier des yeux. }
      ( 54... Nb6 { Attaquer le fou d7 résistait mieux. } )
      55. Be8 { Le fou attaque g6. [%cal Ge8g6] }
      55... Kc8 { Attente. }
      56. Bf6 { Il attaque le cavalier d8. }
      56... Nc7 { Dernière défense. }
      57. Bxg6 { Le fou se sacrifie pour le pion h. [%cal Gh6h8] }
      57... hxg6 { Pris. }
      58. Bxd8 { Les Noirs abandonnent. }
      58... Be1 { S'ils n'acceptent pas le fou… }
      59. Bxc7 { … on en gagne encore. }
      59... Kxc7 { Reprise. }
      60. h7 { Et le pion passe. Personne ne peut l'arrêter. L'espace gagné au quinzième coup a gagné au cinquante-huitième. }`,
    ),
    chapter(
      "Plan noir : l'attaque f5 et g5",
      "r1bq1rk1/ppnn1pbp/3p2p1/2pP4/P1P3P1/2NB3P/1P2NP2/R1BQK2R w KQ - 1 12",
      `{ Gerusel contre Spassky, 1974. Les Blancs ont poussé g4 trop tôt et leur roi est au centre. Les Noirs attaquent les premiers. }
      12. Ng3 { Le cavalier vise f5 et h5. }
      12... Ne5 { Les Noirs occupent la case que f4 n'a pas encore gardée. [%csl Ge5] }
      13. Be2 { Le fou évite l'échange. }
      13... f5 { La colonne f va s'ouvrir devant le roi. [%cal Gf5g4] }
      14. f4 { Les Blancs chassent le cavalier. }
      14... Qh4 { Il ne bouge pas : le cavalier g3 est cloué devant le roi. [%cal Gh4e1] }
      15. Kf2 { Le roi le défend lui-même. }
      15... g5 { On attaque encore la base. [%cal Gg5f4] }
      16. Kg2 { Il se cache. }
      16... Ng6 { Le cavalier vise f4 et h4. }
      17. fxg5 { Les Blancs prennent. }
      ( 17. Nh5 { Le cavalier fermait la porte à la dame. } )
      17... Bd7 { Les Noirs amènent la dernière pièce. [%cal Ga8e8] }
      18. Bd2 { Un développement trop calme. }
      ( 18. gxf5 { Il fallait prendre tout de suite. } )
      18... Rae8 { Toutes les pièces noires jouent. }
      19. Qe1 { La dame se met en face de la tour. }
      ( 19. Rf1 { La tour devait venir sur la colonne f. } )
      19... f4 { Le pion attaque le cavalier et ouvre la diagonale du fou d7. [%cal Gf4g3] }
      20. Nge4 { Il bouche la colonne e. }
      20... Bxc3 { On enlève le soutien du cavalier e4. }
      21. Nxc3 { S'il reprend, il quitte la colonne e : la dame e1 est en prise. }
      21... f3+ { D'abord un échec de pion. }
      22. Bxf3 { Pris. }
      22... Rxe1 { La dame tombe. }
      23. Raxe1 { Ils ont une tour en échange. }
      23... Rxf3 { Un deuxième sacrifice. }
      24. Kxf3 { Le roi sort. }
      24... Bxg4+ { Un troisième. Si le pion h3 prend, la tour h1 tombe avec échec. [%cal Gh4h1] }
      25. Kg2 { Il recule. }
      25... Bf5 { Le fou garde tout. }
      26. b3 { Les Blancs protègent c4. }
      26... Qd4 { La dame vise le cavalier c3. [%cal Gd4c3] }
      27. Re2 { Ils essaient de tenir. }
      27... Qd3 { Elle entre sur les cases claires. }
      28. Rf2 { Ils attaquent le fou. }
      28... Nh4+ { Le cavalier arrive. }
      29. Kg1 { Le roi recule. }
      29... Nf3+ { Encore. }
      30. Kg2 { Il avance. }
      30... Nxd2 { Les Blancs abandonnent. Pousser g4 sans avoir la case f4 ni un roi à l'abri, c'est offrir les lignes. }`,
    ),
    chapter(
      "Plan noir : le cavalier en e4",
      "4rqk1/p1nb2bp/1p1p1np1/2pP1p2/1PP2P2/P1N3NP/2QBB1P1/1R4K1 b - - 4 20",
      `{ Kacheishvili contre Fernandez, 2009. La case e4 n'est gardée par aucun pion blanc. Trait aux Noirs. [%csl Ge4] }
      20... Ne4 { Le plan le plus connu : une pièce de moins à loger, et une case forte. [%csl Ge4] }
      21. Ncxe4 { Les Blancs échangent. }
      21... fxe4 { Le pion prend la place. La diagonale du fou d7 s'ouvre. [%cal Gd7h3] }
      22. Rf1 { Ils soutiennent f4. }
      22... Bd4+ { Le fou arrive avec échec. }
      23. Kh2 { Le roi s'écarte. }
      23... Qe7 { La dame soutient le pion. [%cal Ge7e4] }
      24. b5 { Un coup du mauvais côté. }
      ( 24. f5 { Il fallait ouvrir le jeu à l'aile roi. } )
      24... h5 { Les Noirs avancent leurs pions. [%cal Gh5h4] }
      25. Bd1 { Ils se regroupent. }
      25... h4 { Le cavalier est chassé. }
      26. Ne2 { Il attaque le fou. }
      26... Bf5 { Le fou protège e4. }
      27. Bc3 { Échange proposé. }
      27... e3 { Le pion avance et coupe les Blancs en deux. [%csl Ge3] }
      28. Qb2 { Ils insistent. }
      28... Bxc3 { On échange quand la dame suit. }
      29. Qxc3 { Reprise. }
      29... Qe4 { La dame prend la case. [%csl Ge4] }
      30. Bb3 { Le fou défend c4. }
      30... Qd3 { Elle descend encore. }
      31. Re1 { Les Blancs refusent l'échange. }
      ( 31. Qxd3 { Échanger les dames était la bonne défense. } )
      31... Qd2 { Elle entre sur la deuxième rangée. }
      32. Qc1 { Nouvelle proposition. }
      32... Bd3 { Le fou soutient et attaque le cavalier. [%cal Gd3e2] }
      33. Ng1 { Il recule. }
      33... Qf2 { La dame refuse l'échange et attaque g2 et f4. }
      34. Nf3 { Ils défendent. }
      34... e2 { Le pion est à un pas. [%csl Ge2] }
      35. Qb2 { Contre-attaque. }
      35... Re3 { La tour vient par derrière et attaque le cavalier. [%cal Ge3f3] }
      36. Qf6 { Ils visent g6. }
      36... Ne8 { Le cavalier chasse la dame. }
      37. Qd8 { Elle cloue le cavalier. }
      37... Kf8 { Le roi le protège. }
      38. Qxh4 { Un pion. }
      38... Rxf3 { Les Blancs abandonnent. Le défenseur est parti et le pion e2 va devenir une dame. Il venait de f5, par e4. }`,
    ),
    chapter(
      "À retenir",
      "6k1/1p2r1q1/pR1p2p1/P1pPbp1p/2P1r3/1P2NQPP/5P2/5RK1 b - - 0 27",
      `{ Quand tu as l'espace : f4, g4, garde les pièces, prends ton temps. Quand tu en manques : échange, installe un cavalier en e4, et attaque tout pion avancé trop vite.

      Dernier test, Golz contre Geller, 1960. Trait aux Noirs. Leur tour est en e4, leur fou en e5. Les pions blancs f2 et g3 protègent le roi. Que pousses-tu ? [%csl Rg3,Rf2] }
      27... h4 { Le pion attaque g3. [%cal Gh4g3] }
      28. g4 { Les Blancs ferment, et affaiblissent tout. }
      28... Bd4 { Le fou cloue f2 devant le roi. [%cal Gd4g1] }
      29. Ng2 { Le cavalier revient. }
      29... fxg4 { On ouvre. }
      30. hxg4 { Reprise. }
      30... Qe5 { La dame s'approche de g3 et h2. [%csl Rg3] }
      31. Qh3 { Les Blancs défendent. }
      31... Qg3 { Le pion f2 est cloué, il ne peut pas prendre la dame. [%cal Gd4f2] }
      32. Qxh4 { Ils prennent un pion. }
      32... Qxh4 { Échange. }
      33. Nxh4 { Reprise. }
      33... Rxg4+ { Fourchette de tour sur le roi et le cavalier. [%cal Gg4g1,Gg4h4] }
      34. Ng2 { Le cavalier se met devant son roi. }
      34... Re5 { La deuxième tour va en g5. [%cal Ge5g5] }
      35. Rc1 { Les Blancs attendent. }
      35... Reg5 { Le cavalier g2 est cloué et attaqué deux fois. Il est perdu. Les cases e4 et d4, sans gardien, ont décidé de la partie. }`,
    ),
  ],
};
