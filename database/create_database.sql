-- ============================================
-- Script de création de la base de données
-- Data Analysts Guinée
-- ============================================
-- 
-- Ce script crée la base de données PostgreSQL
-- et configure les utilisateurs nécessaires
--
-- IMPORTANT: Exécuter en tant que superutilisateur (postgres)
-- ============================================

-- 1. Créer la base de données
CREATE DATABASE data_analysts_guinee
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TEMPLATE = template0
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

-- 2. Se connecter à la base de données créée
\c data_analysts_guinee;

-- 3. Créer un utilisateur dédié pour l'application (recommandé pour la production)
-- Remplacez 'your_secure_password' par un mot de passe fort
CREATE USER data_user WITH PASSWORD 'your_secure_password';

-- 4. Accorder les privilèges sur la base de données
GRANT ALL PRIVILEGES ON DATABASE data_analysts_guinee TO data_user;

-- 5. Accorder les privilèges sur le schéma public
GRANT ALL PRIVILEGES ON SCHEMA public TO data_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO data_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO data_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO data_user;

-- 6. Permettre à l'utilisateur de créer des extensions (si nécessaire)
ALTER USER data_user CREATEDB;

-- 7. Activer les extensions PostgreSQL utiles
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- Pour la recherche full-text améliorée

-- ============================================
-- Notes importantes:
-- ============================================
-- 1. Les tables seront créées automatiquement par Prisma lors de l'exécution de:
--    npm run prisma:migrate
--
-- 2. Ce script crée uniquement la base de données vide et configure les permissions.
--    Prisma gère la création des tables via les migrations.
--
-- 3. Pour la production, utilisez un mot de passe fort pour 'data_user'
--
-- 4. La connection string sera:
--    postgresql://data_user:your_secure_password@localhost:5432/data_analysts_guinee
-- ============================================
