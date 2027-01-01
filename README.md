# Chess Trainer

Entraîneur d'échecs qui part de **tes propres parties** : il les importe, les analyse avec
Stockfish et transforme tes erreurs en exercices à réviser. L'interface est en français.

## Ce que fait l'application

- **Jouer** contre des bots de différents niveaux, avec un retour sur chaque coup.
- **Importer** ses parties Chess.com et Lichess, analysées en tâche de fond.
- **Revoir** une partie : graphe d'évaluation, moments clés, commentaire du coach, erreurs à rejouer.
- **S'entraîner** : révisions espacées (FSRS), Académie par thème, finales, sprint, pièges, programme suivi.
- **Apprendre des ouvertures** : cours commentés coup par coup, drills et suivi du répertoire.
- **Suivre ses progrès** : rapport par ouverture, gestion de la pendule, bilan de la semaine.

## Technologies

Next.js 16 (App Router), React 19 et TypeScript · Stockfish 18 en WebAssembly · SQLite avec
Drizzle ORM · Auth.js (connexion Google) · Tailwind CSS 4 · Vitest · Docker et Caddy pour la mise en ligne.

## Démarrer

Il faut **Node 22.15 ou plus** (version de référence : [.node-version](.node-version)).

```bash
git clone https://github.com/Bayelaye313/chess-trainer.git
cd chess-trainer/web
npm install                  # copie aussi Stockfish dans public/engine/
cp .env.example .env.local   # puis remplis les valeurs ci-dessous
npm run setup                # base et contenu (~310 Mo de puzzles Lichess)
npm run dev
```

Dans `web/.env.local`, pour travailler en local sans compte Google :

```bash
AUTH_SECRET=   # résultat de : openssl rand -base64 33
DEV_LOGIN=1    # connexion de test, active seulement avec `npm run dev`
```

Ouvre ensuite [http://localhost:3000](http://localhost:3000).

`npm run setup` se relance sans risque : ce qui est déjà importé est sauté et la progression est
conservée. Ajoute `-- --sans-puzzles` pour éviter le gros téléchargement, ou `-- --forcer` pour
réimporter les ouvertures et les puzzles.

## Organisation du dépôt

```
.
├── web/                 # l'application
│   ├── src/
│   │   ├── app/         # routes Next.js
│   │   ├── core/        # domaine échiquéen pur, sans React ni base de données
│   │   ├── client/      # code du navigateur : moteur, composants par domaine
│   │   ├── server/      # base de données, Server Actions, import, authentification
│   │   ├── components/  # interface partagée
│   │   └── lib/         # utilitaires
│   ├── drizzle/         # migrations SQL
│   └── scripts/         # installation, sauvegarde, fabrication du contenu
├── deploy/              # Docker Compose, Caddy, mise à jour du serveur
└── docs/                # documentation
```

## Commandes

À lancer depuis `web/`.

| Commande | Effet |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run build` / `npm start` | build puis serveur de production |
| `npm test` | tests unitaires |
| `npm run typecheck` / `npm run lint` | vérification des types / du style |
| `npm run db:generate` / `npm run db:migrate` | crée / applique une migration |
| `npm run db:studio` | explorateur de base |
| `npm run smoke:engine` | vérifie le dialogue avec le vrai moteur |

Les scripts qui fabriquent le contenu utilisent un Stockfish natif : indique son chemin dans la
variable `SF_BIN`, ou mets `stockfish` dans le `PATH`.

## Documentation

- [Benchmark et feuille de route](docs/01-BENCHMARK.md)
- [Architecture et décisions techniques](docs/02-ARCHITECTURE.md)
- [Mise en ligne](docs/03-DEPLOIEMENT.md)
- [Règles de l'analyse de partie](docs/04-REGLES-ANALYSE.md)
- [Design de l'interface](docs/05-DESIGN.md)

## Sources et licences

Les ouvertures ([lichess-org/chess-openings](https://github.com/lichess-org/chess-openings)) et les
puzzles ([database.lichess.org](https://database.lichess.org)) téléchargés par `npm run setup` sont
en CC0. Stockfish est sous GPLv3 et chargé comme binaire séparé.
