import "server-only";

import { createAuthenticateUser } from "@/modules/auth/application/authenticate-user";
import {
  bcryptPasswordHasher,
  getDummyPasswordHash,
} from "@/modules/auth/infrastructure/bcrypt-password-hasher";
import { PrismaUserRepository } from "@/modules/auth/infrastructure/prisma-user-repository";
import { getPrisma } from "@/shared/infrastructure/prisma";
import { systemClock } from "@/shared/infrastructure/system-clock";

/**
 * Composition root: the only place that wires use cases to concrete infrastructure.
 * Presentation code gets its dependencies from here.
 * Repositories are created per call, so nothing touches the database (or env) at import time.
 */
export const container = {
  clock: systemClock,

  authenticateUser: (input: unknown) =>
    createAuthenticateUser({
      users: new PrismaUserRepository(getPrisma()),
      hasher: bcryptPasswordHasher,
      dummyPasswordHash: getDummyPasswordHash(),
    })(input),
};
