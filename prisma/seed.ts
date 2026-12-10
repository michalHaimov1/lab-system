// Creates (or updates) the two user accounts from environment variables.
// Run with `npm run db:seed`. Re-running is safe: it updates display names and passwords
// (which is also how to reset a forgotten password).
import "dotenv/config";

import { createUpsertUserAccount } from "../src/modules/auth/application/upsert-user-account";
import { bcryptPasswordHasher } from "../src/modules/auth/infrastructure/bcrypt-password-hasher";
import { PrismaUserRepository } from "../src/modules/auth/infrastructure/prisma-user-repository";
import { createPrismaClient } from "../src/shared/infrastructure/prisma";

const accounts = [
  {
    label: "owner",
    username: process.env.SEED_OWNER_USERNAME,
    displayName: process.env.SEED_OWNER_DISPLAY_NAME,
    password: process.env.SEED_OWNER_PASSWORD,
  },
  {
    label: "manager",
    username: process.env.SEED_MANAGER_USERNAME,
    displayName: process.env.SEED_MANAGER_DISPLAY_NAME,
    password: process.env.SEED_MANAGER_PASSWORD,
  },
];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set (see .env.example)");

  const prisma = createPrismaClient(url);
  const upsertUserAccount = createUpsertUserAccount({
    users: new PrismaUserRepository(prisma),
    hasher: bcryptPasswordHasher,
  });

  let failed = false;
  try {
    for (const { label, ...input } of accounts) {
      const result = await upsertUserAccount(input);
      if (result.ok) {
        console.log(`✓ ${label}: ${result.value.username} (${result.value.displayName})`);
      } else {
        failed = true;
        console.error(`✗ ${label}: ${result.error.issues.join("; ")}`);
      }
    }
  } finally {
    await prisma.$disconnect();
  }
  if (failed) process.exit(1);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
