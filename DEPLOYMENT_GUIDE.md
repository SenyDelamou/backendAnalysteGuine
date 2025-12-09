# 🚀 Guide de Déploiement en Production

## 📋 Prérequis

- Compte GitHub avec le code
- Compte sur un hébergeur (Render, Railway, Heroku, etc.)
- Base de données PostgreSQL (fournie par l'hébergeur ou externe)

---

## 🎯 Déploiement sur Render (Recommandé)

### Étape 1: Préparer le repository

1. Assurez-vous que tous les fichiers sont commités
2. Poussez vers GitHub

### Étape 2: Créer le service sur Render

1. Allez sur [render.com](https://render.com)
2. Créez un compte ou connectez-vous
3. Cliquez sur "New +" → "Web Service"
4. Connectez votre repository GitHub
5. Sélectionnez le repository et la branche

### Étape 3: Configurer le service

**Settings:**
- **Name:** `data-analysts-backend`
- **Environment:** `Node`
- **Build Command:** `npm install && npm run prisma:generate`
- **Start Command:** `npm run prisma:migrate && npm start`
- **Plan:** Free (ou Starter pour plus de ressources)

### Étape 4: Créer la base de données

1. Cliquez sur "New +" → "PostgreSQL"
2. Nom: `data-analysts-db`
3. Plan: Free (ou Starter)
4. Notez la connection string

### Étape 5: Configurer les variables d'environnement

Dans les settings du Web Service, ajoutez:

```env
NODE_ENV=production
DATABASE_URL=<connection-string-from-database>
JWT_SECRET=<générer-une-clé-forte>
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://votre-frontend.com
PORT=10000
```

**Générer JWT_SECRET:**
```bash
# Sur Linux/Mac
openssl rand -base64 32

# Ou utiliser un générateur en ligne
```

### Étape 6: Déployer

1. Cliquez sur "Create Web Service"
2. Attendez que le build se termine
3. Vérifiez les logs pour les erreurs

### Étape 7: Vérifier

```bash
curl https://votre-service.onrender.com/api/health
```

---

## 🚂 Déploiement sur Railway

### Étape 1: Créer le projet

1. Allez sur [railway.app](https://railway.app)
2. Créez un compte ou connectez-vous
3. Cliquez sur "New Project"
4. Sélectionnez "Deploy from GitHub repo"
5. Sélectionnez votre repository

### Étape 2: Ajouter PostgreSQL

1. Cliquez sur "+ New"
2. Sélectionnez "Database" → "Add PostgreSQL"
3. Railway créera automatiquement la base de données

### Étape 3: Configurer les variables

Dans "Variables", ajoutez:

```env
NODE_ENV=production
JWT_SECRET=<générer-une-clé-forte>
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://votre-frontend.com
```

**Note:** `DATABASE_URL` est automatiquement ajouté par Railway

### Étape 4: Déployer

Railway déploiera automatiquement. Vérifiez les logs.

### Étape 5: Vérifier

```bash
curl https://votre-service.railway.app/api/health
```

---

## 🟣 Déploiement sur Vercel (Frontend)

### Configuration Vercel

Le fichier `frontend/vercel.json` est déjà configuré. Si vous rencontrez des erreurs de permission :

**Dans l'interface Vercel :**
1. Allez dans **Settings** → **General**
2. Configurez :
   - **Root Directory** : `frontend`
   - **Build Command** : `npm install && chmod +x node_modules/.bin/vite && npm run build`
   - **Output Directory** : `dist`
   - **Install Command** : `npm install`

**Variables d'environnement :**
```env
VITE_API_URL=https://votre-backend.railway.app
```

---

## 🟣 Déploiement sur Heroku

### Étape 1: Installer Heroku CLI

```bash
# Voir: https://devcenter.heroku.com/articles/heroku-cli
```

### Étape 2: Se connecter

```bash
heroku login
```

### Étape 3: Créer l'application

```bash
heroku create data-analysts-backend
```

### Étape 4: Ajouter PostgreSQL

```bash
heroku addons:create heroku-postgresql:mini
```

### Étape 5: Configurer les variables

```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=$(openssl rand -base64 32)
heroku config:set JWT_EXPIRES_IN=7d
heroku config:set FRONTEND_URL=https://votre-frontend.com
```

### Étape 6: Déployer

```bash
git push heroku main
```

### Étape 7: Exécuter les migrations

```bash
heroku run npm run prisma:migrate
```

---

## 🖥️ Déploiement sur VPS (DigitalOcean, AWS EC2, etc.)

### Étape 1: Préparer le serveur

```bash
# Mettre à jour le système
sudo apt update && sudo apt upgrade -y

# Installer Node.js (v18+)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Installer PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Installer PM2
sudo npm install -g pm2
```

### Étape 2: Configurer PostgreSQL

```bash
# Créer la base de données
sudo -u postgres psql
CREATE DATABASE data_analysts_guinee;
CREATE USER data_user WITH PASSWORD 'votre-mot-de-passe';
GRANT ALL PRIVILEGES ON DATABASE data_analysts_guinee TO data_user;
\q
```

### Étape 3: Cloner le repository

```bash
cd /var/www
sudo git clone https://github.com/votre-repo/data-analysts-guinee.git
cd data-analysts-guinee/backend
sudo npm install
```

### Étape 4: Configurer les variables

```bash
sudo nano .env
```

```env
NODE_ENV=production
DATABASE_URL=postgresql://data_user:votre-mot-de-passe@localhost:5432/data_analysts_guinee
JWT_SECRET=<générer-une-clé-forte>
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://votre-frontend.com
PORT=3000
```

### Étape 5: Exécuter les migrations

```bash
npm run prisma:generate
npm run prisma:migrate
```

### Étape 6: Démarrer avec PM2

```bash
pm2 start src/server.js --name "data-analysts-api"
pm2 save
pm2 startup
```

### Étape 7: Configurer Nginx

```bash
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/data-analysts
```

```nginx
server {
    listen 80;
    server_name votre-domaine.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/data-analysts /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Étape 8: Configurer SSL (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d votre-domaine.com
```

---

## ✅ Vérification post-déploiement

### 1. Health Check

```bash
curl https://votre-api.com/api/health
```

**Réponse attendue:**
```json
{
  "status": "OK",
  "message": "Data Analysts Guinée API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 2. Test d'authentification

```bash
# Créer un compte
curl -X POST https://votre-api.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPass123"
  }'

# Se connecter
curl -X POST https://votre-api.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

### 3. Vérifier les logs

```bash
# Sur Render/Railway: Voir les logs dans le dashboard
# Sur Heroku:
heroku logs --tail

# Sur VPS:
pm2 logs data-analysts-api
```

---

## 🔧 Dépannage

### Erreur: "Cannot connect to database"

**Solution:**
1. Vérifier `DATABASE_URL`
2. Vérifier que la base de données est accessible
3. Vérifier les permissions

### Erreur: "Prisma Client not generated"

**Solution:**
```bash
npm run prisma:generate
```

### Erreur: "Migration failed"

**Solution:**
```bash
npm run prisma:migrate
```

### Erreur: "JWT_SECRET not defined"

**Solution:**
Vérifier que la variable d'environnement est définie

### Erreur: "CORS error"

**Solution:**
Vérifier que `FRONTEND_URL` est correctement configuré

---

## 📊 Monitoring

### UptimeRobot (Gratuit)

1. Créez un compte sur [uptimerobot.com](https://uptimerobot.com)
2. Ajoutez un monitor HTTP(s)
3. URL: `https://votre-api.com/api/health`
4. Interval: 5 minutes

### Sentry (Error Tracking)

1. Créez un compte sur [sentry.io](https://sentry.io)
2. Créez un projet Node.js
3. Installez le SDK:
```bash
npm install @sentry/node
```

4. Ajoutez dans `server.js`:
```javascript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

---

## 🔄 Mises à jour

### Déployer une nouvelle version

**Render/Railway:** Push vers GitHub déclenche automatiquement le déploiement

**Heroku:**
```bash
git push heroku main
```

**VPS:**
```bash
cd /var/www/data-analysts-guinee/backend
git pull
npm install
npm run prisma:generate
npm run prisma:migrate
pm2 restart data-analysts-api
```

---

**Dernière mise à jour:** 2024

