# Mettre Chess Trainer en ligne

Tout tourne sur **un seul serveur** avec Docker : l'application, Caddy (HTTPS automatique) et une
sauvegarde quotidienne. SQLite impose un seul processus et un vrai disque : les plateformes
« serverless » comme Vercel ne conviennent pas.

Les commandes se lancent dans le dossier `deploy/`, sauf indication contraire.

## Avant d'ouvrir à d'autres personnes

- [ ] Droits vérifiés sur les contenus tirés de Jesper Hall, NoseKnowsAll et Bill Wall, ou contenus retirés.
- [ ] `SIGNUP_MODE=allowlist` : seuls les emails choisis peuvent créer un compte.
- [ ] `PRIVACY_CONTACT_EMAIL` rempli.
- [ ] Une sauvegarde copiée hors du serveur, et une restauration essayée.

## 1. Ce qu'il te faut

| Quoi | Détail |
|---|---|
| Un serveur (VPS) | Ubuntu ou Debian, 2 processeurs, **4 Go de mémoire**, 40 Go de disque |
| Un nom de domaine | Par exemple `mon-site.fr` |
| Un compte Google Cloud | Gratuit, pour la connexion Google |

Chez le vendeur du domaine, crée un enregistrement **A** vers l'adresse IP du serveur. Ouvre les
ports **80** et **443** (et 22 pour SSH) dans le pare-feu de l'hébergeur.

## 2. Connexion Google

Dans [Google Cloud Console](https://console.cloud.google.com/) :

1. Crée un projet, puis configure l'écran de consentement (type « Externe »).
2. Tant que l'écran est en mode « Test », ajoute l'email de chaque testeur dans « Utilisateurs test ».
3. Crée un identifiant « ID client OAuth », type « Application Web ».
4. Dans « URI de redirection autorisés », mets exactement :
   `https://TON-DOMAINE/api/auth/callback/google`
5. Garde l'ID client et le code secret pour l'étape 3.

## 3. Installer

Connecte-toi au serveur, [installe Docker](https://docs.docker.com/engine/install/), puis :

```bash
git clone https://github.com/Bayelaye313/chess-trainer.git
cd chess-trainer/deploy
cp env.exemple .env && chmod 600 .env
openssl rand -base64 33     # valeur à mettre dans AUTH_SECRET
nano .env                   # remplis les valeurs
```

Installe le contenu (une seule fois, télécharge environ 310 Mo), puis démarre :

```bash
docker compose run --rm --build contenu
docker compose up -d --build --wait
```

Ouvre `https://TON-DOMAINE` et connecte-toi avec un email de `ADMIN_EMAILS`.

Pour inviter quelqu'un : ajoute son email dans `ALLOWED_EMAILS` (et dans les utilisateurs test
Google), puis relance `docker compose up -d`.

## 4. Mettre à jour

```bash
sh mettre-a-jour.sh
```

Le script sauvegarde la base, récupère `main`, reconstruit et redémarre. Le site est coupé quelques
secondes. Les migrations de la base s'appliquent toutes seules au démarrage.

## 5. Sauvegardes

Une copie est faite au démarrage, puis toutes les 24 h. Les 14 dernières sont gardées **sur le même
serveur** : si le disque meurt, elles meurent aussi. Copie-les régulièrement ailleurs.

```bash
docker compose exec app node scripts/backup-db.mjs    # sauvegarder maintenant
docker compose exec app ls backups                    # lister
docker compose cp app:/app/backups ./copie            # sortir du conteneur, à télécharger ensuite
```

Ces fichiers contiennent des emails et des sessions : garde-les privés et supprime les copies inutiles.

**Restaurer** (la base remplacée est gardée à côté) :

```bash
docker compose stop app sauvegarde
docker compose run --rm app node scripts/restore-db.mjs backups/NOM-DU-FICHIER.db
docker compose up -d
```

## 6. Surveiller et dépanner

```bash
docker compose ps                  # app doit être « healthy »
docker compose logs -f app         # journal de l'application
docker compose logs sauvegarde     # vérifie que les sauvegardes passent
```

`https://TON-DOMAINE/api/health` répond `{"ok":true}` quand le site et la base fonctionnent : donne
cette adresse à un service de surveillance pour être prévenu en cas de panne.

| Problème | Cause probable |
|---|---|
| Pas de HTTPS | Le domaine ne pointe pas encore vers le serveur, ou les ports 80/443 sont fermés |
| Google affiche `redirect_uri_mismatch` | L'adresse de l'étape 2.4 n'est pas exactement la bonne |
| Connexion refusée sur le site | Email absent de `ALLOWED_EMAILS` et `ADMIN_EMAILS` |
| La construction s'arrête sans raison claire | Pas assez de mémoire : prends 4 Go ou ajoute du swap |
