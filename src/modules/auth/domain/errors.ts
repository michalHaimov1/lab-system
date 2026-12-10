import { DomainError } from "@/shared/domain/domain-error";

/**
 * Wrong username or password. Deliberately does not say which one,
 * so the login form never reveals whether a username exists.
 */
export class InvalidCredentialsError extends DomainError {
  readonly code = "INVALID_CREDENTIALS";
}

/** Too many wrong passwords – the account is temporarily locked (see login-throttle.ts). */
export class AccountLockedError extends DomainError {
  readonly code = "ACCOUNT_LOCKED";

  constructor(readonly retryAfterMinutes: number) {
    super(`Account locked for ${retryAfterMinutes} more minute(s)`);
  }
}
