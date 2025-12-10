# Backend API - Data Analysts Guinée

Backend complet pour la plateforme Data Analysts Guinée avec toutes les fonctionnalités nécessaires.

## 🚀 Fonctionnalités

### ✅ Implémenté

- **Authentification complète**
  - Inscription/Connexion
  - OAuth Google
  - Mot de passe oublié
  - JWT tokens
  
- **Ressources/Articles**
  - CRUD complet
  - Catégories multiples
  - Recherche et filtres
  - Likes, vues, téléchargements
  
- **Projets**
  - CRUD complet
  - Gestion des membres
  - Statuts multiples
  
- **Défis**
  - CRUD complet (Admin)
  - Système de participation
  - Difficultés et prix
  
- **Forum**
  - Topics et Replies
  - Catégories
  - Statuts (ouvert, résolu, fermé)
  
- **Coaching**
  - Système de mentors
  - Demandes de coaching
  - **Chat en temps réel** (WebSocket)
  - **Appels vidéo** (WebRTC)
  
- **Dons**
  - Création de dons
  - Statistiques (Admin)
  - Dons anonymes
  
- **Chat Communautaire**
  - Messages en temps réel
  - WebSocket
  - Support audio/images
  
- **Notifications**
  - Notifications en temps réel
  - Types multiples
  - Marquer comme lu
  
- **Statistiques**
  - Dashboard utilisateur
  - Dashboard admin
  - Statistiques page d'accueil
  
- **Profils & Badges**
  - Profils utilisateurs
  - Système de badges
  - Activité utilisateur

## 📦 Installation

### Prérequis
- Node.js 18+
- PostgreSQL 14+
- npm ou yarn

### Étapes

1. **Configurer les variables d'environnement**
```bash
# Copier le fichier d'exemple pour le développement
cp env/env.development.example .env

# Éditer le fichier .env avec vos valeurs
# Voir env/README.md pour plus de détails
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configurer la base de données**
```bash
# Générer le client Prisma
npm run prisma:generate

# Créer les migrations
npm run prisma:migrate

# (Optionnel) Seed la base de données
npm run prisma:seed
```

4. **Démarrer le serveur**
```bash
# Mode développement
npm run dev

# Mode production
npm start
```

Le serveur sera accessible sur `http://localhost:3000`

## 📡 API Endpoints

Voir [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) pour la documentation complète de l'API.

### Endpoints principaux

- `GET /api/health` - Health check
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/resources` - Liste des ressources
- `GET /api/projects` - Liste des projets
- `GET /api/challenges` - Liste des défis
- `GET /api/forum/topics` - Liste des topics
- `GET /api/coaching/mentors` - Liste des mentors
- `GET /api/stats/home` - Statistiques page d'accueil
- `GET /api/stats/dashboard` - Statistiques dashboard (authentifié)
- `GET /api/stats/admin` - Statistiques admin (admin seulement)

## 🔌 WebSocket

Le serveur WebSocket est automatiquement initialisé avec le serveur HTTP.

### Connexion
```javascript
import io from 'socket.io-client'

const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
})
```

### Événements disponibles
- `coaching-message` - Envoyer un message de coaching
- `community-message` - Envoyer un message communautaire
- `video-call-offer` - Offre d'appel vidéo
- `video-call-answer` - Réponse à un appel vidéo
- `video-call-ice-candidate` - Candidat ICE WebRTC
- `typing-start` / `typing-stop` - Indicateurs de frappe

Voir [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) pour plus de détails.

## 🗄️ Base de données

### Modèles principaux
- `User` - Utilisateurs
- `Resource` - Ressources/Articles
- `Project` - Projets
- `Challenge` - Défis
- `Topic` - Sujets du forum
- `Reply` - Réponses au forum
- `CoachingRequest` - Demandes de coaching
- `ChatMessage` - Messages de chat
- `VideoCall` - Appels vidéo
- `ChatRoom` - Salles de chat
- `Donation` - Dons
- `Notification` - Notifications
- `Badge` / `UserBadge` - Badges
- `Favorite` - Favoris
- `Testimonial` - Témoignages

Voir `prisma/schema.prisma` pour le schéma complet.

## 🔒 Sécurité

- **JWT Authentication** - Tokens sécurisés
- **Password Hashing** - bcrypt
- **Input Validation** - Validation des données
- **CORS** - Configuration CORS
- **Rate Limiting** - (À implémenter)
- **CSRF Protection** - (À implémenter)

## 📝 Scripts disponibles

```bash
# Développement
npm run dev              # Démarrer avec nodemon

# Production
npm start                # Démarrer le serveur

# Base de données
npm run prisma:generate  # Générer le client Prisma
npm run prisma:migrate   # Créer les migrations
npm run prisma:studio    # Ouvrir Prisma Studio
npm run prisma:seed      # Seed la base de données
```

## 🧪 Tests

```bash
# À implémenter
npm test
```

## 📚 Documentation

- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - Documentation complète de l'API
- [FEATURES.md](./FEATURES.md) - Liste des fonctionnalités
- [DEPLOYMENT_FILES.md](./DEPLOYMENT_FILES.md) - Guide complet des fichiers de déploiement
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) - Guide de déploiement en production
- [env/README.md](./env/README.md) - Documentation des variables d'environnement
- [SECURITY_CHECKLIST.md](./SECURITY_CHECKLIST.md) - Checklist de sécurité
- [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md) - Préparation pour la production

## 🛠️ Technologies utilisées

- **Node.js** - Runtime
- **Express** - Framework web
- **Prisma** - ORM
- **PostgreSQL** - Base de données
- **Socket.IO** - WebSocket
- **JWT** - Authentification
- **bcrypt** - Hashage de mots de passe
- **Cloudinary** - Gestion d'images
- **Multer** - Upload de fichiers

## 📦 Structure du projet

```
backend/
├── src/
│   ├── config/          # Configuration (database, cloudinary)
│   ├── controllers/     # Contrôleurs (logique métier)
│   ├── middleware/      # Middleware (auth, upload)
│   ├── routes/          # Routes API
│   ├── services/        # Services (websocket)
│   ├── utils/           # Utilitaires (badges, email, jwt)
│   └── server.js        # Point d'entrée
├── prisma/
│   └── schema.prisma    # Schéma de base de données
├── env/                # Variables d'environnement (templates)
│   ├── env.example
│   ├── env.development.example
│   ├── env.production.example
│   └── README.md
├── database/           # Scripts de base de données
├── uploads/           # Fichiers uploadés (optionnel)
├── .env               # Variables d'environnement (à créer)
└── package.json       # Dépendances
```

## 🚧 Améliorations futures

- [ ] Tests unitaires et d'intégration
- [ ] Rate limiting
- [ ] Caching (Redis)
- [ ] Queue system (Bull)
- [ ] Logging avancé (Winston)
- [ ] Monitoring (Sentry)
- [ ] API documentation (Swagger)
- [ ] Refresh tokens
- [ ] 2FA (Two-Factor Authentication)

## 📄 Licence

ISC

## 👥 Auteur

Data Analysts Guinée Community
