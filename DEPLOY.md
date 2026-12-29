# Deployment Guide — Falibari Real Estate

This codebase is configured to deploy immediately on **Vercel Free Tier** and switch effortlessly to **Hostinger** (either Hostinger Node.js Web Apps or Hostinger VPS) with **zero code changes** — only environment variables change.

---

## 1. Deploy Now: Vercel Free (Hobby) Tier + Render Free Tier

> **Why keep the FastAPI backend on Render (or Hostinger VPS) instead of Vercel?**
> Vercel's free serverless functions use a read-only filesystem and have a 4.5 MB request body limit, which would break SQLite and multi-photo property uploads (`backend/uploads/`). Hosting the Next.js frontend on **Vercel Free Tier** and the FastAPI backend on **Render Free Tier** gives you a fast, completely free setup today.

### Step A — Deploy/Update the FastAPI Backend on Render
1. Push your latest code to GitHub (`azundowphilemon-bit/property-website`).
2. In Render, deploy `falibari-backend` (from `render.yaml` or as a Python Web Service with Root Directory `backend`, Start Command `python -m uvicorn main_new:app --host 0.0.0.0 --port $PORT`).
3. Set these Environment Variables on Render:
   - `JWT_SECRET` — strong random string
   - `SMTP_USER` / `SMTP_PASSWORD` — Gmail + App Password
   - `SHEETS_WEBHOOK_URL` — your Google Apps Script webhook URL
   - `ALLOW_VERCEL_PREVIEWS=true` — allows all `*.vercel.app` URLs through CORS automatically
   - `FRONTEND_URL` — set to your live Vercel URL once Step B finishes (e.g., `https://falibari-estate.vercel.app`)
   - `FRONTEND_ORIGIN` — set to your live Vercel URL (comma-separate if you also add a custom domain)
4. Verify it is live by visiting `https://<your-backend>.onrender.com/health` — it should return `{"status":"ok"}`.

### Step B — Deploy the Next.js Frontend on Vercel Free Tier
1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository (`property-website`).
2. Under **Root Directory**, click **Edit** and select **`frontend`** (important — `frontend/vercel.json` is automatically picked up).
3. **Framework Preset**: `Next.js` (auto-detected).
4. Under **Environment Variables**, add:
   - **Name**: `NEXT_PUBLIC_API_URL`
   - **Value**: `https://<your-backend>.onrender.com` (no trailing slash needed, though handled safely either way)
5. Click **Deploy**.
6. Copy your live `https://...vercel.app` URL and set it as `FRONTEND_URL` and `FRONTEND_ORIGIN` in your Render backend environment variables.

---

## 2. Future Switch: Hostinger Node.js Web App (Business / Cloud Hosting)

When you want to move the **Next.js frontend** to Hostinger's Node.js Web App hosting in hPanel:

1. In Hostinger **hPanel → Websites → Add Website → Node.js Web App** (connect your GitHub repo).
2. Set:
   - **Root / Application Directory**: `frontend`
   - **Node.js Version**: `20` (or newer)
   - **Build Command**: `npm ci && npm run build`
   - **Start Command**: `npm run start`
3. Add the Environment Variable in hPanel:
   - `NEXT_PUBLIC_API_URL=https://<your-backend-url>` (either your Render backend URL or `https://api.yourdomain.com` if you also move the backend to a Hostinger VPS).
4. Update `FRONTEND_URL` and `FRONTEND_ORIGIN` on the backend to your Hostinger domain (e.g. `https://yourdomain.com`).

---

## 3. Future Switch: Full-Stack on Hostinger VPS (Frontend + Backend Together)

A **Hostinger KVM VPS** lets you host **both** the Next.js frontend and FastAPI backend on one server with persistent disk storage for uploaded property photos and the database.

### Quick Deploy with Docker Compose (or Hostinger Docker Manager)
1. Clone your repo on the VPS:
   ```bash
   git clone https://github.com/azundowphilemon-bit/property-website.git
   cd property-website
   ```
2. Create `backend/.env` from the template:
   ```bash
   cp backend/.env.example backend/.env
   nano backend/.env
   ```
   Set `FRONTEND_URL=https://yourdomain.com`, `FRONTEND_ORIGIN=https://yourdomain.com,https://www.yourdomain.com`, plus your `JWT_SECRET` and SMTP credentials.
3. Start both containers (with persistent storage volume `falibari_data`):
   ```bash
   docker compose up -d --build
   ```
4. Configure Nginx on the VPS using [hostinger/nginx.conf.example](hostinger/nginx.conf.example):
   ```bash
   sudo cp hostinger/nginx.conf.example /etc/nginx/sites-available/falibari
   # Edit server_name to your domain
   sudo ln -s /etc/nginx/sites-available/falibari /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```
   Because `docker-compose.yml` builds the frontend with `NEXT_PUBLIC_API_URL=""` by default, all `/api/*` and `/uploads/*` requests go through the same domain via Nginx with zero CORS issues!

---

## Security Note
Before going fully live, make sure sensitive values (`JWT_SECRET`, `SMTP_PASSWORD`) are stored only in your hosting provider's Environment Variables dashboard (Vercel / Render / Hostinger `.env`) and rotated if previously committed to Git.
