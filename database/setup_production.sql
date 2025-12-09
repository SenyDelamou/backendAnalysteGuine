-- ============================================
-- Script de configuration pour la production
-- Data Analysts Guinée
-- ============================================
-- 
-- Ce script configure la base de données pour la production
-- avec des paramètres de sécurité et performance optimisés
-- ============================================

-- Se connecter à la base de données
\c data_analysts_guinee;

-- 1. Configurer les paramètres de performance
ALTER DATABASE data_analysts_guinee SET shared_buffers = '256MB';
ALTER DATABASE data_analysts_guinee SET effective_cache_size = '1GB';
ALTER DATABASE data_analysts_guinee SET maintenance_work_mem = '128MB';
ALTER DATABASE data_analysts_guinee SET checkpoint_completion_target = 0.9;
ALTER DATABASE data_analysts_guinee SET wal_buffers = '16MB';
ALTER DATABASE data_analysts_guinee SET default_statistics_target = 100;
ALTER DATABASE data_analysts_guinee SET random_page_cost = 1.1;
ALTER DATABASE data_analysts_guinee SET effective_io_concurrency = 200;
ALTER DATABASE data_analysts_guinee SET work_mem = '16MB';
ALTER DATABASE data_analysts_guinee SET min_wal_size = '1GB';
ALTER DATABASE data_analysts_guinee SET max_wal_size = '4GB';

-- 2. Activer les extensions nécessaires
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements"; -- Pour le monitoring

-- 3. Configurer les connexions (ajuster selon vos besoins)
ALTER DATABASE data_analysts_guinee SET max_connections = 100;

-- 4. Activer le logging (optionnel, pour le debugging)
-- ALTER DATABASE data_analysts_guinee SET log_statement = 'all';
-- ALTER DATABASE data_analysts_guinee SET log_duration = on;

-- 5. Créer des index supplémentaires pour les performances (après les migrations)
-- Ces index seront créés automatiquement par Prisma, mais vous pouvez en ajouter d'autres ici

-- ============================================
-- Notes:
-- ============================================
-- 1. Ajustez les valeurs selon la taille de votre serveur
-- 2. Pour un serveur avec 2GB RAM, ces valeurs sont appropriées
-- 3. Pour un serveur plus grand, augmentez proportionnellement
-- 4. Testez les performances après configuration
-- ============================================

