import type { UnitOfWork } from "@/shared/application/unit-of-work";

import type { DbClient, PrismaClient } from "./prisma";

/** Longest a unit of work may run, e.g. including a deliberately slow password check. */
const TRANSACTION_TIMEOUT_MS = 10_000;

/**
 * UnitOfWork backed by a Prisma interactive transaction. `createRepositories` builds the
 * repositories on the transaction client, so everything they do commits or rolls back together.
 */
export function createPrismaUnitOfWork<TRepositories>(
  prisma: PrismaClient,
  createRepositories: (db: DbClient) => TRepositories,
): UnitOfWork<TRepositories> {
  return {
    run: (work) =>
      prisma.$transaction((tx) => work(createRepositories(tx)), {
        timeout: TRANSACTION_TIMEOUT_MS,
        maxWait: TRANSACTION_TIMEOUT_MS,
      }),
  };
}
