# ⚡ Démarrage Rapide - Variables d'Environnement

## 🚀 Pour commencer rapidement

### 1. Développement local

```bash
# Copier le fichier de développement
cp env/env.development.example .env

# Éditer avec vos valeurs
nano .env  # ou code .env, notepad .env, etc.
```

### 2. Production

```bash
# Copier le fichier de production
cp env/env.production.example .env

# ⚠️ IMPORTANT: Éditer et changer TOUTES les valeurs
nano .env
```

## 📋 Variables minimales requises

Au minimum, configurez ces 3 variables :

```env
DATABASE_URL=postgresql://user:password@host:port/database
JWT_SECRET=votre-clé-secrète-forte-min-32-caractères
FRONTEND_URL=http://localhost:3001
```

## 🔐 Générer JWT_SECRET

```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

## 📖 Documentation complète

Voir [README.md](./README.md) pour tous les détails.

