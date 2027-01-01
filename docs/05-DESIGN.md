# Design de l'interface

> Navigation, vocabulaire, direction visuelle et composants. À lire avant de toucher à l'interface.

## 1. Architecture

```
Rail (desktop) / barre inférieure (mobile)            En-tête : logo · pastille de synchro · ⚙ Réglages
├─ Aujourd'hui   /            Continuer · cartes à réviser · Jouer · Réviser · 5 parties récentes
│                └─ /parties  toutes les parties (recherche, pagination ; /?page=n redirige ici)
├─ Jouer         /jouer       niveau du bot, couleur, Commencer ; partie en cours ; bilan
├─ Ouvertures    /ouvertures  Mon répertoire (Blancs / Noirs) · Autres ouvertures (replié) · Mon niveau (replié)
│                ├─ /ouvertures/<id>          onglets Cours · Drill · Mes parties · Mes erreurs
│                ├─ /ouvertures/<id>/cours    lecteur (échiquier en vedette, reprise du dernier nœud)
│                └─ /ouvertures/historique-endurance
├─ S'entraîner   sélecteur de section : Réviser /entrainer · Académie /apprendre · Pièges /pieges · Programme /programme
└─ Progrès       /rapport     3 chiffres, puis onglets (?onglet=) : Mon jeu · La pendule · Mes ouvertures
                 ├─ /rapport/ouvertures/<slug>, /rapport/brillants
                 └─ /parties (lien dans la page sous 1280 px, sinon menu)
Réglages        /plus        comptes liés · moteur · plan du jour · version
```

**Navigation.** L'onglet allumé est celui où le parcours a commencé ; seul un lien vers l'accueil d'un onglet en change, et il le nomme.
Un lien interne passe par `AppLink` ou `ButtonLink`, qui notent la page quittée dans l'adresse (`?de=`, `lib/trail.ts`) ; le retour est un `BackLink`,
qui y ramène. Une vue ouverte dans une page (thème, deck, erreur, étape) vit dans l'adresse (`useUrlState`), pas dans un `useState` :
« précédent » doit la refermer. Toute nouvelle page s'ajoute à `ROUTES` (un test le vérifie).

## 2. Glossaire (un mot = un sens)

| Mot | Sens unique | Ne plus dire |
|---|---|---|
| **S'entraîner** | La destination qui regroupe Réviser, Académie, Pièges et Programme. | « Entraîner » (onglet), « Salle / Tableau d'entraînement » |
| **Révisions** / **Réviser** | Répétition espacée : cartes tirées de tes erreurs (6 decks, sans la Séance du jour) et variantes d'ouverture dues. | « decks FSRS », « Corrigez vos gaffes » |
| **Drill** | Rejouer de mémoire une ligne (ouverture ou piège), Manche 1 guidée puis Manche 2 sans aide. | « Mode Entraînement », « drill Listudy », « simulateur de survie » |
| **Séance** | La liste concrète d'actions proposées aujourd'hui. | « 4/4 actions » sans contexte |
| **Plan** | Tes réglages qui produisent la séance : objectifs + nombre d'actions. | — |
| **Académie** | Thèmes commentés + exercices, par catégorie. | « Apprendre » comme nom de section |
| **Cours** | Lecteur commenté coup par coup d'une ouverture. | « Cours commenté coup par coup », « simulateur » |
| **Carte** | Une position à réviser dans un deck. | « puzzle FSRS » |
| **Exercice** | Une position à résoudre dans l'Académie ou un piège. | — |
| **Sans aide** | Manche 2 d'un drill, sans indices (« Sans Guide » dans les données). | « Sans Guide » en libellé d'interface |

Tutoiement partout. Une phrase de contexte maximum sous chaque titre, jamais de surtitre numéroté.

## 3. Direction visuelle — « Total Chess » (2026-12-29)

Remplace la « salle d'étude de nuit ». Valeurs relevées dans un navigateur sur totalchess.com.

1. **Fond blanc, gris `#f5f5f7`, un seul accent rouge `#c80d28`** ; dégradé rouge → sarcelle dans l'en-tête.
2. **Zones rouges `.on-brand`** (en-tête, séance du jour, cadre d'échiquier, coup affiché) : les mêmes jetons y sont redéfinis en blanc, un composant posé dedans s'inverse sans classe dédiée.
3. **Échiquier crème `#f5dbc3` / terre cuite `#bb5746`**, cadre bordeaux, dernier coup jaune `#f2c14e` à 60 %. Cercles bordés de blanc : un rouge ou un vert seul se perd sur la terre cuite.
4. **Typographie** : Host Grotesk (titres, texte) et Roboto Condensed (notation, chiffres, étiquettes), auto-hébergées. `text-xs` = 13 px, `text-sm` = 15 px.
5. **Couleur = sens** : pastilles vives (`--quality-*`), texte assombri (`--quality-*-text`, branché sur les seules classes `text-*`) ; toujours une icône et un libellé.

**Orientation.** 5 destinations ; le Programme rejoint S'entraîner. Les sous-sections sont dépliées dans le menu dès 1280 px et portent chacune leur raison d'être (`SectionSwitcher`). « Guide » dans l'en-tête : une envie → un seul endroit (`client/features/guide/`). Toute nouvelle section doit y être ajoutée.

**Densité.** Un sujet, un seul endroit ; ailleurs, un lien au plus. Une page répond à une question ; le détail se déplie.

| Sujet | Seul endroit |
|---|---|
| Réglage du plan | Réglages (`/plus#plan`) |
| Séance du jour (deck `daily`) | Aujourd'hui |
| Commentaire d'un coup, résumé de la partie | Bulle du coach, au-dessus de l'échiquier |
| Endurance | Ouvertures › Mon niveau |
| Coups brillants et critiques | Progrès › Mon jeu › Qualité de tes coups |

## 4. Jetons

Source unique : `web/src/app/globals.css`. Contrastes : `node web/scripts/audit-contrast.mjs web/src/app/globals.css`.

## 5. Primitives (`src/components/ui/`)

`Button` / `ButtonLink` (primary, secondary, ghost ; 44 px de haut par défaut), `Card`, `Chip` (icône + libellé,
tons neutre/succès/alerte/danger/info), `Tabs` (Radix), `PageHeader` (titre + une phrase + action), `Disclosure`
(`<details>` stylé), `EmptyState`, `Stat`, `Sheet` (tiroir latéral Radix Dialog), `SectionSwitcher` (sélecteur de
section de S'entraîner), `BackLink` (un seul style de retour, toujours en haut à gauche).
