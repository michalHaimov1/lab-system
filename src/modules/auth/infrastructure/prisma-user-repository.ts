import type { DbClient } from "@/shared/infrastructure/prisma";

import type { NewUserAccount, UserRepository } from "../application/ports";
import { UNLOCKED, type LoginThrottle } from "../domain/login-throttle";
import type { User } from "../domain/user";

interface UserRow {
  id: string;
  username: string;
  displayName: string;
  passwordHash: string;
  failedLoginAttempts: number;
  lockedUntil: Date | null;
}

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly db: DbClient) {}

  async findByUsername(username: string): Promise<User | null> {
    const row = await this.db.user.findUnique({ where: { username } });
    return row ? toDomain(row) : null;
  }

  async findByUsernameForLogin(username: string): Promise<User | null> {
    // Prisma has no "FOR UPDATE", so the row lock needs raw SQL (parameterized – safe from injection).
    const rows = await this.db.$queryRaw<UserRow[]>`
      SELECT id,
             username,
             display_name          AS "displayName",
             password_hash         AS "passwordHash",
             failed_login_attempts AS "failedLoginAttempts",
             locked_until          AS "lockedUntil"
      FROM users
      WHERE username = ${username}
      FOR UPDATE`;
    const row = rows[0];
    return row ? toDomain(row) : null;
  }

  async saveLoginThrottle(userId: string, throttle: LoginThrottle): Promise<void> {
    await this.db.user.update({
      where: { id: userId },
      data: { failedLoginAttempts: throttle.failedLoginAttempts, lockedUntil: throttle.lockedUntil },
    });
  }

  async upsert(account: NewUserAccount): Promise<User> {
    const row = await this.db.user.upsert({
      where: { username: account.username },
      create: { ...account, ...UNLOCKED },
      update: { displayName: account.displayName, passwordHash: account.passwordHash, ...UNLOCKED },
    });
    return toDomain(row);
  }
}

function toDomain(row: UserRow): User {
  return {
    id: row.id,
    username: row.username,
    displayName: row.displayName,
    passwordHash: row.passwordHash,
    failedLoginAttempts: row.failedLoginAttempts,
    lockedUntil: row.lockedUntil,
  };
}
