# Services et APIs - Coûts et Alternatives

## 📊 Vue d'ensemble des services utilisés

Ce document liste tous les services externes utilisés dans le backend et indique lesquels nécessitent un paiement.

---

## 💰 Services PAYANTS (Requis pour production)

### 1. **Cloudinary** - Upload d'images et fichiers
**Utilisation:** Stockage et optimisation d'images/fichiers  
**Coût:**
- **Plan gratuit:** 25 GB de stockage, 25 GB de bande passante/mois
- **Plan payant:** À partir de $89/mois pour 100 GB
- **Alternative gratuite:** 
  - Stockage local (limité)
  - AWS S3 (payant mais moins cher)
  - ImgBB (gratuit avec limites)

**Recommandation:** Utiliser le plan gratuit pour commencer, passer au payant si nécessaire.

---

### 2. **Service Email** (SendGrid, Mailgun, AWS SES)
**Utilisation:** Envoi d'emails (notifications, réinitialisation de mot de passe)  
**Coût:**
- **SendGrid:** Gratuit jusqu'à 100 emails/jour, puis $19.95/mois pour 50k emails
- **Mailgun:** Gratuit jusqu'à 5,000 emails/mois, puis $35/mois pour 50k emails
- **AWS SES:** $0.10 pour 1,000 emails (très économique)
- **Gmail SMTP:** Gratuit mais limité (500 emails/jour)

**Recommandation:** 
- **Développement:** Gmail SMTP (gratuit)
- **Production:** AWS SES (le plus économique) ou SendGrid (plan gratuit si < 100 emails/jour)

---

### 3. **Stripe** - Paiements en ligne
**Utilisation:** Paiements par carte bancaire  
**Coût:**
- **Frais:** 2.9% + $0.30 par transaction réussie
- **Pas de frais mensuels**
- **Alternative:** 
  - Mobile Money (Orange Money, MTN Money) - frais variables selon l'opérateur
  - PayPal - 2.9% + $0.30 par transaction

**Recommandation:** Utiliser uniquement si vous acceptez les paiements internationaux. Pour la Guinée, privilégier Mobile Money.

---

### 4. **Mobile Money APIs** (Orange Money, MTN Money)
**Utilisation:** Paiements via mobile money  
**Coût:**
- **Orange Money API:** Contactez Orange Guinée pour les tarifs
- **MTN Mobile Money API:** Contactez MTN Guinée pour les tarifs
- **Frais de transaction:** Variables selon l'opérateur (généralement 1-3%)

**Recommandation:** Nécessaire pour les paiements locaux en Guinée. Contacter les opérateurs pour obtenir l'accès à l'API.

---

### 5. **TURN Servers** (pour WebRTC)
**Utilisation:** Appels vidéo WebRTC (nécessaire si les utilisateurs sont derrière un NAT/Firewall)  
**Coût:**
- **Twilio TURN:** $0.40 par GB de données
- **Xirsys:** À partir de $20/mois
- **Metered.ca:** À partir de $5/mois
- **Alternative gratuite:** 
  - Coturn (auto-hébergé) - gratuit mais nécessite un serveur

**Recommandation:** 
- **Développement:** Utiliser uniquement STUN (gratuit)
- **Production:** Twilio TURN ou auto-hébergé avec Coturn

---

### 6. **Base de données PostgreSQL** (Cloud)
**Utilisation:** Base de données principale  
**Coût:**
- **Local (gratuit):** PostgreSQL installé sur votre serveur
- **Supabase:** Gratuit jusqu'à 500 MB, puis $25/mois
- **Railway:** Gratuit avec limites, puis $5/mois
- **Render:** Gratuit avec limites, puis $7/mois
- **AWS RDS:** À partir de $15/mois
- **Neon:** Gratuit jusqu'à 3 GB, puis $19/mois

**Recommandation:** 
- **Développement:** PostgreSQL local (gratuit)
- **Production:** Supabase (plan gratuit) ou Railway ($5/mois)

---

## 🆓 Services GRATUITS

### 1. **Google OAuth**
**Utilisation:** Connexion via Google  
**Coût:** **GRATUIT** (illimité)

---

### 2. **Socket.IO**
**Utilisation:** WebSocket pour chat en temps réel  
**Coût:** **GRATUIT** (open source)

---

### 3. **STUN Servers (Google)**
**Utilisation:** WebRTC pour appels vidéo  
**Coût:** **GRATUIT** (serveurs publics Google)

---

### 4. **JWT (jsonwebtoken)**
**Utilisation:** Authentification  
**Coût:** **GRATUIT** (bibliothèque open source)

---

