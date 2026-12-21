# Deployment Guide

Production stack: **Vercel** (Next.js app) + **Neon** (serverless Postgres) + **Groq** (LLM).
All three have free tiers that comfortably cover the demo.

Total setup time: **~15 minutes** end-to-end.

---

## 0. Prerequisites

- A GitHub account.
- Your Groq API key (you already have one in `.env`).
- A terminal with `git`, `node`, `npm` available.

---

## 1. Create a Neon Postgres database (3 min)

1. Go to <https://neon.tech> and sign up (GitHub login is fastest).
2. Create a new **Project** — any name, any region near you.
3. Neon will show you a **Connection string** that looks like:
   ```
   postgresql://user:password@ep-cool-name-123.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
   Copy it. Keep the tab open; you'll paste it into both your local `.env` and Vercel.

### Why Neon

- Serverless — scales to zero, 0.5 GB free tier is plenty for the demo.
- Instant provisioning, no cards required.
- Branching lets you spin up a dev/staging DB in seconds.

---

## 2. Point your local repo at Neon (2 min)

Open `.env` and replace the placeholder `DATABASE_URL` with the Neon connection string from step 1:

```env
DATABASE_URL="postgresql://user:password@ep-...neon.tech/neondb?sslmode=require"
```

Then create the schema and seed the demo data:

```bash
npx prisma migrate dev --name init
npm run db:seed
```

- `migrate dev --name init` creates `prisma/migrations/<timestamp>_init/` with the SQL. **Commit this folder** — Vercel reuses it on deploy.
- `db:seed` creates Alpha, Beta, all demo users, and both projects with the PRD test data.

Sanity-check locally:

```bash
npm run dev
# http://localhost:3000 → log in as designer@alpha.test / demo1234
```

If that works, you're ready to deploy.

---

## 3. Push to GitHub (2 min)

```bash
git init
git add .
git commit -m "Initial Project Change Desk"
# Create a new empty repo at https://github.com/new, then:
git remote add origin git@github.com:<your-username>/project-change-desk.git
git branch -M main
git push -u origin main
```

**Double-check `.env` is NOT in the push** — our `.gitignore` excludes it, but verify:
```bash
git ls-files | grep -E '^\.env$' && echo "DANGER: .env is tracked" || echo "OK: .env is ignored"
```

---

## 4. Deploy to Vercel (5 min)

1. Go to <https://vercel.com/new> (sign in with GitHub).
2. Click **Import** next to your `project-change-desk` repo.
3. Vercel auto-detects Next.js. **Do not change the Framework Preset.**
4. Open **Environment Variables** and paste the following (names → values):

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | Your Neon connection string from step 1 |
   | `AUTH_SECRET` | Run `openssl rand -base64 32` locally and paste the output (use a NEW secret, not the local dev one) |
   | `AUTH_URL` | Leave blank for now — we'll set it after the first deploy |
   | `NEXTAUTH_URL` | Same as above |
   | `GROQ_API_KEY` | Your Groq key (same as local) |
   | `GROQ_MODEL` | `openai/gpt-oss-120b` |
   | `GROQ_BASE_URL` | `https://api.groq.com/openai/v1` |
   | `AI_TIMEOUT_MS` | `30000` |

5. Click **Deploy**. First build runs for 1–2 min. The build command (`prisma generate && prisma migrate deploy && next build`) runs your committed migrations against the Neon DB automatically.

6. When it finishes you get a URL like `https://project-change-desk-<hash>.vercel.app`.

### Set the auth URLs (critical)

Go back to your Vercel project → **Settings** → **Environment Variables** and set both:

- `AUTH_URL` = the full `https://...vercel.app` URL
- `NEXTAUTH_URL` = same

Then **Settings → Deployments → Redeploy** (or just push a trivial commit). Auth needs these to issue cookies for the right domain.

---

## 5. Smoke-test the deployed app

1. Open your Vercel URL → should redirect to `/login`.
2. Click any demo account button (e.g. Alpha Designer) → sign in with password `demo1234`.
3. Open Cedar Heights → **Run AI comparison** (v1 → v2) → three changes should appear in ~1–2 s.
4. Sign out, sign in as Alpha Reviewer → go to **Review** → Approve the facade change.
5. Sign out, sign in as Alpha Marketing → **Alerts** should show the new approval notification.

---

## 6. Troubleshooting

### Build fails with "shadow database" error during `migrate deploy`
`migrate deploy` doesn't need a shadow DB — only `migrate dev` does. If you see this, you're running the wrong command. The committed `prisma/migrations/` folder is what `migrate deploy` plays back; make sure you committed it in step 3.

### App boots but sign-in redirects silently fail
Your `AUTH_URL` / `NEXTAUTH_URL` are wrong or still blank. They must exactly match your Vercel URL (no trailing slash, `https://`, no path).

### "Prisma Client could not be generated"
Vercel's build step runs `prisma generate` automatically because of the `postinstall` script. If this fails, check the DATABASE_URL env var is set and valid.

### "Can't reach database server"
Neon's free tier auto-pauses after 5 min of inactivity. First request after a pause takes ~1–2 s to wake. If you see timeouts, retry once.

### I want preview DBs per PR
In Neon, create a **branch** per environment; set a different `DATABASE_URL` for Vercel's Preview environment (Settings → Environment Variables → set per-environment).

---

## 7. Costs (rough)

| | Free tier limit | What it covers |
|---|---|---|
| **Vercel Hobby** | 100 GB bandwidth, 100 GB-hours serverless | More than enough for demo + sharing |
| **Neon Free** | 0.5 GB storage, 10 projects, 190 compute-hours/month | Entire demo fits in < 10 MB |
| **Groq** | Generous free tier on `openai/gpt-oss-120b` | ~$0.0006 per diff on paid tier, free tier covers hundreds/day |

Expected total: **$0** for interviews and demos. If you turn it into a real product, Vercel Pro is $20/mo, Neon Launch is $19/mo.

---

## 8. Post-deploy checklist (for the PRD submission)

- [ ] Live URL loads
- [ ] Demo accounts work on live URL
- [ ] AI comparison works on live URL
- [ ] Cross-org denial still works (log in as Beta Reviewer → try `https://<url>/projects/<alpha-id>`)
- [ ] GitHub repo link ready
- [ ] README still mentions `demo1234` for the demo password
- [ ] No live credentials in the repo (`git ls-files | grep .env` returns nothing)
