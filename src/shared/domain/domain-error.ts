/**
 * Base class for typed business errors.
 * `code` is a stable English identifier that the presentation layer maps to a Hebrew message.
 */
export abstract class DomainError extends Error {
  abstract readonly code: string;

  constructor(message?: string) {
    super(message);
    this.name = new.target.name;
  }
}

export function isDomainError(value: unknown): value is DomainError {
  return value instanceof DomainError;
}
