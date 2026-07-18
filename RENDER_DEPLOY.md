# Deploy Lehulum on Render (customer demo)

One **Web Service** runs the React site and the API together.

## Quick setup

1. Push this repo to GitHub.
2. In [Render](https://render.com) → **New** → **Blueprint** (uses `render.yaml`)  
   **or** **New** → **Web Service** and connect the repo manually.
3. Use these settings if not using Blueprint:

| Setting | Value |
|--------|--------|
| **Build Command** | `npm install --include=dev && npm run build:render` |
| **Start Command** | `npm run start` |
| **Health Check Path** | `/health` |

`Procfile` also works: `web: npm run start`

## Required environment variables

Set these in Render → your service → **Environment**:

| Variable | Example / notes |
|----------|-----------------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `CLERK_SECRET_KEY` | From Clerk dashboard |
| `VITE_CLERK_PUBLISHABLE_KEY` | From Clerk (needed at **build** time) |
| `CLOUDINARY_CLOUD_NAME` | Media uploads |
| `CLOUDINARY_API_KEY` | |
| `CLOUDINARY_API_SECRET` | |
| `VITE_SUPER_ADMIN_EMAIL` | Admin login email (also set `SUPER_ADMIN_EMAIL` to the same value) |
| `VITE_API_URL` | `/api` |
| `APP_URL` | `https://your-app.onrender.com` |
| `VITE_APP_URL` | Same as `APP_URL` |
| `ALLOWED_ORIGINS` | Same URL, e.g. `https://your-app.onrender.com` |

Optional: `CLERK_WEBHOOK_SECRET`, payment keys when you enable donations.

## After first deploy

1. Open `https://your-app.onrender.com/health` — should return `{"status":"ok"}`.
2. Open the site root — public pages load from the same service.
3. Admin: `https://your-app.onrender.com/admin` (Clerk must allow this URL in allowed origins).
4. In Clerk → **Domains**, add your Render URL.
5. In Clerk → **User & Authentication** → **Google** enabled; disable email/password if using Google-only admin login.
6. In Clerk → **Paths / Redirect URLs**, add:
   - `https://your-app.onrender.com/admin/login`
   - `https://your-app.onrender.com/admin/sso-callback`
7. Update `APP_URL`, `VITE_APP_URL`, and `ALLOWED_ORIGINS` if you change the hostname, then **Redeploy**.

## Local vs production

- **Local:** `npm run dev:all` (Vite :3000 + API :3001, proxy `/api`).
- **Production:** `npm run build:render` then `npm run start` — API (via tsx) serves `dist/` and `/api/*`.

## Free tier note

Render free services sleep after inactivity; the first visit may take 30–60 seconds to wake up — fine for demos, mention this to customers.
