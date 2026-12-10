import "dotenv/config";

import { defineConfig } from "prisma/config";

// The Prisma CLI (migrate, seed) uses the DIRECT connection (port 5432).
// The app itself connects through the pooled DATABASE_URL – see src/shared/infrastructure/prisma.ts.
// DIRECT_URL is read with process.env (not env()) so `prisma generate` also works without a database, e.g. in CI.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DIRECT_URL,
  },
});
