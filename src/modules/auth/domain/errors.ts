import { DomainError } from "@/shared/domain/domain-error";

/**
 * Wrong username or password. Deliberately does not say which one,
 * so the login form never reveals whether a username exists.
 */
export class InvalidCredentialsError extends DomainError {
  readonly code = "INVALID_CREDENTIALS";
}
