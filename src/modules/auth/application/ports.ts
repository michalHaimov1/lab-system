import type { User } from "../domain/user";

export interface UserRepository {
  /** `username` is already normalized. */
  findByUsername(username: string): Promise<User | null>;
  /** Creates the user, or updates display name and password if the username exists. */
  upsert(user: Omit<User, "id">): Promise<User>;
}

export interface PasswordHasher {
  hash(plainPassword: string): Promise<string>;
  verify(plainPassword: string, passwordHash: string): Promise<boolean>;
}
