import { describe, expect, it } from "vitest";

import { AccountLockedError, InvalidCredentialsError } from "./errors";
import { normalizeUsername } from "./user";

describe("normalizeUsername", () => {
  it.each([
    ["michal", "michal"],
    ["Michal", "michal"],
    ["  ILYA  ", "ilya"],
  ])("normalizes %j to %j", (raw, expected) => {
    expect(normalizeUsername(raw)).toBe(expected);
  });
});

describe("auth errors", () => {
  it("have stable codes", () => {
    expect(new InvalidCredentialsError().code).toBe("INVALID_CREDENTIALS");
    expect(new AccountLockedError(7).code).toBe("ACCOUNT_LOCKED");
  });

  it("AccountLockedError carries the minutes left", () => {
    expect(new AccountLockedError(7).retryAfterMinutes).toBe(7);
  });
});
