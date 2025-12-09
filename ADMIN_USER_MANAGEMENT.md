# 👥 Gestion des Utilisateurs par les Administrateurs

## 📋 Vue d'ensemble

Les administrateurs peuvent maintenant créer, modifier et supprimer des utilisateurs via l'API. Toutes les opérations sont sécurisées et nécessitent une authentification admin.

---

## 🔐 Authentification

Toutes les routes nécessitent :
- Un token JWT valide dans le header `Authorization: Bearer <token>`
- Le rôle `ADMIN` pour les opérations de création et suppression

---

## 📡 Endpoints

### 1. Créer un utilisateur (Admin uniquement)

**POST** `/api/users`

**Headers:**
```
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Body:**
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "password": "SecurePass123",
  "role": "USER",
  "expertiseLevel": "Intermédiaire",
  "bio": "Data analyst passionné",
  "avatar": "https://example.com/avatar.jpg",
  "backgroundImage": "https://example.com/bg.jpg",
  "questionnaireAnswers": {}
}
```

**Champs requis:**
- `name` (string, 2-100 caractères)
- `email` (string, email valide)
- `password` (string, min 8 caractères, doit contenir majuscule, minuscule et chiffre)

**Champs optionnels:**
- `role` (string, "USER" ou "ADMIN", défaut: "USER")
- `expertiseLevel` (string, "Débutant" | "Intermédiaire" | "Avancé" | "Expert", défaut: "Débutant")
- `bio` (string, max 500 caractères)
- `avatar` (string, URL)
- `backgroundImage` (string, URL)
- `questionnaireAnswers` (object)

