# 🚀 Guide Rapide - Création de la Base de Données

## ⚡ Démarrage rapide (3 méthodes)

### Méthode 1: Docker (Le plus simple) ⭐

```bash
# 1. Démarrer PostgreSQL
npm run docker:up

# 2. Configurer Prisma
npm run prisma:generate
npm run prisma:migrate

# 3. Remplir avec des données de test
npm run prisma:seed
```

**Connection string:**
```env
DATABASE_URL="postgresql://data_user:change_this_password_in_production@localhost:5432/data_analysts_guinee"
```

---

### Méthode 2: Script automatique

**Linux/Mac:**
```bash
chmod +x database/setup.sh
npm run db:setup
```

**Windows:**
```powershell
npm run db:setup:win
```

Puis:
```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

---

### Méthode 3: Manuel

1. **Créer la base de données:**
   ```bash
   psql -U postgres -f database/create_database.sql
   ```

2. **Configurer Prisma:**
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```

---

## 📋 Checklist

- [ ] Base de données créée
- [ ] Client Prisma généré (`npm run prisma:generate`)
- [ ] Migrations appliquées (`npm run prisma:migrate`)
- [ ] Données de test (optionnel, `npm run prisma:seed`)
- [ ] Variable `DATABASE_URL` configurée dans `.env`

---

## 🔐 Compte admin par défaut

- **Email:** `admin@dataanalysts.gn`
- **Password:** Vérifiez `ADMIN_PASSWORD` dans `.env` ou utilisez `Admin123!@#`

**⚠️ Changez le mot de passe en production !**

---

## 📚 Documentation complète

Voir `database/README.md` pour la documentation détaillée.

---

**Temps estimé:** 5-10 minutes

