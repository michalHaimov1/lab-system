import type { PrismaClient } from "@/shared/infrastructure/prisma";

import type { UserRepository } from "../application/ports";
import type { User } from "../domain/user";

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByUsername(username: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { username } });
    return row ? toDomain(row) : null;
  }

  async upsert(user: Omit<User, "id">): Promise<User> {
    const row = await this.prisma.user.upsert({
      where: { username: user.username },
      create: user,
      update: { displayName: user.displayName, passwordHash: user.passwordHash },
    });
    return toDomain(row);
  }
}

function toDomain(row: { id: string; username: string; displayName: string; passwordHash: string }): User {
  return { id: row.id, username: row.username, displayName: row.displayName, passwordHash: row.passwordHash };
}