### 5. **Node.js / Express**
**Utilisation:** Framework backend  
**Coût:** **GRATUIT** (open source)

---

## 📋 Résumé des coûts estimés

### Plan Minimal (Démarrage)
- **Cloudinary:** Gratuit (25 GB)
- **Email (Gmail SMTP):** Gratuit (500 emails/jour)
- **PostgreSQL (Supabase):** Gratuit (500 MB)
- **Mobile Money:** À négocier avec opérateurs
- **TURN:** Non nécessaire au début (STUN suffit)
- **Total:** **~0€/mois**

### Plan Production (Petite échelle)
- **Cloudinary:** $89/mois (100 GB)
- **Email (AWS SES):** ~$5/mois (10k emails)
- **PostgreSQL (Railway):** $5/mois
- **Mobile Money:** Frais par transaction (~2%)
- **TURN (Twilio):** ~$10/mois (25 GB)
- **Total:** **~$109/mois (~100€/mois)**

### Plan Production (Grande échelle)
- **Cloudinary:** $224/mois (250 GB)
- **Email (AWS SES):** ~$20/mois (100k emails)
- **PostgreSQL (AWS RDS):** $15/mois
- **Mobile Money:** Frais par transaction (~2%)
- **TURN (Twilio):** ~$50/mois (125 GB)
- **Total:** **~$309/mois (~280€/mois)**

---

## 💡 Recommandations pour réduire les coûts

### 1. **Optimiser Cloudinary**
- Compresser les images avant upload
- Utiliser des transformations automatiques
- Nettoyer les fichiers inutilisés régulièrement
- **Économie:** Peut réduire l'utilisation de 50-70%

### 2. **Utiliser AWS SES pour l'email**
- Le service le plus économique
- $0.10 pour 1,000 emails
- **Économie:** 5-10x moins cher que SendGrid/Mailgun

### 3. **PostgreSQL auto-hébergé**
- Installer PostgreSQL sur votre serveur
- **Économie:** $5-15/mois économisés

### 4. **TURN auto-hébergé (Coturn)**
- Installer Coturn sur votre serveur
- **Économie:** $10-50/mois économisés

### 5. **CDN pour les fichiers statiques**
- Utiliser Cloudflare (gratuit) pour le CDN
- **Économie:** Réduit la bande passante Cloudinary

---

## 🎯 Plan d'action recommandé

### Phase 1: Démarrage (0-3 mois)
- ✅ Cloudinary gratuit (25 GB)
- ✅ Gmail SMTP (gratuit)
- ✅ PostgreSQL gratuit (Supabase)
- ✅ STUN seulement (gratuit)
- **Coût:** **0€/mois**

### Phase 2: Croissance (3-6 mois)
- ⚠️ Cloudinary payant si > 25 GB
- ⚠️ AWS SES si > 500 emails/jour
- ⚠️ PostgreSQL payant si > 500 MB
- ⚠️ TURN si problèmes de connexion
- **Coût estimé:** **~50-100€/mois**

### Phase 3: Production (6+ mois)
- 💰 Tous les services payants selon l'usage
- 💰 Optimisations en place
- **Coût estimé:** **~100-300€/mois**

---

## 🔄 Alternatives gratuites complètes

Si vous voulez éviter tous les coûts:

1. **Stockage:** 
   - Stockage local sur serveur
   - ImgBB pour images (gratuit)

2. **Email:**
   - Gmail SMTP (gratuit, limité)
   - SendGrid plan gratuit (100 emails/jour)

3. **Base de données:**
   - PostgreSQL local (gratuit)
   - Supabase plan gratuit (500 MB)

4. **Paiements:**
   - Mobile Money uniquement (pas de Stripe)
   - Frais variables selon opérateur

5. **WebRTC:**
   - STUN seulement (gratuit)
   - TURN auto-hébergé (gratuit mais complexe)

**Total:** **0€/mois** (mais limitations)

---

## 📝 Notes importantes

1. **Cloudinary:** Le plan gratuit est suffisant pour démarrer
2. **Email:** AWS SES est le plus économique pour la production
3. **Mobile Money:** Nécessaire pour les paiements locaux en Guinée
4. **TURN:** Pas nécessaire au début, seulement si problèmes de connexion
5. **PostgreSQL:** Le plan gratuit peut suffire pour commencer

---

## 🚀 Conclusion

**Pour démarrer:** Vous pouvez lancer la plateforme avec **0€/mois** en utilisant les plans gratuits.

**Pour la production:** Budget estimé de **50-300€/mois** selon l'échelle.

**Recommandation:** Commencer avec les services gratuits et passer au payant uniquement quand nécessaire.

