# SMTP Proxy pour Microsoft 365

Proxy SMTP pour envoyer des emails via Microsoft 365 depuis les comptes utilisateurs OAuth.

## Déploiement sur Railway

### 1. Créer un compte Railway
Allez sur [railway.app](https://railway.app) et connectez-vous avec GitHub.

### 2. Créer un nouveau projet
- Cliquez sur "New Project"
- Sélectionnez "Deploy from GitHub repo"
- Autorisez Railway à accéder à votre repo
- Sélectionnez le repo `mvp-psview-2`

### 3. Configurer le dossier source
Dans les settings du service :
- Root Directory: `smtp-proxy`

### 4. Variables d'environnement
Ajoutez la variable suivante dans Railway Settings > Variables :
```
API_KEY=<votre-clé-secrète-générée>
```

Générez une clé avec : `openssl rand -hex 32`

### 5. Obtenir l'URL du service
Une fois déployé, Railway vous donne une URL comme :
`https://smtp-proxy-production-xxxx.up.railway.app`

### 6. Configurer Supabase
Ajoutez ces variables d'environnement à vos Supabase Edge Functions :
```
SMTP_PROXY_URL=https://smtp-proxy-production-xxxx.up.railway.app
SMTP_PROXY_API_KEY=<votre-clé-secrète>
```

## Endpoints

### GET /
Health check - retourne `{ status: 'ok' }`

### GET /health
Health check détaillé

### POST /send
Envoie un email via SMTP.

Body JSON :
```json
{
  "apiKey": "votre-clé-api",
  "accessToken": "token-oauth-microsoft",
  "fromEmail": "user@domain.com",
  "to": "recipient@example.com",
  "subject": "Sujet de l'email",
  "htmlContent": "<html>...</html>"
}
```

Response :
```json
{
  "success": true,
  "messageId": "xxx"
}
```

## Test local

```bash
cd smtp-proxy
npm install
API_KEY=test-key npm start
```
# smtp-proxy
