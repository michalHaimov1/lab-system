import type { User } from "../../domain/user";
import type { PasswordHasher, UserRepository } from "../ports";

/** In-memory UserRepository for use-case tests. */
export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<string, User>();
  private nextId = 1;

  async findByUsername(username: string): Promise<User | null> {
    return this.users.get(username) ?? null;
  }

  async upsert(data: Omit<User, "id">): Promise<User> {
    const existing = this.users.get(data.username);
    const user: User = { ...data, id: existing?.id ?? `user-${this.nextId++}` };
    this.users.set(user.username, user);
    return user;
  }
}

/** Reversible fake hasher that records which hashes were checked. */
export class FakePasswordHasher implements PasswordHasher {
  readonly verifiedAgainst: string[] = [];

  async hash(plainPassword: string): Promise<string> {
    return `hashed:${plainPassword}`;
  }

  async verify(plainPassword: string, passwordHash: string): Promise<boolean> {
    this.verifiedAgainst.push(passwordHash);
    return passwordHash === `hashed:${plainPassword}`;
  }
}