**Réponse (201):**
```json
{
  "success": true,
  "message": "Utilisateur créé avec succès",
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "avatar": null,
    "backgroundImage": null,
    "bio": "Data analyst passionné",
    "role": "USER",
    "expertiseLevel": "Intermédiaire",
    "joinedAt": "2024-01-01T00:00:00.000Z",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Erreurs possibles:**
- `400` - Validation error
- `401` - Non authentifié
- `403` - Accès refusé (pas admin)
- `409` - Email déjà utilisé

---

### 2. Modifier un utilisateur

**PUT** `/api/users/:id`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body (tous les champs sont optionnels):**
```json
{
  "name": "John Doe Updated",
  "email": "newemail@example.com",
  "password": "NewSecurePass123",
  "role": "ADMIN",
  "expertiseLevel": "Avancé",
  "bio": "Bio mise à jour",
  "avatar": "https://example.com/new-avatar.jpg",
  "backgroundImage": "https://example.com/new-bg.jpg",
  "questionnaireAnswers": {}
}
```

**Permissions:**
- Un utilisateur peut modifier son propre profil (sauf `role` et `email`)
- Un admin peut modifier n'importe quel utilisateur (tous les champs)

**Champs modifiables par l'utilisateur:**
- `name`
- `bio`
- `expertiseLevel`
- `avatar`
- `backgroundImage`
- `password` (son propre mot de passe)

**Champs modifiables uniquement par admin:**
- `email`
- `role`
- `questionnaireAnswers`
- `password` (de n'importe quel utilisateur)

**Réponse (200):**
```json
{
  "success": true,
  "message": "Utilisateur modifié avec succès",
  "data": {
    "id": "uuid",
    "name": "John Doe Updated",
    "email": "newemail@example.com",
    "avatar": "https://example.com/new-avatar.jpg",
    "backgroundImage": "https://example.com/new-bg.jpg",
    "bio": "Bio mise à jour",
    "role": "ADMIN",
    "expertiseLevel": "Avancé",
    "joinedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Erreurs possibles:**
- `400` - Validation error
- `401` - Non authentifié
- `403` - Accès refusé
- `404` - Utilisateur non trouvé
- `409` - Email déjà utilisé

---

### 3. Supprimer un utilisateur (Admin uniquement)

**DELETE** `/api/users/:id`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Réponse (200):**
```json
{
  "success": true,
  "message": "Utilisateur supprimé avec succès",
  "data": null
}
```

**Erreurs possibles:**
- `400` - Tentative de supprimer son propre compte
- `401` - Non authentifié
- `403` - Accès refusé (pas admin ou tentative de supprimer un autre admin)
- `404` - Utilisateur non trouvé

**Règles de sécurité:**
- Un admin ne peut pas supprimer son propre compte
- Un admin ne peut pas supprimer un autre admin

---

### 4. Lister les utilisateurs

**GET** `/api/users?page=1&limit=20&search=john&expertiseLevel=Intermédiaire&role=USER`

**Headers (optionnel pour voir les champs admin):**
```
Authorization: Bearer <admin_token>
```

**Query parameters:**
- `page` (int, défaut: 1)
- `limit` (int, 1-100, défaut: 20)
- `search` (string) - Recherche dans nom et email
- `expertiseLevel` (string) - Filtrer par niveau
- `role` (string) - Filtrer par rôle (admin uniquement)

**Réponse (200):**
```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": null,
      "bio": null,
      "role": "USER",
      "expertiseLevel": "Intermédiaire",
      "joinedAt": "2024-01-01T00:00:00.000Z",
      "stats": {
        "resources": 5,
        "topics": 3,
        "replies": 10,
        "total": 18
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

### 5. Obtenir un utilisateur

**GET** `/api/users/:id`

**Headers (optionnel pour voir les champs admin):**
```
Authorization: Bearer <admin_token>
```

**Réponse (200):**
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "avatar": null,
    "backgroundImage": null,
    "bio": null,
    "role": "USER",
    "expertiseLevel": "Intermédiaire",
    "joinedAt": "2024-01-01T00:00:00.000Z",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "badges": [],
    "stats": {
      "resources": 5,
      "projects": 2,
      "challenges": 1,
      "topics": 3,
      "replies": 10
    }
  }
}
```

**Note:** Les champs `role`, `createdAt`, `updatedAt`, `questionnaireAnswers` ne sont visibles que pour les admins.

---

## 🔒 Sécurité

### Validations

1. **Création:**
   - Email unique
   - Mot de passe fort (min 8 caractères, majuscule, minuscule, chiffre)
   - Nom valide (2-100 caractères, caractères alphanumériques et accents)

2. **Modification:**
   - Vérification de l'existence de l'utilisateur
   - Vérification des permissions
   - Validation de l'email si modifié (unicité)

3. **Suppression:**
   - Empêche la suppression de son propre compte
   - Empêche la suppression d'autres admins

### Logging

Toutes les actions admin sont loggées :
- Création d'utilisateur
- Modification d'utilisateur
- Suppression d'utilisateur

---

## 📝 Exemples d'utilisation

### Créer un utilisateur (cURL)

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane.smith@example.com",
    "password": "SecurePass123",
    "role": "USER",
    "expertiseLevel": "Débutant"
  }'
```

### Modifier un utilisateur (cURL)

```bash
curl -X PUT http://localhost:3000/api/users/<user_id> \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith Updated",
    "expertiseLevel": "Intermédiaire",
    "role": "ADMIN"
  }'
```

### Supprimer un utilisateur (cURL)

```bash
curl -X DELETE http://localhost:3000/api/users/<user_id> \
  -H "Authorization: Bearer <admin_token>"
```

---

## 🎯 Cas d'usage

1. **Créer un compte utilisateur manuellement**
   - Un admin peut créer un compte pour un utilisateur qui a des difficultés avec l'inscription

2. **Promouvoir un utilisateur en admin**
   - Modifier le `role` de "USER" à "ADMIN"

3. **Réinitialiser un mot de passe**
   - Un admin peut définir un nouveau mot de passe pour un utilisateur

4. **Modifier les informations d'un utilisateur**
   - Corriger une erreur dans le nom ou l'email
   - Mettre à jour le niveau d'expertise

5. **Supprimer un compte inactif ou problématique**
   - Supprimer un compte qui ne respecte pas les règles

---

## ⚠️ Notes importantes

1. **Mots de passe:** Les mots de passe sont hashés avec bcrypt (12 salt rounds)
2. **Emails:** Les emails sont normalisés (lowercase, trimmed)
3. **Logs:** Toutes les actions admin sont loggées pour audit
4. **Cascade:** La suppression d'un utilisateur supprime toutes ses données associées (Prisma cascade)
5. **Validation:** Toutes les données sont validées avant traitement

---

**Dernière mise à jour:** 2024

