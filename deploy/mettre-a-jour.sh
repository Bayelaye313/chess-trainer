#!/bin/sh
# Met l'application à jour : sauvegarde, récupère main, reconstruit, redémarre.
set -eu
cd "$(dirname "$0")"
docker compose exec -T app node scripts/backup-db.mjs
git pull --ff-only
docker compose build app
docker compose up -d --wait
docker image prune -f
echo "Mise à jour terminée."
