import { err, ok, type Result } from "@/shared/domain/result";

import { InvalidCredentialsError } from "../domain/errors";
import { normalizeUsername } from "../domain/user";
import type { AuthenticatedUserDto } from "./dto";
import type { PasswordHasher, UserRepository } from "./ports";
import { loginSchema } from "./schemas";

export interface AuthenticateUserDeps {
  users: UserRepository;
  hasher: PasswordHasher;
  /**
   * A valid hash of some random password. When the username does not exist we still verify
   * against it, so a wrong username takes as long as a wrong password (no timing hint).
   */
  dummyPasswordHash: string;
}

export type AuthenticateUser = (
  input: unknown,
) => Promise<Result<AuthenticatedUserDto, InvalidCredentialsError>>;

export function createAuthenticateUser(deps: AuthenticateUserDeps): AuthenticateUser {
  return async (input) => {
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) return err(new InvalidCredentialsError());

    const user = await deps.users.findByUsername(normalizeUsername(parsed.data.username));
    const passwordMatches = await deps.hasher.verify(
      parsed.data.password,
      user?.passwordHash ?? deps.dummyPasswordHash,
    );

    if (!user || !passwordMatches) return err(new InvalidCredentialsError());

    return ok({ id: user.id, username: user.username, displayName: user.displayName });
  };
}
