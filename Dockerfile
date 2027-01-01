# Image de production. Deux cibles :
#   app     l'application (dépendances de production seulement)
#   outils  l'étape de build complète, pour installer le contenu une fois (npm run setup)
FROM node:22.24.0-bookworm-slim AS outils
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
# better-sqlite3 : npm lance node-gyp même quand un binaire prêt est fourni.
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY scripts/setup-engine.mjs scripts/human-worker.js scripts/
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build && mkdir -p data && chown node:node data
USER node

FROM outils AS dependances
USER root
RUN npm prune --omit=dev --no-audit --no-fund

FROM node:22.24.0-bookworm-slim AS app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY --from=dependances /app/node_modules node_modules
COPY --from=outils /app/public public
COPY --from=outils --chown=node:node /app/.next .next
COPY package.json next.config.ts ./
COPY drizzle drizzle
COPY scripts/backup-db.mjs scripts/restore-db.mjs scripts/
COPY src/server/db/migrate src/server/db/migrate
RUN mkdir -p data backups && chown node:node data backups
USER node
EXPOSE 3000
CMD ["sh", "-c", "node src/server/db/migrate/run.mjs && exec node node_modules/next/dist/bin/next start -H 0.0.0.0 -p 3000"]
