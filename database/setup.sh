#!/bin/bash

# ============================================
# Script de configuration automatique
# Base de données Data Analysts Guinée
# ============================================

set -e  # Arrêter en cas d'erreur

echo "🚀 Configuration de la base de données Data Analysts Guinée"
echo "============================================================"

# Couleurs pour les messages
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Vérifier si PostgreSQL est installé
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ PostgreSQL n'est pas installé${NC}"
    echo "Installez PostgreSQL: https://www.postgresql.org/download/"
    exit 1
fi

echo -e "${GREEN}✅ PostgreSQL détecté${NC}"

# Demander les informations
read -p "Nom de la base de données [data_analysts_guinee]: " DB_NAME
DB_NAME=${DB_NAME:-data_analysts_guinee}

read -p "Nom d'utilisateur PostgreSQL [data_user]: " DB_USER
DB_USER=${DB_USER:-data_user}

read -sp "Mot de passe pour $DB_USER: " DB_PASSWORD
echo ""

read -p "Hôte PostgreSQL [localhost]: " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "Port PostgreSQL [5432]: " DB_PORT
DB_PORT=${DB_PORT:-5432}

# Créer la base de données
echo -e "\n${YELLOW}📦 Création de la base de données...${NC}"
sudo -u postgres psql <<EOF
-- Créer la base de données
CREATE DATABASE $DB_NAME
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TEMPLATE = template0
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

-- Créer l'utilisateur
CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';

-- Accorder les privilèges
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
ALTER USER $DB_USER CREATEDB;
EOF

echo -e "${GREEN}✅ Base de données créée${NC}"

# Se connecter à la base et configurer
echo -e "\n${YELLOW}⚙️  Configuration de la base de données...${NC}"
sudo -u postgres psql -d $DB_NAME <<EOF
-- Accorder les privilèges sur le schéma
GRANT ALL PRIVILEGES ON SCHEMA public TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO $DB_USER;

-- Activer les extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
EOF

echo -e "${GREEN}✅ Configuration terminée${NC}"

# Afficher la connection string
echo -e "\n${GREEN}📝 Connection string:${NC}"
echo "postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME"

echo -e "\n${YELLOW}📋 Prochaines étapes:${NC}"
echo "1. Ajoutez cette connection string dans votre fichier .env:"
echo "   DATABASE_URL=\"postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME\""
echo ""
echo "2. Générez le client Prisma:"
echo "   npm run prisma:generate"
echo ""
echo "3. Exécutez les migrations:"
echo "   npm run prisma:migrate"
echo ""
echo "4. (Optionnel) Remplissez avec des données de test:"
echo "   npm run prisma:seed"
echo ""

echo -e "${GREEN}🎉 Configuration terminée avec succès!${NC}"

