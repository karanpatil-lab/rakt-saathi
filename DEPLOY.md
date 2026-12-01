# Deploy RaktSaathi for free: Neon (database) + Render (backend) + Vercel (frontend)

Do the steps in this order. Total time: about 30 minutes. Everything below is free.

## Step 1. Put the code on GitHub
1. Create an account at github.com, click **New repository**, name it `rakt-saathi`, keep it **Private**, click Create.
2. Unzip the project. Open a terminal inside the `rakt-saathi` folder and run:
   ```
   git init
   git add .
   git commit -m "first commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/rakt-saathi.git
   git push -u origin main
   ```
   `.env` files are ignored by `.gitignore`, so no secrets get uploaded.

## Step 2. Database on Neon
1. Sign up at neon.tech and click **Create project** (name: `raktsaathi`, region: closest to you).
2. Click **Connect**, turn **Connection pooling OFF**, and copy the string starting with `postgresql://`.
3. Make sure it ends with `?sslmode=require&connect_timeout=30`. Add it if missing.
4. Keep this string private. It is your `DATABASE_URL`. You do NOT need to create tables by hand; the backend does it on first start.

## Step 3. Backend on Render
1. Sign up at render.com with GitHub. Click **New > Blueprint** and choose your repo. Render reads `render.yaml`.
2. Fill in the prompted values:
   - `DATABASE_URL`: the Neon string from Step 2
   - `CLIENT_ORIGIN`: type `http://localhost:5173` for now (you change it in Step 5)
   - `SEED_ADMIN_EMAIL`: the email you want for the admin login
   - `SEED_ADMIN_PASSWORD`: a strong password
   `JWT_SECRET` is generated automatically.
3. Click **Apply** and wait until it says **Live**. Copy your API address, like `https://rakt-saathi-api.onrender.com`.
4. On every start the backend creates/updates the tables and makes sure the admin user exists.
5. Test: open `https://YOUR-API/api/health`. You should see `{"ok":true,"db":"up",...}`.

## Step 4. Frontend on Vercel
1. Sign up at vercel.com with GitHub. Click **Add New > Project** and pick the repo.
2. Set **Root Directory** to `frontend`. Framework should auto-detect as Vite.
3. Under **Environment Variables** add `VITE_API_URL` = your Render address (no trailing slash, no `/api`).
4. Click **Deploy**. Your public website is the `https://....vercel.app` address shown.

## Step 5. Connect them (CORS)
In Render, open the service > **Environment**, change `CLIENT_ORIGIN` to your Vercel address, e.g. `https://rakt-saathi.vercel.app` (no trailing slash needed; separate several with commas). Save. Render redeploys automatically.

## Step 6. Test
Open the Vercel link: Register, Login, create a blood request, then log in as the admin you set up and check the Verification and Users pages.

## Troubleshooting
- **"Cannot reach the server"**: `VITE_API_URL` is wrong or missing in Vercel (fix it, then **Redeploy**), or Render is waking up (wait 60 seconds).
- **CORS error in the browser console**: `CLIENT_ORIGIN` in Render does not exactly match your Vercel address.
- **Render deploy fails at start**: open **Logs**. A `prisma db push` error means `DATABASE_URL` is wrong or pooling is still on.
- **Changing frontend env vars** in Vercel only takes effect after a redeploy.

## Free-tier notes
- Render free services sleep after ~15 min idle; the first request then takes 30-60 seconds.
- Neon free databases also pause when idle and wake automatically.
- Never put `DATABASE_URL`, `JWT_SECRET` or passwords in GitHub; only in the Render/Vercel dashboards.
- To set up demo users for testing, set `SEED_DEMO_DATA` to `true` in Render once (demo password `Demo@12345`), then set it back to `false` and remove those demo accounts for real use.
