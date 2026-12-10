import { describe, expect, it } from "vitest";

import { InvalidCredentialsError } from "./errors";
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

describe("InvalidCredentialsError", () => {
  it("has a stable code", () => {
    expect(new InvalidCredentialsError().code).toBe("INVALID_CREDENTIALS");
  });
});
