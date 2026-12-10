import type { Clock } from "@/shared/domain/clock";

import { UNLOCKED, type LoginThrottle } from "../../domain/login-throttle";
import type { User } from "../../domain/user";
import type {
  AuthRepositories,
  AuthUnitOfWork,
  NewUserAccount,
  PasswordHasher,
  UserRepository,
} from "../ports";

/** In-memory UserRepository for use-case tests. */
export class InMemoryUserRepository implements UserRepository {
  private users = new Map<string, User>();
  private nextId = 1;
  /** Makes the next saveLoginThrottle call fail, to test rollback. */
  failNextSave = false;

  async findByUsername(username: string): Promise<User | null> {
    return this.users.get(username) ?? null;
  }

  async findByUsernameForLogin(username: string): Promise<User | null> {
    return this.findByUsername(username);
  }

  async saveLoginThrottle(userId: string, throttle: LoginThrottle): Promise<void> {
    if (this.failNextSave) {
      this.failNextSave = false;
      throw new Error("simulated database failure");
    }
    const user = [...this.users.values()].find((candidate) => candidate.id === userId);
    if (!user) throw new Error(`No user ${userId}`);
    this.users.set(user.username, { ...user, ...throttle });
  }

  async upsert(account: NewUserAccount): Promise<User> {
    const existing = this.users.get(account.username);
    const user: User = { ...account, ...UNLOCKED, id: existing?.id ?? `user-${this.nextId++}` };
    this.users.set(user.username, user);
    return user;
  }

  snapshot(): Map<string, User> {
    return new Map(this.users);
  }

  restore(snapshot: Map<string, User>): void {
    this.users = new Map(snapshot);
  }
}

/** Unit of work over the in-memory repository: if the work throws, every change is undone. */
export class InMemoryAuthUnitOfWork implements AuthUnitOfWork {
  constructor(private readonly users: InMemoryUserRepository) {}

  async run<T>(work: (repositories: AuthRepositories) => Promise<T>): Promise<T> {
    const before = this.users.snapshot();
    try {
      return await work({ users: this.users });
    } catch (error) {
      this.users.restore(before);
      throw error;
    }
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

/** Clock whose time the test controls. */
export class FakeClock implements Clock {
  constructor(private current: Date) {}

  now(): Date {
    return new Date(this.current);
  }

  advanceMinutes(minutes: number): void {
    this.current = new Date(this.current.getTime() + minutes * 60_000);
  }
}
