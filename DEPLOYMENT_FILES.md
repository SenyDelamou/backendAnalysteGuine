# 📦 Fichiers de Déploiement - Guide Complet

Ce document liste **tous les fichiers nécessaires** pour déployer le backend en production.

## 📁 Structure des fichiers

```
backend/
├── env/                          # 📁 Dossier des variables d'environnement
│   ├── env.example              # Template principal
│   ├── env.development.example  # Configuration développement
│   ├── env.production.example   # Configuration production
│   ├── env.test.example         # Configuration tests
│   ├── README.md                # Documentation des variables
│   └── .gitignore               # Protection des fichiers .env
│
├── database/                     # 📁 Scripts de base de données
│   ├── create_database.sql      # Création de la base de données
│   ├── setup_production.sql     # Setup production
│   ├── init.sql                 # Initialisation Docker
│   ├── setup.sh                 # Script Linux/Mac
│   ├── setup.ps1                # Script Windows
│   └── README.md                # Documentation DB
│
├── prisma/                       # 📁 Prisma ORM
│   ├── schema.prisma            # Schéma de la base de données
│   └── seed.js                  # Données initiales
│
├── src/                          # 📁 Code source
│   ├── server.js                # Point d'entrée principal
│   ├── config/                  # Configuration
│   ├── controllers/             # Contrôleurs
│   ├── middleware/              # Middlewares
│   ├── routes/                  # Routes API
│   ├── services/                # Services (WebSocket, etc.)
│   └── utils/                   # Utilitaires
│
├── .env                          # ⚠️ Variables d'environnement (à créer)
├── .gitignore                   # Fichiers ignorés par Git
├── package.json                 # Dépendances et scripts
├── Procfile                     # Configuration Heroku/Render
├── render.yaml                  # Configuration Render
├── railway.json                 # Configuration Railway
├── docker-compose.yml           # Configuration Docker
│
└── Documentation/               # 📁 Documentation
    ├── README.md                # Guide principal
    ├── DEPLOYMENT_GUIDE.md      # Guide de déploiement
    ├── API_DOCUMENTATION.md     # Documentation API
    ├── SECURITY_CHECKLIST.md    # Checklist sécurité
    ├── PRODUCTION_READINESS.md  # Préparation production
    └── PAID_SERVICES.md         # Services payants
```

---

## 🔴 Fichiers OBLIGATOIRES pour le déploiement

### 1. Variables d'environnement (`.env`)

**Emplacement:** `backend/.env` (à créer depuis `env/env.production.example`)

**Variables requises:**
```env
NODE_ENV=production
DATABASE_URL=postgresql://...
JWT_SECRET=...
FRONTEND_URL=https://...
```

**📖 Guide:** Voir `env/README.md`

---

### 2. Configuration Prisma (`prisma/schema.prisma`)

**Description:** Définit la structure de la base de données.

**Action:** Générer le client Prisma avant le déploiement:
```bash
npm run prisma:generate
```

---

### 3. Point d'entrée (`src/server.js`)

**Description:** Fichier principal qui démarre le serveur.

**Commande de démarrage:** `npm start`

---

### 4. Dépendances (`package.json`)

**Description:** Liste toutes les dépendances du projet.

**Action:** Installer avant le déploiement:
```bash
npm install
```

---

## 🟡 Fichiers de CONFIGURATION par plateforme

### Render (`render.yaml`)

**Emplacement:** `backend/render.yaml`

**Usage:** Configuration automatique pour Render.com

**Contenu:**
- Service web
- Base de données PostgreSQL
- Variables d'environnement
- Commandes de build et démarrage

---

### Railway (`railway.json`)

**Emplacement:** `backend/railway.json`

**Usage:** Configuration pour Railway.app

**Contenu:**
- Commandes de build
- Commande de démarrage
- Politique de redémarrage

---

### Heroku (`Procfile`)

**Emplacement:** `backend/Procfile`

**Usage:** Configuration pour Heroku

**Contenu:**
```
web: npm run prisma:migrate && npm start
```

---

### Docker (`docker-compose.yml`)

**Emplacement:** `backend/docker-compose.yml`

**Usage:** Pour déploiement avec Docker

**Contenu:**
- Service PostgreSQL
- Configuration de la base de données
- Volumes et ports

---

## 🟢 Fichiers de BASE DE DONNÉES

### Scripts SQL

1. **`database/create_database.sql`**
   - Crée la base de données
   - Crée l'utilisateur
   - Configure les extensions

