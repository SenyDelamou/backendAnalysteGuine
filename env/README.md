# 📁 Dossier des Variables d'Environnement

Ce dossier contient tous les fichiers de configuration d'environnement pour le projet.

## 📋 Fichiers disponibles

### 1. `env.example`
Template principal avec toutes les variables nécessaires. **Commencez par celui-ci.**

### 2. `env.development.example`
Configuration optimisée pour le développement local.

### 3. `env.production.example`
Configuration pour la production. **⚠️ Changez toutes les valeurs par défaut !**

### 4. `env.test.example`
Configuration pour les tests automatisés.

> **Note:** Les fichiers sont nommés sans le point initial (`.env`) pour éviter les problèmes avec Git. Copiez-les vers `.env` à la racine du backend.

## 🚀 Installation rapide

### Pour le développement local :

```bash
# Copier le fichier de développement
cp env/env.development.example .env

# Éditer le fichier .env avec vos valeurs
nano .env  # ou votre éditeur préféré
```

### Pour la production :

```bash
# Copier le fichier de production
cp env/env.production.example .env

# ⚠️ IMPORTANT: Éditer et changer TOUTES les valeurs
nano .env
```

## 📝 Variables d'environnement requises

### 🔴 Obligatoires (sans elles, l'application ne fonctionnera pas)

- `DATABASE_URL` - URL de connexion PostgreSQL
- `JWT_SECRET` - Clé secrète pour signer les tokens JWT
- `FRONTEND_URL` - URL du frontend (pour CORS)

### 🟡 Recommandées (fonctionnalités limitées sans elles)

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` - Pour l'envoi d'emails
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` - Pour l'upload de fichiers

### 🟢 Optionnelles (valeurs par défaut disponibles)

- `PORT` - Port du serveur (défaut: 3000)
- `JWT_EXPIRES_IN` - Durée de validité des tokens (défaut: 7d)
- `BCRYPT_SALT_ROUNDS` - Rounds de hashage (défaut: 12)
- `LOG_LEVEL` - Niveau de logging (défaut: DEBUG)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` - Compte admin initial

## 🔐 Sécurité

### ⚠️ RÈGLES IMPORTANTES :

1. **Ne JAMAIS commiter le fichier `.env`** (déjà dans `.gitignore`)
2. **Générez un `JWT_SECRET` fort** :
   ```bash
   openssl rand -base64 32
   ```
3. **Utilisez des mots de passe forts** pour la base de données et l'admin
4. **Changez toutes les valeurs par défaut** en production
5. **Ne partagez JAMAIS vos fichiers `.env`** avec des tiers

## 🌍 Configuration par environnement

### Développement
- Base de données locale (Docker ou PostgreSQL)
- Logging en mode DEBUG
- BCRYPT_SALT_ROUNDS à 10 (plus rapide)
- Frontend sur localhost:3001

### Production
- Base de données hébergée (Render, Railway, etc.)
- Logging en mode INFO
- BCRYPT_SALT_ROUNDS à 12 (plus sécurisé)
- Frontend sur votre domaine
- Service email de production (SendGrid, Mailgun, etc.)

### Test
- Base de données de test séparée
- Logging en mode ERROR
- BCRYPT_SALT_ROUNDS à 4 (très rapide)
- Service email mock (Mailtrap, etc.)

## 📚 Guides complémentaires

- [DEPLOYMENT_GUIDE.md](../DEPLOYMENT_GUIDE.md) - Guide de déploiement
- [SECURITY_CHECKLIST.md](../SECURITY_CHECKLIST.md) - Checklist de sécurité
- [DATABASE_SETUP_QUICKSTART.md](../DATABASE_SETUP_QUICKSTART.md) - Setup rapide de la base de données

## ❓ Besoin d'aide ?

Si vous avez des questions sur la configuration :
1. Consultez les commentaires dans les fichiers `.env.example`
2. Vérifiez la documentation dans les autres fichiers README
3. Consultez [API_DOCUMENTATION.md](../API_DOCUMENTATION.md) pour les endpoints

## 🔄 Mise à jour

Si de nouvelles variables sont ajoutées au projet :
1. Mettez à jour `.env.example` dans ce dossier
2. Documentez la nouvelle variable dans ce README
3. Informez l'équipe de la nouvelle variable requise

