/**
 * Ce que le coach dit de chaque concept, en trois phrases courtes : l'idée, la
 * question à se poser devant l'échiquier, le réflexe à garder en partie. Une
 * fiche par entrée de `METAPHOR_LIBRARY` (imposé par `coach-briefs.test.ts`) ;
 * le texte long du cours reste consultable, mais n'est plus la leçon.
 */
export interface CoachBrief {
  /** Nom simple du concept. */
  titre: string;
  idee: string;
  question: string;
  reflexe: string;
}

const brief = (titre: string, idee: string, question: string, reflexe: string): CoachBrief => ({ titre, idee, question, reflexe });

const BRIEFS: Record<string, CoachBrief> = {
  nef: brief("La colonne ouverte", "Une colonne sans aucun pion est une autoroute pour tes tours et ta dame.", "Quelle colonne est ouverte, et qui peut l'occuper en premier ?", "Une colonne s'ouvre ? Mets-y une tour avant ton adversaire."),
  tribune: brief("La 7e rangée", "Une tour sur la 7e rangée attaque les pions par le côté et enferme le roi.", "Une de mes pièces lourdes peut-elle entrer sur la 7e rangée ?", "Une colonne ouverte sert à entrer : vise la 7e rangée."),
  canon: brief("La batterie", "Deux pièces lourdes sur la même ligne frappent deux fois au même endroit.", "Puis-je aligner deux pièces lourdes sur une cible ?", "Une cible défendue une seule fois ? Attaque-la deux fois."),
  crypte: brief("Le mat du couloir", "Un roi enfermé derrière ses propres pions peut être maté sur sa dernière rangée.", "Qui garde la dernière rangée, et puis-je écarter ce gardien ?", "Donne une case de fuite à ton roi, et vérifie celle de l'autre."),
  "bas-cote": brief("La colonne semi-ouverte", "Sans pion à toi sur la colonne, ta tour appuie directement sur le pion adverse.", "Quel pion adverse est en face de ma tour ?", "Place ta tour face au pion adverse, puis ajoute un attaquant."),
  "pierre-descellee": brief("La pièce non défendue", "Une pièce que personne ne protège est la cible de presque toutes les tactiques.", "Quelles pièces adverses n'ont aucun défenseur ?", "Avant chaque coup, cherche les pièces sans défenseur, chez lui et chez toi."),
  muraille: brief("La chaîne de pions", "Une chaîne de pions s'attaque avec un pion, à sa base.", "Quel pion tient toute la chaîne ?", "Frappe la chaîne avec un pion, pas avec tes pièces."),
  phare: brief("Le pion isolé", "Un pion isolé donne de l'activité, mais aucun pion ne peut le défendre.", "Dois-je pousser ce pion, ou bloquer la case devant lui ?", "Avec lui, attaque vite. Contre lui, bloque puis échange les pièces."),
  "colonnes-jumelles": brief("Les pions doublés", "Deux pions sur la même colonne ne se défendent pas, mais ils ouvrent une colonne voisine.", "Ces pions doublés sont-ils une cible ou un appui ?", "Attaque celui de devant : il est souvent sans défense."),
  escalier: brief("Le pion passé", "Plus aucun pion adverse ne peut l'arrêter : il faut une pièce pour le retenir.", "Puis-je avancer ce pion, ou forcer une pièce à le surveiller ?", "Un pion passé se pousse, soutenu par une pièce derrière lui."),
  "cour-carree": brief("La règle du carré", "Si le roi entre dans le carré du pion, il le rattrape. Sinon, le pion fait dame.", "Le roi adverse peut-il entrer dans le carré du pion ?", "Trace le carré avant de calculer coup par coup."),
  "vis-a-vis": brief("L'opposition", "Quand les deux rois se font face, celui qui doit jouer recule.", "Si je joue ce coup, qui aura le trait quand les rois se feront face ?", "Place ton roi en face du sien quand c'est à lui de jouer."),
  "triangle-or": brief("La triangulation", "Ton roi peut faire un détour de trois cases pour rendre le trait à l'adversaire.", "La position serait-elle gagnée si c'était à lui de jouer ?", "Perds un coup avec ton roi quand lui ne peut pas le faire."),
  "roi-jardinier": brief("Le roi actif en finale", "En finale, ton roi devient une pièce d'attaque.", "Mon roi peut-il s'approcher du centre ou d'un pion faible ?", "Les dames sont parties ? Avance ton roi."),
  "allee-eloignee": brief("Le pion passé éloigné", "Un pion passé loin des autres attire le roi adverse et libère le reste.", "Si son roi part arrêter ce pion, que puis-je prendre de l'autre côté ?", "Sers-toi du pion éloigné comme d'un appât."),
  breche: brief("La percée de pions", "On peut donner un ou deux pions pour qu'un autre passe.", "Lequel de mes pions ferait dame si le sien disparaissait ?", "Compte les coups jusqu'à la dame avant de sacrifier."),
  "porte-tournante": brief("Le zugzwang", "Parfois, devoir jouer suffit à perdre.", "Quels coups lui restent-il qui ne perdent rien ?", "En finale, cherche le coup d'attente."),
  epingle: brief("Le clouage", "Une pièce clouée ne peut plus bouger sans exposer une pièce plus importante.", "Quelles pièces sont alignées avec le roi ou la dame ?", "Une pièce clouée ? Attaque-la une fois de plus."),
  broche: brief("L'enfilade", "Tu attaques une grosse pièce : elle fuit, et tu prends celle de derrière.", "Deux pièces adverses sont-elles sur la même ligne ?", "Cherche les alignements entre le roi, la dame et les tours."),
  carrefour: brief("La fourchette", "Une seule pièce en attaque deux : l'adversaire ne peut en sauver qu'une.", "Quelle case attaque deux cibles à la fois ?", "Regarde d'abord les sauts de cavalier et les échecs."),
  "porte-derobee": brief("L'attaque à la découverte", "Une pièce s'écarte et libère l'attaque de celle qui était derrière.", "Si cette pièce bouge, quelle ligne s'ouvre ?", "Fais bouger la pièce de devant avec un échec ou une menace."),
  cage: brief("La pièce piégée", "Une pièce sans case de fuite est perdue, même si rien ne l'attaque encore.", "Quelle pièce adverse n'a plus de bonne case ?", "Ferme d'abord la sortie, attaque ensuite."),
  "pilier-surcharge": brief("Le défenseur surchargé", "Une pièce qui garde deux choses ne peut pas tout tenir.", "Que se passe-t-il si ce défenseur disparaît ?", "Trouve le défenseur, puis prends-le ou détourne-le."),
  sanctuaire: brief("L'avant-poste", "Une case qu'aucun pion adverse ne peut attaquer est parfaite pour un cavalier.", "Quelle case ses pions ne peuvent-ils plus contrôler ?", "Installe un cavalier sur la case faible, soutenu par un pion."),
  "tour-de-guet": brief("La grande diagonale", "Un fou sur la grande diagonale agit d'un bout à l'autre de l'échiquier.", "Qu'y a-t-il au bout de la diagonale de ce fou ?", "Garde la diagonale ouverte, et échange le fou adverse qui la garde."),
  vitrail: brief("Bon fou, mauvais fou", "Un fou est mauvais quand ses propres pions occupent les cases de sa couleur.", "Mes pions gênent-ils mon fou ?", "Mets tes pions sur l'autre couleur que ton fou."),
  "deux-vitraux": brief("La paire de fous", "Deux fous contrôlent les cases des deux couleurs, surtout si la position s'ouvre.", "Puis-je ouvrir la position pour mes fous ?", "Avec tes deux fous, ouvre le jeu."),
  "donjon-eventre": brief("Le roi exposé", "Sans pions devant lui, un roi subit des échecs qui gagnent du temps.", "Quels échecs ai-je, et où le roi peut-il fuir ?", "Roi à découvert ? Regarde tous les échecs en premier."),
  belier: brief("L'attaque de pions sur le roi", "Tes pions avancent pour ouvrir des lignes devant le roi adverse.", "Quel pion peut toucher l'abri de son roi ?", "Ouvre une colonne vers le roi avant d'y envoyer tes pièces."),
  "chambre-close": brief("Les figures de mat", "Le mat vient quand le roi n'a plus de case, souvent à cause de ses propres pièces.", "Quelles cases de fuite reste-t-il à son roi ?", "Compte les cases du roi : à une ou deux, cherche le mat."),
  "pont-levis": brief("L'attraction", "Tu offres une pièce pour attirer le roi ou la dame sur une mauvaise case.", "Sur quelle case le roi serait-il en danger ?", "Imagine le roi ailleurs, puis cherche comment l'y forcer."),
  "tour-sentinelle": brief("La tour active", "En finale, une tour active vaut souvent plus qu'un pion.", "Ma tour attaque-t-elle, ou est-elle coincée en défense ?", "Mets ta tour derrière le pion passé."),
  "pont-lucena": brief("Gagner avec un pion de plus", "Ton roi est devant ton pion : ta tour lui construit un abri contre les échecs.", "Comment protéger mon roi des échecs de la tour ?", "Coupe d'abord le roi adverse, puis abrite le tien avec ta tour."),
  "rempart-philidor": brief("Tenir une finale de tours", "Ta tour garde la troisième rangée, puis part donner des échecs par-derrière.", "Puis-je empêcher son roi d'avancer ?", "Attends sur la bonne rangée ; dès que le pion avance, donne des échecs de loin."),
  fosse: brief("Couper le roi", "Ta tour trace une ligne que le roi adverse ne peut pas franchir.", "Quelle colonne ou rangée garde son roi loin du pion ?", "Coupe le roi avant de pousser le pion."),
  enclume: brief("Les coups forcés", "Les échecs, les prises et les menaces limitent les réponses : le calcul devient simple.", "Quels sont tous mes échecs et toutes mes prises ?", "Regarde dans l'ordre : échecs, prises, menaces."),
  soufflet: brief("Le coup intermédiaire", "Avant de reprendre, glisse un coup plus urgent.", "Suis-je obligé de reprendre tout de suite ?", "Avant chaque reprise automatique, cherche un échec."),
  trempe: brief("Le coup tranquille", "Le coup gagnant n'est pas toujours un échec ou une prise.", "Quel coup calme crée une menace imparable ?", "Pas de coup forcé qui marche ? Cherche la menace."),
  ramonage: brief("Dégager une ligne", "Une de tes pièces gêne une autre : elle s'en va, même en se sacrifiant.", "Quelle pièce à moi bloque la bonne ligne ?", "Trouve le coup rêvé, puis enlève ce qui le gêne."),
  vanne: brief("L'interception", "Tu poses une pièce entre le défenseur et ce qu'il défend.", "Sur quelle case puis-je couper sa défense ?", "Un défenseur de loin ? Cherche à couper sa ligne."),
  poterne: brief("Le seul bon coup", "Sous pression, il n'y a souvent qu'un coup qui tient.", "Quelle est exactement sa menace ?", "Nomme la menace avant de chercher la défense."),
  ronde: brief("Sauver la nulle", "Une position perdue peut offrir un échec perpétuel ou un pat.", "Puis-je lui donner échec sans fin ?", "Quand tu perds, cherche la nulle avant d'abandonner."),
  "contre-mine": brief("La contre-attaque", "Répondre à une menace par une menace plus forte gagne du temps.", "Ma menace arrive-t-elle avant la sienne ?", "Avant de défendre, vérifie si tu peux attaquer plus gros."),
  jetee: brief("Le cavalier en finale", "Le cavalier est lent, mais il atteint les cases des deux couleurs.", "En combien de sauts mon cavalier atteint-il la bonne case ?", "Garde ton cavalier près des pions."),
  fanal: brief("Le fou en finale", "Le fou agit de loin et surveille les deux ailes à la fois.", "Quels pions sont sur la couleur de mon fou ?", "Attaque les pions posés sur la couleur de ton fou."),
  "deux-fanaux": brief("Les fous de couleurs opposées", "En finale, ils mènent souvent à la nulle. Au milieu de jeu, ils aident l'attaquant.", "Sur quelle couleur son fou ne peut-il rien défendre ?", "Attaque sur la couleur que son fou ne voit pas."),
  ecluse: brief("Bloquer un pion passé", "Une pièce posée juste devant le pion passé l'arrête.", "Quelle pièce peut se placer devant ce pion ?", "Bloque avec un cavalier, garde ta dame libre."),
  cabestan: brief("La promotion", "Un pion près de la dernière rangée change toute la position.", "Quel sacrifice ouvre la dernière case ?", "Vérifie aussi la promotion en cavalier, surtout avec échec."),
  poudriere: brief("Les finales de dames", "Un pion avancé et un roi à l'abri comptent plus que le nombre de pions.", "Mon roi peut-il échapper aux échecs ?", "Avance le pion le plus loin, en gardant ton roi couvert."),
  mortier: brief("Dame et tour ensemble", "Dame et tour visent le roi : une donne échec, l'autre ferme les cases.", "Où dame et tour peuvent-elles frapper ensemble ?", "Fais venir les deux près du roi avant de forcer."),
  "pont-suspendu": brief("Les pions pendants", "Deux pions côte à côte sans voisin : forts s'ils avancent, faibles s'ils sont bloqués.", "Lequel des deux peut avancer au bon moment ?", "Pousse au bon moment, ou force-le à en pousser un."),
  sape: brief("L'attaque de minorité", "Deux pions avancent contre trois pour créer une faiblesse.", "Quel pion restera faible après l'échange ?", "Échange un pion pour lui laisser un pion seul."),
  herse: brief("Les roques opposés", "Chacun attaque de son côté : le plus rapide gagne.", "Combien de coups me faut-il, et combien lui en faut-il ?", "Chaque coup doit ouvrir une ligne ou créer une menace."),
  trebuchet: brief("Le sacrifice de qualité", "Une tour peut valoir moins que la pièce qu'elle prend, si cette pièce est essentielle.", "Quelle pièce mineure tient toute sa position ?", "Regarde ce que tu détruis, pas seulement ce que tu donnes."),
  lunette: brief("Lire la position", "Compare les pièces, les pions et les rois avant de chercher un coup.", "Quel est mon plus grand avantage ici, et le sien ?", "Fais le tour en trois points : rois, pièces, pions."),
  balance: brief("Tour contre pièce mineure", "La valeur change selon les lignes ouvertes et les pions.", "Y a-t-il des colonnes pour la tour ou une bonne case pour la pièce ?", "Avec la tour, ouvre le jeu. Contre elle, ferme-le."),
  girouette: brief("Améliorer sa pire pièce", "Quand rien ne force, rends utile ta pièce la moins active.", "Laquelle de mes pièces ne fait rien ?", "Pas d'idée ? Améliore ta pire pièce."),
  registre: brief("L'avantage d'espace", "Plus de place pour tes pièces, moins pour les siennes.", "Quelles cases ses pièces n'ont-elles plus ?", "Avec de l'espace, évite les échanges."),
  echafaudage: brief("La prophylaxie", "Tu empêches le plan adverse avant de lancer le tien.", "Que voudrait-il jouer si c'était à lui ?", "À chaque coup, demande-toi ce qu'il veut."),
  "fil-ariane": brief("Calculer une variante", "Choisis deux ou trois coups candidats, puis suis chacun jusqu'au bout.", "Quels sont mes candidats, et sa meilleure réponse à chacun ?", "Un candidat à la fois, sans revenir en arrière."),
  impasse: brief("Chercher la réfutation", "Avant de jouer ton coup préféré, essaie de le démolir.", "Quelle est la réponse la plus gênante ?", "Joue à sa place pendant un coup."),
  bascule: brief("Passer en finale", "Échanger au bon moment transforme un avantage en victoire.", "Après l'échange, la finale est-elle gagnée ?", "Juge la finale avant d'échanger, pas après."),
  coulisses: brief("Le moment critique", "Certains coups décident de la partie : c'est là qu'il faut prendre du temps.", "Qu'est-ce qui vient de changer dans la position ?", "Échange, percée, roi qui bouge : arrête-toi et calcule."),
  sablier: brief("Vérifier avant de jouer", "La plupart des gaffes se voient en cinq secondes de contrôle.", "Après mon coup, qu'est-ce qui n'est plus défendu ?", "Avant de lâcher la pièce : ses échecs, ses prises, ses menaces."),
  masque: brief("Le coup naturel qui perd", "La prise évidente cache parfois un piège.", "Pourquoi me laisse-t-il faire ça ?", "Trop facile ? Regarde encore une fois."),
};

export function getCoachBrief(metaphorId: string): CoachBrief {
  const found = BRIEFS[metaphorId];
  if (!found) throw new Error(`Fiche du coach manquante : ${metaphorId}`);
  return found;
}
