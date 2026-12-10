import type { UnitOfWork } from "@/shared/application/unit-of-work";

import type { LoginThrottle } from "../domain/login-throttle";
import type { User } from "../domain/user";

export type NewUserAccount = Pick<User, "username" | "displayName" | "passwordHash">;

export interface UserRepository {
  /** `username` is already normalized. */
  findByUsername(username: string): Promise<User | null>;
  /**
   * Like findByUsername, but also locks the user's row until the unit of work ends,
   * so parallel login attempts for the same user are handled one after another.
   * Only call inside a unit of work.
   */
  findByUsernameForLogin(username: string): Promise<User | null>;
  saveLoginThrottle(userId: string, throttle: LoginThrottle): Promise<void>;
  /**
   * Creates the user, or updates display name and password if the username exists.
   * Either way the account ends up unlocked.
   */
  upsert(account: NewUserAccount): Promise<User>;
}

export interface AuthRepositories {
  users: UserRepository;
}

export type AuthUnitOfWork = UnitOfWork<AuthRepositories>;

export interface PasswordHasher {
  hash(plainPassword: string): Promise<string>;
  verify(plainPassword: string, passwordHash: string): Promise<boolean>;
}
