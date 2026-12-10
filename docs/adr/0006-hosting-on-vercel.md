# 0006 – Hosting on Vercel (Hobby plan), functions in Frankfurt

**Status:** Accepted

## Context
The system must be online (HTTPS) so both users can use it from phones and computers. The owners do not want to
pay for hosting at this stage. Options considered (December 2026):

| Option | Cost | Notes |
|--------|------|-------|
| Vercel Hobby | free | Built for Next.js; terms limit it to non-commercial personal use |
| Vercel Pro | ~$20/month | Same platform, commercial use allowed |
| Render Starter / Free | ~$7/month / free | Plain `next start`; the free tier sleeps after 15 minutes (~1 minute to wake) |
| Google Cloud Run (Docker) | free tier | Fast; needs a billing account (credit card), more setup |
| Netlify Free | free | ~20 production deploys/month (credits); function region unclear |

## Decision
- Deploy to **Vercel on the Hobby plan**. The app is an internal tool for two users and earns no money from the
  site itself. The owner read the Hobby terms and **accepted the risk** that Vercel may consider it commercial use and
  restrict the project.
- Run server functions in **`fra1` (Frankfurt)** via `vercel.json`, next to the Supabase database (eu-central-1);
  the default US region would add a transatlantic round trip to every query.
- Environment variables (`DATABASE_URL`, `AUTH_SECRET`) are set **for Production only**, so preview deployments of
  other branches never reach the real database. Production uses its own `AUTH_SECRET`, different from local.
- Migrations are not run by the build. Before merging a PR that contains a migration, run `npm run db:deploy`
  locally against the production database (migrations must stay backward compatible with the running version).

## Consequences
- Zero hosting cost; every merge to `main` deploys automatically.
- **Fallback:** if Vercel restricts the project or the business starts relying on it commercially, move to Vercel Pro
  (no code change) or to Render / Cloud Run. The app runs as a standard Node.js server (`next build && next start`),
  which Next.js supports with all features, so moving needs only the host's setup and the same two env variables.
