# 🔌 Guide de Connexion Backend → Base de Données

## 📋 Vue d'ensemble

Le backend utilise **Prisma ORM** pour se connecter à PostgreSQL. Voici comment ça fonctionne :

---

## 🔄 Processus de Connexion

### 1. Configuration Prisma

Le fichier `prisma/schema.prisma` définit la connexion :

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

**Prisma lit la variable d'environnement `DATABASE_URL`** pour se connecter.

---

### 2. Variable d'Environnement

Créez un fichier `.env` dans `backend/` avec :

```env
DATABASE_URL="postgresql://user:password@host:port/database"
```

**Exemples :**

**Local (PostgreSQL local) :**
```env
DATABASE_URL="postgresql://data_user:your_password@localhost:5432/data_analysts_guinee"
```

**Docker :**
```env
DATABASE_URL="postgresql://data_user:change_this_password_in_production@localhost:5432/data_analysts_guinee"
```

**Production (Render/Railway) :**
```env
DATABASE_URL="postgresql://user:password@dpg-xxxxx-a/data_analysts_guinee"
```

---

### 3. Client Prisma

Le fichier `backend/src/config/database.js` crée le client Prisma :

```javascript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

// Handle graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect()
})

export default prisma
```

**Ce client est importé partout dans le backend** pour faire des requêtes.

---

### 4. Utilisation dans les Contrôleurs

Exemple dans `userController.js` :

```javascript
import prisma from '../config/database.js'

// Récupérer tous les utilisateurs
const users = await prisma.user.findMany()

// Créer un utilisateur
const user = await prisma.user.create({
  data: {
    name: 'John Doe',
    email: 'john@example.com',
    password: hashedPassword
  }
})
```

---

## 🚀 Étapes pour Connecter

### Étape 1 : Créer la Base de Données

**Option A : Docker (Recommandé pour dev)**
```bash
cd backend
npm run docker:up
```

**Option B : PostgreSQL Local**
```bash
# Créer la base de données
psql -U postgres -f database/create_database.sql
```

**Option C : Script Automatique**
```bash
# Linux/Mac
npm run db:setup

# Windows
npm run db:setup:win
```

---

### Étape 2 : Configurer DATABASE_URL

Créez `backend/.env` :

```env
DATABASE_URL="postgresql://data_user:your_password@localhost:5432/data_analysts_guinee"
```

**⚠️ Remplacez `your_password` par votre vrai mot de passe !**

---

### Étape 3 : Générer le Client Prisma

```bash
cd backend
npm run prisma:generate
```

Cette commande :
- Lit `prisma/schema.prisma`
- Génère le client Prisma TypeScript
- Crée les types pour tous vos modèles

---

### Étape 4 : Exécuter les Migrations

```bash
npm run prisma:migrate
```

Cette commande :
- Crée toutes les tables dans PostgreSQL
- Applique le schéma défini dans `prisma/schema.prisma`
- Crée les relations, index, contraintes

---

### Étape 5 : (Optionnel) Remplir avec des Données de Test

```bash
npm run prisma:seed
```

Crée :
- Un utilisateur admin
- Des badges
- Des utilisateurs de test
- Des ressources de démonstration

---

### Étape 6 : Démarrer le Serveur

```bash
npm run dev
```

Le serveur va :
1. Charger `.env` (via `dotenv.config()`)
2. Créer le client Prisma avec `DATABASE_URL`
3. Se connecter automatiquement à PostgreSQL
4. Être prêt à recevoir des requêtes

---

## 🔍 Vérifier la Connexion

### Test 1 : Health Check

```bash
curl http://localhost:3000/api/health
```

### Test 2 : Tester une Requête API

```bash
# Créer un utilisateur
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test123!"
  }'
```

### Test 3 : Prisma Studio (Interface Graphique)

```bash
npm run prisma:studio
```

Ouvre une interface web sur `http://localhost:5555` pour voir vos données.

---

## 🐛 Dépannage

### Erreur : "Can't reach database server"

**Problème :** PostgreSQL n'est pas démarré ou `DATABASE_URL` est incorrect.

**Solution :**
1. Vérifiez que PostgreSQL est démarré :
   ```bash
   # Docker
   docker ps
   
   # Local
   sudo systemctl status postgresql  # Linux
   ```

2. Vérifiez `DATABASE_URL` dans `.env`

3. Testez la connexion :
   ```bash
   psql $DATABASE_URL
   ```

---

### Erreur : "P1001: Can't reach database server"

**Problème :** La base de données n'existe pas.

**Solution :**
```bash
# Créer la base de données
npm run db:create

# Ou manuellement
psql -U postgres -c "CREATE DATABASE data_analysts_guinee;"
```

---

### Erreur : "P1003: Database does not exist"

**Problème :** Le nom de la base de données dans `DATABASE_URL` est incorrect.

**Solution :** Vérifiez le nom dans `DATABASE_URL` correspond à la base créée.

---

### Erreur : "P1000: Authentication failed"

**Problème :** Mauvais utilisateur/mot de passe.

**Solution :** Vérifiez les credentials dans `DATABASE_URL`.

---

## 📊 Flux de Connexion

```
1. Serveur démarre (server.js)
   ↓
2. dotenv.config() charge .env
   ↓
3. DATABASE_URL est disponible
   ↓
4. PrismaClient est créé (database.js)
   ↓
5. Prisma se connecte à PostgreSQL
   ↓
6. Les contrôleurs utilisent prisma
   ↓
7. Requêtes SQL exécutées
```

---

## 🔐 Sécurité

### ✅ Bonnes Pratiques

1. **Ne jamais commiter `.env`**
   - Déjà dans `.gitignore` ✅

2. **Utiliser des mots de passe forts**
   - Min 16 caractères
   - Mix de lettres, chiffres, symboles

3. **Variables d'environnement différentes**
   - Dev : `DATABASE_URL` local
   - Prod : `DATABASE_URL` cloud

4. **Connection pooling**
   - Prisma le fait automatiquement ✅

---

## 📝 Exemple Complet

### 1. Créer `.env`

```env
DATABASE_URL="postgresql://data_user:MySecurePass123!@localhost:5432/data_analysts_guinee"
JWT_SECRET="my-super-secret-key"
NODE_ENV="development"
FRONTEND_URL="http://localhost:3001"
```

### 2. Commandes

```bash
cd backend

# Générer le client Prisma
npm run prisma:generate

# Créer les tables
npm run prisma:migrate

# (Optionnel) Données de test
npm run prisma:seed

# Démarrer le serveur
npm run dev
```

### 3. Vérifier

```bash
# Dans un autre terminal
curl http://localhost:3000/api/health
```

---

## 🎯 Résumé

**Le backend se connecte automatiquement à la base de données via :**

1. ✅ Variable `DATABASE_URL` dans `.env`
2. ✅ Prisma lit cette variable
3. ✅ Client Prisma créé dans `database.js`
4. ✅ Importé dans tous les contrôleurs
5. ✅ Connexion automatique au démarrage

**Vous n'avez qu'à :**
- Créer la base de données
- Configurer `DATABASE_URL` dans `.env`
- Exécuter `npm run prisma:generate` et `npm run prisma:migrate`
- Démarrer le serveur

**C'est tout ! Prisma gère le reste automatiquement.** 🚀

---

**Dernière mise à jour:** 2024




