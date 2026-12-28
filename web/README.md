# Chess Trainer

Entraîneur d'échecs local — Next.js 16, Stockfish 18 en WebAssembly, SQLite.
Voir [docs/01-BENCHMARK.md](../docs/01-BENCHMARK.md) et
[docs/02-ARCHITECTURE.md](../docs/02-ARCHITECTURE.md) à la racine du dépôt
pour le contexte et les décisions techniques.
Pour la mise en ligne : [docs/03-DEPLOIEMENT.md](../docs/03-DEPLOIEMENT.md).

## Démarrer

```bash
npm install       # copie aussi les binaires Stockfish dans public/engine/
npm run setup     # base + contenu (télécharge ~310 Mo de puzzles Lichess)
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

`npm run setup` se relance sans risque : ce qui est déjà importé est sauté, la
progression est conservée. `npm run setup -- --sans-puzzles` évite le gros
téléchargement ; `--forcer` réimporte les ouvertures et les puzzles. Il faut Node 22.15 ou plus.
Les sources téléchargées sont en CC0 (lichess-org/chess-openings et
database.lichess.org). Les pièges Bill Wall ne sont pas inclus.

## Structure

```
src/
├── app/               # routes (Next.js App Router)
├── core/              # domaine échiquéen pur — aucune dépendance React/DB
├── client/            # code qui ne tourne que dans le navigateur
│   ├── engine/         # worker Stockfish WASM
│   └── features/       # composants et hooks, par domaine métier
├── server/            # code qui ne tourne que côté serveur
│   ├── db/              # schéma Drizzle + connexion SQLite
│   └── actions/          # Server Actions ('use server')
├── components/ui/     # primitives d'interface partagées
└── lib/                # utilitaires purs partagés (ex. libellés FR)
```

## Commandes

```bash
npm run dev            # serveur de développement
npm run build           # build de production
npm test                 # tests unitaires (Vitest)
npm run typecheck         # tsc --noEmit
npm run lint                # ESLint

npm run db:generate    # génère une migration depuis le schéma
npm run db:migrate      # applique les migrations
npm run db:studio         # explorateur de base

npm run setup:engine   # recopie Stockfish dans public/engine (auto au postinstall)
npm run smoke:engine     # confronte le décodage UCI à la sortie réelle du moteur
```
