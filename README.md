# Mizan

Muslim self-improvement tracker (React + Vite + Tailwind, Supabase Postgres/Auth/RLS).

## Local setup

```bash
cd mizan
npm install
cp .env.example .env
```

Set in `.env`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (Supabase → Project Settings → API → `anon` `public`)

Run SQL in Supabase SQL Editor:

1. `supabase/schema.sql`
2. `supabase/migrations/002_habits_sort_order.sql`

```bash
npm run dev
```

Open http://localhost:5173/

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

### 1. Push code to GitHub

From the repo root, either push only the `mizan/` folder as the repo root, or set **Root Directory** to `mizan` in Vercel (see below).

```bash
cd mizan
git init
git add .
git commit -m "Initial Mizan app"
# create repo on GitHub, then:
git remote add origin https://github.com/YOU/mizan.git
git push -u origin main
```

### 2. Import in Vercel

1. https://vercel.com/new → Import your GitHub repo
2. If the git repo root is `Mizan_cursor` (parent folder), set **Root Directory** → `mizan`
3. Framework Preset: **Vite** (auto-detected)
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. **Environment variables** (Production + Preview):

   | Name | Value |
   |------|--------|
   | `VITE_SUPABASE_URL` | `https://xxxx.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | your anon key |

7. Deploy

`vercel.json` rewrites all routes to `index.html` so React Router works on refresh.

### 3. Configure Supabase Auth (required)

In Supabase → **Authentication** → **URL Configuration**:

| Field | Value |
|-------|--------|
| **Site URL** | `https://YOUR-APP.vercel.app` |
| **Redirect URLs** | `https://YOUR-APP.vercel.app/**` |
| | `http://localhost:5173/**` |

Save, then test register/login on the live URL.

### 4. Optional: deploy with CLI

```bash
npm i -g vercel
cd mizan
vercel
# follow prompts; add env vars in dashboard or:
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY
vercel --prod
```

## Reset database

See `supabase/reset_data.sql` (app data only, or full clean including `auth.users`).

## Quick test checklist

- Register → login → default habits seeded
- Dashboard: DO / DON’T tabs, quote, points update
- Timed habit completes at goal
- Habits: add, edit, reorder
- Analytics: daily / weekly views
- Profile: stats, reset today, sign out
