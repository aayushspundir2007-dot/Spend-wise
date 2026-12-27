# SpendWise Deployment Guide (Netlify + Render)

Backend deploys to Render (Web Service, Node). Frontend deploys to Netlify. Both deploy from GitHub, so the repository must be pushed first.

## 0. Prerequisites
- GitHub account, git installed.
- Same MongoDB Atlas cluster (network access already allows connections; Render/Netlify egress IPs are dynamic, so Atlas must allow `0.0.0.0/0` or you must use Atlas's connection-string IP allowlist alternative).
- Groq API key (already used locally).

## 1. Push the repository to GitHub
From the repo root:
```
git init
git add .
git commit -m "SpendWise: app, API test automation, docs"
git branch -M main
git remote add origin https://github.com/<your-user>/spendwise.git
git push -u origin main
```
`.gitignore` already excludes `.env` files and `node_modules`, so secrets stay local. Never commit `server/.env` or `automation/.env`.

## 2. Deploy the backend on Render
1. https://dashboard.render.com → **New +** → **Web Service** → connect the GitHub repo.
2. Settings (or use the included `server/render.yaml` via Blueprint):
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Instance type: Free
   - Health check path: `/api/health`
3. Environment variables (Dashboard → Environment):
   - `MONGO_URI` = your Atlas URI (same as local, database `spendwise`)
   - `JWT_SECRET` = long random string (reuse the local one is fine)
   - `CLIENT_URL` = your Netlify URL (set after step 3, e.g. `https://spendwise.netlify.app`)
   - `AI_API_KEY` = your Groq key
   - `AI_BASE_URL` = `https://api.groq.com/openai/v1`
   - `AI_MODEL` = `openai/gpt-oss-120b`
   - `NODE_ENV` = `production`
4. Deploy. Render prints a URL like `https://spendwise-api-xxxx.onrender.com`. Verify `https://<that>/api/health` returns `{"status":"ok"}`.
   Note: free-tier services sleep after inactivity; the first request after idle takes ~30–60 s to wake.

## 3. Deploy the frontend on Netlify
1. https://app.netlify.com → **Add new site** → **Import an existing project** → GitHub repo.
2. Configuration (the included `client/netlify.toml` already sets these when the repo root is used):
   - Base directory: `client`
   - Build command: `npm run build`
   - Publish directory: `client/dist`
3. Site settings → Environment variables:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
4. Deploy. Netlify gives `https://<site-name>.netlify.app`.
5. Back in Render, set/update `CLIENT_URL` to the Netlify URL (comma-separated list allowed) and redeploy the backend so CORS accepts the live frontend.

## 4. Post-deploy verification checklist
1. `GET https://<render>/api/health` → `status: ok`.
2. Open the Netlify URL → register a throwaway user → dashboard loads.
3. Login with `aarav.demo@spendwise.test` / `Demo@1234` → charts, budgets statuses, goals populated (demo data lives in the same Atlas DB).
4. AI insights page → footer shows "AI-assisted analysis" (Groq provider) or rules fallback.
5. Reports page → CSV and Excel exports download from the deployed backend.
6. Transaction add/edit/delete and logout work end-to-end on the deployed site.

## Notes
- The frontend reads `VITE_API_URL` at build time, so after changing it, trigger a redeploy on Netlify.
- Keep `server/.env` only for local runs; Render stores production secrets.
- The automation suite can target the deployed API by setting `API_URL` in `automation/.env` (e.g. the Render URL + `/api`), useful for a viva demonstration of testing a live environment.
