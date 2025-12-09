# 🗄️ Guide de Création de la Base de Données

## 📋 Vue d'ensemble

Ce guide vous explique comment créer et configurer la base de données PostgreSQL pour le projet Data Analysts Guinée.

---

## 🎯 Méthodes de création

### Option 1: Hébergeur Cloud (Recommandé)

Les hébergeurs comme **Render**, **Railway**, ou **Heroku** créent automatiquement la base de données PostgreSQL. Vous n'avez qu'à :

1. Créer la base de données via l'interface
2. Copier la connection string
3. L'ajouter dans les variables d'environnement

**Pas besoin d'exécuter les scripts SQL manuellement !**

---

### Option 2: PostgreSQL Local (Développement)

#### Prérequis
- PostgreSQL installé (version 12+)
- Accès en tant que superutilisateur (postgres)

#### Étapes

1. **Se connecter à PostgreSQL**
   ```bash
   # Linux/Mac
   sudo -u postgres psql

   # Windows (via pgAdmin ou ligne de commande)
   psql -U postgres
   ```

2. **Exécuter le script de création**
   ```bash
   psql -U postgres -f database/create_database.sql
   ```
   
   Ou manuellement dans psql:
   ```sql
   \i database/create_database.sql
   ```

3. **Vérifier la création**
   ```sql
   \l  -- Lister les bases de données
   \c data_analysts_guinee  -- Se connecter à la base
   \dt  -- Lister les tables (vide pour l'instant)
   ```

4. **Configurer les variables d'environnement**
   ```env
   DATABASE_URL="postgresql://data_user:your_secure_password@localhost:5432/data_analysts_guinee"
   ```

---

### Option 3: Docker (Recommandé pour le développement)

1. **Créer un fichier `docker-compose.yml`**
   ```yaml
   version: '3.8'
   services:
     postgres:
       image: postgres:15-alpine
       container_name: data-analysts-db
       environment:
         POSTGRES_DB: data_analysts_guinee
         POSTGRES_USER: data_user
         POSTGRES_PASSWORD: your_secure_password
       ports:
         - "5432:5432"
       volumes:
         - postgres_data:/var/lib/postgresql/data
   
   volumes:
     postgres_data:
   ```

2. **Démarrer PostgreSQL**
   ```bash
   docker-compose up -d
   ```

3. **Connection string**
   ```env
   DATABASE_URL="postgresql://data_user:your_secure_password@localhost:5432/data_analysts_guinee"
   ```

---

## 🔧 Configuration avec Prisma

Après avoir créé la base de données, vous devez :

### 1. Générer le client Prisma
```bash
npm run prisma:generate
```

### 2. Exécuter les migrations
```bash
npm run prisma:migrate
```

Cela créera toutes les tables, relations, et index définis dans `prisma/schema.prisma`.

### 3. (Optionnel) Remplir avec des données de test
```bash
npm run prisma:seed
```

---

## 📊 Structure de la base de données

La base de données contient les tables suivantes :

### Tables principales
- `users` - Utilisateurs de la plateforme
- `resources` - Ressources partagées
- `projects` - Projets collaboratifs
- `challenges` - Défis de la communauté
- `topics` - Sujets du forum
- `replies` - Réponses aux sujets

### Tables de relations
- `project_members` - Membres des projets
- `challenge_participants` - Participants aux défis
- `favorites` - Favoris des utilisateurs
- `user_badges` - Badges obtenus par les utilisateurs

### Tables fonctionnelles
- `coaching_requests` - Demandes de coaching
- `notifications` - Notifications utilisateurs
- `payments` - Paiements
- `donations` - Dons
- `chat_rooms` - Salles de chat
- `chat_messages` - Messages de chat
- `video_calls` - Appels vidéo

### Tables de support
- `badges` - Badges disponibles
- `testimonials` - Témoignages
- `testimonial_likes` - Likes sur témoignages
- `testimonial_comments` - Commentaires sur témoignages
- `resource_views` - Historique des vues de ressources

---

## 🔐 Sécurité

### Pour la production

1. **Utiliser un mot de passe fort**
   ```bash
   # Générer un mot de passe aléatoire
   openssl rand -base64 32
   ```

2. **Créer un utilisateur dédié**
   - Ne pas utiliser le superutilisateur `postgres`
   - Créer un utilisateur avec des permissions limitées

3. **Configurer les connexions**
   - Limiter le nombre de connexions simultanées
   - Utiliser un connection pooler (Prisma le fait automatiquement)

4. **Activer SSL/TLS**
   - Pour les connexions distantes
   - Configurer dans la connection string: `?sslmode=require`

---

## 📈 Performance

### Configuration recommandée pour la production

Exécutez le script `setup_production.sql` après la création :

```bash
psql -U postgres -d data_analysts_guinee -f database/setup_production.sql
```

Ce script configure :
- Taille des buffers
- Cache effectif
- Mémoire de travail
- Extensions PostgreSQL

---

## 🔄 Migrations

### Créer une nouvelle migration
```bash
npm run prisma:migrate dev --name nom_de_la_migration
```

### Appliquer les migrations en production
```bash
npm run prisma:migrate deploy
```

### Réinitialiser la base de données (⚠️ DANGER - Supprime toutes les données)
```bash
npm run prisma:migrate reset
```

---

## 🧪 Données de test

### Remplir avec des données de test
```bash
npm run prisma:seed
```

Cela créera :
- 1 utilisateur admin (admin@dataanalysts.gn)
- Tous les badges disponibles
- Quelques utilisateurs de test (dev seulement)
- Quelques ressources de démonstration (dev seulement)

### Compte admin par défaut
- **Email:** admin@dataanalysts.gn
- **Password:** Vérifiez la variable `ADMIN_PASSWORD` ou utilisez `Admin123!@#`

**⚠️ Changez le mot de passe en production !**

---

## 🐛 Dépannage

### Erreur: "database does not exist"
**Solution:** Vérifiez que la base de données a été créée avec le bon nom.

### Erreur: "permission denied"
**Solution:** Vérifiez que l'utilisateur a les bonnes permissions.

### Erreur: "connection refused"
**Solution:** Vérifiez que PostgreSQL est démarré et accessible.

### Erreur: "relation already exists"
**Solution:** Les tables existent déjà. Utilisez `prisma migrate reset` pour réinitialiser.

---

## 📝 Checklist

Avant de commencer :
- [ ] PostgreSQL installé (version 12+)
- [ ] Accès en tant que superutilisateur
- [ ] Variables d'environnement configurées

Après la création :
- [ ] Base de données créée
- [ ] Utilisateur créé avec permissions
- [ ] Client Prisma généré (`npm run prisma:generate`)
- [ ] Migrations appliquées (`npm run prisma:migrate`)
- [ ] Données de test (optionnel, `npm run prisma:seed`)
- [ ] Connection testée

---

## 📚 Ressources

- [Documentation Prisma](https://www.prisma.io/docs)
- [Documentation PostgreSQL](https://www.postgresql.org/docs/)
- [Guide de migration Prisma](https://www.prisma.io/docs/guides/migrate)

---

**Dernière mise à jour:** 2024

