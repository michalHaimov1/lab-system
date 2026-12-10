import { PrismaPg } from "@prisma/adapter-pg";

import { getEnv } from "./env";
import { Prisma, PrismaClient } from "./generated/prisma/client";

export type { PrismaClient };

/**
 * What repositories need: either the full client or a transaction client from a unit of work.
 * Repositories accept this type so the same code works inside and outside a transaction.
 */
export type DbClient = Prisma.TransactionClient;

export function createPrismaClient(connectionString: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

// One client per process. In development the module is re-evaluated on every hot reload,
// so the instance is kept on globalThis to avoid opening a new connection pool each time.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function getPrisma(): PrismaClient {
  globalForPrisma.prisma ??= createPrismaClient(getEnv().DATABASE_URL);
  return globalForPrisma.prisma;
}
