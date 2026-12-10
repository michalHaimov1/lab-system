/**
 * Protection against password guessing: after too many wrong passwords in a row,
 * the account is locked for a while and no password is checked at all.
 */
export const MAX_FAILED_LOGIN_ATTEMPTS = 5;
export const LOCK_DURATION_MINUTES = 15;

export interface LoginThrottle {
  /** Wrong passwords since the last successful login (or since the last lock started). */
  readonly failedLoginAttempts: number;
  /** While in the future, the account is locked. */
  readonly lockedUntil: Date | null;
}

export const UNLOCKED: LoginThrottle = { failedLoginAttempts: 0, lockedUntil: null };

export function isLocked(throttle: LoginThrottle, now: Date): boolean {
  return throttle.lockedUntil !== null && throttle.lockedUntil.getTime() > now.getTime();
}

/** State after one more wrong password. The attempt that reaches the limit starts the lock. */
export function registerFailedAttempt(throttle: LoginThrottle, now: Date): LoginThrottle {
  if (isLocked(throttle, now)) return throttle;

  const failedLoginAttempts = throttle.failedLoginAttempts + 1;
  if (failedLoginAttempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
    return {
      failedLoginAttempts: 0,
      lockedUntil: new Date(now.getTime() + LOCK_DURATION_MINUTES * 60_000),
    };
  }
  return { failedLoginAttempts, lockedUntil: null };
}

/** Whole minutes until the lock ends, rounded up (at least 1 while locked, 0 when not locked). */
export function minutesUntilUnlock(throttle: LoginThrottle, now: Date): number {
  if (!isLocked(throttle, now) || throttle.lockedUntil === null) return 0;
  return Math.max(1, Math.ceil((throttle.lockedUntil.getTime() - now.getTime()) / 60_000));
}
