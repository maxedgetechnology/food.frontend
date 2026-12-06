# My247Food Frontend (`food.frontend`)

Standalone Next.js 16 frontend for My247Food. Designed to deploy on **Netlify** (or any Node/Docker host) independently from the NestJS backend (`food.backend`).

## Local Development

```bash
cp .env.example .env.local
# Point BACKEND_URL and NEXT_PUBLIC_API_URL to your running backend (default http://127.0.0.1:8081)

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying to Netlify

1. Connect the `maxedgetechnology/food.frontend` repository in Netlify.
2. Build settings are configured automatically via `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `.next`
   - **Node version:** `20`
3. Add the following Environment Variables in **Netlify Site Configuration → Environment Variables**:
   - `BACKEND_URL` = `https://your-backend-server.com` *(used at runtime by `/api/*` proxy routes & SSR storefront metadata)*
   - `NEXT_PUBLIC_API_URL` = `https://your-backend-server.com` *(used by browser for long-running AI endpoints so they bypass Netlify's serverless function timeout)*
   - `NEXT_PUBLIC_GOOGLE_API_KEY` = *(Google Maps / Places API key)*
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID` = *(Google OAuth Client ID)*
4. Trigger a deploy.

## Production Build (Local / Docker)

```bash
npm ci
npm run build
npm run start
```