2. **`database/setup_production.sql`**
   - Version production
   - Optimisations

3. **`database/init.sql`**
   - Pour Docker
   - Extensions PostgreSQL

### Scripts d'automatisation

1. **`database/setup.sh`** (Linux/Mac)
   - Automatise la création de la DB

2. **`database/setup.ps1`** (Windows)
   - Automatise la création de la DB

---

## 📚 Documentation

### Guides essentiels

1. **`README.md`**
   - Guide principal
   - Installation
   - Démarrage rapide

2. **`DEPLOYMENT_GUIDE.md`**
   - Instructions détaillées de déploiement
   - Render, Railway, Heroku
   - Configuration frontend

3. **`API_DOCUMENTATION.md`**
   - Tous les endpoints
   - Exemples de requêtes
   - Codes de réponse

4. **`SECURITY_CHECKLIST.md`**
   - Checklist de sécurité
   - Points à vérifier avant production

5. **`PRODUCTION_READINESS.md`**
   - État de préparation
   - Actions nécessaires
   - Options d'hébergement

6. **`PAID_SERVICES.md`**
   - Services payants nécessaires
   - Coûts estimés
   - Alternatives gratuites

---

## 🚀 Checklist de déploiement

### Avant le déploiement

- [ ] Créer le fichier `.env` depuis `env/env.production.example`
- [ ] Remplir toutes les variables d'environnement
- [ ] Générer un `JWT_SECRET` fort
- [ ] Configurer la base de données
- [ ] Vérifier `FRONTEND_URL`
- [ ] Configurer SMTP (email)
- [ ] Configurer Cloudinary (upload)
- [ ] Tester localement avec `npm run dev`

### Configuration de la plateforme

- [ ] Choisir une plateforme (Render, Railway, Heroku)
- [ ] Connecter le repository GitHub
- [ ] Configurer les variables d'environnement
- [ ] Configurer la base de données
- [ ] Définir les commandes de build et démarrage

### Après le déploiement

- [ ] Vérifier les logs
- [ ] Tester l'endpoint `/api/health`
- [ ] Vérifier la connexion à la base de données
- [ ] Tester l'authentification
- [ ] Vérifier l'envoi d'emails
- [ ] Tester l'upload de fichiers
- [ ] Vérifier les WebSockets (chat, vidéo)

---

## 📝 Commandes importantes

### Développement local

```bash
# Installer les dépendances
npm install

# Générer le client Prisma
npm run prisma:generate

# Créer la base de données (si nécessaire)
npm run db:setup

# Appliquer les migrations
npm run prisma:migrate

# Peupler la base de données
npm run prisma:seed

# Démarrer en mode développement
npm run dev
```

### Production

```bash
# Installer les dépendances
npm install

# Générer le client Prisma
npm run prisma:generate

# Appliquer les migrations (production)
npm run prisma:migrate:deploy

# Démarrer le serveur
npm start
```

---

## 🔐 Sécurité

### Fichiers à NE JAMAIS commiter

- `.env`
- `.env.local`
- `.env.production`
- `*.key`
- `*.pem`
- `logs/`
- `uploads/`

### Fichiers à TOUJOURS commiter

- `env/env.example`
- `env/env.production.example`
- `env/README.md`
- `package.json`
- `prisma/schema.prisma`
- Tous les fichiers de configuration (`.yaml`, `.json`, `Procfile`)

---

## ❓ Questions fréquentes

### Q: Quel fichier `.env` utiliser ?

**R:** Pour la production, copiez `env/env.production.example` vers `.env` et remplissez toutes les valeurs.

### Q: Dois-je modifier `render.yaml` ?

**R:** Généralement non, sauf si vous changez le nom du service ou de la base de données.

### Q: Comment générer un `JWT_SECRET` fort ?

**R:**
```bash
openssl rand -base64 32
```

### Q: Le fichier `.env` est-il nécessaire ?

**R:** Oui, absolument ! Sans lui, l'application ne pourra pas se connecter à la base de données ni fonctionner.

### Q: Puis-je utiliser Docker en production ?

**R:** Oui, utilisez `docker-compose.yml` et créez un `Dockerfile` si nécessaire.

---

## 📞 Support

Pour plus d'aide :
1. Consultez `DEPLOYMENT_GUIDE.md` pour les instructions détaillées
2. Consultez `env/README.md` pour les variables d'environnement
3. Consultez `API_DOCUMENTATION.md` pour les endpoints

---

**Dernière mise à jour:** 2024
