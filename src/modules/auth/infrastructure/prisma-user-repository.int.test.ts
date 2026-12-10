import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createPrismaClient } from "@/shared/infrastructure/prisma";
import { createPrismaUnitOfWork } from "@/shared/infrastructure/prisma-unit-of-work";

import { createAuthenticateUser } from "../application/authenticate-user";
import { FakeClock, FakePasswordHasher } from "../application/testing/fakes";
import { AccountLockedError, InvalidCredentialsError } from "../domain/errors";
import { PrismaUserRepository } from "./prisma-user-repository";

// Runs only via `npm run test:int`, against the separate test database.
const prisma = createPrismaClient(process.env.DATABASE_URL ?? "");
const repository = new PrismaUserRepository(prisma);
const unitOfWork = createPrismaUnitOfWork(prisma, (db) => ({ users: new PrismaUserRepository(db) }));

describe("PrismaUserRepository (integration)", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  it("returns null for an unknown username", async () => {
    expect(await repository.findByUsername("nobody")).toBeNull();
    expect(await repository.findByUsernameForLogin("nobody")).toBeNull();
  });

  it("creates an unlocked user and finds it by username", async () => {
    const created = await repository.upsert({ username: "michal", displayName: "מיכל", passwordHash: "hash-1" });

    expect(created).toMatchObject({ username: "michal", failedLoginAttempts: 0, lockedUntil: null });
    expect(created.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(await repository.findByUsername("michal")).toEqual(created);
    expect(await repository.findByUsernameForLogin("michal")).toEqual(created);
  });

  it("updates display name and password of an existing user, keeping its id and unlocking it", async () => {
    const first = await repository.upsert({ username: "ilya", displayName: "איליה", passwordHash: "hash-1" });
    const lockedUntil = new Date("2099-01-01T00:00:00Z");
    await repository.saveLoginThrottle(first.id, { failedLoginAttempts: 3, lockedUntil });
    expect(await repository.findByUsername("ilya")).toMatchObject({ failedLoginAttempts: 3, lockedUntil });

    const second = await repository.upsert({ username: "ilya", displayName: "אבא", passwordHash: "hash-2" });

    expect(second).toEqual({
      id: first.id,
      username: "ilya",
      displayName: "אבא",
      passwordHash: "hash-2",
      failedLoginAttempts: 0,
      lockedUntil: null,
    });
    expect(await prisma.user.count()).toBe(1);
  });

  it("rolls back every change when the unit of work fails", async () => {
    const user = await repository.upsert({ username: "michal", displayName: "מיכל", passwordHash: "hash-1" });

    await expect(
      unitOfWork.run(async ({ users }) => {
        await users.saveLoginThrottle(user.id, { failedLoginAttempts: 4, lockedUntil: null });
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");

    expect((await repository.findByUsername("michal"))?.failedLoginAttempts).toBe(0);
  });

  it("handles parallel wrong guesses one by one: only 5 passwords are checked, then the account is locked", async () => {
    await repository.upsert({ username: "michal", displayName: "מיכל", passwordHash: "hashed:correct-password" });
    const hasher = new FakePasswordHasher();
    const authenticate = createAuthenticateUser({
      unitOfWork,
      hasher,
      clock: new FakeClock(new Date()),
      dummyPasswordHash: "hashed:dummy",
    });

    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) => authenticate({ username: "michal", password: `guess-${i}` })),
    );
    const errors = results.map((result) => (result.ok ? null : result.error));

    expect(hasher.verifiedAgainst).toHaveLength(5);
    expect(errors.filter((error) => error instanceof InvalidCredentialsError)).toHaveLength(4);
    expect(errors.filter((error) => error instanceof AccountLockedError)).toHaveLength(6);

    const correct = await authenticate({ username: "michal", password: "correct-password" });
    expect(correct.ok).toBe(false);
    if (!correct.ok) expect(correct.error).toBeInstanceOf(AccountLockedError);
  });

  it("hides users from Supabase's public Data API roles (row level security)", async () => {
    await repository.upsert({ username: "michal", displayName: "מיכל", passwordHash: "hash-1" });

    const visibleToAnon = await prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe("SET LOCAL ROLE anon");
      const rows = await tx.$queryRawUnsafe<{ count: bigint }[]>('SELECT count(*) AS count FROM "users"');
      return Number(rows[0]?.count);
    });

    expect(visibleToAnon).toBe(0);
  });
});
