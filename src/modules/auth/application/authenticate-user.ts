import type { Clock } from "@/shared/domain/clock";
import { err, ok, type Result } from "@/shared/domain/result";

import { AccountLockedError, InvalidCredentialsError } from "../domain/errors";
import {
  isLocked,
  LOCK_DURATION_MINUTES,
  minutesUntilUnlock,
  registerFailedAttempt,
  UNLOCKED,
} from "../domain/login-throttle";
import { normalizeUsername } from "../domain/user";
import type { AuthenticatedUserDto } from "./dto";
import type { AuthUnitOfWork, PasswordHasher } from "./ports";
import { loginSchema } from "./schemas";

export interface AuthenticateUserDeps {
  unitOfWork: AuthUnitOfWork;
  hasher: PasswordHasher;
  clock: Clock;
  /**
   * A valid hash of some random password. When the username does not exist we still verify
   * against it, so a wrong username takes as long as a wrong password (no timing hint).
   */
  dummyPasswordHash: string;
}

export type AuthenticateUserError = InvalidCredentialsError | AccountLockedError;

export type AuthenticateUser = (input: unknown) => Promise<Result<AuthenticatedUserDto, AuthenticateUserError>>;

/**
 * Checks a username and password, with lockout after repeated wrong passwords.
 * Runs in one transaction that locks the user's row, so parallel guesses are counted one by one.
 */
export function createAuthenticateUser(deps: AuthenticateUserDeps): AuthenticateUser {
  return async (input) => {
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) return err(new InvalidCredentialsError());
    const { username, password } = parsed.data;

    return deps.unitOfWork.run(async ({ users }) => {
      const user = await users.findByUsernameForLogin(normalizeUsername(username));
      const now = deps.clock.now();

      if (!user) {
        await deps.hasher.verify(password, deps.dummyPasswordHash);
        return err(new InvalidCredentialsError());
      }

      // While locked, the password is not even checked – guessing gains nothing.
      if (isLocked(user, now)) return err(new AccountLockedError(minutesUntilUnlock(user, now)));

      if (!(await deps.hasher.verify(password, user.passwordHash))) {
        const throttle = registerFailedAttempt(user, now);
        await users.saveLoginThrottle(user.id, throttle);
        return isLocked(throttle, now)
          ? err(new AccountLockedError(LOCK_DURATION_MINUTES))
          : err(new InvalidCredentialsError());
      }

      if (user.failedLoginAttempts > 0 || user.lockedUntil !== null) {
        await users.saveLoginThrottle(user.id, UNLOCKED);
      }
      return ok({ id: user.id, username: user.username, displayName: user.displayName });
    });
  };
}
