# ============================================
# Script PowerShell de configuration
# Base de données Data Analysts Guinée
# ============================================

Write-Host "🚀 Configuration de la base de données Data Analysts Guinée" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

# Vérifier si PostgreSQL est installé
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue
if (-not $psqlPath) {
    Write-Host "❌ PostgreSQL n'est pas installé" -ForegroundColor Red
    Write-Host "Installez PostgreSQL: https://www.postgresql.org/download/windows/"
    exit 1
}

Write-Host "✅ PostgreSQL détecté" -ForegroundColor Green

# Demander les informations
$DB_NAME = Read-Host "Nom de la base de données [data_analysts_guinee]"
if ([string]::IsNullOrWhiteSpace($DB_NAME)) {
    $DB_NAME = "data_analysts_guinee"
}

$DB_USER = Read-Host "Nom d'utilisateur PostgreSQL [data_user]"
if ([string]::IsNullOrWhiteSpace($DB_USER)) {
    $DB_USER = "data_user"
}

$DB_PASSWORD = Read-Host "Mot de passe pour $DB_USER" -AsSecureString
$DB_PASSWORD_PLAIN = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($DB_PASSWORD)
)

$DB_HOST = Read-Host "Hôte PostgreSQL [localhost]"
if ([string]::IsNullOrWhiteSpace($DB_HOST)) {
    $DB_HOST = "localhost"
}

$DB_PORT = Read-Host "Port PostgreSQL [5432]"
if ([string]::IsNullOrWhiteSpace($DB_PORT)) {
    $DB_PORT = "5432"
}

# Créer la base de données
Write-Host "`n📦 Création de la base de données..." -ForegroundColor Yellow

$createDbSQL = @"
CREATE DATABASE $DB_NAME
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TEMPLATE = template0
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;
"@

$createUserSQL = @"
CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD_PLAIN';
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
ALTER USER $DB_USER CREATEDB;
"@

# Exécuter les commandes SQL
try {
    psql -U postgres -c $createDbSQL
    psql -U postgres -c $createUserSQL
    Write-Host "✅ Base de données créée" -ForegroundColor Green
} catch {
    Write-Host "❌ Erreur lors de la création: $_" -ForegroundColor Red
    exit 1
}

# Configurer la base de données
Write-Host "`n⚙️  Configuration de la base de données..." -ForegroundColor Yellow

$configSQL = @"
GRANT ALL PRIVILEGES ON SCHEMA public TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO $DB_USER;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
"@

try {
    psql -U postgres -d $DB_NAME -c $configSQL
    Write-Host "✅ Configuration terminée" -ForegroundColor Green
} catch {
    Write-Host "❌ Erreur lors de la configuration: $_" -ForegroundColor Red
    exit 1
}

# Afficher la connection string
Write-Host "`n📝 Connection string:" -ForegroundColor Green
Write-Host "postgresql://$DB_USER:$DB_PASSWORD_PLAIN@$DB_HOST:$DB_PORT/$DB_NAME"

Write-Host "`n📋 Prochaines étapes:" -ForegroundColor Yellow
Write-Host "1. Ajoutez cette connection string dans votre fichier .env:"
Write-Host "   DATABASE_URL=`"postgresql://$DB_USER:$DB_PASSWORD_PLAIN@$DB_HOST:$DB_PORT/$DB_NAME`""
Write-Host ""
Write-Host "2. Générez le client Prisma:"
Write-Host "   npm run prisma:generate"
Write-Host ""
Write-Host "3. Exécutez les migrations:"
Write-Host "   npm run prisma:migrate"
Write-Host ""
Write-Host "4. (Optionnel) Remplissez avec des données de test:"
Write-Host "   npm run prisma:seed"
Write-Host ""

Write-Host "🎉 Configuration terminée avec succès!" -ForegroundColor Green

