import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { createPrismaClient } from "@/shared/infrastructure/prisma";

import { PrismaUserRepository } from "./prisma-user-repository";

// Runs only via `npm run test:int`, against the separate test database.
const prisma = createPrismaClient(process.env.DATABASE_URL ?? "");
const repository = new PrismaUserRepository(prisma);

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
  });

  it("creates a user and finds it by username", async () => {
    const created = await repository.upsert({ username: "michal", displayName: "מיכל", passwordHash: "hash-1" });

    expect(created.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(await repository.findByUsername("michal")).toEqual(created);
  });

  it("updates display name and password of an existing user, keeping its id", async () => {
    const first = await repository.upsert({ username: "ilya", displayName: "איליה", passwordHash: "hash-1" });
    const second = await repository.upsert({ username: "ilya", displayName: "אבא", passwordHash: "hash-2" });

    expect(second).toEqual({ id: first.id, username: "ilya", displayName: "אבא", passwordHash: "hash-2" });
    expect(await prisma.user.count()).toBe(1);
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
