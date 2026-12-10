# Lab management system

Management system for a home-appliance repair lab. See [CLAUDE.md](CLAUDE.md) for the full plan and conventions,
and [docs/adr](docs/adr) for architecture decisions.

## Requirements
- Node.js 24+
- Two Supabase projects (Frankfurt): the app's database and a separate one for integration tests

## Setup
1. `npm install` (also generates the Prisma client)
2. Copy `.env.example` → `.env` and `.env.test.example` → `.env.test`, fill them in
3. `npm run db:deploy` – create the tables
4. `npm run db:seed` – create the two user accounts (re-run to change a password)

## Deployment (Vercel)
Every push to `main` deploys to production automatically (see [ADR 0006](docs/adr/0006-hosting-on-vercel.md)).
- Server functions run in Frankfurt (`vercel.json`), next to the database.
- Production environment variables in Vercel (Production only): `DATABASE_URL` (pooled, port 6543) and
  `AUTH_SECRET` (its own value, not the local one).
- Migrations are not run by the build: before merging a PR with a migration, run `npm run db:deploy` locally.

## Commands
```
npm run dev            # start dev server (http://localhost:3000)
npm run build          # production build
npm run lint           # lint (includes layer-boundary rules)
npm run typecheck      # next typegen && tsc --noEmit
npm test               # unit tests
npm run test:coverage  # unit tests + domain coverage (>= 90%)
npm run test:int       # integration tests against the TEST database (.env.test)
npm run db:deploy      # apply migrations
npm run db:seed        # create/update the user accounts
```
