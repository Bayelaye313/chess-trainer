# Règles de l'analyse de partie

> Ce que signifie chaque étiquette de coup, et comment le coach s'exprime. À lire avant de
> modifier la revue de partie. Le code cite ces sections par leur titre.

## 1. Théorie et sortie de théorie

### Book Moves (📖 `book`)

- Un coup est théorique s'il figure dans la base d'ouvertures (codes ECO).
- La théorie l'emporte sur le moteur : quel que soit le score, le coup est étiqueté `book`.

### Opening Disruption

Le coup exact où le joueur quitte la théorie est signalé, avec une explication : choix
stratégique ou erreur positionnelle.

## 2. The Elite Move Triad

| Étiquette | Symbole | Règle |
|---|---|---|
| **Meilleur** (`best`) | ★ | Le premier choix de Stockfish. |
| **Critique** (`critical`) | ! | La SEULE façon de sauver la position : tout autre coup légal perd au moins 150 centipions ou 2 % de chances de gain. |
| **Brillant** (`brilliant`) | !! | Le premier choix du moteur (ou à moins de 0,5 % de chances de gain) qui sacrifie vraiment une pièce : bilan matériel négatif sur ce coup, avantage gagnant ou stable plus loin dans la ligne. |

- La pièce offerte peut être **n'importe quelle** pièce laissée en prise exprès, pas seulement
  celle qui vient de jouer. Exception : si un autre coup gagnait déjà complètement, le coup n'est
  pas brillant (`core/chess/sacrifice.ts`).
- **Critique ou Brillant ?** Critique demande « était-ce le seul coup ? ». Brillant demande
  « as-tu donné du matériel, et avais-tu raison ? ». Prendre une pièce en prise n'est ni l'un ni l'autre.
- Un échange égal ou favorable (tour contre tour) n'est **jamais** brillant.

## 3. Humanized Coaching

- **Nommer l'erreur**, pas seulement la perte en centipions : pièce laissée en prise (« Left piece
  en prise »), fourchette manquée (« Missed Tactical Fork »), roi mal protégé (« Weak King
  Safety »), défense passive (« Passive Defensiveness »).
- **Coach Voice** : chaque revue produit une phrase de résumé humaine. Au lieu de « +2,10 » :
  « Belle séquence tactique : tu as exploité le roi exposé de ton adversaire. »

## 4. UI Mappings

- Les symboles viennent de `QUALITY_SYMBOL` (`!!`, `!`, `★`, `📖`), jamais d'une chaîne écrite sur place.
- Les couleurs viennent des jetons de `web/src/app/globals.css`, jamais d'une valeur en dur. Les
  couleurs de qualité restent vives sur les pastilles et passent par `--quality-*-text` dans le texte.
- Le reste du thème est décrit dans [05-DESIGN.md](05-DESIGN.md).
