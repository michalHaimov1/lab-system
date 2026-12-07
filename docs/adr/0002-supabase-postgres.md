# 0002 – PostgreSQL hosted on Supabase, accessed through Prisma

**Status:** Accepted

## Context
The app is hosted online (Vercel) and used from phones and computers by two users. It needs a managed,
low-maintenance relational database with a free tier and backups.

## Decision
Use PostgreSQL on Supabase, accessed only through Prisma inside `infrastructure/`.
The app runtime uses the pooled connection (`DATABASE_URL`, port 6543, `?pgbouncer=true`), which suits
serverless functions; migrations use the direct connection (`DIRECT_URL`, port 5432).
Supabase Storage may be used later for photos.

## Consequences
- Standard PostgreSQL, so the data is portable to any other Postgres host.
- Only Supabase's database (and later storage) is used, not its auth or client SDK.
- Integration tests need a separate test database – never the production one.
